# Workflow Builder UI

A React single-page workflow builder implementing:

- Node types: `Action`, `Branch`, `End` plus non-deletable root `Start`
- Recursive canvas rendering with visible connectors
- Add node after any non-End node
- Branch-specific add flows (`True` / `False`)
- Delete node with parent re-linking to maintain flow where possible
- Inline node label editing
- Bonus: `Save JSON` (console), Undo/Redo for structural edits

## Tech

- React (hooks)
- JavaScript
- Vite
- Plain CSS (no UI/animation/workflow libraries)

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Data model (high level)

Each node is stored in a keyed object:

- `id`
- `type` (`start | action | branch | end`)
- `label`
- `edges`
  - `start/action`: `{ next: string | null }`
  - `branch`: `{ true: string | null, false: string | null }`
  - `end`: `{}`

Workflow state is managed with a reducer + history stacks:

- `past[]`
- `present`
- `future[]`

This enables undo/redo while keeping tree updates predictable.
