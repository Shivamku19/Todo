import { RiSearchLine, RiCloseLine } from "react-icons/ri";

function SearchBar({ searchQuery, onSearchChange }) {
  return (
    <div className="search-bar-container">
      <div className="input-group input-group-sm">
        <span className="input-group-text bg-body-tertiary border-0 text-muted">
          <RiSearchLine size={16} />
        </span>
        <input
          type="text"
          className="form-control bg-body-tertiary border-0 ps-0 shadow-none"
          placeholder="Search tasks... ( / )"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              if (searchQuery) onSearchChange("");
              e.currentTarget.blur();
            }
          }}
          aria-label="Search tasks"
        />
        {searchQuery && (
          <button
            className="btn btn-sm bg-body-tertiary border-0 text-muted"
            type="button"
            onClick={() => onSearchChange("")}
            title="Clear search"
          >
            <RiCloseLine size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchBar;
