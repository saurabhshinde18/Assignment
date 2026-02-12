const BRANCH_SLOTS = ['true', 'false'];

const NODE_TEMPLATES = {
  start: 'Start',
  action: 'Action Step',
  branch: 'Condition',
  end: 'End'
};

function nodeIdFactory() {
  let count = 1;
  return () => {
    count += 1;
    return `n${count}`;
  };
}

const nextId = nodeIdFactory();

function createNode(type, label) {
  const id = nextId();
  if (type === 'branch') {
    return {
      id,
      type,
      label: label ?? NODE_TEMPLATES[type],
      edges: { true: null, false: null }
    };
  }

  if (type === 'end') {
    return {
      id,
      type,
      label: label ?? NODE_TEMPLATES[type],
      edges: {}
    };
  }

  return {
    id,
    type,
    label: label ?? NODE_TEMPLATES[type],
    edges: { next: null }
  };
}

function cloneNodes(nodes) {
  return Object.fromEntries(
    Object.entries(nodes).map(([id, node]) => [
      id,
      {
        ...node,
        edges: { ...node.edges }
      }
    ])
  );
}

function getChildren(node) {
  if (!node) {
    return [];
  }
  if (node.type === 'branch') {
    return BRANCH_SLOTS.map((slot) => node.edges[slot]).filter(Boolean);
  }
  if (node.type === 'action' || node.type === 'start') {
    return node.edges.next ? [node.edges.next] : [];
  }
  return [];
}

function buildParentIndex(nodes) {
  const parentIndex = {};

  Object.values(nodes).forEach((node) => {
    if (node.type === 'branch') {
      BRANCH_SLOTS.forEach((slot) => {
        const childId = node.edges[slot];
        if (childId) {
          parentIndex[childId] = { parentId: node.id, slot };
        }
      });
      return;
    }

    if (node.type === 'action' || node.type === 'start') {
      const childId = node.edges.next;
      if (childId) {
        parentIndex[childId] = { parentId: node.id, slot: 'next' };
      }
    }
  });

  return parentIndex;
}

function replaceIncomingEdges(nodes, targetId, replacementId) {
  Object.values(nodes).forEach((node) => {
    if (node.type === 'branch') {
      BRANCH_SLOTS.forEach((slot) => {
        if (node.edges[slot] === targetId) {
          node.edges[slot] = replacementId;
        }
      });
      return;
    }

    if ((node.type === 'action' || node.type === 'start') && node.edges.next === targetId) {
      node.edges.next = replacementId;
    }
  });
}

function tryAttachFallback(nodes, primaryId, fallbackId) {
  if (!primaryId || !fallbackId || primaryId === fallbackId) {
    return false;
  }

  const visited = new Set();
  let currentId = primaryId;

  while (currentId && !visited.has(currentId)) {
    visited.add(currentId);
    const current = nodes[currentId];
    if (!current) {
      return false;
    }

    if (current.type === 'action' || current.type === 'start') {
      if (!current.edges.next) {
        current.edges.next = fallbackId;
        return true;
      }
      currentId = current.edges.next;
      continue;
    }

    if (current.type === 'branch') {
      if (!current.edges.true) {
        current.edges.true = fallbackId;
        return true;
      }
      if (!current.edges.false) {
        current.edges.false = fallbackId;
        return true;
      }
      currentId = current.edges.true;
      continue;
    }

    return false;
  }

  return false;
}

function isValidNodeType(type) {
  return type === 'action' || type === 'branch' || type === 'end';
}

function applyWorkflowAction(workflow, action) {
  switch (action.type) {
    case 'addNode': {
      const { parentId, slot, nodeType } = action.payload;
      if (!isValidNodeType(nodeType)) {
        return workflow;
      }

      const parent = workflow.nodes[parentId];
      if (!parent || parent.type === 'end') {
        return workflow;
      }

      const slotKey = parent.type === 'branch' ? slot : 'next';
      if (!slotKey) {
        return workflow;
      }

      const nodes = cloneNodes(workflow.nodes);
      const parentNode = nodes[parentId];
      const oldChildId = parentNode.edges[slotKey] ?? null;

      const newNode = createNode(nodeType);
      if (newNode.type === 'action') {
        newNode.edges.next = oldChildId;
      }
      if (newNode.type === 'branch') {
        newNode.edges.true = oldChildId;
      }

      parentNode.edges[slotKey] = newNode.id;
      nodes[newNode.id] = newNode;

      return {
        ...workflow,
        nodes
      };
    }

    case 'deleteNode': {
      const { nodeId } = action.payload;
      if (nodeId === workflow.rootId || !workflow.nodes[nodeId]) {
        return workflow;
      }

      const nodes = cloneNodes(workflow.nodes);
      const target = nodes[nodeId];
      let replacementId = null;

      if (target.type === 'action' || target.type === 'start') {
        replacementId = target.edges.next ?? null;
      }

      if (target.type === 'branch') {
        const primary = target.edges.true ?? target.edges.false ?? null;
        const secondary =
          primary === target.edges.true ? target.edges.false : target.edges.true;
        replacementId = primary;
        if (primary && secondary) {
          tryAttachFallback(nodes, primary, secondary);
        }
      }

      replaceIncomingEdges(nodes, nodeId, replacementId);
      delete nodes[nodeId];

      return {
        ...workflow,
        nodes
      };
    }

    case 'updateLabel': {
      const { nodeId, label } = action.payload;
      const current = workflow.nodes[nodeId];
      if (!current) {
        return workflow;
      }

      const nodes = cloneNodes(workflow.nodes);
      nodes[nodeId].label = label;
      return {
        ...workflow,
        nodes
      };
    }

    default:
      return workflow;
  }
}

export function createInitialHistoryState() {
  const rootId = 'n1';
  const rootNode = {
    id: rootId,
    type: 'start',
    label: 'Start',
    edges: { next: null }
  };

  return {
    past: [],
    present: {
      rootId,
      nodes: {
        [rootId]: rootNode
      }
    },
    future: []
  };
}

export function workflowReducer(state, action) {
  if (action.type === 'undo') {
    if (!state.past.length) {
      return state;
    }

    const previous = state.past[state.past.length - 1];
    return {
      past: state.past.slice(0, -1),
      present: previous,
      future: [state.present, ...state.future]
    };
  }

  if (action.type === 'redo') {
    if (!state.future.length) {
      return state;
    }

    const next = state.future[0];
    return {
      past: [...state.past, state.present],
      present: next,
      future: state.future.slice(1)
    };
  }

  if (action.type === 'save') {
    // Side-effects are handled in React component.
    return state;
  }

  if (action.type === 'updateLabel') {
    const nextPresent = applyWorkflowAction(state.present, action);
    if (nextPresent === state.present) {
      return state;
    }

    // Label edits are intentionally excluded from history so undo/redo
    // focuses on structural operations (add/delete).
    return {
      ...state,
      present: nextPresent
    };
  }

  const nextPresent = applyWorkflowAction(state.present, action);
  if (nextPresent === state.present) {
    return state;
  }

  return {
    past: [...state.past, state.present],
    present: nextPresent,
    future: []
  };
}

export function selectNode(nodeId, nodes) {
  return nodes[nodeId] ?? null;
}

export function selectParentIndex(nodes) {
  return buildParentIndex(nodes);
}

export function selectChildren(node) {
  return getChildren(node);
}

export function nodeTypeLabel(type) {
  if (type === 'start') return 'Start';
  if (type === 'action') return 'Action';
  if (type === 'branch') return 'Branch';
  return 'End';
}
