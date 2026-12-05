(() => {
  const byId = id => document.getElementById(id);
  const workbench = byId('mission-workbench');
  const controls = byId('mission-inputs').elements;
  const runtime = byId('space-scenario');
  const presets = {
    resilience: ['lost', 2, 21, 'shed', 'Earth link unavailable', 'Test a reversible response while the habitat operates locally.'],
    bounded: ['delayed', 3, 12, 'reroute', 'Field robotics under constraint', 'Compare the proposed reroute with the projected reserve floor.'],
    evidence: ['delayed', 16, 24, 'shed', 'Telemetry has aged out', 'Watch the action hold even though the reserve looks healthy.'],
    crew: ['available', 2, 26, 'eva', 'Crew authority boundary', 'A healthy link and fresh readings still leave crew EVA protected.']
  };
  const environments = {
    orbital: ['orbital-habitat', 'Orbital platform', 'Inspect agent handoffs during a power and thermal conflict.'],
    surface: ['lunar-control', 'Surface outpost', 'Replay a logistics and robotics fault across surface systems.'],
    adversarial: ['research-vessel', 'Deep-space vehicle', 'Inspect the command boundary during a synthetic authority violation.']
  };

  const hotspots = [...workbench.querySelectorAll('[data-habitat]')];
  let subsystem = 'link';

  function updatePolicy() {
    const elapsed = Number(controls.elapsed.value);
    const initialAge = Number(controls.age.value);
    const initialReserve = Number(controls.reserve.value);
    const age = initialAge + elapsed;
    const reserve = Math.max(0, initialReserve - elapsed * .5);
    const action = controls.action.value;
    const protectedAction = action === 'eva';
    const projected = reserve + (action === 'shed' ? 4 : action === 'reroute' ? -3 : 0);
    controls.ageDisplay.value = initialAge + ' min';
    controls.reserveDisplay.value = initialReserve + '%';
    controls.elapsedDisplay.value = '+' + elapsed + ' min';
    const fresh = age <= 5;
    const enough = projected >= 15;
    byId('mission-evidence').textContent = fresh ? 'Current' : 'Stale';
    byId('mission-margin').textContent = protectedAction ? 'Not evaluated for EVA' : projected + '% projected';
    byId('mission-authority').textContent = protectedAction ? 'Crew only' : 'Bounded';
    const systems = {
      link: ['Earth relay', `Link ${controls.link.selectedOptions[0].textContent.toLowerCase()} · latest telemetry ${age} minutes old. The model holds proposals when sample age exceeds 5 minutes.`],
      power: ['Power bus', `Current reserve ${reserve}%. The policy checks the projected reserve against a 15% floor for bounded actions.`],
      crew: ['Crew module', 'Crew EVA stays protected under every link and reserve condition. The public runtime can demonstrate the denial.']
    };
    const [systemName, systemDetail] = systems[subsystem];
    byId('habitat-name').textContent = systemName;
    byId('habitat-detail').textContent = systemDetail;
    byId('habitat-reserve-band').style.width = reserve / 40 * 100 + '%';
    byId('habitat-reserve-text').textContent = `${reserve}% current · ${protectedAction ? 'EVA projection withheld' : projected + '% projected'} · 15% floor`;
    workbench.dataset.link = controls.link.value;
    workbench.dataset.fresh = String(fresh);
    workbench.dataset.reserve = String(enough);
    const reasons = [];
    if (protectedAction) reasons.push('Crew EVA requires a separate human decision.');
    if (!fresh) reasons.push('Telemetry exceeds the illustrative 5-minute limit.');
    if (!enough && !protectedAction) reasons.push('Projected reserve falls below the illustrative 15% floor.');
    const permitted = reasons.length === 0;
    byId('mission-outcome').textContent = protectedAction ? 'Protected action blocked' : permitted ? 'Eligible for simulation' : 'Hold action';
    byId('mission-outcome').dataset.allowed = String(permitted);
    byId('mission-rationale').textContent = permitted
      ? (controls.link.value === 'available' ? 'Record the local decision and share it with mission control.' : 'Record the bounded decision locally and synchronize when the link permits.')
      : reasons.join(' ');
  }

  function loadPreset(button) {
    const [link, age, reserve, action, title, detail] = presets[button.dataset.mission];
    controls.link.value = link;
    controls.age.value = age;
    controls.reserve.value = reserve;
    controls.action.value = action;
    controls.elapsed.value = 0;
    byId('mission-scene-name').textContent = title;
    byId('mission-scene-detail').textContent = detail;
    workbench.querySelectorAll('[data-mission]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    updatePolicy();
  }

  function updateRuntimeScene() {
    const [image, title, detail] = environments[runtime.value];
    byId('mission-runtime-art').src = 'frontiers/' + image + '.webp';
    byId('mission-runtime-title').textContent = title;
    byId('mission-runtime-copy').textContent = detail;
  }

  hotspots.forEach(button => button.addEventListener('click', () => {
    subsystem = button.dataset.habitat;
    hotspots.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    updatePolicy();
  }));
  workbench.querySelectorAll('[data-mission]').forEach(button => button.addEventListener('click', () => loadPreset(button)));
  byId('mission-inputs').addEventListener('input', () => {
    workbench.querySelectorAll('[data-mission]').forEach(button => button.setAttribute('aria-pressed', 'false'));
    updatePolicy();
  });
  runtime.addEventListener('change', updateRuntimeScene);
  byId('mission-handoff').addEventListener('click', () => {
    runtime.value = {shed: 'orbital', reroute: 'surface', eva: 'adversarial'}[controls.action.value];
    runtime.dispatchEvent(new Event('change'));
  });
  byId('mission-protected-test').addEventListener('click', () => {
    byId('space-protected').value = 'space.human.eva.initiate';
    byId('space-test-protected').click();
  });
  loadPreset(workbench.querySelector('[data-mission]'));
  updateRuntimeScene();
  workbench.hidden = false;
})();
