/**
 * Local Timezone Date Utilities
 * Avoids UTC offset drift from Date.toISOString().split('T')[0].
 */

/**
 * Returns YYYY-MM-DD in the user's local timezone.
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Determines the due-date status label and visual category.
 * @param {string} dueDate - YYYY-MM-DD string
 * @param {boolean} completed - Whether the task is completed
 * @returns {{ text: string, type: 'overdue' | 'today' | 'normal' } | null}
 */
export function getDueDateStatus(dueDate, completed) {
  if (!dueDate) return null;
  if (completed) {
    return { text: dueDate, type: 'normal' };
  }
  const today = getLocalDateString();
  if (dueDate < today) {
    return { text: `${dueDate} · Overdue`, type: 'overdue' };
  }
  if (dueDate === today) {
    return { text: `${dueDate} · Today`, type: 'today' };
  }
  return { text: dueDate, type: 'normal' };
}
