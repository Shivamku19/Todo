import { useState } from "react";
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiCalendarLine,
  RiDeleteBin5Line,
  RiDraggable,
  RiListCheck2,
  RiStarFill,
} from "react-icons/ri";
import { TASK_STATUS } from "../models/todo";
import { useTodo } from "../store/todo-context";
import { getDueDateStatus } from "../utils/dateUtils";
import { playCompleteSound } from "../utils/soundEffects";
import HighlightText from "./HighlightText";

const COLUMNS = [
  { key: TASK_STATUS.TODO, title: "To Do", accentClass: "kanban-col-todo" },
  { key: TASK_STATUS.IN_PROGRESS, title: "Working On", accentClass: "kanban-col-progress" },
  { key: TASK_STATUS.DONE, title: "Finished", accentClass: "kanban-col-done" },
];

const PRIORITY_LABELS = {
  urgent: "Urgent",
  high: "Important",
  medium: "Normal",
  low: "Low",
};

const PRIORITY_BADGE_MAP = {
  urgent: "bg-danger",
  high: "bg-warning text-dark",
  medium: "bg-info text-dark",
  low: "bg-secondary",
};

function getEffectiveStatus(item) {
  if (item.completed) return TASK_STATUS.DONE;
  if (item.status === TASK_STATUS.IN_PROGRESS) return TASK_STATUS.IN_PROGRESS;
  return TASK_STATUS.TODO;
}

function KanbanBoard({ todoitems = [], searchQuery = "" }) {
  const { setTaskStatus, softDeleteItem, deleteItem } = useTodo();
  const handleDelete = softDeleteItem || deleteItem;
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const handleMove = (item, targetStatus) => {
    const targetId = item.id || item.name;
    if (getEffectiveStatus(item) === targetStatus) return;
    if (targetStatus === TASK_STATUS.DONE && !item.completed) {
      playCompleteSound();
    }
    setTaskStatus(targetId, targetStatus);
  };

  const handleDragStart = (e, item) => {
    setDraggedTask(item);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", item.id || item.name);
  };

  const handleDragOverCol = (e, colKey) => {
    if (!draggedTask) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverCol !== colKey) {
      setDragOverCol(colKey);
    }
  };

  const handleDropCol = (e, colKey) => {
    e.preventDefault();
    if (draggedTask) {
      handleMove(draggedTask, colKey);
    }
    setDraggedTask(null);
    setDragOverCol(null);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDragOverCol(null);
  };

  return (
    <div className="kanban-board row g-3 mt-1" role="region" aria-label="Task columns">
      {COLUMNS.map((col, colIndex) => {
        const columnTasks = todoitems.filter((item) => getEffectiveStatus(item) === col.key);

        return (
          <div key={col.key} className="col-12 col-md-4">
            <div
              className={`kanban-column p-3 rounded-3 border h-100 ${col.accentClass} ${
                dragOverCol === col.key ? "kanban-column-drop-active" : ""
              }`}
              onDragOver={(e) => handleDragOverCol(e, col.key)}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setDragOverCol((prev) => (prev === col.key ? null : prev));
                }
              }}
              onDrop={(e) => handleDropCol(e, col.key)}
            >
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h6 className="fw-bold mb-0">{col.title}</h6>
                <span className="badge bg-secondary rounded-pill">{columnTasks.length}</span>
              </div>

              <div className="kanban-cards d-flex flex-column gap-2">
                {columnTasks.length === 0 ? (
                  <div className="kanban-empty-col text-muted small text-center py-4 rounded-2 border border-dashed">
                    No tasks here
                  </div>
                ) : (
                  columnTasks.map((item) => {
                    const itemId = item.id || item.name;
                    const dueStatus = getDueDateStatus(item.dueDate, item.completed, item.dueTime);
                    const subtasks = Array.isArray(item.subtasks) ? item.subtasks : [];
                    const completedSubtasks = subtasks.filter((s) => s.completed).length;
                    const priorityKey = (item.priority || "medium").toLowerCase();
                    const prevCol = colIndex > 0 ? COLUMNS[colIndex - 1] : null;
                    const nextCol = colIndex < COLUMNS.length - 1 ? COLUMNS[colIndex + 1] : null;

                    const isBeingDragged = draggedTask && (draggedTask.id || draggedTask.name) === itemId;

                    return (
                      <div
                        key={itemId}
                        draggable
                        onDragStart={(e) => handleDragStart(e, item)}
                        onDragEnd={handleDragEnd}
                        className={`kanban-card p-2 rounded-2 border shadow-sm ${
                          item.completed ? "opacity-75" : ""
                        } ${isBeingDragged ? "kanban-card-dragging" : ""}`}
                      >
                        <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                          <span
                            className={`fw-medium small d-flex align-items-start gap-1 ${
                              item.completed ? "text-decoration-line-through text-muted" : ""
                            }`}
                          >
                            <RiDraggable
                              size={14}
                              className="text-muted flex-shrink-0 mt-1"
                              style={{ cursor: "grab" }}
                              title="Drag to move column"
                            />
                            <span>
                              {item.isPinned && (
                                <RiStarFill size={13} className="text-warning me-1" title="Pinned" />
                              )}
                              <HighlightText text={item.name} query={searchQuery} />
                            </span>
                          </span>
                          <span
                            className={`badge ${
                              PRIORITY_BADGE_MAP[priorityKey] || "bg-secondary"
                            }`}
                            style={{ fontSize: "0.65rem" }}
                          >
                            {PRIORITY_LABELS[priorityKey] || priorityKey}
                          </span>
                        </div>

                        <div className="d-flex flex-wrap align-items-center gap-1 mb-2">
                          {item.category && (
                            <span
                              className="badge bg-primary-subtle text-primary border border-primary-subtle"
                              style={{ fontSize: "0.65rem" }}
                            >
                              {item.category}
                            </span>
                          )}
                          {dueStatus && (
                            <span
                              className={`badge d-inline-flex align-items-center gap-1 ${
                                dueStatus.type === "overdue"
                                  ? "bg-danger-subtle text-danger"
                                  : dueStatus.type === "today"
                                    ? "bg-warning-subtle text-dark"
                                    : "bg-body-secondary text-body"
                              }`}
                              style={{ fontSize: "0.65rem" }}
                            >
                              <RiCalendarLine size={11} />
                              {dueStatus.text}
                            </span>
                          )}
                          {subtasks.length > 0 && (
                            <span
                              className="badge bg-body-secondary text-body d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "0.65rem" }}
                            >
                              <RiListCheck2 size={11} />
                              {completedSubtasks}/{subtasks.length}
                            </span>
                          )}
                        </div>

                        <div className="d-flex align-items-center justify-content-between pt-1 border-top">
                          <div className="d-flex gap-1">
                            {prevCol && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary py-0 px-1"
                                onClick={() => handleMove(item, prevCol.key)}
                                title={`Move to ${prevCol.title}`}
                                aria-label={`Move ${item.name} to ${prevCol.title}`}
                              >
                                <RiArrowLeftLine size={13} />
                              </button>
                            )}
                            {nextCol && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary py-0 px-1"
                                onClick={() => handleMove(item, nextCol.key)}
                                title={`Move to ${nextCol.title}`}
                                aria-label={`Move ${item.name} to ${nextCol.title}`}
                              >
                                <RiArrowRightLine size={13} />
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            className="btn btn-sm btn-link text-danger p-0"
                            onClick={() => handleDelete(itemId)}
                            title="Delete task"
                            aria-label={`Delete ${item.name}`}
                          >
                            <RiDeleteBin5Line size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default KanbanBoard;
