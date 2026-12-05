(() => {
  const controls = document.querySelector('.horizon-controls');
  const links = [...controls.querySelectorAll('a')];
  const panels = links.map(link => document.getElementById(link.hash.slice(1)));

  function showHorizon() {
    const selected = Math.max(0, links.findIndex(link => link.hash === location.hash));
    panels.forEach((panel, index) => {
      panel.hidden = index !== selected;
      if (index === selected) {
        links[index].setAttribute('aria-current', 'true');
      } else {
        links[index].removeAttribute('aria-current');
      }
    });
  }

  controls.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    showHorizon();
  });
  window.addEventListener('hashchange', showHorizon);
  showHorizon();
})();
