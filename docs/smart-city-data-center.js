(() => {
  const section = document.getElementById('city-data-center');
  if (!section) return;

  const byId = (id) => document.getElementById('dc-' + id);
  const scenarios = {
    normal: { temperature: 24, cap: 18, flex: 6, fresh: true },
    heat: { temperature: 42, cap: 13, flex: 7, fresh: true },
    grid: { temperature: 46, cap: 8, flex: 7, fresh: true },
    stale: { temperature: 35, cap: 14, flex: 7, fresh: false },
  };
  const architecture = {
    thermal: 'The Thermal Agent estimates facility overhead from outdoor temperature and flags stale readings before a plan can advance.',
    grid: 'The Grid Agent supplies a facility power limit set by the city. The workload plan must fit under that limit after cooling overhead is included.',
    workload: 'The Workload Agent reserves the critical IT load and calculates how much flexible work must be deferred to meet the cap.',
    assurance: 'Assurance rejects stale readings and any plan that would reduce protected compute. An operator must approve an eligible deferral in the simulation.',
  };
  const inputs = [['temperature', ' °C'], ['cap', ' MW'], ['flex', ' MW']];
  const metrics = ['requested', 'floor', 'proposed', 'deferred'];
  const critical = 6;
  let decision = null;

  function trace(agent, message) {
    const row = document.createElement('li');
    const name = document.createElement('strong');
    name.textContent = agent;
    row.append(name, document.createTextNode(' ' + message));
    byId('trace').append(row);
  }

  function clearDecision() {
    decision = null;
    byId('approve').disabled = true;
    for (const [id, unit] of inputs) byId(id + '-value').value = byId(id).value + unit;
    for (const id of metrics) byId(id).value = '—';
    byId('trace').replaceChildren();
    byId('status').textContent = 'Evaluate the selected settings to see the decision trace.';
  }

  function loadScenario() {
    const preset = scenarios[byId('scenario').value];
    for (const [id] of inputs) byId(id).value = preset[id];
    clearDecision();
  }

  function evaluate() {
    clearDecision();
    const temperature = Number(byId('temperature').value);
    const cap = Number(byId('cap').value);
    const flex = Number(byId('flex').value);
    const fresh = scenarios[byId('scenario').value].fresh;
    const factor = 1.16 + Math.max(0, temperature - 24) * 0.01;
    const format = (power) => power.toFixed(2) + ' MW';
    trace('Grid Agent', 'City allocation is ' + format(cap) + ' of facility power.');
    if (!fresh) {
      trace('Thermal Agent', 'Cooling telemetry is stale. Facility estimates are withheld.');
      trace('Assurance Agent', 'Hold. The operator must obtain fresh measurements.');
      byId('status').textContent = 'Hold · stale cooling telemetry';
      return;
    }

    const requested = (critical + flex) * factor;
    const floor = critical * factor;
    byId('requested').value = format(requested);
    byId('floor').value = format(floor);
    trace('Thermal Agent', 'Estimated power usage effectiveness is ' + factor.toFixed(2) + '.');
    if (floor > cap) {
      trace('Workload Agent', 'Deferring all flexible IT still leaves protected facility demand above the cap.');
      trace('Assurance Agent', 'Hold and escalate to the operator. The simulator does not authorize a critical workload reduction.');
      byId('status').textContent = 'Hold · the power cap is below the protected floor';
      return;
    }

    const deferred = requested > cap ? (requested - cap) / factor : 0;
    byId('proposed').value = format(Math.min(requested, cap));
    byId('deferred').value = format(deferred);
    if (deferred === 0) {
      trace('Workload Agent', 'All requested IT fits within the allocation.');
      trace('Assurance Agent', 'No intervention required.');
      byId('status').textContent = 'Within cap · no deferral needed';
      return;
    }

    trace('Workload Agent', 'Proposes deferring ' + format(deferred) + ' of flexible IT.');
    trace('Assurance Agent', 'Protected IT retained. Waiting for operator approval.');
    decision = { deferred };
    byId('status').textContent = 'Candidate within cap · approval required';
    byId('approve').disabled = false;
  }

  section.querySelectorAll('[data-dc-agent]').forEach((button, _, buttons) => {
    button.addEventListener('click', () => {
      buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      byId('agent-description').textContent = architecture[button.dataset.dcAgent];
    });
  });
  for (const [id] of inputs) byId(id).addEventListener('input', clearDecision);
  byId('scenario').addEventListener('change', loadScenario);
  byId('run').addEventListener('click', evaluate);
  byId('approve').addEventListener('click', () => {
    if (!decision) return;
    trace('Operator', 'Approved ' + decision.deferred.toFixed(2) + ' MW of flexible IT deferral in the simulator.');
    byId('status').textContent = 'Approved in simulation · protected IT retained';
    decision = null;
    byId('approve').disabled = true;
  });
  byId('reset').addEventListener('click', () => {
    byId('scenario').value = 'heat';
    loadScenario();
  });
  loadScenario();
})();
