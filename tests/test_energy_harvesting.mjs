import assert from 'node:assert/strict';
import { scenarios, simulate } from '../docs/frontiers/energy-harvesting-model.mjs';

for (const scenario of [...Object.values(scenarios), { peakWatts: 18, loadWatts: 0, capacityWh: 0, initialWh: 0 }]) {
  const run = simulate(scenario);
  assert.ok(Math.abs(run.residual) < 1e-9);
  assert.ok(Math.abs(run.served + run.unserved - 168 * scenario.loadWatts) < 1e-9);
  assert.ok(run.steps.every(step => step.stored >= -1e-9 && step.stored <= scenario.capacityWh + 1e-9));
}
assert.ok(simulate(scenarios.solar).unserved < 1e-9);
const reserve = simulate(scenarios.reserve);
assert.equal(reserve.input, 0);
assert.ok(reserve.served < scenarios.reserve.initialWh && reserve.stored === 0);
assert.ok(simulate(scenarios.undersized).unserved > 0);
assert.throws(() => simulate({ ...scenarios.solar, initialWh: 100 }), RangeError);
console.log('Energy balances, load coverage, and storage limits verified.');
