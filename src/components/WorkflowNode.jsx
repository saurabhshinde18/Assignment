import { nodeTypeLabel } from '../state/workflow';

function WorkflowNode({
  nodeId,
  nodes,
  onLabelChange,
  onDelete,
  openMenu,
  nonDeletableId,
  visited
}) {
  const node = nodes[nodeId];
  if (!node) {
    return null;
  }

  if (visited.has(nodeId)) {
    return (
      <div className="node-cycle-warning">
        Cycle detected at node <code>{nodeId}</code>
      </div>
    );
  }

  const nextVisited = new Set(visited);
  nextVisited.add(nodeId);

  const isBranch = node.type === 'branch';
  const isTerminal = node.type === 'end';
  const isRoot = nodeId === nonDeletableId;

  return (
    <div className="node-wrap">
      <article className={`node-card node-${node.type}`}>
        <header className="node-header">
          <span className="node-chip">{nodeTypeLabel(node.type)}</span>
          {!isRoot ? (
            <button type="button" className="danger-btn" onClick={() => onDelete(nodeId)}>
              Delete
            </button>
          ) : (
            <span className="fixed-badge">Root</span>
          )}
        </header>

        <input
          className="node-input"
          value={node.label}
          onChange={(event) => onLabelChange(nodeId, event.target.value)}
          aria-label="Node label"
        />

        {!isTerminal && !isBranch && (
          <div className="action-row">
            <button
              type="button"
              className="ghost-btn"
              onClick={() => openMenu(nodeId, 'next', `Add next step after ${node.label}`)}
            >
              + Add Next Node
            </button>
          </div>
        )}

        {isBranch && (
          <div className="action-row dual">
            <button
              type="button"
              className="ghost-btn"
              onClick={() => openMenu(nodeId, 'true', `Add to TRUE branch of ${node.label}`)}
            >
              + True Branch
            </button>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => openMenu(nodeId, 'false', `Add to FALSE branch of ${node.label}`)}
            >
              + False Branch
            </button>
          </div>
        )}
      </article>

      {!isTerminal && (
        <section className={`children-grid ${isBranch ? 'branch-grid' : 'single-grid'}`}>
          {isBranch ? (
            <div className="branch-layout">
              <div className="branch-split-line" />
              <div className="branch-columns">
                <WorkflowChildSlot
                  label="TRUE"
                  childId={node.edges.true}
                  nodeId={nodeId}
                  slotKey="true"
                  openMenu={openMenu}
                  nodes={nodes}
                  onLabelChange={onLabelChange}
                  onDelete={onDelete}
                  nonDeletableId={nonDeletableId}
                  visited={nextVisited}
                  slotClassName="branch-slot"
                />
                <WorkflowChildSlot
                  label="FALSE"
                  childId={node.edges.false}
                  nodeId={nodeId}
                  slotKey="false"
                  openMenu={openMenu}
                  nodes={nodes}
                  onLabelChange={onLabelChange}
                  onDelete={onDelete}
                  nonDeletableId={nonDeletableId}
                  visited={nextVisited}
                  slotClassName="branch-slot"
                />
              </div>
            </div>
          ) : (
            <WorkflowChildSlot
              label="NEXT"
              childId={node.edges.next}
              nodeId={nodeId}
              slotKey="next"
              openMenu={openMenu}
              nodes={nodes}
              onLabelChange={onLabelChange}
              onDelete={onDelete}
              nonDeletableId={nonDeletableId}
              visited={nextVisited}
              slotClassName="single-slot"
            />
          )}
        </section>
      )}
    </div>
  );
}

function WorkflowChildSlot({
  label,
  childId,
  nodeId,
  slotKey,
  openMenu,
  nodes,
  onLabelChange,
  onDelete,
  nonDeletableId,
  visited,
  slotClassName
}) {
  return (
    <div className={`child-slot ${slotClassName ?? ''}`}>
      <div className="connector-label">{label}</div>
      <div className="connector-line" />
      {childId ? (
        <WorkflowNode
          nodeId={childId}
          nodes={nodes}
          onLabelChange={onLabelChange}
          onDelete={onDelete}
          openMenu={openMenu}
          nonDeletableId={nonDeletableId}
          visited={visited}
        />
      ) : (
        <button
          type="button"
          className="add-placeholder"
          onClick={() => openMenu(nodeId, slotKey, `Add node to ${label} path`)}
        >
          + Add Node
        </button>
      )}
    </div>
  );
}

export default WorkflowNode;
