import { RiSearchLine, RiCloseLine } from "react-icons/ri";

function SearchBar({ searchQuery, onSearchChange }) {
  return (
    <div className="search-bar-container my-3">
      <div className="input-group">
        <span className="input-group-text bg-body border-end-0 text-muted">
          <RiSearchLine size={18} />
        </span>
        <input
          type="text"
          className="form-control border-start-0 border-end-0 ps-0"
          placeholder="Search tasks by name, notes, category, or tags..."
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
        {searchQuery ? (
          <button
            className="btn btn-outline-secondary border-start-0 bg-body"
            type="button"
            onClick={() => onSearchChange("")}
            title="Clear search"
          >
            <RiCloseLine size={18} />
          </button>
        ) : (
          <span
            className="input-group-text bg-body border-start-0 text-muted"
            title="Press / to focus search"
          >
            <kbd className="bg-body-secondary text-body border px-1 rounded small">/</kbd>
          </span>
        )}
      </div>
    </div>
  );
}

export default SearchBar;
