import styles from "./welcomemess.module.css";
import { useTodo } from "../store/todo-context";
import { RiSparklingLine, RiInboxLine, RiCheckboxCircleLine } from "react-icons/ri";

const Welcomemess = ({ todoitems: propItems, hasActiveFilters = false, onResetFilters }) => {
  const context = useTodo();
  const nonTrashed = context.todoItems.filter((t) => !t.trashed);
  const items = propItems !== undefined ? propItems : nonTrashed;
  const totalStoreTasks = nonTrashed.length;
  const activeStoreTasks = nonTrashed.filter((t) => !t.completed).length;

  if (items.length > 0) return null;

  // Case 1: Total tasks is 0
  if (totalStoreTasks === 0) {
    return (
      <div className={styles.emptyContainer}>
        <div className={styles.emptyIcon}>
          <RiInboxLine size={48} />
        </div>
        <h4 className={styles.emptyTitle}>Your list is empty</h4>
        <p className={styles.emptyText}>
          Type what you want to do in the box above and click <strong>Add Task</strong>.
        </p>
      </div>
    );
  }

  // Case 2: All tasks completed!
  if (activeStoreTasks === 0 && !hasActiveFilters) {
    return (
      <div className={styles.celebrationContainer}>
        <div className={styles.celebrationIcon}>
          <RiSparklingLine size={44} />
        </div>
        <h4 className={styles.celebrationTitle}>Everything is done!</h4>
        <p className={styles.celebrationSubtitle}>
          Nice work! You finished every task on your list. Add a new one anytime above.
        </p>
      </div>
    );
  }

  // Case 3: Filter/search resulted in 0 items
  return (
    <div className={styles.emptyContainer}>
      <div className={styles.emptyIcon}>
        <RiCheckboxCircleLine size={44} />
      </div>
      <h5 className={styles.emptyTitle}>No tasks found here</h5>
      <p className={styles.emptyText}>Try clearing your search or choosing another tab above.</p>
      {hasActiveFilters && onResetFilters && (
        <button
          type="button"
          className="btn btn-sm btn-primary rounded-pill px-3 mt-3"
          onClick={onResetFilters}
        >
          Show all tasks
        </button>
      )}
    </div>
  );
};

export default Welcomemess;
