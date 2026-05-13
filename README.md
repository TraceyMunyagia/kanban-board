# Kanban Board

A polished, production-grade Kanban board built with React. Features drag-and-drop, persistent storage, filtering, and full CRUD for cards and columns.

## Features

- **Drag & Drop** — Move cards between columns and reorder them within a column
- **Persistent State** — All data saved to `localStorage`, survives page refresh
- **Full CRUD** — Create, edit, and delete both cards and columns
- **Card details** — Title, description, priority (High/Medium/Low), tag, column
- **Filtering** — Filter by priority, tag, or search text
- **Stats bar** — Live count of total, active, and done cards
- **Confirm dialogs** — Safe deletion with confirmation prompts
- **Responsive** — Works on mobile and desktop

## Folder Structure

```
kanban-board/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Board.jsx          # Main board layout
│   │   ├── Board.css
│   │   ├── Header.jsx         # Top bar with search & filters
│   │   ├── Header.css
│   │   ├── KanbanColumn.jsx   # Column with cards list
│   │   ├── KanbanColumn.css
│   │   ├── KanbanCard.jsx     # Individual card
│   │   ├── KanbanCard.css
│   │   ├── CardModal.jsx      # Add / edit card modal
│   │   ├── ColumnModal.jsx    # Add / edit column modal
│   │   ├── ConfirmDialog.jsx  # Delete confirmation
│   │   ├── ConfirmDialog.css
│   │   └── Modal.css          # Shared modal styles
│   ├── context/
│   │   └── KanbanContext.jsx  # Global state (useReducer + Context)
│   ├── hooks/
│   │   ├── useDragDrop.js     # HTML5 drag-and-drop logic
│   │   └── useModal.js        # Modal open/close state
│   ├── utils/
│   │   └── helpers.js         # Constants, colors, date formatting
│   ├── styles/
│   │   └── globals.css        # CSS variables & resets
│   ├── App.jsx
│   └── index.js
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 16+ and npm

### Install & Run

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm start
```

The app opens at **http://localhost:3000**

### Build for Production

```bash
npm run build
```

Output goes to the `/build` folder — ready to deploy to Netlify, Vercel, or any static host.

## Usage

| Action | How |
|--------|-----|
| Add card (quick) | Click **+ Add card** at the bottom of any column |
| Add card (full) | Click **+ Add Column** then choose a column in the modal |
| Edit card | Click anywhere on a card |
| Delete card | Hover a card → click **×** in the top-right corner |
| Move card | Drag and drop to any position in any column |
| Add column | Click **+ Add Column** in the header |
| Edit column | Click **✎** icon in the column header |
| Delete column | Click **×** icon in the column header |
| Search | Type in the search box (top-right) |
| Filter | Use the Priority or Tag dropdowns |
