import { useState } from "react";
import { RiDeleteBin5Line, RiRestartLine, RiDeleteBin2Line } from "react-icons/ri";
import ConfirmModal from "./ConfirmModal";
import { useTodo } from "../store/todo-context";

function TrashView({ trashedItems = [] }) {
  const { restoreFromTrash, deleteItem, emptyTrash } = useTodo();
  const [isEmptyModalOpen, setIsEmptyModalOpen] = useState(false);

  return (
    <div className="trash-view mt-3" role="region" aria-label="Trash">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <div>
          <h6 className="fw-bold mb-0">Trash</h6>
          <span className="text-muted small">
            Restore deleted tasks or permanently remove them
          </span>
        </div>
        {trashedItems.length > 0 && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
            onClick={() => setIsEmptyModalOpen(true)}
          >
            <RiDeleteBin2Line size={15} />
            <span>Empty Trash</span>
          </button>
        )}
      </div>

      {trashedItems.length === 0 ? (
        <div className="text-center py-5 border rounded-3 text-muted small">
          Trash is empty. Deleted tasks will appear here so you can restore them anytime.
        </div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {trashedItems.map((item) => {
            const itemId = item.id || item.name;
            return (
              <div
                key={itemId}
                className="todo-item-card d-flex align-items-center justify-content-between gap-2 p-2 px-3 rounded border"
              >
                <div className="min-w-0">
                  <div className="fw-medium small text-truncate">{item.name}</div>
                  <div className="d-flex align-items-center gap-2 text-muted" style={{ fontSize: "0.75rem" }}>
                    {item.category && <span>{item.category}</span>}
                    {item.dueDate && <span>Due: {item.dueDate}</span>}
                  </div>
                </div>
                <div className="d-flex align-items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-success d-inline-flex align-items-center gap-1"
                    onClick={() => restoreFromTrash(itemId)}
                    title="Restore task"
                  >
                    <RiRestartLine size={15} />
                    <span>Restore</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                    onClick={() => deleteItem(itemId)}
                    title="Delete permanently"
                    aria-label={`Permanently delete ${item.name}`}
                  >
                    <RiDeleteBin5Line size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={isEmptyModalOpen}
        title="Empty Trash"
        message={`Permanently delete all ${trashedItems.length} task${
          trashedItems.length === 1 ? "" : "s"
        } in Trash? This cannot be undone.`}
        confirmText="Empty Trash"
        confirmVariant="danger"
        onConfirm={() => {
          emptyTrash();
          setIsEmptyModalOpen(false);
        }}
        onCancel={() => setIsEmptyModalOpen(false)}
      />
    </div>
  );
}

export default TrashView;
