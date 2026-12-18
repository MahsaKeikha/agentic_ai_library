export const scenarios = {
  solar: { peakWatts: 18, loadWatts: 3, capacityWh: 65, initialWh: 24 },
  reserve: { peakWatts: 0, loadWatts: 3, capacityWh: 65, initialWh: 24 },
  undersized: { peakWatts: 7, loadWatts: 3, capacityWh: 24, initialWh: 12 },
};

export const solarProfiles = {
  clear: [1, 1, 1, 1, 1, 1, 1],
  overcast: [0.55, 0.45, 0.6, 0.38, 0.5, 0.4, 0.7],
  outage: [1, 1, 0, 0, 1, 1, 1],
};

export function simulate({ peakWatts, loadWatts, capacityWh, initialWh, windWatts = 0, weather = 'clear' }) {
  const inputs = [peakWatts, loadWatts, capacityWh, initialWh, windWatts];
  if (inputs.some(value => !Number.isFinite(value) || value < 0) || initialWh > capacityWh) {
    throw new RangeError('Use finite nonnegative inputs and an initial reserve within capacity.');
  }
  if (!Object.hasOwn(solarProfiles, weather)) throw new RangeError('Unknown solar profile.');
  const solarProfile = solarProfiles[weather];
  const efficiency = 0.9;
  const steps = [];
  let stored = initialWh;
  for (let hour = 0; hour < 168; hour++) {
    const daylightPhase = (hour % 24 + 0.5 - 6) / 12;
    const solar = daylightPhase > 0 && daylightPhase < 1
      ? peakWatts * solarProfile[Math.floor(hour / 24)] * Math.sin(Math.PI * daylightPhase) : 0;
    const wind = windWatts * (0.6 + 0.4 * Math.cos(2 * Math.PI * (hour % 36) / 36));
    const input = solar + wind;
    const standby = stored * 0.001;
    stored -= standby;
    const direct = Math.min(input, loadWatts);
    const excess = input - direct;
    const charge = Math.min(excess, Math.max(0, capacityWh - stored) / efficiency);
    const withdrawal = Math.min(stored, (loadWatts - direct) / efficiency);
    stored += charge * efficiency - withdrawal;
    const served = direct + withdrawal * efficiency;
    steps.push({ input, solar, wind, charge, withdrawal, served, unserved: loadWatts - served, curtailed: excess - charge,
      losses: standby + (charge + withdrawal) * (1 - efficiency), stored });
  }
  const totals = Object.fromEntries(['input', 'solar', 'wind', 'served', 'unserved', 'curtailed', 'losses']
    .map(key => [key, steps.reduce((sum, step) => sum + step[key], 0)]));
  const change = stored - initialWh;
  const residual = totals.input - totals.served - totals.curtailed - totals.losses - change;
  return { ...totals, stored, change, residual, steps };
}

export function sizeSystems(design) {
  const candidates = [];
  for (let peakWatts = 0; peakWatts <= 30; peakWatts += 5) {
    for (let capacityWh = 0; capacityWh <= 120; capacityWh += 5) {
      const initialWh = Math.floor(capacityWh / 2);
      const result = simulate({ ...design, peakWatts, capacityWh, initialWh });
      if (result.unserved < 1e-8 && result.change >= -1e-8) {
        candidates.push({ peakWatts, capacityWh, initialWh });
        break;
      }
    }
  }
  // Higher solar power stays on the frontier only if it reduces required storage.
  return candidates.filter((candidate, index) =>
    candidates.slice(0, index).every(prior => prior.capacityWh > candidate.capacityWh));
}
