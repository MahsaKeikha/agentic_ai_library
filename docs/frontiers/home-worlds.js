(() => {
  const projectNav = document.querySelector('.af-world-tabs');
  const tabs = [...projectNav.querySelectorAll('a')];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));

  function selectProject(index) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
  }

  projectNav.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', event => {
      event.preventDefault();
      selectProject(index);
    });
    tab.addEventListener('keydown', event => {
      const targets = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      if (event.key === ' ') {
        event.preventDefault();
        selectProject(index);
      } else if (Object.hasOwn(targets, event.key)) {
        event.preventDefault();
        selectProject(targets[event.key]);
        tabs[targets[event.key]].focus();
      }
    });
  });
  selectProject(Math.max(0, panels.findIndex(panel => '#' + panel.id === location.hash)));
})();
