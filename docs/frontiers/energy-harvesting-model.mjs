export const scenarios = {
  solar: { peakWatts: 18, loadWatts: 3, capacityWh: 65, initialWh: 24 },
  reserve: { peakWatts: 0, loadWatts: 3, capacityWh: 65, initialWh: 24 },
  undersized: { peakWatts: 7, loadWatts: 3, capacityWh: 24, initialWh: 12 },
};

export function simulate({ peakWatts, loadWatts, capacityWh, initialWh }) {
  const inputs = [peakWatts, loadWatts, capacityWh, initialWh];
  if (inputs.some(value => !Number.isFinite(value) || value < 0) || initialWh > capacityWh) {
    throw new RangeError('Use finite nonnegative inputs and an initial reserve within capacity.');
  }
  const efficiency = 0.9;
  const steps = [];
  let stored = initialWh;
  for (let hour = 0; hour < 168; hour++) {
    const daylightPhase = (hour % 24 + 0.5 - 6) / 12;
    const input = daylightPhase > 0 && daylightPhase < 1
      ? peakWatts * Math.sin(Math.PI * daylightPhase) : 0;
    const standby = stored * 0.001;
    stored -= standby;
    const direct = Math.min(input, loadWatts);
    const excess = input - direct;
    const charge = Math.min(excess, Math.max(0, capacityWh - stored) / efficiency);
    const withdrawal = Math.min(stored, (loadWatts - direct) / efficiency);
    stored += charge * efficiency - withdrawal;
    const served = direct + withdrawal * efficiency;
    steps.push({ input, served, unserved: loadWatts - served, curtailed: excess - charge,
      losses: standby + (charge + withdrawal) * (1 - efficiency), stored });
  }
  const totals = Object.fromEntries(['input', 'served', 'unserved', 'curtailed', 'losses']
    .map(key => [key, steps.reduce((sum, step) => sum + step[key], 0)]));
  const change = stored - initialWh;
  const residual = totals.input - totals.served - totals.curtailed - totals.losses - change;
  return { ...totals, stored, change, residual, steps };
}
