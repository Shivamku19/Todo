import { RiListCheck, RiLayoutColumnLine, RiCalendarLine } from "react-icons/ri";

const VIEW_MODES = [
  { key: "list", label: "List", icon: RiListCheck },
  { key: "kanban", label: "Board", icon: RiLayoutColumnLine },
  { key: "calendar", label: "Calendar", icon: RiCalendarLine },
];

function ViewSwitcher({ viewMode, onViewChange }) {
  return (
    <div
      className="btn-group btn-group-sm view-switcher"
      role="tablist"
      aria-label="Task view modes"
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
            className={`btn d-inline-flex align-items-center gap-1 ${
              isActive ? "btn-primary" : "btn-outline-secondary"
            }`}
            onClick={() => onViewChange(mode.key)}
            title={`${mode.label} view`}
          >
            <Icon size={15} />
            <span>{mode.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default ViewSwitcher;
