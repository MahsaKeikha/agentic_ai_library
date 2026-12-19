export const nominal = { coupling: 0.18, frequency: 1, receiverTuning: 1 };

export function transfer({ coupling, frequency, receiverTuning, sourceWatts = 100 }) {
  if (![coupling, frequency, receiverTuning, sourceWatts].every(Number.isFinite) ||
      coupling < 0 || coupling > 1 || frequency <= 0 || receiverTuning <= 0 || sourceWatts < 0) {
    throw new RangeError('Supply a valid coupling, positive frequency ratios, and nonnegative source power.');
  }
  const coilResistance = 0.5;
  const loadResistance = 4;
  const receiverResistance = coilResistance + loadResistance;
  const nominalReactance = 30;
  const receiverReactance = nominalReactance * (frequency - receiverTuning ** 2 / frequency);
  const mutualReactance = frequency * coupling * nominalReactance;
  const currentRatioSquared = mutualReactance ** 2 / (receiverResistance ** 2 + receiverReactance ** 2);
  const primaryCurrentSquared = sourceWatts / (coilResistance + currentRatioSquared * receiverResistance);
  const secondaryCurrentSquared = primaryCurrentSquared * currentRatioSquared;
  const delivered = secondaryCurrentSquared * loadResistance;
  const transmitterLoss = primaryCurrentSquared * coilResistance;
  const receiverLoss = secondaryCurrentSquared * coilResistance;
  return { delivered, transmitterLoss, receiverLoss, efficiency: sourceWatts ? delivered / sourceWatts : 0,
    residual: sourceWatts - delivered - transmitterLoss - receiverLoss };
}

export function sweep(configuration) {
  return Array.from({ length: 61 }, (_, index) => {
    const frequency = (85 + index * 0.5) / 100;
    return { frequency, ...transfer({ ...configuration, frequency }) };
  });
}
