(() => {
  'use strict';

  const model = window.AgewellDistrict;
  const get = id => document.getElementById(id);
  const scenarios = {
    home: {title: 'Independent living', artwork: 'adaptive-apartment', runtime: 'independent', district: 'ordinary', lift: true, description: 'Local comfort controls, a resident-selected care circle, and accessible trips from home.'},
    campus: {title: 'Assisted living', artwork: 'assisted-living-cutaway', runtime: 'assisted', district: 'outage', lift: false, description: 'A campus-level lift outage tests transport redundancy, staffing, and the qualified review queue.'},
    district: {title: 'Age-inclusive district', artwork: 'agewell-charter-district', runtime: 'heat', district: 'heat', lift: true, description: 'Peak heat demand tests comfort support, neighborhood access, and shared service capacity.'}
  };
  const entries = Object.entries(scenarios);
  const makeButtons = (id, labels) => {
    const group = get(id);
    labels.forEach(([key, label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.dataset.choice = key;
      group.append(button);
    });
    return [...group.children];
  };
  const activate = (buttons, active) => buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.choice === active)));
  const setImage = (id, mode) => {
    const image = get(id);
    const source = 'frontiers/' + mode.artwork + '.webp';
    if (image.getAttribute('src') !== source) image.src = source;
    image.alt = mode.title + ' concept illustration';
  };
  function fullDay(mode, input) {
    let state = model.create(mode.district);
    for (let hour = 0; hour < model.HOURS; hour++) state = model.step(state, {...model.defaults, lift: mode.lift, ...input});
    return state;
  }
  function report(container, title, paragraphs) {
    const heading = document.createElement('h3');
    heading.textContent = title;
    container.replaceChildren(heading);
    paragraphs.forEach(copy => {
      const line = document.createElement('p');
      line.textContent = copy;
      container.append(line);
    });
  }

  const runtime = get('aw-scenario');
  const runtimeRun = get('aw-run');
  const quickRun = get('aw-ops-run');
  const runtimeModes = makeButtons('aw-runtime-modes', entries.map(([key, mode]) => [key, mode.title]));
  function selectRuntime(key) {
    runtime.value = scenarios[key].runtime;
    runtime.dispatchEvent(new Event('change'));
  }
  function syncRuntime() {
    const [key, mode] = entries.find(([, item]) => item.runtime === runtime.value);
    activate(runtimeModes, key);
    setImage('aw-runtime-image', mode);
    quickRun.disabled = runtimeRun.disabled;
    runtimeModes.forEach(button => { button.disabled = runtime.disabled; });
  }
  runtimeModes.forEach(button => button.addEventListener('click', () => selectRuntime(button.dataset.choice)));
  runtime.addEventListener('change', syncRuntime);
  quickRun.addEventListener('click', () => runtimeRun.click());
  new MutationObserver(syncRuntime).observe(runtimeRun, {attributes: true, attributeFilter: ['disabled']});
  syncRuntime();

  const environmentModes = makeButtons('aw-env-tabs', entries.map(([key, mode]) => [key, mode.title]));
  const envForm = get('aw-env-form');
  let environment = 'home';
  function environmentPolicy() {
    return {
      staff: Number(envForm.elements.staff.value),
      shuttle: envForm.elements.shuttle.checked,
      consent: envForm.elements.consent.checked
    };
  }
  function showEnvironment() {
    const mode = scenarios[environment];
    const policy = environmentPolicy();
    const result = fullDay(mode, policy);
    const final = result.hours.at(-1);
    const reference = model.baseline(mode.district, model.HOURS).hours.at(-1);
    setImage('aw-env-image', mode);
    get('aw-env-caption').textContent = 'Concept illustration · ' + mode.title;
    get('aw-env-staff').value = policy.staff;
    activate(environmentModes, environment);
    report(get('aw-env-result'), mode.title, [
      mode.description,
      'Eight-hour synthetic run: ' + final.totals.completed + ' services completed, ' + final.totals.goals + ' resident goals completed, ' + final.pending + ' requests still queued.',
      'Reference with default staffing and permissions: ' + reference.totals.goals + ' resident goals completed.'
    ]);
  }
  environmentModes.forEach(button => button.addEventListener('click', () => {
    environment = button.dataset.choice;
    showEnvironment();
  }));
  envForm.addEventListener('input', showEnvironment);
  envForm.addEventListener('submit', event => event.preventDefault());
  get('aw-env-runtime').addEventListener('click', () => {
    if (!runtime.disabled) selectRuntime(environment);
  });
  get('aw-env-charter').addEventListener('click', () => {
    const mode = scenarios[environment];
    document.dispatchEvent(new CustomEvent('agewell:district-config', {
      detail: {scenario: mode.district, policy: {...environmentPolicy(), lift: mode.lift}}
    }));
  });
  showEnvironment();

  const stages = [
    {name: 'Connect', check: 'Read-only data validated', output: 'Produce a scoped source inventory and timestamp checks.'},
    {name: 'Coordinate', check: 'Consent and roles verified', output: 'Create a role-scoped service handoff and an audit record.'},
    {name: 'Support', check: 'Manual fallback and rollback rehearsed', output: 'Rehearse a bounded action with human takeover available.'},
    {name: 'Measure', check: 'Baseline and acceptance criteria agreed', output: 'Compare completed resident goals and the end-of-day queue.'}
  ];
  const stageButtons = makeButtons('aw-pilot-stages', stages.map((stage, index) => [index, stage.name]));
  const checks = get('aw-pilot-checks');
  stages.forEach(stage => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    label.append(input, ' ' + stage.check);
    checks.append(label);
  });
  let phase = 0;
  let evidence = null;
  const exportButton = get('aw-pilot-export');
  const testButton = get('aw-pilot-test');
  const pilotSite = get('aw-pilot-site');
  function missing() {
    return [...checks.querySelectorAll('input')].flatMap((input, index) =>
      index <= phase && !input.checked ? [stages[index].check] : []);
  }
  function showPhase() {
    const stage = stages[phase];
    const blockers = missing();
    activate(stageButtons, String(phase));
    report(get('aw-pilot-result'), stage.name + ' · ' + (blockers.length ? 'Held' : 'Ready to rehearse'), [
      stage.output,
      blockers.length ? 'Evidence still needed: ' + blockers.join('; ') + '.' : 'The commissioning prerequisites for this stage passed.',
      ...(evidence ? [evidence.summary] : [])
    ]);
    exportButton.disabled = !evidence;
  }
  function invalidate() {
    evidence = null;
    showPhase();
  }
  stageButtons.forEach(button => button.addEventListener('click', () => {
    phase = Number(button.dataset.choice);
    invalidate();
  }));
  get('aw-pilot-form').addEventListener('submit', event => event.preventDefault());
  checks.addEventListener('change', invalidate);
  pilotSite.addEventListener('change', invalidate);
  testButton.addEventListener('click', () => {
    const blockers = missing();
    const mode = scenarios[pilotSite.value];
    let trace = null;
    let summary;
    if (blockers.length) {
      summary = 'Rehearsal blocked before execution by ' + blockers.length + ' unmet prerequisite' + (blockers.length === 1 ? '.' : 's.');
    } else if (phase < 2) {
      summary = 'Read-only rehearsal passed the selected checklist. No service actions were simulated.';
    } else {
      trace = fullDay(mode, {});
      const final = trace.hours.at(-1);
      summary = 'Synthetic rehearsal completed: ' + final.totals.goals + ' resident goals served; ' + final.pending + ' requests remained queued.';
    }
    evidence = {type: 'synthetic commissioning rehearsal', site: mode.title, stage: stages[phase].name, blockers, summary, trace};
    showPhase();
  });
  exportButton.addEventListener('click', () => {
    if (!evidence) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(evidence, null, 2)], {type: 'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agewell-01-rehearsal.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  showPhase();
})();
