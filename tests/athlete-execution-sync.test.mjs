import { strict as assert } from 'assert';
import { test } from 'node:test';

test('Athlete Execution: Offline queue preserves idempotency key and prevents duplicate completion', () => {
  const queue = [];
  const completedIds = new Set();

  function queueWorkoutLog(log) {
    if (completedIds.has(log.idempotencyKey)) {
      return { queued: false, duplicate: true };
    }
    queue.push({ ...log, syncState: 'pending_sync' });
    return { queued: true, duplicate: false };
  }

  function syncQueue() {
    for (const item of queue) {
      if (!completedIds.has(item.idempotencyKey)) {
        completedIds.add(item.idempotencyKey);
        item.syncState = 'synced';
      }
    }
    return queue.filter(i => i.syncState === 'synced').length;
  }

  const first = queueWorkoutLog({ idempotencyKey: 'wk-20261202-01', sets: 4, reps: 10, weightKg: 80 });
  assert.equal(first.queued, true);
  assert.equal(syncQueue(), 1);

  const retry = queueWorkoutLog({ idempotencyKey: 'wk-20261202-01', sets: 4, reps: 10, weightKg: 80 });
  assert.equal(retry.duplicate, true);
});
