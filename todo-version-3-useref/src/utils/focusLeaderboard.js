import { getLocalDateString } from './dateUtils.js';

export const MONTHLY_PRIZES = [
  { rank: 1, label: '1st Place', amount: 1500, currency: '₹', badge: 'Gold Champion' },
  { rank: 2, label: '2nd Place', amount: 1000, currency: '₹', badge: 'Silver Contender' },
  { rank: 3, label: '3rd Place', amount: 500, currency: '₹', badge: 'Bronze Finisher' },
];

export const TOTAL_MONTHLY_POOL = MONTHLY_PRIZES.reduce((sum, p) => sum + p.amount, 0);
export const MIN_ACTIVE_DAY_MINUTES = 30;
export const DAILY_FAIR_CAP_MINUTES = 720;

export const INDIAN_STATES = [
  'Maharashtra',
  'Karnataka',
  'Delhi NCR',
  'Uttar Pradesh',
  'Tamil Nadu',
  'Telangana',
  'Gujarat',
  'West Bengal',
  'Rajasthan',
  'Kerala',
  'Punjab',
  'Haryana',
  'Madhya Pradesh',
  'Bihar',
  'Odisha',
];

export function getMonthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getDaysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getMonthCountdown(now = new Date()) {
  const year = now.getFullYear();
  const monthIndex = now.getMonth();
  const totalDaysInMonth = getDaysInMonth(year, monthIndex);
  const currentDayOfMonth = now.getDate();

  const endOfMonth = new Date(year, monthIndex, totalDaysInMonth, 23, 59, 59, 999);
  const diffMs = Math.max(0, endOfMonth.getTime() - now.getTime());
  const daysLeft = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hoursLeft = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  const monthLabel = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const endDateStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(totalDaysInMonth).padStart(2, '0')}`;

  return {
    daysLeft,
    hoursLeft,
    totalDaysInMonth,
    currentDayOfMonth,
    monthLabel,
    endDateStr,
  };
}

export function recordFocusMinutes(historyMap = {}, minutes = 0, dateStr = getLocalDateString()) {
  const safeMinutes = Math.max(0, Math.round(Number(minutes) || 0));
  if (safeMinutes <= 0 || !dateStr) return { ...historyMap };
  const current = Math.max(0, Number(historyMap[dateStr]) || 0);
  return {
    ...historyMap,
    [dateStr]: Math.min(DAILY_FAIR_CAP_MINUTES, current + safeMinutes),
  };
}

export function computeConsistencyScore({ monthlyHours = 0, activeDays = 0, longestMonthStreak = 0 }) {
  return Math.round(monthlyHours * 10 + activeDays * 15 + longestMonthStreak * 8);
}

export function calculateCurrentStreak(historyMap = {}, now = new Date()) {
  let streak = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayStr = getLocalDateString(cursor);

  // If today has not hit threshold yet, allow streak ending yesterday
  if ((Number(historyMap[todayStr]) || 0) < MIN_ACTIVE_DAY_MINUTES) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let i = 0; i < 366; i += 1) {
    const key = getLocalDateString(cursor);
    if ((Number(historyMap[key]) || 0) >= MIN_ACTIVE_DAY_MINUTES) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

export function calculateMonthlyConsistencyStats(historyMap = {}, now = new Date()) {
  const year = now.getFullYear();
  const monthIndex = now.getMonth();
  const monthPrefix = getMonthKey(now);
  const totalDays = getDaysInMonth(year, monthIndex);

  let totalMinutes = 0;
  let activeDays = 0;
  let longestMonthStreak = 0;
  let runningStreak = 0;

  for (let day = 1; day <= totalDays; day += 1) {
    const dayStr = `${monthPrefix}-${String(day).padStart(2, '0')}`;
    const mins = Math.max(0, Number(historyMap[dayStr]) || 0);
    totalMinutes += mins;

    if (mins >= MIN_ACTIVE_DAY_MINUTES) {
      activeDays += 1;
      runningStreak += 1;
      if (runningStreak > longestMonthStreak) {
        longestMonthStreak = runningStreak;
      }
    } else {
      runningStreak = 0;
    }
  }

  const monthlyHours = Number((totalMinutes / 60).toFixed(1));
  const currentStreak = calculateCurrentStreak(historyMap, now);
  const avgDailyHours = activeDays > 0 ? Number((monthlyHours / activeDays).toFixed(1)) : 0;
  const consistencyScore = computeConsistencyScore({
    monthlyHours,
    activeDays,
    longestMonthStreak,
  });

  return {
    monthKey: monthPrefix,
    totalMinutes,
    monthlyHours,
    activeDays,
    currentStreak,
    longestMonthStreak,
    avgDailyHours,
    consistencyScore,
  };
}

export function getPrizeForRank(rank) {
  return MONTHLY_PRIZES.find((p) => p.rank === rank) || null;
}

export function getMonthCalendarHeatmap(historyMap = {}, now = new Date()) {
  const year = now.getFullYear();
  const monthIndex = now.getMonth();
  const monthPrefix = getMonthKey(now);
  const totalDays = getDaysInMonth(year, monthIndex);
  const todayDay = now.getDate();

  const days = [];
  for (let day = 1; day <= totalDays; day += 1) {
    const dateStr = `${monthPrefix}-${String(day).padStart(2, '0')}`;
    const minutes = Math.max(0, Number(historyMap[dateStr]) || 0);
    days.push({
      day,
      dateStr,
      minutes,
      hours: Number((minutes / 60).toFixed(1)),
      isActive: minutes >= MIN_ACTIVE_DAY_MINUTES,
      isToday: day === todayDay,
      isFuture: day > todayDay,
    });
  }
  return days;
}
