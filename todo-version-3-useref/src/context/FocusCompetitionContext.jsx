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
import {
  validatePayoutDetails,
  generatePayoutReference,
  getWinnerPayoutSummary,
} from '../utils/payoutUtils';
import { getLocalDateString } from '../utils/dateUtils';

const HISTORY_STORAGE_KEY = 'todo_focus_history_v1';
const PROFILE_STORAGE_KEY = 'todo_competitor_profile_v1';
const PAYOUT_SETTINGS_STORAGE_KEY = 'todo_payout_settings_v1';
const PAYOUT_HISTORY_STORAGE_KEY = 'todo_payout_history_v1';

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

function loadStoredArray(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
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
  const [payoutSettings, setPayoutSettings] = useState(() =>
    loadStoredJson(PAYOUT_SETTINGS_STORAGE_KEY, null)
  );
  const [payoutHistory, setPayoutHistory] = useState(() =>
    loadStoredArray(PAYOUT_HISTORY_STORAGE_KEY)
  );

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

  useEffect(() => {
    try {
      if (payoutSettings) {
        localStorage.setItem(PAYOUT_SETTINGS_STORAGE_KEY, JSON.stringify(payoutSettings));
      } else {
        localStorage.removeItem(PAYOUT_SETTINGS_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [payoutSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(PAYOUT_HISTORY_STORAGE_KEY, JSON.stringify(payoutHistory));
    } catch {
      // ignore storage errors
    }
  }, [payoutHistory]);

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

  const payoutSummary = useMemo(
    () =>
      getWinnerPayoutSummary({
        currentUserEntry: nationalSummary.currentUserEntry,
        payoutSettings,
        payoutHistory,
        monthKey: userStats.monthKey,
      }),
    [nationalSummary.currentUserEntry, payoutSettings, payoutHistory, userStats.monthKey]
  );

  const savePayoutSettings = useCallback((method, details) => {
    const result = validatePayoutDetails(method, details);
    if (!result.valid) {
      return result;
    }
    setPayoutSettings({
      method,
      details: result.sanitized,
      verified: true,
      updatedAt: new Date().toISOString(),
    });
    return { valid: true, errors: {}, sanitized: result.sanitized };
  }, []);

  const clearPayoutSettings = useCallback(() => {
    setPayoutSettings(null);
  }, []);

  const claimMonthlyPayout = useCallback(() => {
    if (!payoutSummary.canClaimNow || !payoutSettings) {
      return { success: false, message: 'Complete payout setup and rank in the Top 3 to claim.' };
    }

    const record = {
      id: generatePayoutReference(userStats.monthKey, payoutSummary.rank),
      monthKey: userStats.monthKey,
      monthLabel: monthCountdown.monthLabel,
      rank: payoutSummary.rank,
      amount: payoutSummary.projectedPrize.amount,
      currency: payoutSummary.projectedPrize.currency,
      method: payoutSettings.method,
      methodLabel: payoutSummary.methodMeta?.shortLabel || payoutSettings.method,
      destination: payoutSummary.maskedDestination,
      recipientName: payoutSettings.details.accountHolderName,
      status: 'Scheduled',
      claimedAt: new Date().toISOString(),
    };

    setPayoutHistory((prev) => [record, ...prev]);
    return { success: true, record };
  }, [payoutSummary, payoutSettings, userStats.monthKey, monthCountdown.monthLabel]);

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
        payoutSettings,
        payoutHistory,
        payoutSummary,
        logFocusMinutes,
        updateProfile,
        savePayoutSettings,
        clearPayoutSettings,
        claimMonthlyPayout,
      }}
    >
      {children}
    </FocusCompetitionContext.Provider>
  );
}
