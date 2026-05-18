
```datacorejsx
const activeFile = dc.resolvePath("KANBAN") || "_RESOURCES/DATACORE/_DONE/KANBAN/KANBAN";
const folderPath = activeFile.substring(0, activeFile.lastIndexOf('/'));
const { View } = await dc.require(folderPath + "/src/index.jsx");
return await View({ folderPath, dc });
```
