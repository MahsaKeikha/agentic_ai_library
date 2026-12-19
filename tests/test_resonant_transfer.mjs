import assert from 'node:assert/strict';
import { nominal, sweep, transfer } from '../docs/frontiers/resonant-transfer-model.mjs';

const baseline = transfer(nominal);
assert.equal(transfer({ ...nominal, coupling: 0 }).delivered, 0);
assert.ok(transfer({ ...nominal, coupling: 0.04 }).delivered < baseline.delivered);
assert.ok(transfer({ ...nominal, receiverTuning: 1.09 }).delivered < baseline.delivered);
for (const point of sweep({ ...nominal, receiverTuning: 1.09 })) {
  assert.ok(Math.abs(point.residual) < 1e-10);
  assert.ok(point.delivered >= 0 && point.efficiency <= 1);
}
assert.ok(Math.max(...sweep({ ...nominal, receiverTuning: 1.09 }).map(p => p.delivered)) >
  transfer({ ...nominal, receiverTuning: 1.09 }).delivered);
assert.equal(transfer({ ...nominal, sourceWatts: 0 }).delivered, 0);
assert.throws(() => transfer({ ...nominal, coupling: 1.1 }), RangeError);
console.log('Resonant transfer, retuning, and supplied power balance verified.');
