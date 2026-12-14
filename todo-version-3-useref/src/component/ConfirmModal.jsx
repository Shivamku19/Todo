import { createPortal } from "react-dom";
import { RiAlertLine } from "react-icons/ri";
import { useEscapeKey } from "../hooks/useEscapeKey";

function ConfirmModal({
  isOpen,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  confirmVariant = "danger",
  onConfirm,
  onCancel,
}) {
  useEscapeKey(isOpen, onCancel);

  if (!isOpen) return null;

  const modalContent = (
    <div
      className="modal show d-block"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.45)", zIndex: 1060 }}
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget && onCancel) onCancel();
      }}
    >
      <div className="modal-dialog modal-dialog-centered modal-sm">
        <div className="modal-content border-0 shadow">
          <div className="modal-body text-center p-4">
            <div className="mb-3 text-warning">
              <RiAlertLine size={44} />
            </div>
            <h5 className="modal-title fw-bold mb-2">{title}</h5>
            <p className="text-muted small mb-4">{message}</p>
            <div className="d-flex gap-2 justify-content-center">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary px-3"
                onClick={onCancel}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`btn btn-sm btn-${confirmVariant} px-3`}
                onClick={onConfirm}
              >
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalContent, document.body) : modalContent;
}

export default ConfirmModal;
