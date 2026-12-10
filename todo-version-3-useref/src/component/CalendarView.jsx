import { useState } from "react";
import { RiArrowLeftSLine, RiArrowRightSLine, RiCalendarEventLine } from "react-icons/ri";
import { getLocalDateString, getDueDateStatus } from "../utils/dateUtils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const PRIORITY_DOT_CLASS = {
  urgent: "bg-danger",
  high: "bg-warning",
  medium: "bg-info",
  low: "bg-secondary",
};

function CalendarView({ todoitems = [] }) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const todayStr = getLocalDateString(now);

  const tasksByDate = todoitems.reduce((acc, item) => {
    if (item.dueDate) {
      if (!acc[item.dueDate]) acc[item.dueDate] = [];
      acc[item.dueDate].push(item);
    }
    return acc;
  }, {});

  const unscheduledCount = todoitems.filter((item) => !item.dueDate).length;

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const startDayOfWeek = firstDayOfMonth.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    cells.push({ day, dateStr, tasks: tasksByDate[dateStr] || [] });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const monthLabel = firstDayOfMonth.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    const current = new Date();
    setViewYear(current.getFullYear());
    setViewMonth(current.getMonth());
  };

  return (
    <div className="calendar-view mt-2" role="region" aria-label="Task calendar">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <RiCalendarEventLine size={20} className="text-primary" />
          <h5 className="fw-bold mb-0">{monthLabel}</h5>
          {unscheduledCount > 0 && (
            <span className="badge bg-body-secondary text-muted">
              {unscheduledCount} unscheduled
            </span>
          )}
        </div>
        <div className="btn-group btn-group-sm">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={handlePrevMonth}
            aria-label="Previous month"
          >
            <RiArrowLeftSLine size={16} />
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={handleGoToday}>
            Today
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={handleNextMonth}
            aria-label="Next month"
          >
            <RiArrowRightSLine size={16} />
          </button>
        </div>
      </div>

      <div className="calendar-grid border rounded-3 overflow-hidden">
        {WEEKDAYS.map((dayName) => (
          <div
            key={dayName}
            className="calendar-weekday text-center small fw-semibold text-muted py-2 border-bottom"
          >
            {dayName}
          </div>
        ))}

        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="calendar-cell calendar-cell-empty border-bottom border-end" />;
          }

          const isToday = cell.dateStr === todayStr;
          const hasOverdue = cell.tasks.some(
            (t) => getDueDateStatus(t.dueDate, t.completed, t.dueTime)?.type === "overdue"
          );

          return (
            <div
              key={cell.dateStr}
              className={`calendar-cell p-2 border-bottom border-end ${
                isToday ? "calendar-cell-today" : ""
              } ${hasOverdue ? "calendar-cell-overdue" : ""}`}
            >
              <div className="d-flex align-items-center justify-content-between mb-1">
                <span
                  className={`small fw-semibold ${
                    isToday ? "badge bg-primary rounded-pill" : "text-muted"
                  }`}
                >
                  {cell.day}
                </span>
                {cell.tasks.length > 0 && (
                  <span className="text-muted" style={{ fontSize: "0.7rem" }}>
                    {cell.tasks.length}
                  </span>
                )}
              </div>

              <div className="d-flex flex-column gap-1">
                {cell.tasks.slice(0, 3).map((task) => {
                  const priorityKey = (task.priority || "medium").toLowerCase();
                  return (
                    <div
                      key={task.id || task.name}
                      className={`calendar-task-pill d-flex align-items-center gap-1 px-1 rounded text-truncate ${
                        task.completed ? "text-decoration-line-through text-muted opacity-75" : ""
                      }`}
                      title={task.name}
                    >
                      <span
                        className={`rounded-circle flex-shrink-0 ${
                          PRIORITY_DOT_CLASS[priorityKey] || "bg-secondary"
                        }`}
                        style={{ width: "6px", height: "6px" }}
                      />
                      <span className="text-truncate">{task.name}</span>
                    </div>
                  );
                })}
                {cell.tasks.length > 3 && (
                  <span className="text-muted px-1" style={{ fontSize: "0.68rem" }}>
                    +{cell.tasks.length - 3} more
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CalendarView;
