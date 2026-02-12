import { useMemo, useReducer, useState } from 'react';
import WorkflowTree from './components/WorkflowTree';
import { createInitialHistoryState, workflowReducer } from './state/workflow';

function App() {
  const [history, dispatch] = useReducer(workflowReducer, undefined, createInitialHistoryState);
  const [saveStatus, setSaveStatus] = useState('');
  const workflow = history.present;

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const stats = useMemo(() => {
    const values = Object.values(workflow.nodes);
    return {
      total: values.length,
      actions: values.filter((node) => node.type === 'action').length,
      branches: values.filter((node) => node.type === 'branch').length,
      ends: values.filter((node) => node.type === 'end').length
    };
  }, [workflow.nodes]);

  const addNode = (parentId, slot, nodeType) => {
    dispatch({
      type: 'addNode',
      payload: {
        parentId,
        slot,
        nodeType
      }
    });
  };

  const deleteNode = (nodeId) => {
    dispatch({
      type: 'deleteNode',
      payload: { nodeId }
    });
  };

  const updateLabel = (nodeId, label) => {
    dispatch({
      type: 'updateLabel',
      payload: { nodeId, label }
    });
  };

  const saveWorkflow = async () => {
    const serialized = JSON.stringify(workflow, null, 2);

    // Required by assignment: expose full workflow structure in console.
    console.log('Workflow JSON object:', workflow);
    console.log('Workflow JSON string:\n', serialized);

    try {
      const blob = new Blob([serialized], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'workflow.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setSaveStatus('Saved: workflow.json downloaded and logged to console.');
      return;
    } catch {
      // Continue to fallback path below.
    }

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(serialized);
        setSaveStatus('Saved: JSON copied to clipboard and logged to console.');
        return;
      } catch {
        // Ignore and fall through to final status.
      }
    }

    setSaveStatus('Saved: JSON logged to console.');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Workflow Builder</h1>
          <p>Build step flows with Action, Branch, and End nodes.</p>
        </div>

        <div className="toolbar">
          <button type="button" className="solid-btn" onClick={() => void saveWorkflow()}>
            Save JSON
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => dispatch({ type: 'undo' })}
            disabled={!canUndo}
          >
            Undo
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => dispatch({ type: 'redo' })}
            disabled={!canRedo}
          >
            Redo
          </button>
        </div>
      </header>
      {saveStatus && <p className="save-status">{saveStatus}</p>}

      <section className="stats-panel">
        <div>
          <span>Total</span>
          <strong>{stats.total}</strong>
        </div>
        <div>
          <span>Action</span>
          <strong>{stats.actions}</strong>
        </div>
        <div>
          <span>Branch</span>
          <strong>{stats.branches}</strong>
        </div>
        <div>
          <span>End</span>
          <strong>{stats.ends}</strong>
        </div>
      </section>

      <main className="canvas">
        <WorkflowTree
          rootId={workflow.rootId}
          nodes={workflow.nodes}
          nonDeletableId={workflow.rootId}
          onAdd={addNode}
          onDelete={deleteNode}
          onLabelChange={updateLabel}
        />
      </main>
    </div>
  );
}

export default App;
