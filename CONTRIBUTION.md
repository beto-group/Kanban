# 🛠️ Contributing to Kanban

Welcome! This document outlines the core developer standards, Markdown file parsing mechanics, and reordering algorithms required to maintain the advanced implementation of the Kanban board visualizer.

---

## 🏛️ Core Architecture Pillars

1.  **File-as-Column Architecture**:
    *   Each lane (column) on the board represents a specific markdown file inside your Obsidian vault.
    *   The file path is mapped to the lane's `id`. Columns are added either manually or by dragging and dropping `.md` files onto the global drop zone.
2.  **Section-as-Item Parser (`parseFileContent`)**:
    *   Markdown files are split into distinct sections (individual cards) based on `---` horizontal rule separators.
    *   Parsing only evaluates content located after a `#### AENIGMAS` (or `#### [[ENIGMAS]]`) marker to protect file frontmatter and headers.
3.  **Real-Time Bi-Directional Synchronization**:
    *   *Inter-Lane Moving*: Moving a card from one lane to another removes the raw text segment from the source file and appends it to the target file.
    *   *Intra-Lane Reordering*: Reordering cards within the same column physically swaps the corresponding text blocks inside the file and saves the updated content via `app.vault.modify`.
4.  **Board State Caching**:
    *   Board layout, column sequences, and non-file backed columns are persisted to a JSON cache in `.datacore/dc.kanban/kanban-cache.json` using the local adapter API.

---

## 🚀 Local Compilation & Developer Loop

*   **Logic Entry Point**: All board coordination and React view logic resides in `src/App.jsx`.
*   **IO Parsing Logic**: Markdown parsing, file segment edits, and vault modification handlers reside in `src/utils/FileEditor.js`.
*   **Hot Reload Trigger**: Press the reload button inside the Obsidian UI or invoke `dc.app.workspace.activeLeaf.rebuildView()` to flush the view cache. The visualizer compiles your changes instantly without a full application restart.
