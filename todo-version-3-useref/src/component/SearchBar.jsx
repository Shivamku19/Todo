import { RiSearchLine, RiCloseLine } from "react-icons/ri";

function SearchBar({ searchQuery, onSearchChange }) {
  return (
    <div className="search-bar-container">
      <div className="input-group">
        <span className="input-group-text bg-body border border-end-0 text-muted rounded-start-3">
          <RiSearchLine size={16} />
        </span>
        <input
          type="text"
          className="form-control bg-body border border-start-0 ps-0 shadow-none rounded-end-3"
          placeholder="Find a task..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              if (searchQuery) onSearchChange("");
              e.currentTarget.blur();
            }
          }}
          aria-label="Find a task"
        />
        {searchQuery && (
          <button
            className="btn btn-outline-secondary border-start-0"
            type="button"
            onClick={() => onSearchChange("")}
            title="Clear search"
            aria-label="Clear search"
          >
            <RiCloseLine size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchBar;
