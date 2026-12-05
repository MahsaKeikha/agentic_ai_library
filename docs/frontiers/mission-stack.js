const missionStack = document.querySelector('.mission-stack');

if (missionStack) {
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
}
