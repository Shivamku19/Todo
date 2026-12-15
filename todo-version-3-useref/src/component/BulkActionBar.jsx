import { RiCheckDoubleLine, RiDeleteBin5Line, RiCloseLine } from "react-icons/ri";
import { PRIORITY_LEVELS } from "../models/todo";

function BulkActionBar({
  selectedCount,
  totalVisibleCount,
  onSelectAll,
  onDeselectAll,
  onBulkComplete,
  onBulkDelete,
  onBulkPriority,
  onExitSelection,
}) {
  const PRIORITY_OPTIONS = [
    { value: PRIORITY_LEVELS.LOW, label: "Low" },
    { value: PRIORITY_LEVELS.MEDIUM, label: "Normal" },
    { value: PRIORITY_LEVELS.HIGH, label: "Important" },
    { value: PRIORITY_LEVELS.URGENT, label: "Urgent" },
  ];

  return (
    <div
      className="bulk-action-bar d-flex align-items-center justify-content-between flex-wrap gap-2 p-2 px-3 rounded-3 border my-2"
      role="toolbar"
      aria-label="Actions for selected tasks"
    >
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <span className="fw-semibold small">
          {selectedCount} picked
        </span>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary py-0 px-2"
          onClick={selectedCount === totalVisibleCount && totalVisibleCount > 0 ? onDeselectAll : onSelectAll}
          disabled={totalVisibleCount === 0}
        >
          {selectedCount === totalVisibleCount && totalVisibleCount > 0 ? "Clear all" : "Pick all"}
        </button>
      </div>

      <div className="d-flex align-items-center gap-2 flex-wrap">
        <button
          type="button"
          className="btn btn-sm btn-success d-inline-flex align-items-center gap-1"
          disabled={selectedCount === 0}
          onClick={onBulkComplete}
        >
          <RiCheckDoubleLine size={15} />
          <span>Mark finished</span>
        </button>

        <select
          className="form-select form-select-sm"
          style={{ width: "auto" }}
          value=""
          disabled={selectedCount === 0}
          onChange={(e) => {
            if (e.target.value) {
              onBulkPriority(e.target.value);
            }
          }}
          aria-label="Change importance for picked tasks"
        >
          <option value="" disabled>
            Change importance...
          </option>
          {PRIORITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
          disabled={selectedCount === 0}
          onClick={onBulkDelete}
        >
          <RiDeleteBin5Line size={15} />
          <span>Delete</span>
        </button>

        <button
          type="button"
          className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
          onClick={onExitSelection}
          title="Stop picking multiple tasks"
        >
          <RiCloseLine size={15} />
          <span>Cancel</span>
        </button>
      </div>
    </div>
  );
}

export default BulkActionBar;
