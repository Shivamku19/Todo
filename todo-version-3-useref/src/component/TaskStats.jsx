function TaskStats({ total, completed }) {
  if (total === 0) return null;

  const percentage = Math.round((completed / total) * 100);
  const label =
    completed === total
      ? `All ${total} ${total === 1 ? "task" : "tasks"} finished!`
      : `${completed} of ${total} ${total === 1 ? "task" : "tasks"} finished`;

  return (
    <div className="task-stats-strip my-2 mb-3">
      <div className="d-flex justify-content-between align-items-center mb-1 small">
        <span className="text-muted fw-medium">{label}</span>
        <span className="text-muted fw-semibold">{percentage}%</span>
      </div>
      <div
        className="progress rounded-pill"
        style={{ height: "6px" }}
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          className={`progress-bar rounded-pill ${percentage === 100 ? "bg-success" : "bg-primary"}`}
          style={{ width: `${percentage}%`, transition: "width 0.3s ease" }}
        />
      </div>
    </div>
  );
}

export default TaskStats;
