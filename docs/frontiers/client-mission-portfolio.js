(() => {
  const root = document.getElementById('portfolio-explorer');
  const missions = [
    ['commerce','Commerce','civic-workshop.webp','Damage, return, and refund resolution',[
      ['Inspect the order record','Reconcile the reported damage with order details, policy, and case evidence.'],
      ['Prepare a resolution','Route the case across support, policy, and review agents to prepare a proposed response.'],
      ['Hold the refund and outbound response','A responsible operator retains approval over the financial action and the customer message.']]],
    ['clinical','Clinical','care-operations.webp','Protocol deviation triage',[
      ['Check trial records','Bring together the applicable protocol version, consent evidence, and site facts.'],
      ['Triage the deviation','Separate missing information from supported findings and route the case for qualified review.'],
      ['Keep trial decisions with qualified reviewers','Trial and regulatory decisions remain protected.']]],
    ['industrial','Industrial','f117-motor-cutaway.webp','Motor anomaly to maintenance decision',[
      ['Inspect telemetry quality','Read synthetic motor observations and check whether the twin is current enough to use.'],
      ['Prepare a maintenance recommendation','Connect the anomaly, equipment state, and uncertainty to a reviewable recommendation.'],
      ['Protect controller and maintenance actions','The simulated workflow hands consequential actions to the responsible plant personnel.']]],
    ['research','Research','flagship-observatory.webp','Evidence synthesis to research plan',[
      ['Track literature provenance','Collect source references and mark the limits of the material.'],
      ['Reconcile claims and methods','Connect the proposed claims to evidence, methods, and citation audit.'],
      ['Require scholarly sign-off','A responsible reviewer retains authority over research claims and submission.']]],
    ['space','Space','habitat-cutaway.webp','Mars cargo mission design review',[
      ['Inspect mission assumptions','Review requirements, trajectory assumptions, and vehicle margins in the synthetic model.'],
      ['Review interacting constraints','Bring together trajectory, propulsion, verification, and mission risk before a design recommendation.'],
      ['Keep flight authority explicit','Launch, command, propulsion, and safing decisions remain protected.']]]
  ];

  const links = [...document.querySelectorAll('.mission-fallback a')];
  const scene = root.querySelector('figure img');
  const title = document.getElementById('portfolio-scene-title');
  const workflow = document.getElementById('portfolio-workflow');
  const launch = document.getElementById('portfolio-launch');
  const stages = [...root.querySelectorAll('[data-portfolio-stage]')];
  const details = [...root.querySelectorAll('[data-mission-detail]')];
  let active = 0;
  const buttons = missions.map(([, label], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => selectMission(i));
    root.querySelector('.portfolio-missions').append(button);
    return button;
  });

  function selectStage(index) {
    const [name, description] = missions[active][4][index];
    document.getElementById('portfolio-step-title').textContent = name;
    document.getElementById('portfolio-step-copy').textContent = description;
    stages.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  function selectMission(index) {
    active = index;
    const [domain, , artwork, mission] = missions[index];
    scene.src = 'frontiers/' + artwork;
    title.textContent = links[index].textContent;
    workflow.textContent = mission;
    launch.href = links[index].href;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    details.forEach(detail => { detail.hidden = detail.dataset.missionDetail !== domain; });
    selectStage(0);
  }

  stages.forEach((button, i) => button.addEventListener('click', () => selectStage(i)));
  selectMission(0);
  root.hidden = false;
  document.querySelector('.mission-fallback').hidden = true;
})();
