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
        <h4 className={styles.emptyTitle}>No tasks yet</h4>
        <p className={styles.emptyText}>Add your first task above to get organized and stay on track!</p>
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
        <h4 className={styles.celebrationTitle}>All Caught Up! 🎉</h4>
        <p className={styles.celebrationSubtitle}>
          Awesome job! You have completed every task on your list. Enjoy your day!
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
      <h5 className={styles.emptyTitle}>No matching tasks</h5>
      <p className={styles.emptyText}>Try adjusting your search query, status filter, or tags.</p>
      {hasActiveFilters && onResetFilters && (
        <button
          type="button"
          className="btn btn-sm btn-outline-primary mt-2"
          onClick={onResetFilters}
        >
          Reset all filters
        </button>
      )}
    </div>
  );
};

export default Welcomemess;

