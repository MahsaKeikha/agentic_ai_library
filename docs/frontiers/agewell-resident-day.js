(() => {
  const model = window.AgewellDistrict;
  const root = document.getElementById('resident-day');
  const get = id => document.getElementById(id);
  const form = get('resident-policy');
  const homeForm = get('resident-home-request');
  const agents = {
    comfort: 'Home controls agent',
    meal: 'District meal dispatch agent',
    outing: 'Accessible mobility agent',
    'check-in': 'Staff coordination agent'
  };
  const play = get('resident-play');
  const step = get('resident-step');
  const filter = get('resident-filter');
  const zoneButtons = Array.from(root.querySelectorAll('[data-resident-zone]'));
  const residentNames = { independent: 'Independent living', assisted: 'Assisted living' };
  const time = index => `${String(8 + index).padStart(2, '0')}:00`;
  let state = model.create('mixed');
  let activeHour = -1;
  let activeZone = '';
  let timer;

  const hourButtons = Array.from({ length: model.HOURS }, (_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = time(index);
    button.addEventListener('click', () => {
      pause();
      activeHour = index;
      render();
    });
    return button;
  });
  get('resident-hours').append(...hourButtons);

  function policy() {
    const fields = form.elements;
    return {
      staff: Number(fields.staff.value),
      lift: fields.lift.checked,
      shuttle: fields.shuttle.checked,
      reviewer: fields.reviewer.checked,
      residentConsent: {
        independent: fields.independent.checked,
        assisted: fields.assisted.checked
      }
    };
  }

  function pause() {
    clearInterval(timer);
    timer = undefined;
  }

  function readout(index) {
    const history = state.hours.slice(0, index + 1);
    return {
      completed: history.at(-1)?.totals.completed ?? 0,
      waiting: history.at(-1)?.pending ?? 0,
      review: history.flatMap(hour => hour.events).filter(event => event.status === 'Handed off').length,
      sensors: history.reduce((count, hour) => count + hour.sensors, 0)
    };
  }

  function renderHome(hour) {
    const trace = get('resident-home-trace');
    const status = get('resident-home-status');
    const event = hour?.events.filter(item => item.source === 'home').at(-1);
    trace.replaceChildren();
    if (!event) {
      status.textContent = hour
        ? 'This hour contains scheduled district activity. Choose a home action to dispatch a request.'
        : 'Each request advances one hour and shares capacity with scheduled district services.';
      return;
    }
    status.textContent = `${event.status} · ${event.service} · ${residentNames[event.resident]}`;
    const stages = [
      ['Resident request', event.service],
      ['District coordinator', `Apply resident permissions and route to ${agents[event.type].toLowerCase()}.`],
      [agents[event.type], event.reason + (event.route ? ` Route: ${event.route}.` : '')]
    ];
    for (const [title, description] of stages) {
      const item = document.createElement('li');
      const heading = document.createElement('strong');
      heading.textContent = title;
      item.append(heading, description);
      trace.append(item);
    }
  }

  function render() {
    const hour = state.hours[activeHour];
    const complete = state.hours.length === model.HOURS;
    const replay = activeHour < state.hours.length - 1;
    get('resident-clock').textContent = hour
      ? `${time(activeHour)} · ${replay ? 'Replay' : complete ? 'Shift complete' : 'Hour evaluated'}`
      : '08:00 · Ready';
    play.textContent = timer ? 'Pause shift' : state.hours.length ? 'Resume shift' : 'Run the shift';
    play.disabled = complete;
    step.disabled = complete || Boolean(timer);
    homeForm.querySelectorAll('button').forEach(button => { button.disabled = complete; });
    renderHome(hour);
    hourButtons.forEach((button, index) => {
      button.disabled = !state.hours[index];
      button.setAttribute('aria-pressed', String(index === activeHour));
    });
    for (const [key, value] of Object.entries(readout(activeHour))) {
      get('resident-' + key).textContent = value;
    }
    const events = (hour?.events || []).filter(event => !filter.value || event.resident === filter.value);
    zoneButtons.forEach(button => {
      const key = button.dataset.residentZone;
      button.setAttribute('aria-pressed', String(key === activeZone));
      button.querySelector('strong').textContent = events.filter(event => event.zone === key).length;
    });
    const selected = events.filter(event => !activeZone || event.zone === activeZone);
    const log = get('resident-decisions');
    log.replaceChildren();
    if (!selected.length) {
      log.textContent = hour ? 'No matching decisions this hour.' : 'Run the shift or advance one hour to inspect decisions.';
    }
    selected.forEach((event, index) => {
      const row = document.createElement('details');
      row.dataset.status = event.status;
      row.open = index === 0;
      const label = document.createElement('summary');
      label.textContent = `${event.status} · ${residentNames[event.resident]} · ${event.service}`;
      const reason = document.createElement('p');
      reason.textContent = event.reason + (event.route ? ` Route: ${event.route}.` : '');
      row.append(label, reason);
      log.append(row);
    });
  }

  function advance(homeRequest) {
    state = model.step(state, policy(), homeRequest);
    activeHour = state.hours.length - 1;
    if (state.hours.length === model.HOURS) pause();
    render();
  }

  play.addEventListener('click', () => {
    if (timer) pause();
    else timer = setInterval(advance, 650);
    render();
  });
  step.addEventListener('click', () => advance());
  homeForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!event.submitter || state.hours.length === model.HOURS) return;
    pause();
    activeZone = '';
    filter.value = '';
    advance({resident: homeForm.elements.resident.value, type: event.submitter.value});
  });
  function renderProfile() {
    get('resident-home-profile').textContent = homeForm.elements.resident.value === 'assisted'
      ? 'Trips need a step-free route and an available staff escort.'
      : 'The resident chooses their own trips and can request staff support.';
  }
  homeForm.elements.resident.addEventListener('change', renderProfile);
  get('resident-reset').addEventListener('click', () => {
    pause();
    state = model.create('mixed');
    activeHour = -1;
    activeZone = '';
    filter.value = '';
    form.reset();
    homeForm.reset();
    renderProfile();
    get('resident-staff-output').textContent = form.elements.staff.value;
    render();
  });
  form.elements.staff.addEventListener('input', () => { get('resident-staff-output').textContent = form.elements.staff.value; });
  filter.addEventListener('change', render);
  zoneButtons.forEach(button => button.addEventListener('click', () => {
    const zone = button.dataset.residentZone;
    activeZone = activeZone === zone ? '' : zone;
    render();
  }));

  const inquiry = get('agewell-inquiry-form');
  function selectPilot() {
    inquiry.elements.engagement.value = 'Design a pilot';
    inquiry.elements.engagement.dispatchEvent(new Event('change'));
  }

  get('hero-pilot-link').addEventListener('click', selectPilot);
  get('resident-pilot-link').addEventListener('click', () => {
    selectPilot();
    if (state.hours.length) {
      const totals = readout(state.hours.length - 1);
      inquiry.dispatchEvent(new CustomEvent('agewell:attach-shift', {
        detail: `Resident shift · ${state.hours.length} of ${model.HOURS} hours · ${totals.completed} completed · ${totals.waiting} waiting · ${totals.review} human review handoffs`
      }));
    }
  });
  get('resident-project-link').addEventListener('click', () => {
    inquiry.elements.engagement.value = 'Contract a project';
    inquiry.elements.engagement.dispatchEvent(new Event('change'));
  });
  root.querySelectorAll('[hidden]').forEach(element => { element.hidden = false; });
  render();
})();
