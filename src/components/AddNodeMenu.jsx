const OPTIONS = [
  { type: 'action', label: 'Action' },
  { type: 'branch', label: 'Branch' },
  { type: 'end', label: 'End' }
];

function AddNodeMenu({ title, onSelect, onClose }) {
  return (
    <div className="menu-shell" role="menu" aria-label={title}>
      <div className="menu-title">{title}</div>
      <div className="menu-actions">
        {OPTIONS.map((option) => (
          <button
            key={option.type}
            type="button"
            className="menu-btn"
            onClick={() => onSelect(option.type)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <button type="button" className="menu-close" onClick={onClose}>
        Cancel
      </button>
    </div>
  );
}

export default AddNodeMenu;
