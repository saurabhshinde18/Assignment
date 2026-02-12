function AppHeader({ canUndo, canRedo, onSave, onUndo, onRedo }) {
  return (
    <header className="topbar">
      <div>
        <h1>Workflow Builder</h1>
        <p>Build step flows with Action, Branch, and End nodes.</p>
      </div>

      <div className="toolbar">
        <button type="button" className="solid-btn" onClick={onSave}>
          Save JSON
        </button>
        <button type="button" className="ghost-btn" onClick={onUndo} disabled={!canUndo}>
          Undo
        </button>
        <button type="button" className="ghost-btn" onClick={onRedo} disabled={!canRedo}>
          Redo
        </button>
      </div>
    </header>
  );
}

export default AppHeader;
