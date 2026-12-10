/**
 * Task Data Model & Factory Helper
 * Standardizes the data structure for todos across the application.
 */

export const PRIORITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

export const DEFAULT_CATEGORIES = ['General', 'Work', 'Personal', 'Shopping', 'Fitness'];

export const RECURRENCE_OPTIONS = {
  NONE: 'none',
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
};

export const TASK_STATUS = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
};

/**
 * Creates a normalized Todo item object.
 * @param {Object} params
 * @param {string} params.name - Title / text of the todo
 * @param {string} [params.dueDate] - Due date string (YYYY-MM-DD)
 * @param {string} [params.dueTime] - Due time string (HH:MM)
 * @param {string} [params.priority] - Priority level: low, medium, high, urgent
 * @param {string} [params.description] - Detailed notes or context
 * @param {string} [params.category] - Category/project name
 * @param {Array<string>} [params.tags] - Array of tag labels
 * @param {string} [params.recurrence] - Recurrence frequency: none, daily, weekly, monthly
 * @returns {Object} normalized todo item
 */
export function createTodoItem({
  name = '',
  dueDate = '',
  dueTime = '',
  priority = PRIORITY_LEVELS.MEDIUM,
  description = '',
  category = 'General',
  tags = [],
  subtasks = [],
  isPinned = false,
  pomodoros = 0,
  recurrence = RECURRENCE_OPTIONS.NONE,
  completed = false,
  status = '',
  trashed = false,
  trashedAt = '',
  recurrenceSpawned = false,
  createdAt = '',
  updatedAt = '',
} = {}) {
  const timestamp = new Date().toISOString();
  const id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'todo_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);

  const normalizedTags = Array.isArray(tags)
    ? tags.map((tag) => String(tag).trim()).filter(Boolean)
    : [];

  const normalizedSubtasks = Array.isArray(subtasks)
    ? subtasks
        .filter((sub) => sub && typeof sub.title === 'string' && sub.title.trim())
        .map((sub, idx) => ({
          id: sub.id || `sub_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
          title: sub.title.trim(),
          completed: Boolean(sub.completed),
        }))
    : [];

  const normalizedStatus = Object.values(TASK_STATUS).includes(status)
    ? status
    : completed
      ? TASK_STATUS.DONE
      : TASK_STATUS.TODO;
  const isCompleted = Boolean(completed) || normalizedStatus === TASK_STATUS.DONE;

  return {
    id,
    name: name.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    dueDate: typeof dueDate === 'string' ? dueDate : '',
    dueTime: typeof dueTime === 'string' ? dueTime : '',
    priority: Object.values(PRIORITY_LEVELS).includes(priority) ? priority : PRIORITY_LEVELS.MEDIUM,
    category: typeof category === 'string' && category.trim() ? category.trim() : 'General',
    tags: normalizedTags,
    subtasks: normalizedSubtasks,
    isPinned: Boolean(isPinned),
    pomodoros: Math.max(0, Number(pomodoros) || 0),
    recurrence: Object.values(RECURRENCE_OPTIONS).includes(recurrence) ? recurrence : RECURRENCE_OPTIONS.NONE,
    completed: isCompleted,
    status: isCompleted ? TASK_STATUS.DONE : normalizedStatus,
    trashed: Boolean(trashed),
    trashedAt: typeof trashedAt === 'string' ? trashedAt : '',
    recurrenceSpawned: Boolean(recurrenceSpawned),
    createdAt: typeof createdAt === 'string' && createdAt ? createdAt : timestamp,
    updatedAt: typeof updatedAt === 'string' && updatedAt ? updatedAt : timestamp,
  };
}
