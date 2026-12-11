import { useState, useRef, useEffect } from "react";
import {
  RiDatabase2Line,
  RiBarChartBoxLine,
  RiPrinterLine,
  RiFilterOffLine,
  RiCheckboxMultipleLine,
  RiFilter3Line,
  RiMore2Fill,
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
    { key: "active", label: "Active", count: counts.active },
    { key: "today", label: "Today", count: counts.today || 0 },
    { key: "completed", label: "Done", count: counts.completed },
    ...((counts.overdue > 0 || currentFilter === "overdue")
      ? [{ key: "overdue", label: "Overdue", count: counts.overdue || 0, highlightDanger: true }]
      : []),
    ...((counts.starred > 0 || currentFilter === "starred")
      ? [{ key: "starred", label: "Starred", count: counts.starred || 0 }]
      : []),
    ...((counts.trash > 0 || currentFilter === "trash")
      ? [{ key: "trash", label: "Trash", count: counts.trash || 0 }]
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
        <div className="d-flex gap-1 flex-wrap align-items-center" role="group" aria-label="Task status filters">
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

        <div className="d-flex align-items-center gap-1">
          <select
            className="form-select form-select-sm border-0 bg-body-tertiary"
            style={{ width: "auto" }}
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            title="Sort tasks"
            aria-label="Sort tasks"
          >
            <option value="default">Sort: Default</option>
            <option value="manual">Custom Order</option>
            <option value="newest">Newest</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
            <option value="name">A–Z</option>
          </select>

          <button
            type="button"
            className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
              showMoreFilters || secondaryFilterCount > 0 ? "btn-primary" : "filter-pill-inactive"
            }`}
            onClick={() => setShowMoreFilters((prev) => !prev)}
            title="Filter by priority, category, or tag"
            aria-expanded={showMoreFilters}
          >
            <RiFilter3Line size={15} />
            {secondaryFilterCount > 0 && (
              <span className="badge bg-white text-dark rounded-pill" style={{ fontSize: "0.65rem" }}>
                {secondaryFilterCount}
              </span>
            )}
          </button>

          <div className="position-relative" ref={menuRef}>
            <button
              type="button"
              className={`btn btn-sm d-inline-flex align-items-center ${
                isSelectionMode ? "btn-primary" : "filter-pill-inactive"
              }`}
              onClick={() => setShowActionsMenu((prev) => !prev)}
              title="More actions & tools"
              aria-label="More actions and tools"
              aria-expanded={showActionsMenu}
            >
              <RiMore2Fill size={16} />
            </button>

            {showActionsMenu && (
              <div
                className="dropdown-menu show dropdown-menu-end shadow-sm p-1"
                style={{ minWidth: "205px", position: "absolute", right: 0, top: "100%", zIndex: 1030 }}
              >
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
                    <span>{isSelectionMode ? "Exit Select Mode" : "Select Multiple"}</span>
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
                    <span>{allCompleted ? "Unmark All Done" : "Mark All Done"}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="dropdown-item rounded d-flex align-items-center gap-2 small py-2"
                  onClick={() => {
                    setIsStatsOpen(true);
                    setShowActionsMenu(false);
                  }}
                >
                  <RiBarChartBoxLine size={15} className="text-primary" />
                  <span>Insights & Analytics</span>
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
                  <span>Backup & Export</span>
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
                  <span>Print Checklist</span>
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
                    <span>Keyboard Shortcuts</span>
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
                    <span>Clear Completed</span>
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
                    <span>Clear All Tasks</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showMoreFilters && (
        <div className="mt-2 p-2 px-3 rounded-3 border bg-body-tertiary d-flex flex-column gap-2">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="small text-muted">Priority:</span>
            <select
              className="form-select form-select-sm"
              style={{ width: "auto" }}
              value={selectedPriority}
              onChange={(e) => onSelectPriority(e.target.value)}
              aria-label="Filter by priority"
            >
              <option value="all">All</option>
              {Object.entries(PRIORITY_LEVELS).map(([key, val]) => (
                <option key={val} value={val}>
                  {key.charAt(0) + key.slice(1).toLowerCase()}
                </option>
              ))}
            </select>

            {allCategories.length > 0 && (
              <>
                <span className="small text-muted ms-sm-2">Category:</span>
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
              <span className="small text-muted me-1">Tags:</span>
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
                    #{tag}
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
              <span>Reset filters</span>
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
        title="Clear Completed Tasks"
        message={`Are you sure you want to remove all ${counts.completed} completed tasks?`}
        confirmText="Clear Completed"
        confirmVariant="danger"
        onConfirm={() => {
          onClearCompleted();
          setIsClearModalOpen(false);
        }}
        onCancel={() => setIsClearModalOpen(false)}
      />
      <ConfirmModal
        isOpen={isClearAllModalOpen}
        title="Clear All Tasks"
        message={`Are you sure you want to permanently remove all ${counts.all} tasks? This action cannot be undone.`}
        confirmText="Clear All"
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
