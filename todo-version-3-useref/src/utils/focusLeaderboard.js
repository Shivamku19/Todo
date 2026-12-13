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

export const SEEDED_NATIONAL_COMPETITORS = [
  { id: 'nat-1', name: 'Aarav Sharma', city: 'Bengaluru', state: 'Karnataka', dailyAvgHours: 4.5, consistencyRatio: 0.96, streakFactor: 0.92 },
  { id: 'nat-2', name: 'Ananya Verma', city: 'Pune', state: 'Maharashtra', dailyAvgHours: 4.2, consistencyRatio: 0.94, streakFactor: 0.88 },
  { id: 'nat-3', name: 'Rohan Iyer', city: 'Chennai', state: 'Tamil Nadu', dailyAvgHours: 3.9, consistencyRatio: 0.91, streakFactor: 0.84 },
  { id: 'nat-4', name: 'Priya Nair', city: 'Kochi', state: 'Kerala', dailyAvgHours: 3.5, consistencyRatio: 0.89, streakFactor: 0.78 },
  { id: 'nat-5', name: 'Kabir Mehta', city: 'Mumbai', state: 'Maharashtra', dailyAvgHours: 3.3, consistencyRatio: 0.86, streakFactor: 0.75 },
  { id: 'nat-6', name: 'Sneha Kulkarni', city: 'Hyderabad', state: 'Telangana', dailyAvgHours: 3.1, consistencyRatio: 0.85, streakFactor: 0.72 },
  { id: 'nat-7', name: 'Vikram Singh', city: 'New Delhi', state: 'Delhi NCR', dailyAvgHours: 2.8, consistencyRatio: 0.82, streakFactor: 0.68 },
  { id: 'nat-8', name: 'Meera Patel', city: 'Ahmedabad', state: 'Gujarat', dailyAvgHours: 2.6, consistencyRatio: 0.8, streakFactor: 0.65 },
  { id: 'nat-9', name: 'Aditya Roy', city: 'Kolkata', state: 'West Bengal', dailyAvgHours: 2.4, consistencyRatio: 0.78, streakFactor: 0.6 },
  { id: 'nat-10', name: 'Ishita Gupta', city: 'Lucknow', state: 'Uttar Pradesh', dailyAvgHours: 2.2, consistencyRatio: 0.76, streakFactor: 0.58 },
  { id: 'nat-11', name: 'Siddharth Rao', city: 'Jaipur', state: 'Rajasthan', dailyAvgHours: 2.0, consistencyRatio: 0.74, streakFactor: 0.55 },
  { id: 'nat-12', name: 'Neha Bansal', city: 'Gurugram', state: 'Haryana', dailyAvgHours: 1.8, consistencyRatio: 0.72, streakFactor: 0.5 },
  { id: 'nat-13', name: 'Arjun Gill', city: 'Chandigarh', state: 'Punjab', dailyAvgHours: 1.6, consistencyRatio: 0.68, streakFactor: 0.48 },
  { id: 'nat-14', name: 'Kavya Joshi', city: 'Indore', state: 'Madhya Pradesh', dailyAvgHours: 1.4, consistencyRatio: 0.64, streakFactor: 0.44 },
  { id: 'nat-15', name: 'Devansh Mishra', city: 'Bhubaneswar', state: 'Odisha', dailyAvgHours: 1.2, consistencyRatio: 0.6, streakFactor: 0.4 },
  { id: 'nat-16', name: 'Tanya Srivastava', city: 'Noida', state: 'Uttar Pradesh', dailyAvgHours: 1.0, consistencyRatio: 0.56, streakFactor: 0.36 },
  { id: 'nat-17', name: 'Karan Deshmukh', city: 'Nagpur', state: 'Maharashtra', dailyAvgHours: 0.8, consistencyRatio: 0.52, streakFactor: 0.32 },
  { id: 'nat-18', name: 'Riya Chatterjee', city: 'Patna', state: 'Bihar', dailyAvgHours: 0.6, consistencyRatio: 0.45, streakFactor: 0.28 },
];

export const COMPETITION_RULES = [
  'Monthly cycle runs from the 1st to the last day of each calendar month (reset at 23:59 local time).',
  'Top 3 national finishers by Consistency Score win ₹1,500 (1st), ₹1,000 (2nd), and ₹500 (3rd).',
  'Consistency Score = (Monthly Focus Hours × 10) + (Active Days × 15) + (Longest Month Streak × 8).',
  'An Active Day requires at least 30 minutes of logged Pomodoro or verified focus sessions.',
  'Fair-play cap of 12 focus hours (720 mins) per day prevents unrealistic marathon spikes.',
  'Top 3 winners receive payouts via verified UPI, Bank Transfer (IMPS/NEFT), PayPal, or Gift Voucher after month-end.',
];

export const COMPETITION_SUGGESTIONS = [
  {
    title: 'Server-Verified Pomodoro Heartbeats',
    description: 'Sync active focus timers every 60s to a backend (Supabase/Firebase) so only real-time sessions count toward ₹1,500/₹1,000/₹500 prize eligibility.',
  },
  {
    title: 'Automated End-of-Month RazorpayX / UPI Webhooks',
    description: 'Freeze the monthly snapshot on the last day at 23:59 IST and trigger instant disbursements to each winner’s verified UPI, IMPS/NEFT, PayPal, or Gift Voucher.',
  },
  {
    title: 'State vs. State Focus Leagues',
    description: 'Aggregate average consistency scores across Maharashtra, Karnataka, Delhi NCR, and more for weekly regional leaderboards.',
  },
  {
    title: 'Live Co-Focus Rooms with Shared Lo-Fi',
    description: 'Join silent study/work rooms where participants share the same synchronized Pomodoro timer and ambient Focus Music track.',
  },
];

function buildSeededEntry(competitor, elapsedDays) {
  const safeDays = Math.max(1, elapsedDays);
  const activeDays = Math.max(1, Math.min(safeDays, Math.round(safeDays * competitor.consistencyRatio)));
  const monthlyHours = Number((activeDays * competitor.dailyAvgHours).toFixed(1));
  const longestMonthStreak = Math.max(1, Math.min(activeDays, Math.round(activeDays * competitor.streakFactor)));
  const currentStreak = Math.max(1, longestMonthStreak - (competitor.dailyAvgHours < 2 ? 1 : 0));
  const consistencyScore = computeConsistencyScore({
    monthlyHours,
    activeDays,
    longestMonthStreak,
  });

  return {
    id: competitor.id,
    name: competitor.name,
    city: competitor.city,
    state: competitor.state,
    monthlyHours,
    activeDays,
    currentStreak,
    longestMonthStreak,
    consistencyScore,
    isCurrentUser: false,
  };
}

const SORT_COMPARATORS = {
  score: (a, b) =>
    b.consistencyScore - a.consistencyScore ||
    b.monthlyHours - a.monthlyHours ||
    b.activeDays - a.activeDays,
  hours: (a, b) =>
    b.monthlyHours - a.monthlyHours ||
    b.consistencyScore - a.consistencyScore ||
    b.activeDays - a.activeDays,
  streak: (a, b) =>
    b.longestMonthStreak - a.longestMonthStreak ||
    b.consistencyScore - a.consistencyScore ||
    b.monthlyHours - a.monthlyHours,
};

export function buildCountryLeaderboard({
  userProfile = {},
  userStats = {},
  sortBy = 'score',
  stateFilter = 'ALL',
  searchQuery = '',
  now = new Date(),
} = {}) {
  const elapsedDays = Math.max(1, now.getDate());
  const seeded = SEEDED_NATIONAL_COMPETITORS.map((c) => buildSeededEntry(c, elapsedDays));

  const currentUserRaw = {
    id: 'current-user',
    name: (userProfile.displayName || '').trim() || 'You',
    city: (userProfile.city || '').trim() || 'Your City',
    state: userProfile.state || INDIAN_STATES[0],
    monthlyHours: Number(userStats.monthlyHours) || 0,
    activeDays: Number(userStats.activeDays) || 0,
    currentStreak: Number(userStats.currentStreak) || 0,
    longestMonthStreak: Number(userStats.longestMonthStreak) || 0,
    consistencyScore: Number(userStats.consistencyScore) || 0,
    isCurrentUser: true,
  };

  const comparator = SORT_COMPARATORS[sortBy] || SORT_COMPARATORS.score;
  const rankedAll = [...seeded, currentUserRaw]
    .sort(comparator)
    .map((entry, idx) => {
      const rank = idx + 1;
      return {
        ...entry,
        rank,
        prize: getPrizeForRank(rank),
      };
    });

  const currentUserEntry = rankedAll.find((e) => e.isCurrentUser) || rankedAll[rankedAll.length - 1];
  const totalParticipants = rankedAll.length;
  const percentile = Math.max(1, Math.round((currentUserEntry.rank / totalParticipants) * 100));

  const podium = rankedAll.slice(0, 3);
  const thirdPlace = rankedAll[2] || rankedAll[rankedAll.length - 1];
  const firstPlace = rankedAll[0];

  const hoursToTop3 =
    currentUserEntry.rank <= 3
      ? 0
      : Number(Math.max(0, thirdPlace.monthlyHours - currentUserEntry.monthlyHours).toFixed(1));
  const scoreToTop3 =
    currentUserEntry.rank <= 3
      ? 0
      : Math.max(0, thirdPlace.consistencyScore - currentUserEntry.consistencyScore);
  const hoursToRank1 =
    currentUserEntry.rank === 1
      ? 0
      : Number(Math.max(0, firstPlace.monthlyHours - currentUserEntry.monthlyHours).toFixed(1));

  const trimmedQuery = (searchQuery || '').trim().toLowerCase();
  const filteredEntries = rankedAll
    .filter((entry) => {
      if (stateFilter && stateFilter !== 'ALL' && entry.state !== stateFilter) {
        return false;
      }
      if (trimmedQuery) {
        return (
          entry.name.toLowerCase().includes(trimmedQuery) ||
          entry.city.toLowerCase().includes(trimmedQuery) ||
          entry.state.toLowerCase().includes(trimmedQuery)
        );
      }
      return true;
    })
    .map((entry, idx) => ({
      ...entry,
      filteredRank: idx + 1,
    }));

  return {
    podium,
    rankedAll,
    filteredEntries,
    currentUserEntry,
    totalParticipants,
    percentile,
    hoursToTop3,
    scoreToTop3,
    hoursToRank1,
  };
}
