(() => {
  const brief = document.querySelector('.room-brief');
  const stages = {
    commerce: ['Reconcile the order and damage evidence with the applicable policy.', 'Compare refund paths and surface missing evidence or policy exceptions.', 'The operator reviews the refund and outbound response before either action can proceed.'],
    clinical: ['Inspect the active protocol, site readiness, and documented consent.', 'Trace the deviation to the available evidence and route open questions for qualified review.', 'Clinical and regulatory decisions remain with qualified reviewers.'],
    industrial: ['Check the sensor record and digital twin freshness before interpreting an anomaly.', 'Compare possible failure modes alongside equipment state and operating limits.', 'Safety interlocks and controller changes remain under plant authority.'],
    research: ['Gather source material and retain its provenance at intake.', 'Check whether the proposed method and claims follow from the available sources.', 'Scholarly sign-off and submission remain human decisions.'],
    space: ['Inspect design assumptions and trace requirements to the synthetic mission case.', 'Compare trajectory, power, thermal and communications margins before recommending a disposition.', 'Flight commands, launch and propulsion decisions remain outside the simulated authority.']
  }[brief.dataset.room];
  const controls = brief.querySelector('.room-brief-stages');
  const buttons = [...controls.querySelectorAll('button')];
  const copy = document.getElementById('room-stage-copy');
  function selectStage(index) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    copy.textContent = stages[index];
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => selectStage(i)));
  selectStage(0);
  controls.hidden = false;

  const sectionLinks = [...document.querySelectorAll('.room-section-nav a')];
  function updateSectionLink() {
    sectionLinks.forEach(link => {
      if (link.hash === location.hash) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', updateSectionLink);
  updateSectionLink();

  const scenario = document.querySelector('#scenario, #sc-scenario');
  const picker = document.getElementById('room-brief-scenario');
  picker.replaceChildren(...Array.from(scenario.options, option => new Option(option.text, option.value)));
  picker.value = scenario.value;
  scenario.addEventListener('change', () => { picker.value = scenario.value; });
  picker.addEventListener('change', () => {
    scenario.value = picker.value;
    scenario.dispatchEvent(new Event('change', {bubbles:true}));
  });
  brief.querySelector('.room-scenario-control').hidden = false;
})();
