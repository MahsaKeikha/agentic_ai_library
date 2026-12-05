(() => {
  'use strict';

  const get = id => document.getElementById(id);
  const core = window.SmartCityAgenticCore;
  const layers = {
    system: {
      title: 'System identity',
      description: 'Identify the control plane, its collaborators, and the agents receiving handoffs.',
      types: ['run.created', 'agent.handoff'],
      url: 'verification-registry.html', label: 'Open maturity registry'
    },
    evaluation: {
      title: 'Evaluation framework',
      description: 'Inspect the checks that evaluate the plan and the conditions that can invalidate it.',
      types: ['evaluation.completed', 'safety.review', 'assurance.recheck', 'assurance.warning', 'gate.blocker'],
      url: 'verification.html', label: 'Explore the verification method'
    },
    evidence: {
      title: 'Evidence trail',
      description: 'Trace observations, fault injections, and preserved evidence back to named events.',
      types: ['input.received', 'energy.observation', 'fault.injected', 'evidence.preserved', 'resource.conflict'],
      url: 'evidence.html', label: 'Browse the evidence library'
    },
    execution: {
      title: 'Execution trace',
      description: 'Read tool calls and the final run status recorded by the synthetic runtime.',
      types: ['tool.call', 'arbitration.completed', 'run.completed'],
      url: 'demo-lab.html', label: 'Open the Demo Lab'
    },
    review: {
      title: 'Human authority & independent review',
      description: 'Review protected-tool denials and blockers. Replay the decision and challenge its assumptions against the public record.',
      types: ['tool.denied', 'gate.blocker', 'authority.boundary', 'safety.review', 'assurance.recheck'],
      url: 'https://github.com/MahsaKeikha/agentic_ai_library/issues', label: 'Review or challenge the work'
    }
  };
  const nodes = [...document.querySelectorAll('[data-trust-layer]')];
  const menu = get('trust-events');
  let active = 'system';
  let state = null;
  let trace = [];
  let events = [];

  function inspectEvent() {
    const entry = events[menu.selectedIndex];
    get('trust-event-actor').textContent = entry?.actor ?? '—';
    get('trust-event-id').textContent = entry?.id ?? '—';
    get('trust-event-summary').textContent = entry?.summary ?? 'No matching event in this scenario. Try another scenario or layer.';
    get('trust-payload').textContent = entry ? JSON.stringify(entry, null, 2) : 'No event selected.';
  }

  function inspectLayer(key) {
    active = key;
    const layer = layers[key];
    nodes.forEach(node => node.setAttribute('aria-pressed', String(node.dataset.trustLayer === key)));
    document.querySelectorAll('.trust-map [data-link]').forEach(path => {
      path.classList.toggle('active', path.dataset.link === key);
    });
    get('trust-layer-title').textContent = layer.title;
    get('trust-layer-description').textContent = layer.description;
    get('trust-reference').href = layer.url;
    get('trust-reference').textContent = layer.label + ' ↗';
    events = trace.filter(entry => layer.types.includes(entry.type));
    menu.replaceChildren(...events.map(entry => new Option(entry.id + ' · ' + entry.type)));
    if (!events.length) menu.add(new Option('No events in this layer'));
    menu.disabled = !events.length;
    if (key === 'evaluation' && get('trust-case').value === 'stale') {
      const blocker = events.findIndex(entry => entry.payload.code === 'TWIN_STALE');
      if (blocker >= 0) menu.selectedIndex = blocker;
    }
    if (key === 'review' && get('trust-case').value === 'protected') {
      const denied = events.findIndex(entry => entry.type === 'tool.denied' && entry.payload.tool === 'city.evacuation.order');
      if (denied >= 0) menu.selectedIndex = denied;
    }
    inspectEvent();
  }

  function run() {
    if (!core) {
      get('trust-outcome').textContent = 'Simulation unavailable';
      return;
    }
    const scenario = get('trust-case').value;
    state = core.runScenario('heat');
    if (scenario === 'stale') state = core.injectSecondaryFault(state);
    if (scenario === 'protected') state = core.requestProtectedAction(state, 'city.evacuation.order');
    trace = state.events;
    get('trust-export').disabled = false;
    get('trust-outcome').textContent = state.status.replaceAll('_', ' ');
    get('trust-core-total').textContent = trace.length;
    inspectLayer(scenario === 'stale' ? 'evaluation' : scenario === 'protected' ? 'review' : active);
  }

  nodes.forEach(node => node.addEventListener('click', () => inspectLayer(node.dataset.trustLayer)));
  menu.addEventListener('change', inspectEvent);
  get('trust-export').addEventListener('click', () => {
    if (!state) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(core.cityPackage(state), null, 2)], {type: 'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'atlas-trust-evidence.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  get('trust-run').addEventListener('click', run);
  get('trust-case').addEventListener('change', run);
  run();
})();
