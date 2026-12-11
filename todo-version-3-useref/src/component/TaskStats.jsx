function TaskStats({ total, completed }) {
  if (total === 0) return null;

  const percentage = Math.round((completed / total) * 100);

  return (
    <div className="task-stats-strip my-2">
      <div className="d-flex justify-content-between align-items-center mb-1" style={{ fontSize: "0.78rem" }}>
        <span className="text-muted">
          {completed} of {total} done
        </span>
        <span className="text-muted fw-medium">{percentage}%</span>
      </div>
      <div
        className="progress"
        style={{ height: "3px" }}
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
