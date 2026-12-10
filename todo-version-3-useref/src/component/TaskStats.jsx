function TaskStats({ total, completed }) {
  if (total === 0) return null;

  const percentage = Math.round((completed / total) * 100);

  return (
    <div className="task-stats-strip my-2 px-1">
      <div className="d-flex justify-content-between align-items-center mb-1 small text-muted">
        <span>
          <strong className="text-body">{completed}</strong> of {total} completed
        </span>
        <span className="fw-semibold text-primary">{percentage}%</span>
      </div>
      <div
        className="progress"
        style={{ height: "5px" }}
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          className="progress-bar bg-primary"
          style={{ width: `${percentage}%`, transition: "width 0.3s ease" }}
        />
      </div>
    </div>
  );
}

export default TaskStats;
