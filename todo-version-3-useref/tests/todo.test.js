import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createTodoItem, PRIORITY_LEVELS, RECURRENCE_OPTIONS, TASK_STATUS } from '../src/models/todo.js';
import { todoReducer } from '../src/store/todo-reducer.js';
import { TODO_ACTIONS } from '../src/store/todo-action-types.js';

describe('createTodoItem', () => {
  it('creates a normalized todo item with defaults and trims fields', () => {
    const item = createTodoItem({
      name: '  Write unit tests  ',
      description: '  Cover reducer and utils  ',
      category: '  Work  ',
      priority: 'invalid-priority',
      recurrence: 'invalid-recurrence',
    });

    assert.ok(item.id);
    assert.equal(item.name, 'Write unit tests');
    assert.equal(item.description, 'Cover reducer and utils');
    assert.equal(item.category, 'Work');
    assert.equal(item.priority, PRIORITY_LEVELS.MEDIUM);
    assert.equal(item.recurrence, RECURRENCE_OPTIONS.NONE);
    assert.equal(item.completed, false);
    assert.equal(item.isPinned, false);
    assert.equal(item.pomodoros, 0);
    assert.deepEqual(item.tags, []);
    assert.deepEqual(item.subtasks, []);
  });
});

describe('todoReducer', () => {
  it('adds, updates, duplicates, and deletes items', () => {
    let state = todoReducer([], {
      type: TODO_ACTIONS.ADD_ITEM,
      payload: { name: 'Task A', priority: PRIORITY_LEVELS.HIGH, tags: ['core'] },
    });
    assert.equal(state.length, 1);
    const id = state[0].id;

    state = todoReducer(state, {
      type: TODO_ACTIONS.UPDATE_ITEM,
      payload: { id, updates: { name: 'Task A Updated', dueTime: '14:30' } },
    });
    assert.equal(state[0].name, 'Task A Updated');
    assert.equal(state[0].dueTime, '14:30');

    state = todoReducer(state, {
      type: TODO_ACTIONS.DUPLICATE_ITEM,
      payload: { id },
    });
    assert.equal(state.length, 2);
    assert.equal(state[1].name, 'Task A Updated (Copy)');
    assert.notEqual(state[1].id, id);

    state = todoReducer(state, {
      type: TODO_ACTIONS.DELETE_ITEM,
      payload: { id },
    });
    assert.equal(state.length, 1);
    assert.equal(state[0].name, 'Task A Updated (Copy)');
  });

  it('reorders items via move up/down and drag-and-drop REORDER_ITEMS', () => {
    const a = createTodoItem({ name: 'First' });
    const b = createTodoItem({ name: 'Second' });
    const c = createTodoItem({ name: 'Third' });
    let state = [a, b, c];

    state = todoReducer(state, { type: TODO_ACTIONS.MOVE_ITEM_DOWN, payload: { id: a.id } });
    assert.deepEqual(state.map((t) => t.name), ['Second', 'First', 'Third']);

    state = todoReducer(state, { type: TODO_ACTIONS.MOVE_ITEM_UP, payload: { id: c.id } });
    assert.deepEqual(state.map((t) => t.name), ['Second', 'Third', 'First']);

    state = todoReducer(state, {
      type: TODO_ACTIONS.REORDER_ITEMS,
      payload: { sourceId: a.id, targetId: b.id },
    });
    assert.deepEqual(state.map((t) => t.name), ['First', 'Second', 'Third']);
  });

  it('spawns the next occurrence once when completing a recurring task', () => {
    const recurring = createTodoItem({
      name: 'Daily Standup',
      dueDate: '2026-12-08',
      recurrence: RECURRENCE_OPTIONS.DAILY,
      subtasks: [{ id: 's1', title: 'Check PRs', completed: true }],
    });

    let state = todoReducer([recurring], {
      type: TODO_ACTIONS.TOGGLE_ITEM,
      payload: { id: recurring.id },
    });

    assert.equal(state.length, 2);
    assert.equal(state[0].name, 'Daily Standup');
    assert.equal(state[0].completed, false);
    assert.equal(state[0].dueDate, '2026-12-09');
    assert.equal(state[0].subtasks[0].completed, false);
    assert.equal(state[1].completed, true);
    assert.equal(state[1].recurrenceSpawned, true);

    // Toggling the already-spawned item off and back on must not spawn duplicates
    state = todoReducer(state, { type: TODO_ACTIONS.TOGGLE_ITEM, payload: { id: recurring.id } });
    state = todoReducer(state, { type: TODO_ACTIONS.TOGGLE_ITEM, payload: { id: recurring.id } });
    assert.equal(state.length, 2);
  });

  it('manages subtasks, bulk actions, and restore', () => {
    const t1 = createTodoItem({ name: 'One' });
    const t2 = createTodoItem({ name: 'Two' });
    let state = [t1, t2];

    state = todoReducer(state, {
      type: TODO_ACTIONS.ADD_SUBTASK,
      payload: { todoId: t1.id, title: 'Step 1' },
    });
    const subId = state[0].subtasks[0].id;

    state = todoReducer(state, {
      type: TODO_ACTIONS.TOGGLE_SUBTASK,
      payload: { todoId: t1.id, subtaskId: subId },
    });
    assert.equal(state[0].subtasks[0].completed, true);

    state = todoReducer(state, {
      type: TODO_ACTIONS.DELETE_SUBTASK,
      payload: { todoId: t1.id, subtaskId: subId },
    });
    assert.equal(state[0].subtasks.length, 0);

    state = todoReducer(state, { type: TODO_ACTIONS.MARK_ALL_COMPLETED });
    assert.ok(state.every((t) => t.completed));

    state = todoReducer(state, { type: TODO_ACTIONS.CLEAR_COMPLETED });
    assert.equal(state.length, 0);

    state = todoReducer(state, {
      type: TODO_ACTIONS.RESTORE_ITEM,
      payload: { item: t1, index: 0 },
    });
    assert.equal(state.length, 1);
    assert.equal(state[0].id, t1.id);
  });

  it('transitions workflow status via SET_TASK_STATUS and spawns recurring tasks', () => {
    const item = createTodoItem({
      name: 'Weekly Sync',
      dueDate: '2026-12-10',
      recurrence: RECURRENCE_OPTIONS.WEEKLY,
    });
    assert.equal(item.status, TASK_STATUS.TODO);

    let state = todoReducer([item], {
      type: TODO_ACTIONS.SET_TASK_STATUS,
      payload: { id: item.id, status: TASK_STATUS.IN_PROGRESS },
    });
    assert.equal(state[0].status, TASK_STATUS.IN_PROGRESS);
    assert.equal(state[0].completed, false);

    state = todoReducer(state, {
      type: TODO_ACTIONS.SET_TASK_STATUS,
      payload: { id: item.id, status: TASK_STATUS.DONE },
    });
    assert.equal(state.length, 2);
    assert.equal(state[0].dueDate, '2026-12-17');
    assert.equal(state[0].status, TASK_STATUS.TODO);
    assert.equal(state[1].status, TASK_STATUS.DONE);
    assert.equal(state[1].completed, true);
  });

  it('supports batch complete, priority update, and delete', () => {
    const a = createTodoItem({ name: 'Alpha', priority: PRIORITY_LEVELS.LOW });
    const b = createTodoItem({ name: 'Beta', priority: PRIORITY_LEVELS.LOW });
    const c = createTodoItem({ name: 'Gamma', priority: PRIORITY_LEVELS.MEDIUM });
    let state = [a, b, c];

    state = todoReducer(state, {
      type: TODO_ACTIONS.BULK_UPDATE_PRIORITY,
      payload: { ids: [a.id, b.id], priority: PRIORITY_LEVELS.URGENT },
    });
    assert.equal(state[0].priority, PRIORITY_LEVELS.URGENT);
    assert.equal(state[1].priority, PRIORITY_LEVELS.URGENT);
    assert.equal(state[2].priority, PRIORITY_LEVELS.MEDIUM);

    state = todoReducer(state, {
      type: TODO_ACTIONS.BULK_COMPLETE,
      payload: { ids: [a.id, c.id] },
    });
    assert.equal(state[0].completed, true);
    assert.equal(state[0].status, TASK_STATUS.DONE);
    assert.equal(state[1].completed, false);
    assert.equal(state[2].completed, true);

    state = todoReducer(state, {
      type: TODO_ACTIONS.BULK_DELETE,
      payload: { ids: [b.id] },
    });
    assert.deepEqual(state.map((t) => t.name), ['Alpha', 'Gamma']);
  });

  it('soft-deletes to trash, restores, and empties trash cleanly', () => {
    const a = createTodoItem({ name: 'Keep Me' });
    const b = createTodoItem({ name: 'Trash Me', completed: true });
    let state = [a, b];

    state = todoReducer(state, {
      type: TODO_ACTIONS.SOFT_DELETE_ITEM,
      payload: { id: b.id },
    });
    assert.equal(state[1].trashed, true);
    assert.ok(state[1].trashedAt);

    // CLEAR_COMPLETED must not remove trashed items
    state = todoReducer(state, { type: TODO_ACTIONS.CLEAR_COMPLETED });
    assert.equal(state.length, 2);

    state = todoReducer(state, {
      type: TODO_ACTIONS.RESTORE_FROM_TRASH,
      payload: { id: b.id },
    });
    assert.equal(state[1].trashed, false);
    assert.equal(state[1].trashedAt, '');

    state = todoReducer(state, {
      type: TODO_ACTIONS.SOFT_DELETE_ITEM,
      payload: { id: b.id },
    });
    state = todoReducer(state, { type: TODO_ACTIONS.EMPTY_TRASH });
    assert.equal(state.length, 1);
    assert.equal(state[0].id, a.id);
  });
});
