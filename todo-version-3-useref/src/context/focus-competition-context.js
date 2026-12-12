import { createContext, useContext } from 'react';

export const FocusCompetitionContext = createContext({
  focusHistory: {},
  profile: {
    displayName: 'You',
    city: 'Mumbai',
    state: 'Maharashtra',
    dailyGoalHours: 2,
  },
  userStats: {
    totalMinutes: 0,
    monthlyHours: 0,
    activeDays: 0,
    currentStreak: 0,
    longestMonthStreak: 0,
    avgDailyHours: 0,
    consistencyScore: 0,
  },
  monthCountdown: {
    daysLeft: 0,
    hoursLeft: 0,
    totalDaysInMonth: 30,
    currentDayOfMonth: 1,
    monthLabel: '',
    endDateStr: '',
  },
  heatmapDays: [],
  userRank: 0,
  totalParticipants: 0,
  logFocusMinutes: () => {},
  updateProfile: () => {},
});

export const useFocusCompetition = () => {
  return useContext(FocusCompetitionContext);
};
