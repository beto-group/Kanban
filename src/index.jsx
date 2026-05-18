const activeFile = dc.resolvePath("KANBAN") || "_RESOURCES/DATACORE/_DONE/KANBAN/KANBAN";
const outerFolderPath = activeFile.substring(0, activeFile.lastIndexOf('/'));

async function View(props) {
  const base = props.folderPath || outerFolderPath;
  const { View: MainApp } = await dc.require(base + "/src/App.jsx");
  return <MainApp {...props} />;
}

return { View };
