document.querySelectorAll('.mission-stack').forEach(missionStack => {
  const selector = missionStack.querySelector('.mission-stack-selector');
  const buttons = Array.from(selector.querySelectorAll('button'));
  const views = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));

  function selectRole(selectedIndex) {
    buttons.forEach((button, index) => {
      const isSelected = index === selectedIndex;
      button.setAttribute('aria-pressed', String(isSelected));
      views[index].hidden = !isSelected;
    });
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => selectRole(index));
  });

  selectRole(0);
  selector.hidden = false;
});

const authorityReplay = document.querySelector('.authority-replay');
authorityReplay?.addEventListener('click', () => {
  const scenario = document.getElementById('sc-scenario');
  scenario.value = 'adversarial';
  scenario.dispatchEvent(new Event('change', { bubbles: true }));
});
