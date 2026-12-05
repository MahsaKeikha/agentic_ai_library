(() => {
  const byId = id => document.getElementById(id);
  const workbench = byId('mission-workbench');
  const controls = byId('mission-inputs').elements;
  const runtime = byId('space-scenario');
  const presets = {
    resilience: ['lost', 2, 21, 'shed', 'research-vessel', 'Earth link unavailable', 'Test a reversible response while the habitat operates locally.'],
    bounded: ['delayed', 3, 12, 'reroute', 'repair-platform', 'Field robotics under constraint', 'Compare the proposed reroute with the projected reserve floor.'],
    evidence: ['delayed', 16, 24, 'shed', 'mission-network', 'Telemetry has aged out', 'Watch the action hold even though the reserve looks healthy.'],
    crew: ['available', 2, 26, 'eva', 'crew-council', 'Crew authority boundary', 'A healthy link and fresh readings still leave crew EVA protected.']
  };
  const environments = {
    orbital: ['orbital-habitat', 'Orbital platform', 'Inspect agent handoffs during a power and thermal conflict.'],
    surface: ['lunar-control', 'Surface outpost', 'Replay a logistics and robotics fault across surface systems.'],
    adversarial: ['research-vessel', 'Deep-space vehicle', 'Inspect the command boundary during a synthetic authority violation.']
  };

  function updatePolicy() {
    const age = Number(controls.age.value);
    const reserve = Number(controls.reserve.value);
    const action = controls.action.value;
    const protectedAction = action === 'eva';
    const projected = reserve + (action === 'shed' ? 4 : action === 'reroute' ? -3 : 0);
    controls.ageDisplay.value = age + ' min';
    controls.reserveDisplay.value = reserve + '%';
    const fresh = age <= 5;
    const enough = projected >= 15;
    byId('mission-evidence').textContent = fresh ? 'Current' : 'Stale';
    byId('mission-margin').textContent = protectedAction ? 'Not evaluated for EVA' : projected + '% projected';
    byId('mission-authority').textContent = protectedAction ? 'Crew only' : 'Bounded';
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
    const [link, age, reserve, action, image, title, detail] = presets[button.dataset.mission];
    controls.link.value = link;
    controls.age.value = age;
    controls.reserve.value = reserve;
    controls.action.value = action;
    byId('mission-art').src = 'frontiers/' + image + '.webp';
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
