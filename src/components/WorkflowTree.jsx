import { useMemo, useState } from 'react';
import AddNodeMenu from './AddNodeMenu';
import WorkflowNode from './WorkflowNode';

function WorkflowTree({
  rootId,
  nodes,
  onLabelChange,
  onDelete,
  onAdd,
  nonDeletableId
}) {
  const [menuState, setMenuState] = useState(null);

  const openMenu = (parentId, slot, title) => {
    setMenuState({ parentId, slot, title });
  };

  const handleSelect = (nodeType) => {
    if (!menuState) {
      return;
    }

    onAdd(menuState.parentId, menuState.slot, nodeType);
    setMenuState(null);
  };

  const closeMenu = () => setMenuState(null);

  const tree = useMemo(
    () => (
      <WorkflowNode
        nodeId={rootId}
        nodes={nodes}
        onLabelChange={onLabelChange}
        onDelete={onDelete}
        openMenu={openMenu}
        nonDeletableId={nonDeletableId}
        visited={new Set()}
      />
    ),
    [rootId, nodes, onLabelChange, onDelete, nonDeletableId]
  );

  return (
    <div className="workflow-tree-wrap">
      {menuState && (
        <div className="menu-overlay" onClick={closeMenu}>
          <div className="menu-positioner" onClick={(event) => event.stopPropagation()}>
            <AddNodeMenu title={menuState.title} onSelect={handleSelect} onClose={closeMenu} />
          </div>
        </div>
      )}
      {tree}
    </div>
  );
}

export default WorkflowTree;
