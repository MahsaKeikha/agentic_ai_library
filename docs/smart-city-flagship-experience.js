(() => {
  const gallery = document.getElementById('city-gallery');
  if (!gallery) return;

  const buttons = [...gallery.querySelectorAll('[data-city-district]')];
  const views = [...gallery.querySelectorAll('[data-city-view]')];
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const district = button.dataset.cityDistrict;
      buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      views.forEach((view) => { view.hidden = view.dataset.cityView !== district; });
    });
  });

  const scenario = document.getElementById('city-scenario');
  const requestedScenario = new URLSearchParams(window.location.search).get('scenario');
  if (scenario && ['heat', 'flood'].includes(requestedScenario)) {
    scenario.value = requestedScenario;
    scenario.dispatchEvent(new Event('change', { bubbles: true }));
  }
  gallery.querySelectorAll('[data-gallery-scenario]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!scenario || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      scenario.value = link.dataset.galleryScenario;
      scenario.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
})();
