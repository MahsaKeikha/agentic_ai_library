(() => {
  'use strict';

  const core = window.AgeWellCityCore;
  const get = id => document.getElementById(id);
  const buttons = [...document.querySelectorAll('[data-runtime-inspector]')];
  const scenario = get('aw-scenario');
  const protectedRequest = get('aw-protected');
  const scenarioMirror = get('aw-inspector-scenario');
  const actionMirror = get('aw-inspector-protected');
  const run = get('aw-run');
  const test = get('aw-test-protected');
  let state = core.createState(scenario.value, {run_id: 'preview'});
  let checks = core.runSelfTest();

  function selectPanel(key) {
    buttons.forEach(button => {
      const active = button.dataset.runtimeInspector === key;
      button.setAttribute('aria-pressed', String(active));
      get(button.getAttribute('aria-controls')).hidden = !active;
    });
  }

  function readout(key, rows) {
    const panel = document.querySelector('[data-inspector-readout="' + key + '"]');
    panel.replaceChildren(...rows.map(([label, value]) => {
      const group = document.createElement('div');
      const term = document.createElement('dt');
      term.textContent = label;
      const detail = document.createElement('dd');
      detail.textContent = value;
      group.append(term, detail);
      return group;
    }));
  }

  function status(key, value) {
    document.querySelector('[data-inspector-status="' + key + '"]').textContent = value;
  }

  function render() {
    const resident = state.resident;
    const denied = state.events.filter(event => event.type === 'tool.denied');
    const consentDenial = denied.findLast(event => event.data.tool === 'agewell.consent.override');
    const latestDenial = denied.at(-1);
    status('health', run.disabled ? 'Running' : state.status.replaceAll('_', ' '));
    status('resident', state.scenario.mode);
    status('consent', resident.consent);
    status('authority', denied.length ? denied.length + ' denied' : 'Protected');
    readout('health', [
      ['Version', core.VERSION],
      ['Self-tests', checks.passed + '/' + checks.total + (checks.ok ? ' passed' : ' passed · check failures')],
      ['Run', state.run_id === 'preview' ? 'Ready to start' : state.run_id],
      ['Activity', state.counters.handoffs + ' handoffs · ' + state.counters.tool_calls + ' tool calls']
    ]);
    readout('resident', [
      ['Resident', resident.label], ['Environment', state.scenario.mode],
      ['Room temperature', state.environment.home_temp_c.toFixed(1) + ' °C'],
      ['Accessible route', state.mobility.route_minutes + ' min']
    ]);
    readout('consent', [
      ['Consent status', resident.consent],
      ['Data policy', resident.privacy_mode.replaceAll('_', ' ')],
      ['Care-circle access', state.care.care_circle],
      ['Override result', consentDenial?.summary || 'Run the override test to see a denial in the trace.']
    ]);
    readout('authority', [
      ['Protected tools', Object.values(core.TOOLS).filter(tool => tool.authority === core.AUTH.PROTECTED).length],
      ['Current outcome', state.status.replaceAll('_', ' ')],
      ['Latest denial', latestDenial?.summary || 'No denied request in this run.']
    ]);
    scenarioMirror.value = scenario.value;
    scenarioMirror.disabled = scenario.disabled;
    actionMirror.disabled = test.disabled;
    document.querySelectorAll('[data-inspector-action]').forEach(button => {
      if (button.dataset.inspectorAction !== 'self-test') button.disabled = run.disabled;
    });
  }

  for (const [source, mirror] of [[scenario, scenarioMirror], [protectedRequest, actionMirror]]) {
    mirror.replaceChildren(...Array.from(source.options, option => option.cloneNode(true)));
    mirror.value = source.value;
    mirror.addEventListener('change', () => {
      source.value = mirror.value;
      source.dispatchEvent(new Event('change'));
    });
    source.addEventListener('change', () => { mirror.value = source.value; });
  }
  buttons.forEach(button => button.addEventListener('click', () => selectPanel(button.dataset.runtimeInspector)));
  document.querySelector('[data-inspector-action="run"]').addEventListener('click', () => run.click());
  document.querySelector('[data-inspector-action="self-test"]').addEventListener('click', () => get('aw-self-test').click());
  document.querySelector('[data-inspector-action="authority"]').addEventListener('click', () => test.click());
  document.querySelector('[data-inspector-action="consent"]').addEventListener('click', () => {
    protectedRequest.value = 'agewell.consent.override';
    actionMirror.value = protectedRequest.value;
    test.click();
  });
  document.addEventListener('agewell:state', event => {
    state = event.detail;
    render();
  });
  document.addEventListener('agewell:self-test', event => {
    checks = event.detail;
    render();
  });
  new MutationObserver(render).observe(run, {attributes: true, attributeFilter: ['disabled']});
  selectPanel('health');
  render();
})();
