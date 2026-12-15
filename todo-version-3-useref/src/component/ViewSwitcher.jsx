import { RiListCheck, RiLayoutColumnLine, RiCalendarLine } from "react-icons/ri";

const VIEW_MODES = [
  { key: "list", label: "List", icon: RiListCheck },
  { key: "kanban", label: "Columns", icon: RiLayoutColumnLine },
  { key: "calendar", label: "Calendar", icon: RiCalendarLine },
];

function ViewSwitcher({ viewMode, onViewChange }) {
  return (
    <div
      className="view-switcher d-inline-flex p-1 rounded-3 bg-body-tertiary border"
      role="tablist"
      aria-label="Choose how to view tasks"
    >
      {VIEW_MODES.map((mode) => {
        const Icon = mode.icon;
        const isActive = viewMode === mode.key;
        return (
          <button
            key={mode.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`btn btn-sm border-0 rounded-2 d-inline-flex align-items-center gap-1 px-2 py-1 ${
              isActive ? "bg-body shadow-sm text-primary fw-medium" : "text-secondary"
            }`}
            onClick={() => onViewChange(mode.key)}
            title={`Show as ${mode.label.toLowerCase()}`}
          >
            <Icon size={15} />
            <span className="d-none d-sm-inline small">{mode.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default ViewSwitcher;
