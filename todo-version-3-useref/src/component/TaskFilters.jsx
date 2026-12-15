import { useState, useRef, useEffect } from "react";
import {
  RiDatabase2Line,
  RiBarChartBoxLine,
  RiPrinterLine,
  RiFilterOffLine,
  RiCheckboxMultipleLine,
  RiFilter3Line,
  RiArrowDownSLine,
  RiCheckDoubleLine,
  RiDeleteBin6Line,
  RiDeleteBin2Line,
  RiKeyboardLine,
} from "react-icons/ri";
import DataBackupModal from "./DataBackupModal";
import ConfirmModal from "./ConfirmModal";
import ProductivityStatsModal from "./ProductivityStatsModal";
import { useTodo } from "../store/todo-context";
import { PRIORITY_LEVELS } from "../models/todo";

function TaskFilters({
  currentFilter,
  onFilterChange,
  counts,
  visibleCount = 0,
  hasActiveFilters = false,
  onResetFilters,
  onClearCompleted,
  onClearAll,
  onToggleAll,
  sortBy,
  onSortChange,
  allTags = [],
  selectedTag = null,
  onSelectTag = () => {},
  allCategories = [],
  selectedCategory = null,
  onSelectCategory = () => {},
  selectedPriority = "all",
  onSelectPriority = () => {},
  isSelectionMode = false,
  onToggleSelectionMode,
  onOpenShortcuts,
}) {
  const { todoItems } = useTodo();
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!showActionsMenu) return undefined;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowActionsMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showActionsMenu]);

  const filters = [
    { key: "all", label: "All", count: counts.all },
    { key: "active", label: "To Do", count: counts.active },
    { key: "today", label: "Today", count: counts.today || 0 },
    { key: "completed", label: "Finished", count: counts.completed },
    ...((counts.overdue > 0 || currentFilter === "overdue")
      ? [{ key: "overdue", label: "Overdue", count: counts.overdue || 0, highlightDanger: true }]
      : []),
    ...((counts.starred > 0 || currentFilter === "starred")
      ? [{ key: "starred", label: "Starred", count: counts.starred || 0 }]
      : []),
    ...((counts.trash > 0 || currentFilter === "trash")
      ? [{ key: "trash", label: "Deleted", count: counts.trash || 0 }]
      : []),
  ];

  const allCompleted = counts.all > 0 && counts.all === counts.completed;
  const secondaryFilterCount =
    (selectedPriority !== "all" ? 1 : 0) +
    (selectedCategory ? 1 : 0) +
    (selectedTag ? 1 : 0);

  return (
    <div className="task-filters-section my-2">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div className="d-flex gap-1 flex-wrap align-items-center" role="group" aria-label="Show tasks">
          {filters.map((f) => {
            const isActive = currentFilter === f.key;
            const btnClass = isActive
              ? f.highlightDanger
                ? "btn-danger"
                : "btn-primary"
              : f.highlightDanger
                ? "btn-outline-danger"
                : "filter-pill-inactive";
            return (
              <button
                key={f.key}
                type="button"
                className={`btn btn-sm rounded-pill px-3 py-1 filter-pill-btn ${btnClass} d-inline-flex align-items-center gap-1`}
                onClick={() => onFilterChange(f.key)}
              >
                <span>{f.label}</span>
                {f.count > 0 && (
                  <span className="opacity-75" style={{ fontSize: "0.75rem" }}>
                    {f.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select form-select-sm border bg-body"
            style={{ width: "auto" }}
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            title="Order tasks by"
            aria-label="Order tasks by"
          >
            <option value="default">Order: Default</option>
            <option value="manual">Custom order</option>
            <option value="newest">Newest first</option>
            <option value="dueDate">Due soonest</option>
            <option value="priority">Most important</option>
            <option value="name">A to Z</option>
          </select>

          <div className="position-relative" ref={menuRef}>
            <button
              type="button"
              className={`btn btn-sm d-inline-flex align-items-center gap-1 rounded-pill px-3 py-1 ${
                isSelectionMode || showMoreFilters || secondaryFilterCount > 0
                  ? "btn-primary"
                  : "btn-outline-secondary"
              }`}
              onClick={() => setShowActionsMenu((prev) => !prev)}
              title="More options"
              aria-label="More options"
              aria-expanded={showActionsMenu}
            >
              <span>More</span>
              {secondaryFilterCount > 0 && (
                <span className="badge bg-white text-dark rounded-pill" style={{ fontSize: "0.65rem" }}>
                  {secondaryFilterCount}
                </span>
              )}
              <RiArrowDownSLine size={14} />
            </button>

            {showActionsMenu && (
              <div
                className="dropdown-menu show dropdown-menu-end shadow p-1 mt-1"
                style={{ minWidth: "230px", position: "absolute", right: 0, top: "100%", zIndex: 1030 }}
              >
                <button
                  type="button"
                  className="dropdown-item rounded d-flex align-items-center justify-content-between gap-2 small py-2"
                  onClick={() => {
                    setShowMoreFilters((prev) => !prev);
                    setShowActionsMenu(false);
                  }}
                >
                  <span className="d-flex align-items-center gap-2">
                    <RiFilter3Line size={15} />
                    <span>{showMoreFilters ? "Hide extra filters" : "Filter by group or importance"}</span>
                  </span>
                </button>
                {counts.all > 0 && onToggleSelectionMode && (
                  <button
                    type="button"
                    className="dropdown-item rounded d-flex align-items-center gap-2 small py-2"
                    onClick={() => {
                      onToggleSelectionMode();
                      setShowActionsMenu(false);
                    }}
                  >
                    <RiCheckboxMultipleLine size={15} />
                    <span>{isSelectionMode ? "Stop picking multiple" : "Pick multiple tasks"}</span>
                  </button>
                )}
                {counts.all > 0 && (
                  <button
                    type="button"
                    className="dropdown-item rounded d-flex align-items-center gap-2 small py-2"
                    onClick={() => {
                      onToggleAll();
                      setShowActionsMenu(false);
                    }}
                  >
                    <RiCheckDoubleLine size={15} />
                    <span>{allCompleted ? "Mark all unfinished" : "Mark all finished"}</span>
                  </button>
                )}
                <div className="dropdown-divider my-1" />
                <button
                  type="button"
                  className="dropdown-item rounded d-flex align-items-center gap-2 small py-2"
                  onClick={() => {
                    setIsStatsOpen(true);
                    setShowActionsMenu(false);
                  }}
                >
                  <RiBarChartBoxLine size={15} className="text-primary" />
                  <span>Progress summary</span>
                </button>
                <button
                  type="button"
                  className="dropdown-item rounded d-flex align-items-center gap-2 small py-2"
                  onClick={() => {
                    setIsBackupOpen(true);
                    setShowActionsMenu(false);
                  }}
                >
                  <RiDatabase2Line size={15} />
                  <span>Save or load backup</span>
                </button>
                <button
                  type="button"
                  className="dropdown-item rounded d-flex align-items-center gap-2 small py-2"
                  onClick={() => {
                    setShowActionsMenu(false);
                    window.print();
                  }}
                >
                  <RiPrinterLine size={15} />
                  <span>Print list</span>
                </button>
                {onOpenShortcuts && (
                  <button
                    type="button"
                    className="dropdown-item rounded d-flex align-items-center gap-2 small py-2"
                    onClick={() => {
                      setShowActionsMenu(false);
                      onOpenShortcuts();
                    }}
                  >
                    <RiKeyboardLine size={15} />
                    <span>Keyboard help</span>
                  </button>
                )}
                {(counts.completed > 0 || (counts.all > 0 && onClearAll)) && (
                  <div className="dropdown-divider my-1" />
                )}
                {counts.completed > 0 && (
                  <button
                    type="button"
                    className="dropdown-item rounded d-flex align-items-center gap-2 small py-2 text-danger"
                    onClick={() => {
                      setIsClearModalOpen(true);
                      setShowActionsMenu(false);
                    }}
                  >
                    <RiDeleteBin6Line size={15} />
                    <span>Remove finished tasks</span>
                  </button>
                )}
                {counts.all > 0 && onClearAll && (
                  <button
                    type="button"
                    className="dropdown-item rounded d-flex align-items-center gap-2 small py-2 text-danger"
                    onClick={() => {
                      setIsClearAllModalOpen(true);
                      setShowActionsMenu(false);
                    }}
                  >
                    <RiDeleteBin2Line size={15} />
                    <span>Delete all tasks</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showMoreFilters && (
        <div className="mt-2 p-3 rounded-3 border bg-body d-flex flex-column gap-2">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="small fw-medium text-secondary">Importance:</span>
            <select
              className="form-select form-select-sm"
              style={{ width: "auto" }}
              value={selectedPriority}
              onChange={(e) => onSelectPriority(e.target.value)}
              aria-label="Filter by importance"
            >
              <option value="all">Any</option>
              <option value={PRIORITY_LEVELS.LOW}>Low</option>
              <option value={PRIORITY_LEVELS.MEDIUM}>Normal</option>
              <option value={PRIORITY_LEVELS.HIGH}>Important</option>
              <option value={PRIORITY_LEVELS.URGENT}>Urgent</option>
            </select>

            {allCategories.length > 0 && (
              <>
                <span className="small fw-medium text-secondary ms-sm-2">Group:</span>
                {allCategories.map((cat) => {
                  const isCatActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`btn btn-sm py-0 px-2 rounded-pill small ${
                        isCatActive ? "btn-primary text-white" : "btn-outline-secondary"
                      }`}
                      onClick={() => onSelectCategory(isCatActive ? null : cat)}
                    >
                      {cat}
                    </button>
                  );
                })}
              </>
            )}
          </div>

          {allTags.length > 0 && (
            <div className="d-flex align-items-center gap-1 flex-wrap">
              <span className="small fw-medium text-secondary me-1">Labels:</span>
              {allTags.map((tag) => {
                const isTagActive = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    className={`btn btn-sm py-0 px-2 rounded-pill small ${
                      isTagActive ? "btn-secondary text-white" : "btn-outline-secondary"
                    }`}
                    onClick={() => onSelectTag(isTagActive ? null : tag)}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {hasActiveFilters && counts.all > 0 && (
        <div className="d-flex align-items-center justify-content-between gap-2 mt-2 px-1 small">
          <span className="text-muted">
            Showing <strong>{visibleCount}</strong> of <strong>{counts.all}</strong> tasks
          </span>
          {onResetFilters && (
            <button
              type="button"
              className="btn btn-sm btn-link text-decoration-none py-0 px-1 d-inline-flex align-items-center gap-1"
              onClick={onResetFilters}
            >
              <RiFilterOffLine size={14} />
              <span>Show all tasks</span>
            </button>
          )}
        </div>
      )}

      <DataBackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
      />
      <ProductivityStatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        todoItems={todoItems.filter((t) => !t.trashed)}
      />
      <ConfirmModal
        isOpen={isClearModalOpen}
        title="Remove Finished Tasks?"
        message={`This will remove ${counts.completed} finished ${counts.completed === 1 ? "task" : "tasks"} from your list.`}
        confirmText="Remove Finished"
        confirmVariant="danger"
        onConfirm={() => {
          onClearCompleted();
          setIsClearModalOpen(false);
        }}
        onCancel={() => setIsClearModalOpen(false)}
      />
      <ConfirmModal
        isOpen={isClearAllModalOpen}
        title="Delete All Tasks?"
        message={`Are you sure you want to permanently remove all ${counts.all} tasks? This cannot be undone.`}
        confirmText="Delete All"
        confirmVariant="danger"
        onConfirm={() => {
          if (onClearAll) onClearAll();
          setIsClearAllModalOpen(false);
        }}
        onCancel={() => setIsClearAllModalOpen(false)}
      />
    </div>
  );
}

export default TaskFilters;
