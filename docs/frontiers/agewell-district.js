(() => {
  'use strict';

  const lab = document.getElementById('aw-district-lab');
  const model = window.AgewellDistrict;
  const policies = [
    ['Consent before sensing', '<label><input name="consent" type="checkbox" checked> Resident permits optional sensing and check-ins</label>'],
    ['Support without surveillance', '<label>Environmental data<select name="data"><option value="minimal">One room-level reading when needed</option><option value="manual">Sensor-free manual support</option></select></label>'],
    ['Human relationships', '<label>Human support slots per hour <output id="aw-district-staff">2</output><input name="staff" type="range" min="0" max="4" value="2"></label>'],
    ['Clinical authority', '<label><input name="reviewer" type="checkbox" checked> Qualified reviewer available</label>'],
    ['Accessibility', '<label><input name="lift" type="checkbox" checked> Step-free lift connection available</label><label><input name="shuttle" type="checkbox" checked> Accessible shuttle available</label>'],
    ['Independence outcomes', '<label>Service queue ordering<select name="priority"><option value="independence">Resident-chosen goals first</option><option value="arrival">Oldest requests first</option></select></label>']
  ];
  const zones = {home: 'Adaptive homes', mobility: 'Accessible mobility', care: 'Human review'};
  lab.innerHTML = `
    <div class="district-toolbar">
      <label>District scenario <select id="district-scenario">${Object.entries(model.scenarios).filter(([key]) => key !== 'mixed').map(([key, scenario]) =>
        `<option value="${key}">${scenario.name}</option>`).join('')}</select></label>
      <div class="district-actions">
        <button type="button" id="district-play">Run day</button>
        <button type="button" id="district-step">Advance 1 hour</button>
        <button type="button" id="district-reset">Reset</button>
      </div>
      <p id="district-clock" role="status">08:00 · Ready</p>
    </div>
    <div class="district-console">
      <form id="district-policy" aria-label="District policies">
        ${policies.map(([label, fields]) => `<fieldset><legend>${label}</legend>${fields}</fieldset>`).join('')}
        <p id="district-policy-note">Changes apply to the next simulated hour.</p>
      </form>
      <div class="district-visual">
        <figure class="district-map">
          <img src="frontiers/agewell-charter-district.webp" alt="Concept district with residences, transit, and care facilities" width="1440" height="810" loading="lazy">
          ${Object.entries(zones).map(([key, label]) => `<button type="button" data-district-zone="${key}" aria-pressed="false"><span>${label}</span><strong>Ready</strong></button>`).join('')}
          <figcaption>Concept map · Select a system to filter the decision log</figcaption>
        </figure>
        <dl class="district-metrics">
          <div><dt>Services completed</dt><dd id="district-completed">0</dd></div>
          <div><dt>Resident goals completed</dt><dd id="district-goals">0</dd><small id="district-baseline">Reference run: 0</small></div>
          <div><dt>Queue at hour end</dt><dd id="district-pending">0</dd></div>
          <div><dt>Sensor readings this hour</dt><dd id="district-sensors">0</dd></div>
        </dl>
      </div>
    </div>
    <div class="district-history">
      <h3>Replay an hour</h3>
      <div id="district-hours" role="group" aria-label="Simulation hours">${Array.from({length: model.HOURS}, (_, index) =>
        `<button type="button" data-district-hour="${index}" disabled aria-pressed="false">${String(index + 8).padStart(2, '0')}:00</button>`).join('')}</div>
      <details><summary>Inspect policy snapshot for this hour</summary><p id="district-snapshot">Run an hour to capture its active policies.</p></details>
      <details><summary>How the comparison works</summary><p>The reference run uses the same synthetic arrivals and starting outage, with the default policies held constant. Counts describe this simulation. They are independent of real resident outcomes.</p></details>
    </div>
    <div class="district-log">
      <h3 id="district-log-title">District decision log</h3>
      <div id="district-events"><p>Advance one hour or run the day to inspect the decisions.</p></div>
    </div>`;

  const get = id => document.getElementById(id);
  const scenario = get('district-scenario');
  const form = get('district-policy');
  const play = get('district-play');
  const step = get('district-step');
  const zoneButtons = [...lab.querySelectorAll('[data-district-zone]')];
  const hourButtons = [...lab.querySelectorAll('[data-district-hour]')];
  let state = model.create(scenario.value);
  let timer = null;
  let selectedHour = -1;
  let selectedZone = '';

  function getPolicy() {
    const field = name => form.elements.namedItem(name);
    return {
      consent: field('consent').checked,
      data: field('data').value,
      staff: Number(field('staff').value),
      reviewer: field('reviewer').checked,
      lift: field('lift').checked,
      shuttle: field('shuttle').checked,
      priority: field('priority').value
    };
  }

  function render() {
    const index = selectedHour;
    const hour = state.hours[index];
    const reference = model.baseline(state.scenario, index + 1).hours[index];
    const complete = state.hours.length === model.HOURS;
    get('district-completed').textContent = hour?.totals.completed ?? 0;
    get('district-goals').textContent = hour?.totals.goals ?? 0;
    get('district-baseline').textContent = 'Reference run: ' + (reference?.totals.goals ?? 0);
    get('district-pending').textContent = hour?.pending ?? 0;
    get('district-sensors').textContent = hour?.sensors ?? 0;
    if (hour) {
      const p = hour.policy;
      get('district-snapshot').textContent = [
        p.consent ? 'Consent active' : 'Consent withdrawn',
        p.data === 'minimal' ? 'Limited room reading' : 'Manual support',
        p.staff + ' human support slots',
        p.reviewer ? 'Qualified reviewer available' : 'Qualified reviewer unavailable',
        p.lift ? 'Lift available' : 'Lift unavailable',
        p.shuttle ? 'Shuttle available' : 'Shuttle unavailable',
        p.priority === 'independence' ? 'Resident goals first' : 'Oldest requests first'
      ].join(' · ');
    } else get('district-snapshot').textContent = 'Run an hour to capture its active policies.';
    get('district-clock').textContent = hour
      ? hourButtons[index].textContent + ' · ' + (index < state.hours.length - 1 ? 'Replay' : complete ? 'Day complete' : 'Hour evaluated')
      : '08:00 · Ready';
    play.textContent = timer ? 'Pause' : state.hours.length ? 'Resume day' : 'Run day';
    play.disabled = complete;
    step.disabled = complete || timer !== null;
    hourButtons.forEach((button, i) => {
      button.disabled = i >= state.hours.length;
      button.setAttribute('aria-pressed', String(i === index));
    });

    zoneButtons.forEach(button => {
      const zone = button.dataset.districtZone;
      const events = hour?.events.filter(event => event.zone === zone) || [];
      const held = events.filter(event => event.status === 'Queued').length;
      button.setAttribute('aria-pressed', String(zone === selectedZone));
      button.querySelector('strong').textContent = held ? held + ' queued'
        : events.length ? events.length + ' evaluated' : hour ? 'No requests' : 'Ready';
    });
    const list = get('district-events');
    list.replaceChildren();
    get('district-log-title').textContent = selectedZone ? zones[selectedZone] + ' decisions' : 'District decision log';
    const events = hour?.events.filter(event => !selectedZone || selectedZone === event.zone) || [];
    if (!events.length) {
      const message = document.createElement('p');
      message.textContent = hour ? 'No requests in this view for the selected hour.' : 'Advance one hour or run the day to inspect the decisions.';
      list.append(message);
      return;
    }
    events.forEach(event => {
      const row = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = event.status + ' · ' + event.service;
      row.dataset.status = event.status;
      const reason = document.createElement('p');
      reason.textContent = event.reason + (event.route ? ' Route: ' + event.route + '.' : '');
      row.append(summary, reason);
      list.append(row);
    });
  }

  function pause() {
    clearInterval(timer);
    timer = null;
  }

  function advance() {
    state = model.step(state, getPolicy());
    selectedHour = state.hours.length - 1;
    if (state.hours.length === model.HOURS) pause();
    get('district-policy-note').textContent = 'Changes apply to the next simulated hour.';
    render();
  }

  function reset() {
    pause();
    form.reset();
    form.elements.namedItem('lift').checked = scenario.value !== 'outage';
    get('aw-district-staff').value = form.elements.namedItem('staff').value;
    get('district-policy-note').textContent = 'Changes apply to the next simulated hour.';
    state = model.create(scenario.value);
    selectedHour = -1;
    selectedZone = '';
    render();
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', () => {
    get('aw-district-staff').value = form.elements.namedItem('staff').value;
    get('district-policy-note').textContent = state.hours.length === model.HOURS
      ? 'Reset to run a new day with different policies.'
      : 'Policy updated. The next hour will use this configuration.';
  });
  scenario.addEventListener('change', reset);
  get('district-reset').addEventListener('click', reset);
  step.addEventListener('click', advance);
  play.addEventListener('click', () => {
    if (timer) {
      pause();
      render();
    } else {
      timer = setInterval(advance, 850);
      advance();
    }
  });
  zoneButtons.forEach(button => button.addEventListener('click', () => {
    const zone = button.dataset.districtZone;
    selectedZone = selectedZone === zone ? '' : zone;
    render();
  }));
  hourButtons.forEach((button, index) => button.addEventListener('click', () => {
    pause();
    selectedHour = index;
    render();
  }));
  document.addEventListener('agewell:district-config', ({detail}) => {
    if (!detail || !Object.hasOwn(model.scenarios, detail.scenario)) return;
    if (state.hours.length && !window.confirm('Start a new district run with this configuration?')) return;
    scenario.value = detail.scenario;
    reset();
    for (const name of ['consent', 'lift', 'shuttle']) {
      if (typeof detail.policy?.[name] === 'boolean') form.elements[name].checked = detail.policy[name];
    }
    if (Number.isInteger(detail.policy?.staff)) form.elements.staff.value = detail.policy.staff;
    form.dispatchEvent(new Event('input'));
  });
  reset();
})();
