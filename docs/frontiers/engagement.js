(() => {
  const services = [
    {
      name: 'Readiness Assessment', goal: 'Find what’s blocking a pilot',
      image: 'flagship-observatory.webp',
      fit: 'For teams with a running prototype and an upcoming deployment decision.',
      steps: [
        ['Trace one consequential workflow', 'Bring an architecture diagram and a representative trace. Map agent responsibilities, tool permissions, handoffs, and human approval.'],
        ['Receive a readiness brief', 'Review evidence gaps, blocked actions, and a prioritized set of changes for the pilot.'],
        ['Recheck the weakest control', 'Walk through the highest-priority failure case and identify the trace or test needed to close it.']
      ],
      proof: ['Try the readiness scorecard', '#scorecard']
    },
    {
      name: 'Gold Standard Gap Review', goal: 'Close known maturity gaps',
      image: 'gold-standard-core.webp',
      fit: 'For teams with documented controls that need a focused remediation plan.',
      steps: [
        ['Review the evidence inventory', 'Map existing tests, traces, and policies to the ten disciplines. Identify controls with missing or outdated evidence.'],
        ['Prioritize the remediation backlog', 'Define blockers, ownership, acceptance criteria, and the order in which fixes should land.'],
        ['Replay the blocking cases', 'Recheck each fix against the original failure case and record the evidence a reviewer can reproduce.']
      ],
      proof: ['Explore the engineering disciplines', '#standard']
    },
    {
      name: 'Architecture Sprint', goal: 'Design the system around its constraints',
      image: 'district-model.webp',
      fit: 'For teams defining the first implementation or redesigning an existing agent workflow.',
      steps: [
        ['Choose a workflow and its boundaries', 'Map the actions the system can take, the data it needs, and decisions that require an accountable person.'],
        ['Design the control path', 'Develop a reference architecture with agent responsibilities, typed tools, handoffs, memory boundaries, and rollback behavior.'],
        ['Walk the design through failure', 'Trace what happens when evidence is stale, a dependency fails, or approval is denied.']
      ],
      proof: ['Explore reference architectures', 'flagships.html']
    },
    {
      name: 'Evaluation & Governance', goal: 'Make release decisions reproducible',
      image: 'trust-evidence-network.webp',
      fit: 'For teams that need measurable release criteria and a record of control behavior.',
      steps: [
        ['Define the decisions that need evidence', 'Identify protected actions, expected outcomes, policy violations, and cases that must hold for review.'],
        ['Build the evaluation and release plan', 'Specify test cases, trace fields, reviewer responsibilities, and thresholds that block a release.'],
        ['Run a release rehearsal', 'Check whether a failure stops promotion and whether another reviewer can reproduce the result.']
      ],
      proof: ['Open evidence verification', 'verification.html']
    },
    {
      name: 'Executive Workshops', goal: 'Align leadership and delivery teams',
      image: 'civic-workshop.webp',
      fit: 'For cross-functional teams choosing where to invest and who owns the resulting decisions.',
      steps: [
        ['Select a shared decision', 'Bring one proposed use case and the people responsible for delivery, product, risk, and operations.'],
        ['Work through the tradeoffs', 'Use tabletop scenarios to define decision rights, escalation paths, and what evidence leadership needs.'],
        ['Agree on the next milestone', 'Record an owner, a decision date, and the evidence each team will bring to the next review.']
      ],
      proof: ['Explore training programs', 'training.html']
    },
    {
      name: 'Advisory', goal: 'Scale across teams and releases',
      image: 'mission-network.webp',
      fit: 'For organizations operating multiple workflows and evolving models, tools, or policies.',
      steps: [
        ['Map the operating portfolio', 'Inventory workflows, owners, shared dependencies, and control changes that affect multiple systems.'],
        ['Set a review cadence', 'Define how teams share patterns, review releases, escalate incidents, and track decisions across the portfolio.'],
        ['Review changes and regressions', 'Revisit evidence when a model, policy, or tool changes and assign follow-up work for recurring failures.']
      ],
      proof: ['Explore the Partner Program', 'founding-partners.html']
    }
  ];

  const byId = id => document.getElementById(id);
  const root = byId('engagement');
  const stageButtons = [...root.querySelectorAll('.engagement-stages button')];
  const lead = byId('lead-form');
  let selected = 0;

  const serviceButtons = services.map((service, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    const name = document.createElement('strong');
    const goal = document.createElement('span');
    name.textContent = service.name;
    goal.textContent = service.goal;
    button.append(name, goal);
    button.addEventListener('click', () => showService(i, true));
    byId('engagement-services').append(button);
    return button;
  });

  function showStage(index) {
    const [title, detail] = services[selected].steps[index];
    byId('engagement-step').textContent = title;
    byId('engagement-detail').textContent = detail;
    stageButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  function showService(index, focus = false) {
    selected = index;
    const service = services[index];
    const title = byId('engagement-name');
    title.textContent = service.name;
    byId('engagement-fit').textContent = service.fit;
    byId('engagement-image').src = 'frontiers/' + service.image;
    const proof = byId('engagement-proof');
    [proof.textContent, proof.href] = service.proof;
    serviceButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    showStage(0);
    if (focus) title.focus();
  }

  function setInquiry(name) {
    lead.elements.engagement.value = name;
    byId('engagement-selection-name').textContent = name;
    byId('engagement-selection').hidden = !name;
  }

  stageButtons.forEach((button, i) => button.addEventListener('click', () => showStage(i)));
  byId('engagement-inquiry').addEventListener('click', () => setInquiry(services[selected].name));
  byId('engagement-clear').addEventListener('click', () => {
    setInquiry('');
    lead.elements.name.focus();
  });
  lead.addEventListener('reset', () => setInquiry(''));
  const requested = new URLSearchParams(location.search).get('service');
  const servicePageOptions = [
    'Executive Briefing', 'Readiness Assessment', 'Architecture Sprint',
    'Team Training', 'Governed Prototype Direction', 'Advisory'
  ];
  if (servicePageOptions.includes(requested)) setInquiry(requested);
  showService(0);
  root.hidden = false;
})();
