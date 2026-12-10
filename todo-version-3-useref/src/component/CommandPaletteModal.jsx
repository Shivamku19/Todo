import { useState, useEffect, useRef } from "react";
import {
  RiCommandLine,
  RiSearchLine,
  RiCornerDownLeftLine,
} from "react-icons/ri";

function CommandPaletteModal({ isOpen, onClose, commands = [] }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();
  const filteredCommands = trimmed
    ? commands.filter(
        (cmd) =>
          cmd.label.toLowerCase().includes(trimmed) ||
          (cmd.category && cmd.category.toLowerCase().includes(trimmed))
      )
    : commands;

  const clampedIndex =
    filteredCommands.length > 0 ? Math.min(activeIndex, filteredCommands.length - 1) : 0;

  const executeCommand = (cmd) => {
    if (!cmd) return;
    onClose();
    if (typeof cmd.action === "function") {
      cmd.action();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filteredCommands.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filteredCommands.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filteredCommands.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      executeCommand(filteredCommands[clampedIndex]);
    }
  };

  return (
    <div
      className="modal show d-block"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)", zIndex: 1075 }}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg overflow-hidden">
          <div className="d-flex align-items-center px-3 py-2 border-bottom">
            <RiSearchLine size={18} className="text-muted me-2 flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              className="form-control border-0 shadow-none px-0"
              placeholder="Type a command or jump to..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              aria-label="Command palette search"
            />
            <kbd className="bg-body-secondary text-muted border px-2 py-0 rounded small ms-2">
              Esc
            </kbd>
          </div>

          <div
            className="list-group list-group-flush command-palette-list"
            style={{ maxHeight: "340px", overflowY: "auto" }}
          >
            {filteredCommands.length === 0 ? (
              <div className="p-4 text-center text-muted small">
                No matching commands for &ldquo;{query}&rdquo;
              </div>
            ) : (
              filteredCommands.map((cmd, idx) => {
                const isSelected = idx === clampedIndex;
                return (
                  <button
                    key={cmd.id}
                    type="button"
                    className={`list-group-item list-group-item-action d-flex align-items-center justify-content-between px-3 py-2 border-0 ${
                      isSelected ? "active" : ""
                    }`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => executeCommand(cmd)}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <RiCommandLine size={15} className={isSelected ? "text-white" : "text-primary"} />
                      <span className="small fw-medium">{cmd.label}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      {cmd.category && (
                        <span
                          className={`badge ${
                            isSelected ? "bg-light text-dark" : "bg-body-secondary text-muted"
                          }`}
                          style={{ fontSize: "0.68rem" }}
                        >
                          {cmd.category}
                        </span>
                      )}
                      {isSelected && <RiCornerDownLeftLine size={14} />}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CommandPaletteModal;
