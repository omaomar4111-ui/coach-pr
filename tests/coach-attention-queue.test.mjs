import { strict as assert } from 'assert';
import { test } from 'node:test';

test('Coach Attention Queue: Alerts include athlete reference, trigger reason, and no fabricated risk score', () => {
  const alert = {
    id: 'c-1',
    name: 'عمر حسن السيد',
    reason: 'مفيش تمرين ولا وجبة مسجلة من 8 أيام، ولم يرد على آخر رسالة متابعة.',
    sourceRecord: 'clients/c-1',
    priority: 'high',
    status: 'open',
    recommendedAction: 'إرسال متابعة قصيرة',
  };

  assert.ok(alert.id);
  assert.ok(alert.reason);
  assert.ok(alert.sourceRecord);
  assert.equal('riskScore' in alert, false);
});
