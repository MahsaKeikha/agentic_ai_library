import { scenarios, simulate, sizeSystems } from './energy-harvesting-model.mjs?v=frontier';

const get = id => document.getElementById(id);
const fields = [...Object.keys(scenarios.solar), 'windWatts'].map(get);
const weather = get('weather');
const scenarioButtons = [...document.querySelectorAll('[data-scenario]')];
const perspectiveButtons = [...document.querySelectorAll('[data-perspective]')];
const hour = get('energy-hour');
const canvas = get('energy-chart');
const wh = value => `${Math.abs(value) < 0.005 ? '0.00' : value.toFixed(2)} Wh`;
let result;
let design;
let stage = 'harvest';
let series = 'stored';
let sizingKey;
const architecture = {
  harvest: ['Harvest from external sources', 'Estimate electrical energy delivered by solar and wind before dispatch.',
    step => `Solar ${wh(step.solar)} · Wind ${wh(step.wind)}`],
  dispatch: ['Dispatch through the electric bus', 'Serve demand directly from generation. Draw on the battery when generation falls short.',
    step => `Delivered ${wh(step.served)} · Unserved ${wh(step.unserved)}`],
  storage: ['Carry reserve between hours', 'Charge from excess generation within battery capacity. Conversion and standby losses reduce stored energy.',
    step => `Charging input ${wh(step.charge)} · Reserve ${wh(step.stored)}`],
  verify: ['Close the energy ledger', 'Check input, delivery, curtailment, losses, and the net change in battery reserve.',
    step => `Hourly losses ${wh(step.losses)} · Weekly residual ${wh(result.residual)}`],
};
let perspective = 'verifier';

function inspect() {
  const index = Number(hour.value) - 1;
  const step = result.steps[index];
  hour.labels[0].querySelector('output').value = `Hour ${index + 1} / 168`;
  get('energy-hour-detail').textContent = `Harvested ${wh(step.input)} · Delivered ${wh(step.served)} · Stored ${wh(step.stored)}`;
  const [title, copy, reading] = architecture[stage];
  get('energy-stage-title').textContent = title;
  get('energy-stage-copy').textContent = copy;
  get('energy-stage-reading').textContent = `Hour ${index + 1} · ${reading(step)}`;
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
  const maximum = series === 'stored'
    ? Math.max(1, design.capacityWh) : Math.max(1, design.peakWatts + design.windWatts, design.loadWatts);
  const y = value => height - 15 - value * (height - 30) / maximum;
  ctx.strokeStyle = '#294659';
  for (let i = 0; i < 168; i += 24) {
    ctx.beginPath();
    ctx.moveTo(x(i), 8);
    ctx.lineTo(x(i), height - 8);
    ctx.stroke();
  }
  const lines = series === 'stored'
    ? [['stored', '#69ebc8']]
    : [['input', '#8bc7ff'], ['served', '#69ebc8'], ['unserved', '#f1a57c']];
  ctx.lineWidth = 2.5;
  for (const [key, color] of lines) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    result.steps.forEach((step, i) => {
      if (i === 0) ctx.moveTo(x(i), y(step[key]));
      else ctx.lineTo(x(i), y(step[key]));
    });
    ctx.stroke();
  }
  ctx.fillStyle = '#f6df93';
  ctx.beginPath();
  ctx.arc(x(index), y(result.steps[index][lines[0][0]]), 5, 0, Math.PI * 2);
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
  design = { ...Object.fromEntries(fields.map(field => [field.id, Number(field.value)])), weather: weather.value };
  fields.forEach(field => {
    field.labels[0].querySelector('output').value = `${field.value} ${field.id.endsWith('Wh') ? 'Wh' : 'W'}`;
  });
  result = simulate(design);
  get('energy-coverage').textContent = `${(100 * result.served / (result.served + result.unserved)).toFixed(1)}%`;
  get('energy-unserved').textContent = wh(result.unserved);
  get('energy-stored').textContent = wh(result.stored);
  scenarioButtons.forEach(button => {
    const match = design.weather === 'clear' && design.windWatts === 0 &&
      Object.entries(scenarios[button.dataset.scenario]).every(([key, value]) => design[key] === value);
    button.setAttribute('aria-pressed', String(match));
  });
  inspect();
  review();
  updateSizing();
}

function updateSizing() {
  const key = [design.loadWatts, design.windWatts, design.weather].join('/');
  if (key === sizingKey) return;
  sizingKey = key;
  const candidates = sizeSystems(design);
  const target = get('energy-candidates');
  if (!candidates.length) {
    target.textContent = 'No tested design meets both targets within 30 W of solar and 120 Wh of storage.';
    return;
  }
  target.replaceChildren(...candidates.map(candidate => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${candidate.peakWatts} W solar · ${candidate.capacityWh} Wh storage`;
    button.addEventListener('click', () => {
      get('initialWh').max = candidate.capacityWh;
      Object.entries(candidate).forEach(([id, value]) => { get(id).value = value; });
      render();
      get('peakWatts').focus();
    });
    return button;
  }));
}

scenarioButtons.forEach(button => button.addEventListener('click', () => {
  const scenario = scenarios[button.dataset.scenario];
  get('initialWh').max = scenario.capacityWh;
  weather.value = 'clear';
  fields.forEach(field => { field.value = scenario[field.id] ?? 0; });
  render();
}));
perspectiveButtons.forEach(button => button.addEventListener('click', () => {
  perspective = button.dataset.perspective;
  perspectiveButtons.forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
  review();
}));
for (const button of document.querySelectorAll('[data-stage], [data-series]')) {
  button.addEventListener('click', () => {
    const attribute = button.hasAttribute('data-stage') ? 'stage' : 'series';
    if (attribute === 'stage') stage = button.dataset.stage;
    else {
      series = button.dataset.series;
      get('energy-chart-title').textContent = series === 'stored'
        ? 'Stored energy over seven days' : 'Hourly energy supply and demand';
      get('energy-chart-key').textContent = series === 'stored'
        ? 'Mint · Battery reserve' : 'Blue · Input · Mint · Delivered · Amber · Unserved';
    }
    document.querySelectorAll(`[data-${attribute}]`).forEach(candidate =>
      candidate.setAttribute('aria-pressed', String(candidate === button))
    );
    inspect();
  });
}
weather.addEventListener('change', render);
fields.forEach(field => field.addEventListener('input', render));
hour.addEventListener('input', inspect);
render();
new ResizeObserver(inspect).observe(canvas);
