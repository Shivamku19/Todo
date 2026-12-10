import { useState } from "react";
import {
  RiDatabase2Line,
  RiBarChartBoxLine,
  RiPrinterLine,
  RiFilterOffLine,
  RiCheckboxMultipleLine,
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
}) {
  const { todoItems } = useTodo();
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);

  const filters = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'completed', label: 'Completed', count: counts.completed },
    { key: 'starred', label: 'Starred', count: counts.starred || 0 },
    { key: 'today', label: 'Today', count: counts.today || 0 },
    { key: 'overdue', label: 'Overdue', count: counts.overdue || 0, highlightDanger: true },
    { key: 'trash', label: 'Trash', count: counts.trash || 0 },
  ];

  const allCompleted = counts.all > 0 && counts.all === counts.completed;

  return (
    <div className="task-filters-section my-3">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div className="d-flex gap-1 flex-wrap" role="group" aria-label="Task status filters">
          {filters.map((f) => {
            const isActive = currentFilter === f.key;
            const inactiveClass = f.highlightDanger && f.count > 0 ? 'btn-outline-danger' : 'btn-outline-secondary';
            const activeClass = f.highlightDanger ? 'btn-danger' : 'btn-primary';
            return (
              <button
                key={f.key}
                type="button"
                className={`btn btn-sm ${isActive ? activeClass : inactiveClass} d-inline-flex align-items-center gap-1`}
                onClick={() => onFilterChange(f.key)}
              >
                <span>{f.label}</span>
                <span className={`badge ${isActive ? 'bg-white text-dark' : f.highlightDanger && f.count > 0 ? 'bg-danger text-white' : 'bg-secondary text-white'} rounded-pill`}>
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <select
            className="form-select form-select-sm"
            style={{ width: "auto" }}
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            title="Sort tasks"
          >
            <option value="default">Sort: Default</option>
            <option value="manual">Sort: Custom Order</option>
            <option value="newest">Sort: Newest First</option>
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="name">Sort: Name (A-Z)</option>
          </select>
          <select
            className="form-select form-select-sm"
            style={{ width: "auto" }}
            value={selectedPriority}
            onChange={(e) => onSelectPriority(e.target.value)}
            title="Filter by priority"
            aria-label="Filter by priority"
          >
            <option value="all">Priority: All</option>
            {Object.entries(PRIORITY_LEVELS).map(([key, val]) => (
              <option key={val} value={val}>
                Priority: {key.charAt(0) + key.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
          {counts.all > 0 && onToggleSelectionMode && (
            <button
              type="button"
              className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
                isSelectionMode ? "btn-primary" : "btn-outline-secondary"
              }`}
              onClick={onToggleSelectionMode}
              title="Toggle multi-select mode"
            >
              <RiCheckboxMultipleLine size={15} />
              <span>Select</span>
            </button>
          )}
          {counts.all > 0 && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={onToggleAll}
              title="Toggle all tasks status"
            >
              {allCompleted ? 'Unmark all' : 'Mark all done'}
            </button>
          )}
          {counts.completed > 0 && (
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => setIsClearModalOpen(true)}
              title="Clear all completed tasks"
            >
              Clear completed
            </button>
          )}
          {counts.all > 0 && onClearAll && (
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => setIsClearAllModalOpen(true)}
              title="Remove all tasks"
            >
              Clear all
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
            onClick={() => setIsBackupOpen(true)}
            title="Backup & Restore tasks (JSON)"
          >
            <RiDatabase2Line size={15} />
            <span>Backup</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
            onClick={() => setIsStatsOpen(true)}
            title="Productivity Insights & Analytics"
          >
            <RiBarChartBoxLine size={15} />
            <span>Insights</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
            onClick={() => window.print()}
            title="Print or Export checklist to PDF"
          >
            <RiPrinterLine size={15} />
            <span>Print</span>
          </button>
        </div>
      </div>

      {allCategories.length > 0 && (
        <div className="d-flex align-items-center gap-1 flex-wrap mt-2 pt-2 border-top">
          <span className="small text-muted me-1">Category:</span>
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
          {selectedCategory && (
            <button
              type="button"
              className="btn btn-sm btn-link text-decoration-none py-0 px-1 text-danger small"
              onClick={() => onSelectCategory(null)}
            >
              Clear category
            </button>
          )}
        </div>
      )}

      {allTags.length > 0 && (
        <div className="d-flex align-items-center gap-1 flex-wrap mt-2 pt-2 border-top">
          <span className="small text-muted me-1">Filter by tag:</span>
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
          {selectedTag && (
            <button
              type="button"
              className="btn btn-sm btn-link text-decoration-none py-0 px-1 text-danger small"
              onClick={() => onSelectTag(null)}
            >
              Clear tag filter
            </button>
          )}
        </div>
      )}

      {hasActiveFilters && counts.all > 0 && (
        <div className="d-flex align-items-center justify-content-between gap-2 mt-2 pt-2 border-top small">
          <span className="text-muted">
            Showing <strong>{visibleCount}</strong> of <strong>{counts.all}</strong> tasks
          </span>
          {onResetFilters && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary py-0 px-2 d-inline-flex align-items-center gap-1"
              onClick={onResetFilters}
            >
              <RiFilterOffLine size={14} />
              <span>Reset all filters</span>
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
