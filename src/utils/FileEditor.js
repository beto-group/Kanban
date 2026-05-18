// Use the parseFileContent from the View component above
// This wrapper extracts header and sections for the FileEditor functions
async function parseFileContentForEditor(content) {
  
  // Find AENIGMAS marker to separate header from content
  const aenigmasMatch = content.match(/#{4,5}\s*AENIGMAS/);
  
  let header = "";
  let bodyContent = content;
  
  if (aenigmasMatch) {
    const markerEnd = aenigmasMatch.index + aenigmasMatch[0].length;
    header = content.substring(0, markerEnd) + "\n\n";
    bodyContent = content.substring(markerEnd);
  } else {
    // Fallback to old marker
    const enigmasMarker = content.indexOf("#### [[ENIGMAS]]");
    if (enigmasMarker !== -1) {
      header = content.substring(0, enigmasMarker + "#### [[ENIGMAS]]".length) + "\n\n";
      bodyContent = content.substring(enigmasMarker + "#### [[ENIGMAS]]".length);
    }
  }
  
  // Parse sections using the same logic
  const parts = bodyContent.split(/\n\s*-{3,}\s*\n/);
  const sections = [];
  
  parts.forEach((part) => {
    const trimmed = part.trim();
    if (trimmed && trimmed.length > 0) {
      sections.push(trimmed);
    }
  });
  
  return { header, sections };
}

async function retrieveFileData(filePath) {
  // Normalize path (remove leading slash if present)
  const normalizedPath = filePath.startsWith('/') ? filePath.substring(1) : filePath;
  
  // Try direct path first
  let file = app.vault.getAbstractFileByPath(normalizedPath);
  
  if (!file) {
    // Try by filename only
    const fileName = normalizedPath.split("/").pop();
    const markdownFiles = app.vault.getMarkdownFiles();
    file = markdownFiles.find((f) => f.name === fileName);
  }
  
  if (!file) {
    // Try by searching for files that end with this path
    const markdownFiles = app.vault.getMarkdownFiles();
    file = markdownFiles.find((f) => f.path.endsWith(normalizedPath));
  }
  
  if (!file) {
    // Try by basename (without extension)
    const baseName = normalizedPath.split("/").pop().replace(/\.md$/, '');
    const markdownFiles = app.vault.getMarkdownFiles();
    file = markdownFiles.find((f) => f.basename === baseName);
  }
  
  if (!file) {
    throw new Error("retrieveFileData: File not found: " + filePath + " (normalized: " + normalizedPath + ")");
  }
  
  const content = await app.vault.read(file);
  return await parseFileContentForEditor(content);
}

let _header = "";
let _sections = [];

async function loadData(filePath) {
  const { header, sections } = await retrieveFileData(filePath);
  _header = header;
  _sections = sections;
  return { header, sections };
}

function getData() {
  return { header: _header, sections: _sections };
}

function setData(newData) {
  if (newData.header !== undefined) {
    _header = newData.header;
  }
  if (newData.sections !== undefined) {
    _sections = newData.sections;
  }
}

async function editFileSegment(filePath, originalSegment, newSegment) {
  const file = app.vault.getAbstractFileByPath(filePath);
  if (!file) {
    throw new Error("File not found: " + filePath);
  }
  const fileContent = await app.vault.read(file);
  const index = fileContent.indexOf(originalSegment);
  if (index === -1) {
    throw new Error("Original segment not found in the file content.");
  }
  const updatedContent = fileContent.substring(0, index) + newSegment + fileContent.substring(index + originalSegment.length);
  await app.vault.modify(file, updatedContent);
  return updatedContent;
}

async function removeEntryFromFile(item, sourceLane) {
  const filePath = sourceLane.id;
  const file = app.vault.getAbstractFileByPath(filePath);
  if (!file) throw new Error("Source file not found: " + filePath);
  const fileContent = await app.vault.read(file);
  const index = fileContent.indexOf(item.originalSegment);
  if (index === -1) {
    throw new Error("Entry not found in source file.");
  }
  const updatedContent = fileContent.substring(0, index) + fileContent.substring(index + item.originalSegment.length);
  await app.vault.modify(file, updatedContent);
}

async function insertEntryIntoFile(entryContent, targetLane) {
  const filePath = targetLane.id;
  
  const file = app.vault.getAbstractFileByPath(filePath);
  if (!file) {
    console.error("❌ insertEntryIntoFile: File not found:", filePath);
    throw new Error("Target file not found: " + filePath);
  }
  
  const fileContent = await app.vault.read(file);
  
  // Try multiple header patterns
  let headerIndex = -1;
  let headerMarker = "";
  
  // Try AENIGMAS patterns first
  const aenigmasMatch = fileContent.match(/#{4,5}\s*AENIGMAS/);
  if (aenigmasMatch) {
    headerIndex = aenigmasMatch.index;
    headerMarker = aenigmasMatch[0];
  } else {
    // Fallback to old marker
    headerMarker = "#### [[ENIGMAS]]";
    headerIndex = fileContent.indexOf(headerMarker);
    if (headerIndex !== -1) {
    }
  }
  
  if (headerIndex === -1) {
    console.error("❌ insertEntryIntoFile: Header marker not found in file:", filePath);
    console.error("First 500 chars of file:");
    console.error(fileContent.substring(0, 500));
    console.error("\n🔍 Searching for any header patterns:");
    const lines = fileContent.split("\n");
    lines.slice(0, 20).forEach((line, idx) => {
      if (line.includes('#') || line.toLowerCase().includes('enigma')) {
        console.error(`  Line ${idx}: "${line}"`);
      }
    });
    throw new Error("Header marker not found in target file.");
  }
  
  const insertionIndex = headerIndex + headerMarker.length;
  
  const newEntryFormatted = `${entryContent.trim()}\n\n-----\n`;
  const newFileContent = fileContent.substring(0, insertionIndex) + newEntryFormatted + fileContent.substring(insertionIndex);
  await app.vault.modify(file, newFileContent);
  
  return newEntryFormatted;
}

return { loadData, getData, setData, retrieveFileData, editFileSegment, removeEntryFromFile, insertEntryIntoFile };
