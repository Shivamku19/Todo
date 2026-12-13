import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getLocalDateString,
  formatTime12Hour,
  getDueDateStatus,
  getNextRecurrenceDate,
} from '../src/utils/dateUtils.js';
import { convertTodosToCsv } from '../src/utils/exportUtils.js';
import {
  FOCUS_TRACKS,
  FOCUS_TRACK_CATEGORIES,
  AMBIENT_LAYER_IDS,
  SLEEP_TIMER_OPTIONS,
  getFocusTrackById,
  isValidTrackId,
  clampVolume,
} from '../src/utils/focusMusic.js';

describe('dateUtils', () => {
  it('formats local dates as YYYY-MM-DD', () => {
    const sample = new Date(2026, 0, 5); // Jan 5, 2026 local
    assert.equal(getLocalDateString(sample), '2026-01-05');
  });

  it('formats 24-hour times into 12-hour AM/PM', () => {
    assert.equal(formatTime12Hour('00:05'), '12:05 AM');
    assert.equal(formatTime12Hour('12:30'), '12:30 PM');
    assert.equal(formatTime12Hour('19:45'), '7:45 PM');
    assert.equal(formatTime12Hour(''), '');
  });

  it('computes due date statuses accurately', () => {
    const today = getLocalDateString();
    assert.equal(getDueDateStatus('', false), null);
    assert.deepEqual(getDueDateStatus('2020-01-01', false), {
      text: '2020-01-01 · Overdue',
      type: 'overdue',
    });
    assert.deepEqual(getDueDateStatus(today, false), {
      text: `${today} · Today`,
      type: 'today',
    });
    assert.deepEqual(getDueDateStatus('2020-01-01', true), {
      text: '2020-01-01',
      type: 'normal',
    });
  });

  it('computes next recurrence dates including month-end clamping', () => {
    assert.equal(getNextRecurrenceDate('2026-12-08', 'daily'), '2026-12-09');
    assert.equal(getNextRecurrenceDate('2026-12-08', 'weekly'), '2026-12-15');
    assert.equal(getNextRecurrenceDate('2026-01-31', 'monthly'), '2026-02-28');
    assert.equal(getNextRecurrenceDate('2024-01-31', 'monthly'), '2024-02-29');
  });
});

describe('exportUtils', () => {
  it('exports tasks to valid RFC 4180 CSV with escaped commas and quotes', () => {
    const csv = convertTodosToCsv([
      {
        name: 'Buy "organic", fresh milk',
        completed: false,
        priority: 'high',
        category: 'Shopping',
        dueDate: '2026-12-09',
        dueTime: '09:30',
        recurrence: 'weekly',
        isPinned: true,
        tags: ['groceries', 'home'],
        subtasks: [{ id: '1', title: 'A', completed: true }],
        pomodoros: 2,
        description: 'Line 1\nLine 2',
        createdAt: '2026-12-08T10:00:00.000Z',
      },
    ]);

    const lines = csv.split('\r\n');
    assert.ok(lines[0].startsWith('Name,Status,Priority,Category'));
    assert.ok(csv.includes('"Buy ""organic"", fresh milk"'));
    assert.ok(csv.includes('groceries; home'));
    assert.ok(csv.includes('"Line 1\nLine 2"'));
  });
});

describe('focusMusic', () => {
  it('defines distinct focus tracks with unique IDs, categories, vibes, and tempo metadata', () => {
    assert.ok(FOCUS_TRACKS.length >= 11);
    assert.ok(FOCUS_TRACK_CATEGORIES.includes('Music'));
    assert.ok(FOCUS_TRACK_CATEGORIES.includes('Brainwaves'));
    assert.ok(AMBIENT_LAYER_IDS.includes('rain'));
    assert.deepEqual(SLEEP_TIMER_OPTIONS, [0, 15, 30, 60]);

    const ids = new Set(FOCUS_TRACKS.map((t) => t.id));
    const names = new Set(FOCUS_TRACKS.map((t) => t.name));
    assert.equal(ids.size, FOCUS_TRACKS.length);
    assert.equal(names.size, FOCUS_TRACKS.length);

    for (const track of FOCUS_TRACKS) {
      assert.ok(track.subtitle && track.subtitle.length > 0);
      assert.ok(track.vibe && track.vibe.length > 0);
      assert.ok(track.tempoLabel && track.tempoLabel.length > 0);
      assert.ok(FOCUS_TRACK_CATEGORIES.includes(track.category));
    }

    assert.equal(isValidTrackId('lofi'), true);
    assert.equal(isValidTrackId('piano'), true);
    assert.equal(isValidTrackId('kalimba'), true);
    assert.equal(isValidTrackId('synth'), true);
    assert.equal(isValidTrackId('rain'), true);
    assert.equal(isValidTrackId('fireplace'), true);
    assert.equal(isValidTrackId('night'), true);
    assert.equal(isValidTrackId('alpha'), true);
    assert.equal(isValidTrackId('nonexistent'), false);

    assert.equal(getFocusTrackById('kalimba').category, 'Music');
    assert.equal(getFocusTrackById('unknown').id, 'lofi');
  });

  it('clamps volume safely between 0 and 1', () => {
    assert.equal(clampVolume(-0.5), 0);
    assert.equal(clampVolume(1.5), 1);
    assert.equal(clampVolume(0.6), 0.6);
    assert.equal(clampVolume('not-a-number'), 0.45);
  });
});
