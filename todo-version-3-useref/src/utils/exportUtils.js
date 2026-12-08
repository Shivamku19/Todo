/**
 * Export Utilities for Todo Items
 */

function escapeCsvCell(value) {
  const str = value == null ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Converts an array of todo items into an RFC 4180 CSV string.
 * @param {Array<Object>} todos
 * @returns {string}
 */
export function convertTodosToCsv(todos = []) {
  const headers = [
    'Name',
    'Status',
    'Priority',
    'Category',
    'Due Date',
    'Due Time',
    'Recurrence',
    'Starred',
    'Tags',
    'Subtasks Done',
    'Subtasks Total',
    'Pomodoros',
    'Description',
    'Created At',
  ];

  const rows = (Array.isArray(todos) ? todos : []).map((item) => {
    const subtasks = Array.isArray(item?.subtasks) ? item.subtasks : [];
    const completedSubtasks = subtasks.filter((s) => s.completed).length;
    const tags = Array.isArray(item?.tags) ? item.tags.join('; ') : '';

    return [
      item?.name || '',
      item?.completed ? 'Completed' : 'Active',
      item?.priority || 'medium',
      item?.category || 'General',
      item?.dueDate || item?.duedate || '',
      item?.dueTime || '',
      item?.recurrence || 'none',
      item?.isPinned ? 'Yes' : 'No',
      tags,
      completedSubtasks,
      subtasks.length,
      Number(item?.pomodoros) || 0,
      item?.description || '',
      item?.createdAt || '',
    ].map(escapeCsvCell).join(',');
  });

  return [headers.join(','), ...rows].join('\r\n');
}
