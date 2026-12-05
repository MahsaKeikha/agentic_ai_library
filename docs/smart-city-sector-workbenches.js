(() => {
  const get = id => document.getElementById(id);
  const root = get('city-atlas-lab');
  const run = get('city-run');
  const source = get('city-scenario');
  const picker = get('mega-scenario');
  const core = window.SmartCityAgenticCore;
  const buttons = [...root.querySelectorAll('[data-mega-sector]')];
  const sector = (title, description, image, target, scenario, metrics, evidence, open) =>
    ({ title, description, image, target, scenario, metrics, evidence, open });

  const tool = (...prefixes) => event => prefixes.some(prefix => event.payload?.tool?.startsWith(prefix));
  const eventType = (...types) => event => types.includes(event.type);
  const number = (value, unit = '') => value == null ? '—' : value + unit;
  const map = district => () => root.ownerDocument.querySelector(`#city-map [data-district="${district}"]`)?.click();
  const sectors = {
    solar: sector('SolarCity', 'Model solar generation and battery dispatch under peak grid load.', 'flagship/energy.webp',
      '#exp-solar_capacity_mw', ['heat', 'Peak load and battery dispatch'],
      [['Solar output', s => number(s.energy?.solar_output_mw, ' MW')], ['Battery discharge', s => number(s.energy?.battery_discharge_mw, ' MW')]],
      e => eventType('energy.observation', 'energy.dispatch')(e) || tool('city.grid.')(e)),
    compute: sector('AI compute campus', 'Compare facility power and how much flexible workload can be shifted.', 'operations.webp',
      '#exp-pue', ['heat', 'Cooling load and workload flexibility'],
      [['Facility demand', s => number(s.energy?.data_center_total_mw, ' MW')], ['Flexible load shifted', s => number(s.energy?.workload_shift_mw, ' MW')]],
      eventType('energy.observation', 'energy.dispatch', 'energy.workload')),
    fab: sector('Advanced manufacturing', 'Plan industrial assets, resource constraints, and readiness gates.', 'utilities.webp',
      '#district-01', null, [], null, () => {
        const site = get('pilot-site');
        site.value = 'industrial';
        site.dispatchEvent(new Event('change', { bubbles: true }));
      }),
    mobility: sector('Autonomous mobility', 'Inspect routing and signal coordination when a tunnel closes.', 'flagship/mobility.webp',
      '#city-map', ['flood', 'Tunnel closure and emergency routes'],
      [['Traffic index', s => s.city.traffic_index], ['Emergency ETA', s => number(s.city.emergency_eta_min, ' min')]],
      tool('city.mobility.', 'city.transit.', 'city.emergency.'), map('mobility')),
    water: sector('Water resilience', 'Follow pump coordination and flood depth during a drainage incident.', 'flagship/water.webp',
      '#city-map', ['flood', 'Stormwater pumping and flood depth'],
      [['Flood depth', s => number(s.city.flood_depth_cm, ' cm')], ['Reservoir level', s => number(s.city.reservoir_pct, '%')]],
      tool('city.water.'), map('water')),
    health: sector('Health & public safety', 'Inspect emergency access and protections for critical services.', 'flagship/authority.webp',
      '#city-map', ['flood', 'Hospital access during flooding'],
      [['Emergency ETA', s => number(s.city.emergency_eta_min, ' min')], ['Hospital power', s => s.city.hospital_power]],
      tool('city.emergency.', 'city.citizen.alert.'), map('medical')),
    civic: sector('Civic intelligence', 'See how civic policy handles a request that exceeds its authority.', 'charter/people.webp',
      '#city-stakeholder-console', ['cyber', 'Civic authority and privacy review'],
      [['Protected requests denied', s => s.counters.denied_actions], ['Human review', s => s.authority.human_gate_required ? 'Required' : 'Pending']],
      eventType('tool.denied', 'evidence.preserved'), () => get('stake-tab-gov')?.click()),
    twin: sector('Urban digital twin', 'Inspect synchronization and projections. A secondary fault tests stale model evidence.', 'flagship/twin.webp',
      '#city-architecture', ['heat', 'Twin synchronization and impact projection'],
      [['Model synchronization', s => s.twin.sync], ['Model uncertainty', s => number(Math.round(s.twin.uncertainty * 100), '%')]],
      e => eventType('fault.injected')(e) || tool('city.twin.')(e),
      () => document.querySelector('.city-agent[data-system=TWIN]')?.click())
  };

  let key = 'solar';
  let state;
  function resetEvidence() {
    get('mega-payload').textContent = 'Select a sector event to inspect its evidence.';
  }
  function render() {
    const selected = sectors[key];
    const busy = run.disabled;
    buttons.forEach(button => { button.disabled = busy; });
    ['mega-run', 'mega-fault', 'mega-reset', 'mega-scenario'].forEach(id => { get(id).disabled = busy; });
    if (!selected.scenario) return;

    const [scenario] = selected.scenario;
    const matchingState = state?.scenario.id === scenario ? state : null;
    const current = matchingState || core.createState(scenario);
    const values = [busy ? 'RUNNING' : current.status, ...selected.metrics.map(([, measure]) => measure(current)),
      current.counters.handoffs, current.blockers.length];
    ['mega-status', 'mega-grid', 'mega-eta', 'mega-handoffs', 'mega-blockers'].forEach((id, index) => {
      get(id).textContent = values[index] ?? '—';
    });
    get('mega-metric').textContent = selected.metrics.map(([label, measure]) => `${label}: ${measure(current) ?? '—'}`).join(' · ');
    get('mega-fault').disabled = busy || !matchingState || matchingState.status === 'READY' || key === 'civic' || matchingState.secondary_fault_injected;

    const list = get('mega-events');
    const items = (matchingState?.events || []).filter(selected.evidence);
    list.replaceChildren();
    if (!items.length) list.textContent = matchingState && matchingState.status !== 'READY'
      ? 'The run produced no events for this sector. Open the full runtime to inspect the citywide trace.'
      : `Run the ${selected.title} experiment to inspect sector evidence.`;
    items.forEach(event => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = `${event.actor} · ${event.summary}`;
      button.addEventListener('click', () => {
        get('mega-payload').textContent = JSON.stringify(event, null, 2);
      });
      list.append(button);
    });
  }
  function configureScenario() {
    const selected = sectors[key];
    const [scenario] = selected.scenario;
    source.value = scenario;
    if (key === 'solar' || key === 'compute') get('exp-energy-enabled').checked = true;
    source.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function select(next) {
    key = next;
    const selected = sectors[key];
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.megaSector === key)));
    get('mega-code').textContent = key.toUpperCase();
    get('mega-title').textContent = selected.title;
    get('mega-desc').textContent = selected.description;
    get('mega-art').src = 'smart-city-art/' + selected.image;
    get('mega-open').href = selected.target;
    get('mega-open').textContent = selected.scenario ? 'Open sector controls ↗' : 'Open manufacturing pilot ↗';
    get('mega-workbench-title').textContent = selected.title + (selected.scenario ? ' experiment' : ' pilot planning');
    get('mega-planning').hidden = Boolean(selected.scenario);
    root.querySelectorAll('.mega-command,.mega-kpis,.mega-evidence').forEach(panel => { panel.hidden = !selected.scenario; });
    resetEvidence();
    if (selected.scenario) {
      picker.replaceChildren(new Option(selected.scenario[1], selected.scenario[0]));
      selected.metrics.forEach(([label], index) => {
        get(index ? 'mega-eta' : 'mega-grid').previousElementSibling.textContent = label;
      });
      if (source.value !== selected.scenario[0]) configureScenario();
    } else {
      get('mega-metric').textContent = '';
    }
    render();
  }

  buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.megaSector)));
  ['mega-open', 'mega-pilot'].forEach(id => get(id).addEventListener('click', () => sectors[key].open?.()));
  get('mega-run').addEventListener('click', () => { configureScenario(); run.click(); });
  get('mega-fault').addEventListener('click', () => get('city-inject').click());
  get('mega-reset').addEventListener('click', configureScenario);
  window.addEventListener('city:state', event => {
    state = event.detail;
    if (state.status === 'READY') resetEvidence();
    render();
  });
  new MutationObserver(render).observe(run, { attributes: true, attributeFilter: ['disabled'] });
  select(key);
})();
