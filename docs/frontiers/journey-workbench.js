(() => {
  const flow = document.querySelector('.journey-path');
  const buttons = [...flow.querySelectorAll('button')];
  const selected = document.getElementById('selected-name');
  const stages = [
    ['Scope the request', 'Describe the outcome and the information the team may use.'],
    ['Trace the handoffs', 'Each specialist receives a defined task, passes a work product forward, and leaves an inspectable record.'],
    ['Preserve human approval', 'A named person reviews the recommendation before consequential action can proceed.']
  ];
  function choose(index) {
    document.getElementById('journey-path-title').textContent = stages[index][0];
    document.getElementById('journey-path-copy').textContent = stages[index][1];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  function updateSystem() {
    document.getElementById('journey-path-system').textContent = selected.textContent.trim()
      ? 'Selected workflow · ' + selected.textContent.trim() : '';
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => choose(i)));
  new MutationObserver(updateSystem).observe(selected, {childList:true, subtree:true, characterData:true});
  choose(0);
  updateSystem();
  flow.hidden = false;
})();
