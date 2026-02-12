function StatsPanel({ stats }) {
  return (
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
  );
}

export default StatsPanel;
