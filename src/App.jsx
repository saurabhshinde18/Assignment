import { useMemo, useReducer, useState } from 'react';
import AppHeader from './components/AppHeader';
import SaveStatus from './components/SaveStatus';
import StatsPanel from './components/StatsPanel';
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
      payload: { parentId, slot, nodeType }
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

  const handleUndo = () => dispatch({ type: 'undo' });
  const handleRedo = () => dispatch({ type: 'redo' });

  const saveWorkflow = async () => {
    const serialized = JSON.stringify(workflow, null, 2);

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
    } catch {}

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(serialized);
        setSaveStatus('Saved: JSON copied to clipboard and logged to console.');
        return;
      } catch {}
    }

    setSaveStatus('Saved: JSON logged to console.');
  };

  return (
    <div className="app-shell">
      <AppHeader
        canUndo={canUndo}
        canRedo={canRedo}
        onSave={() => void saveWorkflow()}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />

      <SaveStatus message={saveStatus} />
      <StatsPanel stats={stats} />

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
