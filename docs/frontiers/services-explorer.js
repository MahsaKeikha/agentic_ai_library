(() => {
  const selected = document.getElementById('services-selected');
  const inquiry = document.getElementById('services-inquiry');
  const buttons = document.querySelectorAll('.services-explorer .mission-stack-selector button');

  function showInquiry(button) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    selected.textContent = 'Selected service · ' + panel.querySelector('h2').textContent;
    inquiry.href = panel.querySelector('[data-service-inquiry]').href;
    selected.hidden = false;
  }

  buttons.forEach(button => button.addEventListener('click', () => showInquiry(button)));
  showInquiry(buttons[0]);
})();
