import { useState, useRef } from "react";
import { RiDownload2Line, RiUpload2Line, RiFileTextLine, RiFileExcel2Line } from "react-icons/ri";
import { useTodo } from "../store/todo-context";
import { useToast } from "../context/toast-context";
import { getLocalDateString } from "../utils/dateUtils";
import { convertTodosToCsv } from "../utils/exportUtils";
import { useEscapeKey } from "../hooks/useEscapeKey";

function triggerDownload(content, mimeType, filename) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function DataBackupModal({ isOpen, onClose }) {
  const { todoItems, importTodos } = useTodo();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);
  const [replaceExisting, setReplaceExisting] = useState(false);

  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  const handleExport = () => {
    try {
      const dataStr = JSON.stringify(todoItems, null, 2);
      const today = getLocalDateString();
      triggerDownload(dataStr, "application/json", `todo-backup-${today}.json`);
      if (showToast) showToast("Tasks exported as JSON successfully!", "success");
    } catch (err) {
      console.error("Export error:", err);
      if (showToast) showToast("Failed to export tasks", "danger");
    }
  };

  const handleExportCsv = () => {
    try {
      const csvStr = convertTodosToCsv(todoItems);
      const today = getLocalDateString();
      triggerDownload(csvStr, "text/csv;charset=utf-8;", `todo-tasks-${today}.csv`);
      if (showToast) showToast("Tasks exported as CSV successfully!", "success");
    } catch (err) {
      console.error("CSV export error:", err);
      if (showToast) showToast("Failed to export CSV", "danger");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result);
        if (!Array.isArray(parsed)) {
          throw new Error("Invalid file format. Expected a JSON array of tasks.");
        }
        importTodos(parsed, replaceExisting);
        onClose();
      } catch (err) {
        console.error("Import error:", err);
        if (showToast) showToast(`Import failed: ${err.message}`, "danger");
      }
    };
    reader.readAsText(file);
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div
      className="modal show d-block"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)", zIndex: 1050 }}
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow">
          <div className="modal-header">
            <h5 className="modal-title d-flex align-items-center gap-2">
              <RiFileTextLine className="text-primary" />
              Save or Load Your List
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            />
          </div>
          <div className="modal-body">
            <div className="mb-4">
              <h6 className="fw-semibold">Save a Copy</h6>
              <p className="text-muted small mb-2">
                Download your {todoItems.length} {todoItems.length === 1 ? "task" : "tasks"} as a backup file or spreadsheet.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary d-inline-flex align-items-center gap-2"
                  onClick={handleExport}
                  disabled={todoItems.length === 0}
                >
                  <RiDownload2Line size={18} />
                  <span>Save Backup File</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline-success d-inline-flex align-items-center gap-2"
                  onClick={handleExportCsv}
                  disabled={todoItems.length === 0}
                >
                  <RiFileExcel2Line size={18} />
                  <span>Download Spreadsheet</span>
                </button>
              </div>
            </div>

            <hr />

            <div className="mb-2">
              <h6 className="fw-semibold">Load a Backup</h6>
              <p className="text-muted small mb-2">
                Bring back tasks from a backup file you saved earlier.
              </p>
              <div className="form-check mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="replaceCheck"
                  checked={replaceExisting}
                  onChange={(e) => setReplaceExisting(e.target.checked)}
                />
                <label className="form-check-label small" htmlFor="replaceCheck">
                  Replace my current tasks (leave unchecked to add to them)
                </label>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                accept=".json"
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
              <button
                type="button"
                className="btn btn-outline-success d-inline-flex align-items-center gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <RiUpload2Line size={18} />
                <span>Choose Backup File</span>
              </button>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DataBackupModal;
