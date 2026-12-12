import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MONTHLY_PRIZES,
  TOTAL_MONTHLY_POOL,
  DAILY_FAIR_CAP_MINUTES,
  recordFocusMinutes,
  calculateMonthlyConsistencyStats,
  getMonthCountdown,
  getMonthCalendarHeatmap,
  getPrizeForRank,
  buildCountryLeaderboard,
} from '../src/utils/focusLeaderboard.js';

describe('focusLeaderboard', () => {
  it('defines monthly top 3 prizes as 1500, 1000, and 500', () => {
    assert.equal(MONTHLY_PRIZES.length, 3);
    assert.equal(MONTHLY_PRIZES[0].amount, 1500);
    assert.equal(MONTHLY_PRIZES[1].amount, 1000);
    assert.equal(MONTHLY_PRIZES[2].amount, 500);
    assert.equal(TOTAL_MONTHLY_POOL, 3000);
    assert.equal(getPrizeForRank(1)?.amount, 1500);
    assert.equal(getPrizeForRank(4), null);
  });

  it('records focus minutes and enforces the daily fair-play cap', () => {
    let history = recordFocusMinutes({}, 50, '2026-12-05');
    assert.equal(history['2026-12-05'], 50);

    history = recordFocusMinutes(history, 900, '2026-12-05');
    assert.equal(history['2026-12-05'], DAILY_FAIR_CAP_MINUTES);
  });

  it('computes monthly hours, active days, streaks, and consistency score', () => {
    const sampleDate = new Date(2026, 11, 12); // Dec 12, 2026
    const history = {
      '2026-12-09': 60,  // active (1h)
      '2026-12-10': 90,  // active (1.5h)
      '2026-12-11': 120, // active (2h)
      '2026-12-12': 15,  // below 30m threshold -> not active day
    };

    const stats = calculateMonthlyConsistencyStats(history, sampleDate);
    assert.equal(stats.totalMinutes, 285);
    assert.equal(stats.monthlyHours, 4.8);
    assert.equal(stats.activeDays, 3);
    assert.equal(stats.longestMonthStreak, 3);
    assert.equal(stats.currentStreak, 3);
    assert.equal(stats.consistencyScore, Math.round(4.8 * 10 + 3 * 15 + 3 * 8));
  });

  it('calculates month-end countdown and full month heatmap cells', () => {
    const sampleDate = new Date(2026, 11, 12, 10, 0, 0); // Dec 12, 2026
    const countdown = getMonthCountdown(sampleDate);
    assert.equal(countdown.totalDaysInMonth, 31);
    assert.equal(countdown.currentDayOfMonth, 12);
    assert.equal(countdown.endDateStr, '2026-12-31');
    assert.ok(countdown.daysLeft >= 19);

    const heatmap = getMonthCalendarHeatmap({ '2026-12-12': 60 }, sampleDate);
    assert.equal(heatmap.length, 31);
    assert.equal(heatmap[11].isToday, true);
    assert.equal(heatmap[11].isActive, true);
    assert.equal(heatmap[12].isFuture, true);
  });

  it('ranks user across the country and filters by state and search query', () => {
    const sampleDate = new Date(2026, 11, 12);
    const highUserStats = {
      monthlyHours: 120,
      activeDays: 12,
      currentStreak: 12,
      longestMonthStreak: 12,
      consistencyScore: 1476,
    };

    const board = buildCountryLeaderboard({
      userProfile: { displayName: 'Shivam', city: 'Pune', state: 'Maharashtra' },
      userStats: highUserStats,
      now: sampleDate,
    });

    assert.equal(board.podium.length, 3);
    assert.equal(board.currentUserEntry.rank, 1);
    assert.equal(board.currentUserEntry.prize?.amount, 1500);
    assert.equal(board.hoursToTop3, 0);

    const mhBoard = buildCountryLeaderboard({
      userProfile: { displayName: 'Shivam', city: 'Pune', state: 'Maharashtra' },
      userStats: highUserStats,
      stateFilter: 'Maharashtra',
      searchQuery: 'Pune',
      now: sampleDate,
    });

    assert.ok(mhBoard.filteredEntries.every((e) => e.state === 'Maharashtra'));
    assert.ok(mhBoard.filteredEntries.some((e) => e.name === 'Shivam'));
  });
});
