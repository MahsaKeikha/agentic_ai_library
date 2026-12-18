import { scenarios, simulate } from './energy-harvesting-model.mjs';

const get = id => document.getElementById(id);
const fields = Object.keys(scenarios.solar).map(get);
const scenarioButtons = [...document.querySelectorAll('[data-scenario]')];
const perspectiveButtons = [...document.querySelectorAll('[data-perspective]')];
const hour = get('energy-hour');
const canvas = get('energy-chart');
const wh = value => `${Math.abs(value) < 0.005 ? '0.00' : value.toFixed(2)} Wh`;
let result;
let perspective = 'verifier';

function inspect() {
  const index = Number(hour.value) - 1;
  const step = result.steps[index];
  hour.labels[0].querySelector('output').value = `Hour ${index + 1} / 168`;
  get('energy-hour-detail').textContent = `Harvested ${wh(step.input)} · Delivered ${wh(step.served)} · Stored ${wh(step.stored)}`;
  draw(index);
}

function draw(index) {
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(ratio, ratio);
  const x = i => 12 + i * (width - 24) / 167;
  const y = value => height - 15 - value * (height - 30) / Math.max(1, Number(get('capacityWh').value));
  ctx.strokeStyle = '#294659';
  for (let i = 0; i < 168; i += 24) {
    ctx.beginPath();
    ctx.moveTo(x(i), 8);
    ctx.lineTo(x(i), height - 8);
    ctx.stroke();
  }
  ctx.strokeStyle = '#69ebc8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  result.steps.forEach((step, i) => {
    if (i === 0) ctx.moveTo(x(i), y(step.stored));
    else ctx.lineTo(x(i), y(step.stored));
  });
  ctx.stroke();
  ctx.fillStyle = '#f6df93';
  ctx.beginPath();
  ctx.arc(x(index), y(result.steps[index].stored), 5, 0, Math.PI * 2);
  ctx.fill();
}

function review() {
  const messages = {
    designer: `The design harvested ${wh(result.input)} and curtailed ${wh(result.curtailed)} once demand and storage limits were accounted for.`,
    operator: `The run served ${wh(result.served)} of requested energy and left ${wh(result.unserved)} unserved.`,
    verifier: Math.abs(result.residual) < 1e-8
      ? 'The ledger closes within numerical tolerance. A closed balance can still leave demand unserved.'
      : 'The ledger failed the numerical balance check.',
  };
  get('energy-perspective').textContent = messages[perspective];
  const entries = [['External input', result.input], ['Load served', result.served],
    ['Curtailed', result.curtailed], ['Losses', result.losses], ['Storage change', result.change],
    ['Balance residual', result.residual]];
  get('energy-ledger').replaceChildren(...entries.map(([label, value]) => {
    const pair = document.createElement('div');
    const term = document.createElement('dt');
    const amount = document.createElement('dd');
    term.textContent = label;
    amount.textContent = wh(value);
    pair.append(term, amount);
    return pair;
  }));
}

function render() {
  const capacity = get('capacityWh');
  const reserve = get('initialWh');
  reserve.max = capacity.value;
  const design = Object.fromEntries(fields.map(field => [field.id, Number(field.value)]));
  fields.forEach(field => {
    field.labels[0].querySelector('output').value = `${field.value} ${field.id.endsWith('Wh') ? 'Wh' : 'W'}`;
  });
  result = simulate(design);
  get('energy-coverage').textContent = `${(100 * result.served / (result.served + result.unserved)).toFixed(1)}%`;
  get('energy-unserved').textContent = wh(result.unserved);
  get('energy-stored').textContent = wh(result.stored);
  scenarioButtons.forEach(button => {
    const match = Object.entries(design).every(([key, value]) => scenarios[button.dataset.scenario][key] === value);
    button.setAttribute('aria-pressed', String(match));
  });
  inspect();
  review();
}

scenarioButtons.forEach(button => button.addEventListener('click', () => {
  const scenario = scenarios[button.dataset.scenario];
  get('initialWh').max = scenario.capacityWh;
  fields.forEach(field => { field.value = scenario[field.id]; });
  render();
}));
perspectiveButtons.forEach(button => button.addEventListener('click', () => {
  perspective = button.dataset.perspective;
  perspectiveButtons.forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
  review();
}));
fields.forEach(field => field.addEventListener('input', render));
hour.addEventListener('input', inspect);
render();
new ResizeObserver(inspect).observe(canvas);
