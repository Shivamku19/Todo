import { useState, useRef, useEffect } from "react";
import {
  RiDeleteBin5Line,
  RiCheckboxCircleFill,
  RiCheckboxBlankCircleLine,
  RiEditLine,
  RiCheckLine,
  RiCloseLine,
  RiCalendarLine,
  RiListCheck2,
  RiAddLine,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiFileTextLine,
  RiStarLine,
  RiStarFill,
  RiFileCopyLine,
  RiTimerLine,
  RiPlayCircleLine,
  RiMore2Fill,
} from "react-icons/ri";
import { useTodo } from "../store/todo-context";
import ConfirmModal from "./ConfirmModal";
import PomodoroModal from "./PomodoroModal";
import HighlightText from "./HighlightText";
import { playCompleteSound, playPopSound } from "../utils/soundEffects";
import { getDueDateStatus } from "../utils/dateUtils";
import { PRIORITY_LEVELS, DEFAULT_CATEGORIES, RECURRENCE_OPTIONS, TASK_STATUS } from "../models/todo";

function Todoitem({
  item,
  todoname,
  tododate,
  ondeleteclk,
  ontoggleclk,
  onupdateclk,
  canMoveUp = false,
  canMoveDown = false,
  allowDrag = false,
  isDragging = false,
  isDragOver = false,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  selectedTag = null,
  onSelectTag,
  selectedCategory = null,
  onSelectCategory,
  isSelectionMode = false,
  isSelected = false,
  onToggleSelect,
  searchQuery = "",
}) {
  const {
    addSubtask,
    toggleSubtask,
    updateSubtask,
    deleteSubtask,
    clearCompletedSubtasks,
    togglePinItem,
    setTaskStatus,
    duplicateItem,
    moveItemUp,
    moveItemDown,
  } = useTodo();
  const targetIdentifier = item && item.id ? item.id : todoname;
  const isCompleted = Boolean(item && item.completed);
  const isInProgress = !isCompleted && item?.status === TASK_STATUS.IN_PROGRESS;

  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(todoname);
  const [editedDate, setEditedDate] = useState(tododate);
  const [editedTime, setEditedTime] = useState(item?.dueTime || "");
  const [editedPriority, setEditedPriority] = useState(item?.priority || PRIORITY_LEVELS.MEDIUM);
  const [editedCategory, setEditedCategory] = useState(item?.category || "General");
  const [editedRecurrence, setEditedRecurrence] = useState(item?.recurrence || RECURRENCE_OPTIONS.NONE);
  const [editedTags, setEditedTags] = useState(Array.isArray(item?.tags) ? item.tags : []);
  const [editedTagInput, setEditedTagInput] = useState("");
  const [editedDesc, setEditedDesc] = useState(item?.description || "");
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [editingSubtaskId, setEditingSubtaskId] = useState(null);
  const [editingSubtaskTitle, setEditingSubtaskTitle] = useState("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isPomodoroOpen, setIsPomodoroOpen] = useState(false);
  const [showCardMenu, setShowCardMenu] = useState(false);
  const cardMenuRef = useRef(null);

  useEffect(() => {
    if (!showCardMenu) return undefined;
    const handleOutside = (e) => {
      if (cardMenuRef.current && !cardMenuRef.current.contains(e.target)) {
        setShowCardMenu(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setShowCardMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showCardMenu]);

  const subtasks = Array.isArray(item?.subtasks) ? item.subtasks : [];
  const completedSubtasks = subtasks.filter((s) => s.completed).length;
  const totalSubtasks = subtasks.length;

  const dueStatus = getDueDateStatus(tododate, isCompleted, item?.dueTime);
  const PRIORITY_DISPLAY = {
    urgent: "Urgent",
    high: "Important",
    low: "Low priority",
  };
  const showPriorityBadge = item?.priority && item.priority.toLowerCase() !== PRIORITY_LEVELS.MEDIUM;
  const showCategoryBadge = item?.category && item.category !== "General";
  const hasMetadataBadges =
    isInProgress ||
    showPriorityBadge ||
    showCategoryBadge ||
    item?.pomodoros > 0 ||
    (item?.recurrence && item.recurrence !== RECURRENCE_OPTIONS.NONE) ||
    (Array.isArray(item?.tags) && item.tags.length > 0);

  const startEditing = () => {
    setEditedName(todoname);
    setEditedDate(tododate);
    setEditedTime(item?.dueTime || "");
    setEditedPriority(item?.priority || PRIORITY_LEVELS.MEDIUM);
    setEditedCategory(item?.category || "General");
    setEditedRecurrence(item?.recurrence || RECURRENCE_OPTIONS.NONE);
    setEditedTags(Array.isArray(item?.tags) ? item.tags : []);
    setEditedTagInput("");
    setEditedDesc(item?.description || "");
    setIsEditing(true);
  };

  const handleAddEditedTag = () => {
    const clean = editedTagInput.trim().replace(/^#/, "");
    if (clean && !editedTags.includes(clean)) {
      setEditedTags((prev) => [...prev, clean]);
      setEditedTagInput("");
    }
  };

  const handleRemoveEditedTag = (tagToRemove) => {
    setEditedTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSave = () => {
    const trimmed = editedName.trim();
    if (trimmed && onupdateclk) {
      onupdateclk(targetIdentifier, {
        name: trimmed,
        dueDate: editedDate,
        dueTime: editedTime,
        priority: editedPriority,
        category: editedCategory,
        recurrence: editedRecurrence,
        tags: editedTags,
        description: editedDesc.trim(),
      });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedName(todoname);
    setEditedDate(tododate);
    setEditedTime(item?.dueTime || "");
    setEditedPriority(item?.priority || PRIORITY_LEVELS.MEDIUM);
    setEditedCategory(item?.category || "General");
    setEditedRecurrence(item?.recurrence || RECURRENCE_OPTIONS.NONE);
    setEditedTags(Array.isArray(item?.tags) ? item.tags : []);
    setEditedTagInput("");
    setEditedDesc(item?.description || "");
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <div className="todo-item-card container my-2 p-3 rounded-3 border-primary" role="listitem">
        <div className="row g-2">
          <div className="col-12">
            <label className="small fw-medium text-secondary mb-1 d-block">Task</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              placeholder="What do you need to do?"
            />
          </div>
          <div className="col-6 col-md-4">
            <label className="small fw-medium text-secondary mb-1 d-block">Due date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={editedDate}
              onChange={(e) => setEditedDate(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Edit due date"
            />
          </div>
          <div className="col-6 col-md-4">
            <label className="small fw-medium text-secondary mb-1 d-block">Time (optional)</label>
            <input
              type="time"
              className="form-control form-control-sm"
              value={editedTime}
              onChange={(e) => setEditedTime(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Edit due time"
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="small fw-medium text-secondary mb-1 d-block">How important?</label>
            <select
              className="form-select form-select-sm"
              value={editedPriority}
              onChange={(e) => setEditedPriority(e.target.value)}
              aria-label="Edit importance"
            >
              <option value={PRIORITY_LEVELS.LOW}>Low</option>
              <option value={PRIORITY_LEVELS.MEDIUM}>Normal</option>
              <option value={PRIORITY_LEVELS.HIGH}>Important</option>
              <option value={PRIORITY_LEVELS.URGENT}>Urgent</option>
            </select>
          </div>
          <div className="col-6">
            <label className="small fw-medium text-secondary mb-1 d-block">Group</label>
            <select
              className="form-select form-select-sm"
              value={editedCategory}
              onChange={(e) => setEditedCategory(e.target.value)}
              aria-label="Edit group"
            >
              {DEFAULT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              {editedCategory && !DEFAULT_CATEGORIES.includes(editedCategory) && (
                <option value={editedCategory}>{editedCategory}</option>
              )}
            </select>
          </div>
          <div className="col-6">
            <label className="small fw-medium text-secondary mb-1 d-block">Repeat</label>
            <select
              className="form-select form-select-sm"
              value={editedRecurrence}
              onChange={(e) => setEditedRecurrence(e.target.value)}
              aria-label="Edit repeat frequency"
            >
              <option value={RECURRENCE_OPTIONS.NONE}>Does not repeat</option>
              <option value={RECURRENCE_OPTIONS.DAILY}>Every day</option>
              <option value={RECURRENCE_OPTIONS.WEEKLY}>Every week</option>
              <option value={RECURRENCE_OPTIONS.MONTHLY}>Every month</option>
            </select>
          </div>
          <div className="col-12">
            <label className="small fw-medium text-secondary mb-1 d-block">Notes (optional)</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={editedDesc}
              onChange={(e) => setEditedDesc(e.target.value)}
              placeholder="Add any extra notes..."
              onKeyDown={handleKeyDown}
            />
          </div>
          <div className="col-12 d-flex align-items-center justify-content-between gap-2 flex-wrap pt-1">
            <div className="d-flex align-items-center gap-1 flex-wrap">
              <div className="input-group input-group-sm" style={{ maxWidth: "210px" }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Add label..."
                  value={editedTagInput}
                  onChange={(e) => setEditedTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAddEditedTag();
                    } else if (e.key === "Escape") {
                      handleCancel();
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleAddEditedTag}
                  disabled={!editedTagInput.trim()}
                >
                  Add
                </button>
              </div>
              {editedTags.map((tag) => (
                <span
                  key={tag}
                  className="badge bg-secondary-subtle text-secondary border d-inline-flex align-items-center gap-1"
                >
                  {tag}
                  <button
                    type="button"
                    className="btn-close"
                    style={{ fontSize: "0.55rem" }}
                    onClick={() => handleRemoveEditedTag(tag)}
                    aria-label={`Remove label ${tag}`}
                  />
                </span>
              ))}
            </div>
            <div className="d-flex gap-2 ms-auto">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1 px-3"
                onClick={handleCancel}
              >
                <RiCloseLine size={15} />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1 px-3"
                onClick={handleSave}
              >
                <RiCheckLine size={15} />
                <span>Save</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`todo-item-card container my-2 p-3 rounded-3 ${isCompleted ? 'completed-item' : ''} ${item?.isPinned ? 'pinned-item' : ''} ${isDragging ? 'dragging-item' : ''} ${isDragOver ? 'drag-over-item' : ''} ${showCardMenu ? 'card-menu-open' : ''}`}
      role="listitem"
      draggable={allowDrag}
      onDragStart={allowDrag ? onDragStart : undefined}
      onDragOver={allowDrag ? onDragOver : undefined}
      onDragLeave={allowDrag ? onDragLeave : undefined}
      onDrop={allowDrag ? onDrop : undefined}
      onDragEnd={allowDrag ? onDragEnd : undefined}
    >
      <div className="row kg-row align-items-center g-2">
        <div className="col-auto d-flex align-items-center justify-content-center">
          {isSelectionMode && (
            <input
              type="checkbox"
              className="form-check-input me-2 mt-0"
              checked={isSelected}
              onChange={() => onToggleSelect && onToggleSelect()}
              aria-label={`Select ${todoname}`}
              style={{ cursor: "pointer" }}
            />
          )}
          <button
            type="button"
            className="btn btn-link p-0 text-decoration-none toggle-btn"
            onClick={() => {
              if (!isCompleted) playCompleteSound();
              if (ontoggleclk) ontoggleclk(targetIdentifier);
            }}
            aria-label={isCompleted ? "Mark task as not finished" : "Mark task as finished"}
          >
            {isCompleted ? (
              <RiCheckboxCircleFill size={24} className="text-success" />
            ) : (
              <RiCheckboxBlankCircleLine size={24} className="text-muted" />
            )}
          </button>
        </div>
        <div className="col" style={{ minWidth: 0 }}>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className={`btn btn-link p-0 text-decoration-none star-btn flex-shrink-0 ${
                item?.isPinned ? "star-is-pinned" : ""
              }`}
              onClick={() => togglePinItem && togglePinItem(targetIdentifier)}
              title={item?.isPinned ? "Unstar task" : "Star to keep at top"}
              aria-label={item?.isPinned ? "Unstar task" : "Star to keep at top"}
            >
              {item?.isPinned ? (
                <RiStarFill size={16} className="text-warning" />
              ) : (
                <RiStarLine size={16} className="text-muted star-unpinned" />
              )}
            </button>
            <span
              className={`fw-medium ${isCompleted ? 'text-decoration-line-through text-muted' : ''}`}
              style={{ fontSize: "1rem", wordBreak: "break-word" }}
            >
              <HighlightText text={todoname} query={searchQuery} />
            </span>
          </div>
          {hasMetadataBadges && (
            <div className="d-flex align-items-center gap-1 mt-1 flex-wrap">
              {isInProgress && (
                <span className="badge bg-primary-subtle text-primary border border-primary-subtle fw-medium">
                  Working on it
                </span>
              )}
              {showPriorityBadge && (
                <span className={`priority-badge priority-${item.priority.toLowerCase()}`}>
                  {PRIORITY_DISPLAY[item.priority.toLowerCase()] || item.priority}
                </span>
              )}
              {showCategoryBadge && (
                <button
                  type="button"
                  className={`category-tag category-${item.category.toLowerCase()} border-0 ${
                    selectedCategory === item.category ? "ring-active" : ""
                  }`}
                  style={{ cursor: onSelectCategory ? "pointer" : "default" }}
                  onClick={() => onSelectCategory && onSelectCategory(item.category)}
                  title={onSelectCategory ? `Show only ${item.category}` : undefined}
                >
                  {item.category}
                </button>
              )}
              {item?.pomodoros > 0 && (
                <span className="badge bg-danger-subtle text-danger border border-danger-subtle small fw-normal" title={`${item.pomodoros} focus sessions finished`}>
                  {item.pomodoros} focus
                </span>
              )}
              {item?.recurrence && item.recurrence !== RECURRENCE_OPTIONS.NONE && (
                <span
                  className="badge bg-info-subtle text-info-emphasis border small fw-normal text-capitalize"
                  title={`Repeats ${item.recurrence}`}
                >
                  Repeats {item.recurrence}
                </span>
              )}
              {Array.isArray(item?.tags) &&
                item.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className={`badge border small fw-normal ${
                      selectedTag === tag
                        ? "bg-primary text-white border-primary"
                        : "bg-body-secondary text-body-secondary"
                    }`}
                    style={{ cursor: onSelectTag ? "pointer" : "default" }}
                    onClick={() => onSelectTag && onSelectTag(tag)}
                    title={onSelectTag ? `Show only ${tag}` : undefined}
                  >
                    {tag}
                  </button>
                ))}
            </div>
          )}
        </div>
        {dueStatus && (
          <div className="col-12 col-md-auto small">
            <span
              className={`due-date-pill ${
                dueStatus.type === "overdue"
                  ? "due-overdue"
                  : dueStatus.type === "today"
                  ? "due-today"
                  : "text-muted"
              }`}
            >
              <RiCalendarLine size={13} className="me-1 align-text-bottom" />
              {dueStatus.text}
            </span>
          </div>
        )}
        <div className="col-auto ms-auto d-flex align-items-center justify-content-end gap-1 todo-card-actions">
          {(totalSubtasks > 0 || showSubtasks) && (
            <button
              type="button"
              className={`btn btn-sm d-inline-flex align-items-center justify-content-center px-2 py-1 rounded-pill ${
                showSubtasks ? "btn-primary text-white" : "btn-outline-secondary"
              }`}
              onClick={() => setShowSubtasks(!showSubtasks)}
              aria-label="Show or hide checklist steps"
              title={`${completedSubtasks} of ${totalSubtasks} steps done`}
            >
              <RiListCheck2 size={15} />
              <span className="ms-1 small">{completedSubtasks}/{totalSubtasks}</span>
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-link text-secondary p-1 card-action-btn"
            onClick={startEditing}
            aria-label={`Edit ${todoname}`}
            title="Edit"
          >
            <RiEditLine size={16} />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-link text-danger p-1 card-action-btn"
            onClick={() => setIsDeleteModalOpen(true)}
            aria-label={`Delete ${todoname}`}
            title="Delete"
          >
            <RiDeleteBin5Line size={16} />
          </button>
          <div className="position-relative" ref={cardMenuRef}>
            <button
              type="button"
              className="btn btn-sm btn-link text-secondary p-1 card-action-btn"
              onClick={() => setShowCardMenu((prev) => !prev)}
              aria-label={`More options for ${todoname}`}
              aria-expanded={showCardMenu}
              title="More options"
            >
              <RiMore2Fill size={16} />
            </button>
            {showCardMenu && (
              <div
                className="dropdown-menu show dropdown-menu-end shadow p-1"
                style={{ minWidth: "195px", position: "absolute", right: 0, top: "100%", zIndex: 1030 }}
              >
                <button
                  type="button"
                  className="dropdown-item rounded d-flex align-items-center gap-2 small py-1"
                  onClick={() => {
                    setShowSubtasks((prev) => !prev);
                    setShowCardMenu(false);
                  }}
                >
                  <RiListCheck2 size={15} />
                  <span>{showSubtasks ? "Hide steps" : "Add checklist steps"}</span>
                </button>
                {!isCompleted && setTaskStatus && (
                  <button
                    type="button"
                    className="dropdown-item rounded d-flex align-items-center gap-2 small py-1"
                    onClick={() => {
                      setTaskStatus(
                        targetIdentifier,
                        isInProgress ? TASK_STATUS.TODO : TASK_STATUS.IN_PROGRESS
                      );
                      setShowCardMenu(false);
                    }}
                  >
                    <RiPlayCircleLine size={15} className="text-primary" />
                    <span>{isInProgress ? "Back to To Do" : "Mark as working on it"}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="dropdown-item rounded d-flex align-items-center gap-2 small py-1"
                  onClick={() => {
                    setIsPomodoroOpen(true);
                    setShowCardMenu(false);
                  }}
                >
                  <RiTimerLine size={15} className="text-danger" />
                  <span>Start focus timer</span>
                </button>
                <button
                  type="button"
                  className="dropdown-item rounded d-flex align-items-center gap-2 small py-1"
                  onClick={() => {
                    if (duplicateItem) duplicateItem(targetIdentifier);
                    setShowCardMenu(false);
                  }}
                >
                  <RiFileCopyLine size={15} />
                  <span>Make a copy</span>
                </button>
                {(canMoveUp || canMoveDown) && <div className="dropdown-divider my-1" />}
                {canMoveUp && (
                  <button
                    type="button"
                    className="dropdown-item rounded d-flex align-items-center gap-2 small py-1"
                    onClick={() => {
                      if (moveItemUp) moveItemUp(targetIdentifier);
                      setShowCardMenu(false);
                    }}
                  >
                    <RiArrowUpSLine size={15} />
                    <span>Move up</span>
                  </button>
                )}
                {canMoveDown && (
                  <button
                    type="button"
                    className="dropdown-item rounded d-flex align-items-center gap-2 small py-1"
                    onClick={() => {
                      if (moveItemDown) moveItemDown(targetIdentifier);
                      setShowCardMenu(false);
                    }}
                  >
                    <RiArrowDownSLine size={15} />
                    <span>Move down</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {item?.description && (
        <div className="todo-item-desc small text-muted mt-2 pt-2 border-top d-flex align-items-start gap-1">
          <RiFileTextLine size={15} className="mt-1 flex-shrink-0 text-primary" />
          <span className="text-break">{item.description}</span>
        </div>
      )}

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Move to Deleted?"
        message={`Do you want to remove "${todoname}" from your list?`}
        confirmText="Delete"
        confirmVariant="danger"
        onConfirm={() => {
          ondeleteclk(targetIdentifier);
          setIsDeleteModalOpen(false);
        }}
        onCancel={() => setIsDeleteModalOpen(false)}
      />

      <PomodoroModal
        isOpen={isPomodoroOpen}
        onClose={() => setIsPomodoroOpen(false)}
        task={item}
      />

      {showSubtasks && (
        <div className="subtasks-container border-top pt-2 mt-2">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <span className="small fw-semibold text-secondary">
              Steps ({completedSubtasks}/{totalSubtasks})
            </span>
            <div className="d-flex align-items-center gap-2">
              {completedSubtasks > 0 && (
                <button
                  type="button"
                  className="btn btn-link btn-sm text-decoration-none text-danger p-0 small"
                  onClick={() => clearCompletedSubtasks && clearCompletedSubtasks(item.id)}
                >
                  Clear finished
                </button>
              )}
              {totalSubtasks > 0 && (
                <span className="small text-muted">
                  {Math.round((completedSubtasks / totalSubtasks) * 100)}%
                </span>
              )}
            </div>
          </div>
          {totalSubtasks > 0 && (
            <div className="progress mb-2" style={{ height: "4px" }}>
              <div
                className="progress-bar bg-success"
                role="progressbar"
                style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
              />
            </div>
          )}
          <div className="subtask-list d-flex flex-column gap-1 mb-2">
            {subtasks.map((sub) => (
              <div
                key={sub.id}
                className="d-flex align-items-center justify-content-between p-1 rounded bg-light"
              >
                {editingSubtaskId === sub.id ? (
                  <form
                    className="d-flex align-items-center gap-1 flex-grow-1"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (editingSubtaskTitle.trim() && updateSubtask) {
                        updateSubtask(item.id, sub.id, editingSubtaskTitle.trim());
                      }
                      setEditingSubtaskId(null);
                      setEditingSubtaskTitle("");
                    }}
                  >
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={editingSubtaskTitle}
                      onChange={(e) => setEditingSubtaskTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          setEditingSubtaskId(null);
                          setEditingSubtaskTitle("");
                        }
                      }}
                      autoFocus
                    />
                    <button type="submit" className="btn btn-sm btn-success p-1" title="Save subtask">
                      <RiCheckLine size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary p-1"
                      onClick={() => {
                        setEditingSubtaskId(null);
                        setEditingSubtaskTitle("");
                      }}
                      title="Cancel"
                    >
                      <RiCloseLine size={14} />
                    </button>
                  </form>
                ) : (
                  <>
                    <div
                      className="d-flex align-items-center gap-2 flex-grow-1"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        playPopSound();
                        if (toggleSubtask) toggleSubtask(item.id, sub.id);
                      }}
                    >
                      <input
                        type="checkbox"
                        className="form-check-input mt-0"
                        checked={Boolean(sub.completed)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => {
                          playPopSound();
                          if (toggleSubtask) toggleSubtask(item.id, sub.id);
                        }}
                        aria-label={sub.title}
                      />
                      <span
                        className={`small ${
                          sub.completed ? "text-decoration-line-through text-muted" : ""
                        }`}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setEditingSubtaskId(sub.id);
                          setEditingSubtaskTitle(sub.title);
                        }}
                      >
                        {sub.title}
                      </span>
                    </div>
                    <div className="d-flex align-items-center gap-1 ms-2">
                      <button
                        type="button"
                        className="btn btn-link text-secondary p-0"
                        onClick={() => {
                          setEditingSubtaskId(sub.id);
                          setEditingSubtaskTitle(sub.title);
                        }}
                        title="Edit subtask"
                        aria-label={`Edit subtask ${sub.title}`}
                      >
                        <RiEditLine size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-link text-danger p-0"
                        onClick={() => deleteSubtask && deleteSubtask(item.id, sub.id)}
                        title="Delete subtask"
                        aria-label={`Delete subtask ${sub.title}`}
                      >
                        <RiCloseLine size={16} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newSubtaskTitle.trim() && addSubtask) {
                addSubtask(item.id, newSubtaskTitle.trim());
                setNewSubtaskTitle("");
              }
            }}
            className="d-flex gap-1"
          >
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Add a step..."
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-sm btn-outline-primary d-inline-flex align-items-center px-2"
              disabled={!newSubtaskTitle.trim()}
            >
              <RiAddLine size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Todoitem;
