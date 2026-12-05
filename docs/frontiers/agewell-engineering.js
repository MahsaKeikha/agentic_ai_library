(() => {
  const layers = {
    building: {
      home: ['Adaptive residence', 'Local preferences govern accessible controls and reversible comfort support.', 'Resident preferences, environmental readings', 'Propose an adjustment with a manual override', 'Resident can decline or revoke access'],
      care: ['Assisted living coordination', 'The facility routes a nonclinical support request to available staff.', 'Amenities, route availability, staffing and resident choice', 'Create a time-bounded request for a named role', 'Qualified staff retain decisions requiring professional judgment'],
      city: ['District access', 'Transport and neighborhood services coordinate the next accessible leg.', 'Step-free routes, vehicle capacity and destination hours', 'Return eligible options and a fallback when access fails', 'Share only the information authorized for the trip']
    },
    principle: {
      choice: ['Honor a resident’s choice', 'Record the outcome the resident wants and the support they accept.', 'Resident-selected preference', 'Offer support within the chosen scope', 'Show that the resident can decline and keep service access'],
      signal: ['Interpret a change in routine', 'Treat a change as a reason to check context and offer support.', 'A routine signal and the freshness of supporting evidence', 'Suggest a consented check-in or hold for better evidence', 'Inspect the trace for the reason and the actor responsible'],
      share: ['Share a limited handoff', 'Filter the request by purpose and receiving role.', 'Recipient role, purpose and authorized fields', 'Send the minimum fields required for the next step', 'Verify that unrelated fields are absent from the handoff'],
      withdraw: ['Respect withdrawal', 'Suspend optional processing across dependent services.', 'Revocation and service dependency acknowledgments', 'Hold affected actions and retain essential access independently', 'Test every dependent service and the resident’s alternate channel']
    }
  };
  const principleViews = {
    choice: ['care-home', 'An adaptive residence configured around everyday preferences'],
    signal: ['care-hub', 'A resident and care professional discussing support'],
    share: ['care-operations', 'Care coordinators working at a shared support station'],
    withdraw: ['civic-salon', 'Residents and staff meeting in a private civic space']
  };
  const fields = ['title', 'copy', 'input', 'output', 'boundary'];
  document.querySelectorAll('[data-engineering-switch]').forEach(panel => {
    const content = layers[panel.dataset.engineeringSwitch];
    const buttons = [...panel.querySelectorAll('button[data-layer]')];
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      const illustration = panel.querySelector('.aw-principle-view img');
      if (illustration) {
        const [asset, description] = principleViews[button.dataset.layer];
        illustration.src = 'frontiers/' + asset + '.webp';
        illustration.alt = description;
      }
      fields.forEach((field, index) => {
        panel.querySelector('[data-layer-' + field + ']').textContent = content[button.dataset.layer][index];
      });
    }));
  });

  const zoneInterface = document.getElementById('aw-zone-interface');
  const interfaces = {
    home: 'Resident preset → comfort proposal → local override',
    assisted: 'Facility outage → staff availability → supported route',
    mobility: 'Accessibility requirements → route filter → resident choice',
    care: 'Support request → recipient permission → scoped contact',
    community: 'Service hours and access → suitable destinations → visit options',
    access: 'Appointment request → accessible transport → qualified professional',
    environment: 'Building and district signals → verified resources → service coordination'
  };
  document.querySelectorAll('[data-zone]').forEach(button => button.addEventListener('click', () => {
    zoneInterface.textContent = interfaces[button.dataset.zone];
  }));
  zoneInterface.textContent = interfaces.home;

  const path = [...document.querySelectorAll('[data-agent-path]')];
  const agents = [...document.querySelectorAll('[data-agent]')];
  path.forEach(node => node.addEventListener('click', () => {
    agents.find(agent => agent.dataset.agent === node.dataset.agentPath)?.click();
  }));
  agents.forEach(agent => agent.addEventListener('click', () => {
    path.forEach(node => node.setAttribute('aria-pressed', String(node.dataset.agentPath === agent.dataset.agent)));
  }));

  const stages = [...document.querySelectorAll('[data-trace-filter]')];
  const trace = document.getElementById('aw-trace');
  const filterStatus = document.getElementById('aw-stage-filter-status');
  let activeStage = '';
  let eventStages = [];

  function stageFor(type) {
    if (type.startsWith('agent.') || ['tool.request', 'tool.result'].includes(type)) return 'coordinate';
    if (type.startsWith('gate.') || ['tool.denied', 'assurance.review', 'privacy.review', 'care.boundary', 'consent.checked'].includes(type)) return 'gate';
    if (type === 'run.completed') return 'result';
    return 'observe';
  }

  function filterTrace() {
    for (const button of trace.querySelectorAll('[data-e]')) {
      button.hidden = Boolean(activeStage) && eventStages[Number(button.dataset.e)] !== activeStage;
    }
  }

  stages.forEach(button => button.addEventListener('click', () => {
    const stage = button.dataset.traceFilter;
    activeStage = activeStage === stage ? '' : stage;
    stages.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.traceFilter === activeStage)));
    filterStatus.textContent = activeStage ? 'Trace filtered to ' + button.querySelector('span').textContent + '.' : 'Showing all trace stages.';
    filterTrace();
  }));

  document.addEventListener('agewell:trace', ({detail: events}) => {
    eventStages = events.map(event => stageFor(event.type));
    const counts = {observe: 0, coordinate: 0, gate: 0, result: 0};
    eventStages.forEach(stage => { counts[stage]++; });
    stages.forEach(button => {
      const count = counts[button.dataset.traceFilter];
      button.querySelector('output').value = count;
      button.classList.toggle('has-events', count > 0);
    });
    filterTrace();
  });
})();
