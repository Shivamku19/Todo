/**
 * Local Timezone Date & Time Utilities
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
 * Returns HH:MM in the user's local timezone.
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
export function getLocalTimeString(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Formats a 24-hour HH:MM string into readable 12-hour format.
 * @param {string} timeStr - HH:MM
 * @returns {string}
 */
export function formatTime12Hour(timeStr) {
  if (!timeStr || typeof timeStr !== 'string' || !timeStr.includes(':')) return '';
  const [hourStr, minuteStr] = timeStr.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return '';
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

/**
 * Determines the due-date status label and visual category.
 * @param {string} dueDate - YYYY-MM-DD string
 * @param {boolean} completed - Whether the task is completed
 * @param {string} [dueTime=''] - Optional HH:MM string
 * @returns {{ text: string, type: 'overdue' | 'today' | 'normal' } | null}
 */
export function getDueDateStatus(dueDate, completed, dueTime = '') {
  if (!dueDate) return null;
  const formattedTime = formatTime12Hour(dueTime);
  const baseLabel = formattedTime ? `${dueDate} · ${formattedTime}` : dueDate;

  if (completed) {
    return { text: baseLabel, type: 'normal' };
  }

  const now = new Date();
  const today = getLocalDateString(now);
  if (dueDate < today) {
    return { text: `${baseLabel} · Overdue`, type: 'overdue' };
  }
  if (dueDate === today) {
    if (dueTime && dueTime < getLocalTimeString(now)) {
      return { text: `${baseLabel} · Overdue`, type: 'overdue' };
    }
    return { text: `${baseLabel} · Today`, type: 'today' };
  }
  return { text: baseLabel, type: 'normal' };
}
