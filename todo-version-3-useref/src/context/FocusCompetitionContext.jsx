import { useState, useEffect, useCallback, useMemo } from 'react';
import { FocusCompetitionContext } from './focus-competition-context';
import {
  INDIAN_STATES,
  recordFocusMinutes,
  calculateMonthlyConsistencyStats,
  getMonthCountdown,
  getMonthCalendarHeatmap,
  buildCountryLeaderboard,
} from '../utils/focusLeaderboard';
import { getLocalDateString } from '../utils/dateUtils';

const HISTORY_STORAGE_KEY = 'todo_focus_history_v1';
const PROFILE_STORAGE_KEY = 'todo_competitor_profile_v1';

const DEFAULT_PROFILE = {
  displayName: 'You',
  city: 'Mumbai',
  state: INDIAN_STATES[0],
  dailyGoalHours: 2,
};

function loadStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function FocusCompetitionProvider({ children }) {
  const [focusHistory, setFocusHistory] = useState(() =>
    loadStoredJson(HISTORY_STORAGE_KEY, {})
  );
  const [profile, setProfile] = useState(() => ({
    ...DEFAULT_PROFILE,
    ...loadStoredJson(PROFILE_STORAGE_KEY, DEFAULT_PROFILE),
  }));

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(focusHistory));
    } catch {
      // ignore storage errors
    }
  }, [focusHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  const logFocusMinutes = useCallback((minutes, dateStr = getLocalDateString()) => {
    setFocusHistory((prev) => recordFocusMinutes(prev, minutes, dateStr));
  }, []);

  const updateProfile = useCallback((updates) => {
    if (!updates || typeof updates !== 'object') return;
    setProfile((prev) => ({
      ...prev,
      ...updates,
      dailyGoalHours: Math.min(12, Math.max(0.5, Number(updates.dailyGoalHours ?? prev.dailyGoalHours) || 2)),
    }));
  }, []);

  const userStats = useMemo(
    () => calculateMonthlyConsistencyStats(focusHistory),
    [focusHistory]
  );

  const monthCountdown = useMemo(() => getMonthCountdown(), []);

  const heatmapDays = useMemo(
    () => getMonthCalendarHeatmap(focusHistory),
    [focusHistory]
  );

  const nationalSummary = useMemo(
    () => buildCountryLeaderboard({ userProfile: profile, userStats }),
    [profile, userStats]
  );

  return (
    <FocusCompetitionContext.Provider
      value={{
        focusHistory,
        profile,
        userStats,
        monthCountdown,
        heatmapDays,
        userRank: nationalSummary.currentUserEntry.rank,
        totalParticipants: nationalSummary.totalParticipants,
        logFocusMinutes,
        updateProfile,
      }}
    >
      {children}
    </FocusCompetitionContext.Provider>
  );
}
