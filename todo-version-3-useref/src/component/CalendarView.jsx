import { useState } from "react";
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCalendarEventLine,
  RiCheckboxCircleFill,
  RiCheckboxBlankCircleLine,
  RiDeleteBin5Line,
  RiAddLine,
} from "react-icons/ri";
import { useTodo } from "../store/todo-context";
import { getLocalDateString, getDueDateStatus } from "../utils/dateUtils";
import { playCompleteSound } from "../utils/soundEffects";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const PRIORITY_DOT_CLASS = {
  urgent: "bg-danger",
  high: "bg-warning",
  medium: "bg-info",
  low: "bg-secondary",
};

function CalendarView({ todoitems = [] }) {
  const { toggleItem, softDeleteItem, deleteItem, addNewItem } = useTodo();
  const handleDelete = softDeleteItem || deleteItem;
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const todayStr = getLocalDateString(now);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [quickTaskName, setQuickTaskName] = useState("");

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
    setSelectedDate(getLocalDateString(current));
  };

  const selectedDayTasks = tasksByDate[selectedDate] || [];

  const handleQuickAdd = (e) => {
    e.preventDefault();
    const trimmed = quickTaskName.trim();
    if (!trimmed) return;
    addNewItem({
      name: trimmed,
      dueDate: selectedDate,
    });
    setQuickTaskName("");
  };

  return (
    <div className="calendar-view mt-2" role="region" aria-label="Task calendar">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <RiCalendarEventLine size={20} className="text-primary" />
          <h5 className="fw-bold mb-0">{monthLabel}</h5>
          {unscheduledCount > 0 && (
            <span className="badge bg-body-secondary text-muted">
              {unscheduledCount} without a date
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
          const isSelected = cell.dateStr === selectedDate;
          const hasOverdue = cell.tasks.some(
            (t) => getDueDateStatus(t.dueDate, t.completed, t.dueTime)?.type === "overdue"
          );

          return (
            <div
              key={cell.dateStr}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedDate(cell.dateStr)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedDate(cell.dateStr);
                }
              }}
              className={`calendar-cell calendar-cell-interactive p-2 border-bottom border-end ${
                isToday ? "calendar-cell-today" : ""
              } ${isSelected ? "calendar-cell-selected" : ""} ${
                hasOverdue ? "calendar-cell-overdue" : ""
              }`}
              aria-label={`Select ${cell.dateStr}`}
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

      <div className="calendar-day-panel mt-3 p-3 rounded-3 border">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
          <h6 className="fw-bold mb-0">
            Tasks for {selectedDate}
            {selectedDate === todayStr && (
              <span className="badge bg-primary-subtle text-primary ms-2">Today</span>
            )}
          </h6>
          <span className="text-muted small">
            {selectedDayTasks.length} {selectedDayTasks.length === 1 ? "task" : "tasks"}
          </span>
        </div>

        <form onSubmit={handleQuickAdd} className="input-group input-group-sm mb-3">
          <input
            type="text"
            className="form-control"
            placeholder={`Add task scheduled for ${selectedDate}...`}
            value={quickTaskName}
            onChange={(e) => setQuickTaskName(e.target.value)}
            aria-label="Quick add task for selected date"
          />
          <button
            type="submit"
            className="btn btn-primary d-inline-flex align-items-center gap-1"
            disabled={!quickTaskName.trim()}
          >
            <RiAddLine size={15} />
            <span>Add</span>
          </button>
        </form>

        {selectedDayTasks.length === 0 ? (
          <p className="text-muted small mb-0">No tasks scheduled for this date.</p>
        ) : (
          <div className="d-flex flex-column gap-2">
            {selectedDayTasks.map((task) => {
              const taskId = task.id || task.name;
              const priorityKey = (task.priority || "medium").toLowerCase();
              return (
                <div
                  key={taskId}
                  className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-2 border bg-body-tertiary"
                >
                  <div className="d-flex align-items-center gap-2 min-w-0">
                    <button
                      type="button"
                      className="btn btn-link p-0 text-decoration-none d-flex align-items-center"
                      onClick={() => {
                        if (!task.completed) playCompleteSound();
                        toggleItem(taskId);
                      }}
                      aria-label={`Toggle ${task.name}`}
                    >
                      {task.completed ? (
                        <RiCheckboxCircleFill size={19} className="text-success" />
                      ) : (
                        <RiCheckboxBlankCircleLine size={19} className="text-secondary" />
                      )}
                    </button>
                    <span
                      className={`small fw-medium text-truncate ${
                        task.completed ? "text-decoration-line-through text-muted" : ""
                      }`}
                    >
                      {task.name}
                    </span>
                    <span
                      className={`badge ${
                        PRIORITY_DOT_CLASS[priorityKey] || "bg-secondary"
                      } text-uppercase`}
                      style={{ fontSize: "0.62rem" }}
                    >
                      {priorityKey}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-danger p-0 flex-shrink-0"
                    onClick={() => handleDelete(taskId)}
                    aria-label={`Delete ${task.name}`}
                  >
                    <RiDeleteBin5Line size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default CalendarView;
