import { useReducer, useEffect } from 'react';
import { todoReducer } from './todo-reducer';
import { TODO_ACTIONS } from './todo-action-types';
import { createTodoItem, PRIORITY_LEVELS, RECURRENCE_OPTIONS, TASK_STATUS } from '../models/todo';
import { useToast } from '../context/toast-context';
import { TodoItemsContext } from './todo-context';
import { getLocalDateString, getNextRecurrenceDate } from '../utils/dateUtils';

const STORAGE_KEY = 'todo_items_storage_v1';

const INITIAL_TODOS = [
  createTodoItem({
    name: 'Review project backlog and prioritize tasks',
    dueDate: getLocalDateString(),
    priority: PRIORITY_LEVELS.HIGH,
    category: 'Work',
    tags: ['React', 'Architecture'],
  }),
  createTodoItem({
    name: 'Buy organic milk and groceries',
    dueDate: getLocalDateString(new Date(Date.now() + 86400000)),
    priority: PRIORITY_LEVELS.LOW,
    category: 'Personal',
    tags: ['Shopping'],
  }),
];

const getInitialTodos = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to load tasks from localStorage:', err);
  }
  return INITIAL_TODOS;
};

export const TodoItemsContextProvider = ({ children }) => {
  const [todoItems, dispatch] = useReducer(todoReducer, undefined, getInitialTodos);
  const { showToast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todoItems));
    } catch (err) {
      console.error('Failed to persist tasks to localStorage:', err);
    }
  }, [todoItems]);

  const addNewItem = (itemData) => {
    dispatch({
      type: TODO_ACTIONS.ADD_ITEM,
      payload: itemData,
    });
    if (showToast) {
      showToast(`Task "${itemData.name}" added successfully!`, 'success');
    }
  };

  const restoreItem = (item, index) => {
    if (!item) return;
    dispatch({
      type: TODO_ACTIONS.RESTORE_ITEM,
      payload: { item, index },
    });
    if (showToast) {
      showToast(`Restored "${item.name}"`, 'success');
    }
  };

  const deleteItem = (idOrName) => {
    const targetId = typeof idOrName === 'string' ? idOrName : idOrName?.id || idOrName?.name;
    const itemIndex = todoItems.findIndex((it) => (it.id ? it.id === targetId : it.name === targetId));
    const targetItem = itemIndex !== -1 ? todoItems[itemIndex] : null;

    dispatch({
      type: TODO_ACTIONS.DELETE_ITEM,
      payload: typeof idOrName === 'string' ? { id: idOrName, name: idOrName } : idOrName,
    });

    if (showToast) {
      if (targetItem) {
        showToast(
          `Deleted "${targetItem.name}"`,
          'info',
          5000,
          {
            label: 'Undo',
            onClick: () => restoreItem(targetItem, itemIndex),
          }
        );
      } else {
        showToast('Task removed', 'info');
      }
    }
  };

  const restoreFromTrash = (idOrName) => {
    const targetId = typeof idOrName === 'string' ? idOrName : idOrName?.id || idOrName?.name;
    const targetItem = todoItems.find((it) => (it.id ? it.id === targetId : it.name === targetId));

    dispatch({
      type: TODO_ACTIONS.RESTORE_FROM_TRASH,
      payload: typeof idOrName === 'string' ? { id: idOrName, name: idOrName } : idOrName,
    });
    if (showToast && targetItem) {
      showToast(`Restored "${targetItem.name}" from Trash`, 'success');
    }
  };

  const softDeleteItem = (idOrName) => {
    const targetId = typeof idOrName === 'string' ? idOrName : idOrName?.id || idOrName?.name;
    const targetItem = todoItems.find((it) => (it.id ? it.id === targetId : it.name === targetId));

    dispatch({
      type: TODO_ACTIONS.SOFT_DELETE_ITEM,
      payload: typeof idOrName === 'string' ? { id: idOrName, name: idOrName } : idOrName,
    });

    if (showToast) {
      if (targetItem) {
        showToast(
          `Moved "${targetItem.name}" to Trash`,
          'info',
          5000,
          {
            label: 'Undo',
            onClick: () => restoreFromTrash(targetId),
          }
        );
      } else {
        showToast('Moved task to Trash', 'info');
      }
    }
  };

  const emptyTrash = () => {
    const trashedCount = todoItems.filter((it) => it.trashed).length;
    dispatch({ type: TODO_ACTIONS.EMPTY_TRASH });
    if (showToast) {
      showToast(
        trashedCount > 0
          ? `Permanently deleted ${trashedCount} trashed task${trashedCount === 1 ? '' : 's'}`
          : 'Trash emptied',
        'info'
      );
    }
  };

  const toggleItem = (idOrName) => {
    const targetId = typeof idOrName === 'string' ? idOrName : idOrName?.id || idOrName?.name;
    const targetItem = todoItems.find((it) => (it.id ? it.id === targetId : it.name === targetId));

    dispatch({
      type: TODO_ACTIONS.TOGGLE_ITEM,
      payload: typeof idOrName === 'string' ? { id: idOrName, name: idOrName } : idOrName,
    });

    if (
      showToast &&
      targetItem &&
      !targetItem.completed &&
      targetItem.recurrence &&
      targetItem.recurrence !== RECURRENCE_OPTIONS.NONE &&
      !targetItem.recurrenceSpawned
    ) {
      const nextDate = getNextRecurrenceDate(targetItem.dueDate, targetItem.recurrence);
      showToast(`Completed "${targetItem.name}" — next occurrence set for ${nextDate}`, 'info', 4000);
    }
  };

  const setTaskStatus = (idOrName, status) => {
    const targetId = typeof idOrName === 'string' ? idOrName : idOrName?.id || idOrName?.name;
    const targetItem = todoItems.find((it) => (it.id ? it.id === targetId : it.name === targetId));

    dispatch({
      type: TODO_ACTIONS.SET_TASK_STATUS,
      payload: typeof idOrName === 'string' ? { id: idOrName, name: idOrName, status } : { ...idOrName, status },
    });

    if (
      showToast &&
      status === TASK_STATUS.DONE &&
      targetItem &&
      !targetItem.completed &&
      targetItem.recurrence &&
      targetItem.recurrence !== RECURRENCE_OPTIONS.NONE &&
      !targetItem.recurrenceSpawned
    ) {
      const nextDate = getNextRecurrenceDate(targetItem.dueDate, targetItem.recurrence);
      showToast(`Completed "${targetItem.name}" — next occurrence set for ${nextDate}`, 'info', 4000);
    }
  };

  const togglePinItem = (idOrName) => {
    dispatch({
      type: TODO_ACTIONS.TOGGLE_PIN_ITEM,
      payload: typeof idOrName === 'string' ? { id: idOrName, name: idOrName } : idOrName,
    });
  };

  const moveItemUp = (idOrName) => {
    dispatch({
      type: TODO_ACTIONS.MOVE_ITEM_UP,
      payload: typeof idOrName === 'string' ? { id: idOrName, name: idOrName } : idOrName,
    });
  };

  const moveItemDown = (idOrName) => {
    dispatch({
      type: TODO_ACTIONS.MOVE_ITEM_DOWN,
      payload: typeof idOrName === 'string' ? { id: idOrName, name: idOrName } : idOrName,
    });
  };

  const reorderItems = (sourceId, targetId) => {
    dispatch({
      type: TODO_ACTIONS.REORDER_ITEMS,
      payload: { sourceId, targetId },
    });
  };

  const duplicateItem = (idOrName) => {
    dispatch({
      type: TODO_ACTIONS.DUPLICATE_ITEM,
      payload: typeof idOrName === 'string' ? { id: idOrName, name: idOrName } : idOrName,
    });
    if (showToast) {
      showToast('Task duplicated successfully!', 'success');
    }
  };

  const incrementPomodoro = (idOrName) => {
    dispatch({
      type: TODO_ACTIONS.INCREMENT_POMODORO,
      payload: typeof idOrName === 'string' ? { id: idOrName, name: idOrName } : idOrName,
    });
  };

  const updateItem = (id, updates) => {
    dispatch({
      type: TODO_ACTIONS.UPDATE_ITEM,
      payload: { id, updates },
    });
  };

  const clearAll = () => {
    const previousItems = [...todoItems];
    dispatch({ type: TODO_ACTIONS.CLEAR_ALL });
    if (showToast) {
      if (previousItems.length > 0) {
        showToast(
          `Cleared all ${previousItems.length} tasks`,
          'info',
          5000,
          {
            label: 'Undo',
            onClick: () => {
              dispatch({ type: TODO_ACTIONS.SET_ITEMS, payload: previousItems });
              showToast('Restored cleared tasks', 'success');
            },
          }
        );
      } else {
        showToast('All tasks cleared', 'info');
      }
    }
  };

  const clearCompleted = () => {
    const previousItems = [...todoItems];
    const removedCount = previousItems.filter((item) => item.completed).length;
    dispatch({ type: TODO_ACTIONS.CLEAR_COMPLETED });
    if (showToast) {
      if (removedCount > 0) {
        showToast(
          `Cleared ${removedCount} completed task${removedCount === 1 ? '' : 's'}`,
          'info',
          5000,
          {
            label: 'Undo',
            onClick: () => {
              dispatch({ type: TODO_ACTIONS.SET_ITEMS, payload: previousItems });
              showToast('Restored completed tasks', 'success');
            },
          }
        );
      } else {
        showToast('Completed tasks cleared', 'info');
      }
    }
  };

  const toggleAllCompleted = () => {
    dispatch({ type: TODO_ACTIONS.MARK_ALL_COMPLETED });
  };

  const bulkComplete = (ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return;
    dispatch({
      type: TODO_ACTIONS.BULK_COMPLETE,
      payload: { ids },
    });
    if (showToast) {
      showToast(`Completed ${ids.length} selected task${ids.length === 1 ? '' : 's'}`, 'success');
    }
  };

  const bulkDelete = (ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return;
    const previousItems = [...todoItems];
    dispatch({
      type: TODO_ACTIONS.BULK_DELETE,
      payload: { ids },
    });
    if (showToast) {
      showToast(
        `Deleted ${ids.length} selected task${ids.length === 1 ? '' : 's'}`,
        'info',
        5000,
        {
          label: 'Undo',
          onClick: () => {
            dispatch({ type: TODO_ACTIONS.SET_ITEMS, payload: previousItems });
            showToast('Restored deleted tasks', 'success');
          },
        }
      );
    }
  };

  const bulkUpdatePriority = (ids, priority) => {
    if (!Array.isArray(ids) || ids.length === 0) return;
    dispatch({
      type: TODO_ACTIONS.BULK_UPDATE_PRIORITY,
      payload: { ids, priority },
    });
    if (showToast) {
      showToast(`Updated priority for ${ids.length} task${ids.length === 1 ? '' : 's'}`, 'info');
    }
  };

  const addSubtask = (todoId, title) => {
    if (!title || !title.trim()) return;
    dispatch({
      type: TODO_ACTIONS.ADD_SUBTASK,
      payload: { todoId, title: title.trim() },
    });
  };

  const toggleSubtask = (todoId, subtaskId) => {
    dispatch({
      type: TODO_ACTIONS.TOGGLE_SUBTASK,
      payload: { todoId, subtaskId },
    });
  };

  const deleteSubtask = (todoId, subtaskId) => {
    dispatch({
      type: TODO_ACTIONS.DELETE_SUBTASK,
      payload: { todoId, subtaskId },
    });
  };

  const updateSubtask = (todoId, subtaskId, title) => {
    if (!title || !title.trim()) return;
    dispatch({
      type: TODO_ACTIONS.UPDATE_SUBTASK,
      payload: { todoId, subtaskId, title: title.trim() },
    });
  };

  const clearCompletedSubtasks = (todoId) => {
    dispatch({
      type: TODO_ACTIONS.CLEAR_COMPLETED_SUBTASKS,
      payload: { todoId },
    });
  };

  const importTodos = (importedList, replace = false) => {
    if (!Array.isArray(importedList)) return;
    const validItems = importedList
      .filter((item) => item && typeof item.name === 'string' && item.name.trim())
      .map((item) => createTodoItem(item));

    if (validItems.length === 0) {
      if (showToast) showToast('No valid tasks found in file', 'danger');
      return;
    }

    const merged = replace ? validItems : [...validItems, ...todoItems];
    dispatch({ type: TODO_ACTIONS.SET_ITEMS, payload: merged });
    if (showToast) {
      showToast(`Successfully imported ${validItems.length} tasks!`, 'success');
    }
  };

  return (
    <TodoItemsContext.Provider
      value={{
        todoItems,
        addNewItem,
        deleteItem,
        softDeleteItem,
        restoreFromTrash,
        emptyTrash,
        restoreItem,
        moveItemUp,
        moveItemDown,
        reorderItems,
        toggleItem,
        setTaskStatus,
        togglePinItem,
        duplicateItem,
        incrementPomodoro,
        updateItem,
        clearAll,
        clearCompleted,
        toggleAllCompleted,
        bulkComplete,
        bulkDelete,
        bulkUpdatePriority,
        addSubtask,
        toggleSubtask,
        updateSubtask,
        deleteSubtask,
        clearCompletedSubtasks,
        importTodos,
      }}
    >
      {children}
    </TodoItemsContext.Provider>
  );
};
