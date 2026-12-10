import { TODO_ACTIONS } from './todo-action-types.js';
import { createTodoItem, PRIORITY_LEVELS, RECURRENCE_OPTIONS, TASK_STATUS } from '../models/todo.js';
import { getNextRecurrenceDate } from '../utils/dateUtils.js';

function applyCompletionTransition(item, nextCompleted, nextStatus) {
  const isRecurring =
    item.recurrence &&
    item.recurrence !== RECURRENCE_OPTIONS.NONE &&
    Object.values(RECURRENCE_OPTIONS).includes(item.recurrence);

  if (nextCompleted && isRecurring && !item.recurrenceSpawned) {
    const nextDueDate = getNextRecurrenceDate(item.dueDate, item.recurrence);
    const nextSubtasks = Array.isArray(item.subtasks)
      ? item.subtasks.map((s) => ({
          ...s,
          id: 'sub_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
          completed: false,
        }))
      : [];
    const nextOccurrence = createTodoItem({
      name: item.name,
      description: item.description || '',
      dueDate: nextDueDate,
      dueTime: item.dueTime || '',
      priority: item.priority,
      category: item.category,
      tags: item.tags || [],
      subtasks: nextSubtasks,
      isPinned: item.isPinned,
      pomodoros: 0,
      recurrence: item.recurrence,
      status: TASK_STATUS.TODO,
    });
    return [
      nextOccurrence,
      {
        ...item,
        completed: true,
        status: TASK_STATUS.DONE,
        recurrenceSpawned: true,
        updatedAt: new Date().toISOString(),
      },
    ];
  }

  return [
    {
      ...item,
      completed: nextCompleted,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    },
  ];
}

/**
 * Pure Reducer for Todo Items
 * @param {Array} state - Current array of todo items
 * @param {Object} action - Action object containing type and payload
 * @returns {Array} New state array
 */
export function todoReducer(state, action) {
  switch (action.type) {
    case TODO_ACTIONS.ADD_ITEM: {
      const newItem = typeof action.payload === 'object' && action.payload.id
        ? action.payload
        : createTodoItem(action.payload);
      return [newItem, ...state];
    }

    case TODO_ACTIONS.DELETE_ITEM: {
      const targetId = action.payload.id || action.payload.name;
      return state.filter((item) => (item.id ? item.id !== targetId : item.name !== targetId));
    }

    case TODO_ACTIONS.SOFT_DELETE_ITEM: {
      const targetId = action.payload.id || action.payload.name;
      const now = new Date().toISOString();
      return state.map((item) => {
        const matches = item.id ? item.id === targetId : item.name === targetId;
        if (!matches) return item;
        return {
          ...item,
          trashed: true,
          trashedAt: now,
          updatedAt: now,
        };
      });
    }

    case TODO_ACTIONS.RESTORE_FROM_TRASH: {
      const targetId = action.payload.id || action.payload.name;
      const now = new Date().toISOString();
      return state.map((item) => {
        const matches = item.id ? item.id === targetId : item.name === targetId;
        if (!matches) return item;
        return {
          ...item,
          trashed: false,
          trashedAt: '',
          updatedAt: now,
        };
      });
    }

    case TODO_ACTIONS.EMPTY_TRASH: {
      return state.filter((item) => !item.trashed);
    }

    case TODO_ACTIONS.RESTORE_ITEM: {
      const { item, index } = action.payload;
      if (!item) return state;
      const newState = [...state];
      if (typeof index === 'number' && index >= 0 && index <= state.length) {
        newState.splice(index, 0, item);
      } else {
        newState.unshift(item);
      }
      return newState;
    }

    case TODO_ACTIONS.MOVE_ITEM_UP: {
      const targetId = action.payload.id || action.payload.name;
      const index = state.findIndex((item) => (item.id ? item.id === targetId : item.name === targetId));
      if (index <= 0) return state;
      const newState = [...state];
      const temp = newState[index];
      newState[index] = newState[index - 1];
      newState[index - 1] = temp;
      return newState;
    }

    case TODO_ACTIONS.MOVE_ITEM_DOWN: {
      const targetId = action.payload.id || action.payload.name;
      const index = state.findIndex((item) => (item.id ? item.id === targetId : item.name === targetId));
      if (index === -1 || index >= state.length - 1) return state;
      const newState = [...state];
      const temp = newState[index];
      newState[index] = newState[index + 1];
      newState[index + 1] = temp;
      return newState;
    }

    case TODO_ACTIONS.REORDER_ITEMS: {
      const { sourceId, targetId } = action.payload || {};
      if (!sourceId || !targetId || sourceId === targetId) return state;
      const sourceIndex = state.findIndex((item) => (item.id ? item.id === sourceId : item.name === sourceId));
      const targetIndex = state.findIndex((item) => (item.id ? item.id === targetId : item.name === targetId));
      if (sourceIndex === -1 || targetIndex === -1) return state;
      const newState = [...state];
      const [movedItem] = newState.splice(sourceIndex, 1);
      newState.splice(targetIndex, 0, movedItem);
      return newState;
    }

    case TODO_ACTIONS.TOGGLE_ITEM: {
      const targetId = action.payload.id || action.payload.name;
      const newState = [];
      for (const item of state) {
        const matches = item.id ? item.id === targetId : item.name === targetId;
        if (!matches) {
          newState.push(item);
          continue;
        }
        const nextCompleted = !item.completed;
        const nextStatus = nextCompleted ? TASK_STATUS.DONE : TASK_STATUS.TODO;
        newState.push(...applyCompletionTransition(item, nextCompleted, nextStatus));
      }
      return newState;
    }

    case TODO_ACTIONS.SET_TASK_STATUS: {
      const { id, name, status } = action.payload || {};
      if (!Object.values(TASK_STATUS).includes(status)) return state;
      const targetId = id || name;
      const newState = [];
      for (const item of state) {
        const matches = item.id ? item.id === targetId : item.name === targetId;
        if (!matches) {
          newState.push(item);
          continue;
        }
        const nextCompleted = status === TASK_STATUS.DONE;
        newState.push(...applyCompletionTransition(item, nextCompleted, status));
      }
      return newState;
    }

    case TODO_ACTIONS.TOGGLE_PIN_ITEM: {
      const targetId = action.payload.id || action.payload.name;
      return state.map((item) => {
        const matches = item.id ? item.id === targetId : item.name === targetId;
        if (!matches) return item;
        return {
          ...item,
          isPinned: !item.isPinned,
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case TODO_ACTIONS.INCREMENT_POMODORO: {
      const targetId = action.payload.id || action.payload.name;
      return state.map((item) => {
        const matches = item.id ? item.id === targetId : item.name === targetId;
        if (!matches) return item;
        return {
          ...item,
          pomodoros: (Number(item.pomodoros) || 0) + 1,
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case TODO_ACTIONS.DUPLICATE_ITEM: {
      const targetId = action.payload.id || action.payload.name;
      const index = state.findIndex((item) => (item.id ? item.id === targetId : item.name === targetId));
      if (index === -1) return state;
      const original = state[index];
      const timestamp = new Date().toISOString();
      const clonedId = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : 'todo_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);

      const clonedItem = {
        ...original,
        id: clonedId,
        name: `${original.name} (Copy)`,
        completed: false,
        status: TASK_STATUS.TODO,
        pomodoros: 0,
        recurrenceSpawned: false,
        subtasks: Array.isArray(original.subtasks)
          ? original.subtasks.map((s) => ({
              ...s,
              id: 'sub_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
              completed: false,
            }))
          : [],
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      const newState = [...state];
      newState.splice(index + 1, 0, clonedItem);
      return newState;
    }

    case TODO_ACTIONS.UPDATE_ITEM: {
      const { id, updates } = action.payload;
      return state.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          ...updates,
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case TODO_ACTIONS.CLEAR_ALL: {
      return [];
    }

    case TODO_ACTIONS.CLEAR_COMPLETED: {
      return state.filter((item) => item.trashed || !item.completed);
    }

    case TODO_ACTIONS.MARK_ALL_COMPLETED: {
      const activeItems = state.filter((item) => !item.trashed);
      const allCompleted = activeItems.length > 0 && activeItems.every((item) => item.completed);
      const nextCompleted = !allCompleted;
      return state.map((item) => {
        if (item.trashed) return item;
        return {
          ...item,
          completed: nextCompleted,
          status: nextCompleted ? TASK_STATUS.DONE : TASK_STATUS.TODO,
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case TODO_ACTIONS.BULK_COMPLETE: {
      const ids = new Set(action.payload?.ids || []);
      if (ids.size === 0) return state;
      const newState = [];
      for (const item of state) {
        const identifier = item.id || item.name;
        if (!ids.has(identifier) || item.completed) {
          newState.push(item);
          continue;
        }
        newState.push(...applyCompletionTransition(item, true, TASK_STATUS.DONE));
      }
      return newState;
    }

    case TODO_ACTIONS.BULK_DELETE: {
      const ids = new Set(action.payload?.ids || []);
      if (ids.size === 0) return state;
      return state.filter((item) => !ids.has(item.id || item.name));
    }

    case TODO_ACTIONS.BULK_UPDATE_PRIORITY: {
      const { ids = [], priority } = action.payload || {};
      const idSet = new Set(ids);
      if (idSet.size === 0 || !Object.values(PRIORITY_LEVELS).includes(priority)) return state;
      return state.map((item) => {
        if (!idSet.has(item.id || item.name)) return item;
        return {
          ...item,
          priority,
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case TODO_ACTIONS.ADD_SUBTASK: {
      const { todoId, title } = action.payload;
      return state.map((item) => {
        if (item.id !== todoId) return item;
        const newSubtask = {
          id: 'sub_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
          title: title.trim(),
          completed: false,
        };
        const currentSubtasks = Array.isArray(item.subtasks) ? item.subtasks : [];
        return {
          ...item,
          subtasks: [...currentSubtasks, newSubtask],
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case TODO_ACTIONS.TOGGLE_SUBTASK: {
      const { todoId, subtaskId } = action.payload;
      return state.map((item) => {
        if (item.id !== todoId) return item;
        const currentSubtasks = Array.isArray(item.subtasks) ? item.subtasks : [];
        return {
          ...item,
          subtasks: currentSubtasks.map((sub) =>
            sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
          ),
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case TODO_ACTIONS.DELETE_SUBTASK: {
      const { todoId, subtaskId } = action.payload;
      return state.map((item) => {
        if (item.id !== todoId) return item;
        const currentSubtasks = Array.isArray(item.subtasks) ? item.subtasks : [];
        return {
          ...item,
          subtasks: currentSubtasks.filter((sub) => sub.id !== subtaskId),
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case TODO_ACTIONS.UPDATE_SUBTASK: {
      const { todoId, subtaskId, title } = action.payload;
      const trimmed = typeof title === 'string' ? title.trim() : '';
      if (!trimmed) return state;
      return state.map((item) => {
        if (item.id !== todoId) return item;
        const currentSubtasks = Array.isArray(item.subtasks) ? item.subtasks : [];
        return {
          ...item,
          subtasks: currentSubtasks.map((sub) =>
            sub.id === subtaskId ? { ...sub, title: trimmed } : sub
          ),
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case TODO_ACTIONS.CLEAR_COMPLETED_SUBTASKS: {
      const { todoId } = action.payload;
      return state.map((item) => {
        if (item.id !== todoId) return item;
        const currentSubtasks = Array.isArray(item.subtasks) ? item.subtasks : [];
        return {
          ...item,
          subtasks: currentSubtasks.filter((sub) => !sub.completed),
          updatedAt: new Date().toISOString(),
        };
      });
    }

    case TODO_ACTIONS.SET_ITEMS: {
      return Array.isArray(action.payload) ? action.payload : [];
    }

    default:
      return state;
  }
}
