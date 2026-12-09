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
 * Returns YYYY-MM-DD offset by a number of days from a base date.
 * @param {number} days
 * @param {Date} [baseDate=new Date()]
 * @returns {string}
 */
export function addDaysToLocalDate(days, baseDate = new Date()) {
  const next = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  next.setDate(next.getDate() + Number(days || 0));
  return getLocalDateString(next);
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

/**
 * Computes the next YYYY-MM-DD occurrence date for a recurring task.
 * @param {string} baseDateStr - YYYY-MM-DD (defaults to today if empty)
 * @param {'daily' | 'weekly' | 'monthly'} recurrence
 * @returns {string}
 */
export function getNextRecurrenceDate(baseDateStr, recurrence) {
  let baseDate;
  if (baseDateStr && /^\d{4}-\d{2}-\d{2}$/.test(baseDateStr)) {
    const [y, m, d] = baseDateStr.split('-').map(Number);
    baseDate = new Date(y, m - 1, d);
  } else {
    const now = new Date();
    baseDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  if (recurrence === 'daily') {
    baseDate.setDate(baseDate.getDate() + 1);
  } else if (recurrence === 'weekly') {
    baseDate.setDate(baseDate.getDate() + 7);
  } else if (recurrence === 'monthly') {
    const originalDay = baseDate.getDate();
    baseDate.setDate(1);
    baseDate.setMonth(baseDate.getMonth() + 1);
    const maxDayInMonth = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0).getDate();
    baseDate.setDate(Math.min(originalDay, maxDayInMonth));
  }

  return getLocalDateString(baseDate);
}
