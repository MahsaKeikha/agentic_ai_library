(() => {
  const disciplines = [
    ['Specialization', 'Assign clear roles, escalation paths and prohibited authority.', 'Agents overlap or act outside their mandate.', 'A role inventory mapped to tools and explicit prohibitions.', 'smart-city-agentic-ai.html', 'Explore city coordination', 'mesh'],
    ['Orchestration', 'Define handoffs, retries and recovery as explicit state transitions.', 'A failed handoff leaves the workflow stranded or duplicates work.', 'Transition traces covering success, timeout and recovery.', 'smart-city-agentic-ai.html', 'Inspect Smart City', 'twin'],
    ['Deterministic Controls', 'Validate typed inputs and enforce policy before side effects.', 'Malformed or repeated requests reach a protected tool.', 'Validation and idempotency tests with recorded results.', 'demo-lab.html?demo=F117', 'Open the F117 decision room', 'energy'],
    ['Memory Governance', 'Set retention, correction and sensitive-data boundaries.', 'Stale or sensitive material survives beyond its authorized scope.', 'Retention rules and retrieval provenance with deletion checks.', 'atlas.html', 'Explore the architecture catalog', 'twin'],
    ['Evaluation', 'Evaluate held-out cases and failures against acceptance criteria.', 'A system passes familiar cases and fails under changed conditions.', 'Versioned evaluation datasets, results and regression thresholds.', 'verification.html', 'Review the verification methodology', 'stress'],
    ['Observability', 'Record decisions, tool calls, approvals and failure traces.', 'Operators see the outcome without enough context to diagnose it.', 'Correlated event records with actor, inputs and outcome.', 'live-agent-demo.html', 'Inspect the agent runtime', 'mesh'],
    ['Safety & Security', 'Apply least privilege and deny unauthorized protected actions.', 'A tool can be reached outside its approved scope.', 'Permission maps and denial tests for protected operations.', 'smart-city-governance.html', 'Review City Governance', 'authority'],
    ['Human Authority', 'Keep protected decisions with an accountable approver.', 'A workflow treats missing approval as permission to proceed.', 'Approval records and tested stop, denial and escalation paths.', 'business-journey.html?system=F04', 'See AI at Work', 'authority'],
    ['Provenance', 'Tie decisions to versioned sources and reproducible records.', 'A claim can no longer be traced to its source or version.', 'Source identifiers, versioned records and reproducible inputs.', 'verification-registry.html', 'Open the verification registry', 'water'],
    ['Lifecycle Governance', 'Define release gates, ownership, rollback and incident review.', 'A regression reaches users without a rollback path.', 'Release criteria, rollback tests and named incident owners.', 'verification.html', 'Review readiness criteria', 'panorama']
  ];

  const connections = [
    [1, 6], [0, 5], [6, 7], [6, 8], [5, 9],
    [1, 8], [2, 7], [2, 6], [3, 5], [4, 8]
  ];
  const byId = id => document.getElementById(id);
  const relatedControls = byId('gs-related-controls');
  const diagram = byId('gs-diagram');
  const svg = diagram.querySelector('svg');
  const controls = byId('gs-controls');
  const links = [];
  const nodes = [];
  const buttons = [];

  function select(index) {
    const [name, purpose, failure, evidence, url, link, art] = disciplines[index];
    for (const group of [nodes, buttons]) {
      group.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
    }
    const related = connections[index];
    links.forEach((line, i) => {
      line.classList.toggle('active', index === i);
      line.classList.toggle('related', related.includes(i));
    });
    nodes.forEach((button, i) => button.classList.toggle('gs-related-node', related.includes(i)));
    byId('gs-hub-index').textContent = String(index + 1).padStart(2, '0');
    relatedControls.replaceChildren(...related.map(i => {
      const button = disciplineButton(disciplines[i][0], i);
      button.addEventListener('click', () => buttons[i].focus());
      return button;
    }));
    byId('gs-title').textContent = name;
    byId('gs-purpose').textContent = purpose;
    byId('gs-failure').textContent = failure;
    byId('gs-evidence').textContent = evidence;
    byId('gs-destination').textContent = link + ' ↗';
    byId('gs-destination').href = url;
    byId('gs-art').src = 'smart-city-art/flagship/' + art + '.webp';
  }

  function disciplineButton(label, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => select(index));
    return button;
  }

  disciplines.forEach(([name], index) => {
    const angle = index * Math.PI / 5 - Math.PI / 2;
    const x = 160 + 121 * Math.cos(angle);
    const y = 160 + 121 * Math.sin(angle);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    for (const [key, value] of Object.entries({x1: 160, y1: 160, x2: x, y2: y})) {
      line.setAttribute(key, value);
    }
    svg.append(line);
    links.push(line);

    const node = disciplineButton(String(index + 1).padStart(2, '0'), index);
    node.className = 'gs-node';
    node.setAttribute('aria-label', name);
    node.style.left = (x / 3.2) + '%';
    node.style.top = (y / 3.2) + '%';
    diagram.append(node);
    nodes.push(node);

    const button = disciplineButton(name, index);
    controls.append(button);
    buttons.push(button);
  });
  select(0);

  const form = byId('gs-policy');
  const field = name => form.elements.namedItem(name).checked;
  const scenario = byId('gs-scenario');
  const fields = ['evidence', 'policy', 'protected', 'approved'];
  const presets = {
    protected: [true, true, true, false],
    approved: [true, true, true, true],
    stale: [false, true, true, true],
    denied: [true, false, true, true],
    bounded: [true, true, false, false]
  };
  function evaluate() {
    const gates = [
      [field('evidence'), 'Required evidence is missing.'],
      [field('policy'), 'Policy validation has failed.'],
      [!field('protected') || field('approved'), 'The protected action needs human approval.']
    ];
    const blockers = gates.filter(([passed]) => !passed).map(([, reason]) => reason);
    gates.forEach(([passed], index) => {
      const status = byId('gs-gate-' + index);
      status.textContent = passed ? 'Pass' : 'Hold';
      status.dataset.state = passed ? 'pass' : 'hold';
    });
    byId('gs-verdict').textContent = blockers.length ? 'Blocked' : 'Eligible';
    byId('gs-blockers').textContent = blockers.join(' ') || 'All three gates passed.';
  }
  form.addEventListener('change', event => {
    if (event.target === scenario) {
      const preset = presets[scenario.value];
      if (preset) fields.forEach((name, index) => {
        form.elements.namedItem(name).checked = preset[index];
      });
    } else {
      scenario.value = 'custom';
    }
    evaluate();
  });
  form.addEventListener('reset', () => setTimeout(evaluate, 0));
  evaluate();
})();
