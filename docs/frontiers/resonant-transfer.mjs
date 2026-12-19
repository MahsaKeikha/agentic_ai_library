import { nominal, sweep, transfer } from './resonant-transfer-model.mjs';

const get = id => document.getElementById(id);
const coupling = get('resonance-coupling');
const frequency = get('resonance-frequency');
const tuning = get('resonance-tuning');
const canvas = get('resonance-chart');
const presets = {
  aligned: nominal,
  offset: { ...nominal, coupling: 0.04 },
  detuned: { ...nominal, receiverTuning: 1.09 },
};
const buttons = [...document.querySelectorAll('[data-resonance]')];
const watts = value => `${value.toFixed(2)} W`;
let best;

function plot(points, configuration, delivered) {
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const context = canvas.getContext('2d');
  if (!context) return;
  context.scale(ratio, ratio);
  const x = frequency => 12 + (frequency - 0.85) / 0.3 * (width - 24);
  const y = power => height - 12 - power / 100 * (height - 24);
  context.strokeStyle = '#36516a';
  for (const power of [0, 25, 50, 75, 100]) {
    context.beginPath();
    context.moveTo(12, y(power));
    context.lineTo(width - 12, y(power));
    context.stroke();
  }
  context.strokeStyle = '#89eed6';
  context.lineWidth = 2.5;
  context.beginPath();
  for (const [index, point] of points.entries()) {
    if (index === 0) context.moveTo(x(point.frequency), y(point.delivered));
    else context.lineTo(x(point.frequency), y(point.delivered));
  }
  context.stroke();
  context.fillStyle = '#ffe2a3';
  context.beginPath();
  context.arc(x(configuration.frequency), y(delivered), 5, 0, 2 * Math.PI);
  context.fill();
}

function render() {
  const configuration = { coupling: Number(coupling.value), frequency: Number(frequency.value), receiverTuning: Number(tuning.value) };
  const result = transfer(configuration);
  const points = sweep(configuration);
  best = points.reduce((highest, point) => point.delivered > highest.delivered ? point : highest);
  for (const [input, digits] of [[coupling, 2], [frequency, 3], [tuning, 2]]) {
    input.labels[0].querySelector('output').value = Number(input.value).toFixed(digits);
  }
  for (const button of buttons) {
    const active = Object.entries(presets[button.dataset.resonance]).every(([key, value]) => configuration[key] === value);
    button.setAttribute('aria-pressed', String(active));
  }
  get('resonance-delivered').textContent = watts(result.delivered);
  get('resonance-loss').textContent = watts(result.transmitterLoss + result.receiverLoss);
  get('resonance-loss-detail').textContent = `Transmitter heat ${watts(result.transmitterLoss)} · Receiver heat ${watts(result.receiverLoss)}`;
  get('resonance-optimum').textContent = `Best in this sweep: ${watts(best.delivered)} at ${best.frequency.toFixed(3)}× reference.`;
  plot(points, configuration, result.delivered);
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    const configuration = presets[button.dataset.resonance];
    coupling.value = configuration.coupling;
    frequency.value = configuration.frequency;
    tuning.value = configuration.receiverTuning;
    render();
  });
}
get('resonance-autotune').addEventListener('click', () => {
  frequency.value = best.frequency;
  render();
});
for (const input of [coupling, frequency, tuning]) input.addEventListener('input', render);
render();
new ResizeObserver(render).observe(canvas);
