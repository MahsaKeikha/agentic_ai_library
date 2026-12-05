(() => {
  const form = document.getElementById('verification-form');
  if (form) {
    const gates = [...form.querySelectorAll('#gate-list input')];
    const progress = document.getElementById('assurance-gate-progress');
    const count = document.getElementById('assurance-gate-count');
    const score = document.getElementById('assurance-score-preview');
    const refresh = () => {
      progress.value = gates.filter(gate => gate.checked).length;
      progress.max = gates.length;
      count.value = progress.value + ' / ' + gates.length;
      const inputs = [...form.querySelectorAll('#dimension-list input')];
      score.value = inputs.every(input => input.value !== '' && input.validity.valid)
        ? assess().score + ' / 100' : 'Check dimension scores';
    };
    form.addEventListener('input', refresh);
    form.addEventListener('reset', () => requestAnimationFrame(refresh));
    refresh();
    document.querySelector('.assurance-progress').hidden = false;
  }

  const grid = document.querySelector('#claim-types .evidence-grid');
  if (!grid) return;
  const cards = [...grid.querySelectorAll(':scope > article')];
  const images = ['district-model', 'flagship-observatory', 'gold-standard-core', 'city-night', 'trust-evidence-network', 'agewell-city-panorama'];
  const controls = document.createElement('div');
  controls.className = 'claim-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Evidence type');
  const buttons = cards.map((card, i) => {
    const title = card.querySelector('h3').textContent;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = title;
    const image = new Image();
    image.src = 'frontiers/' + images[i] + '.webp';
    image.alt = '';
    image.loading = 'lazy';
    card.prepend(image);
    button.setAttribute('aria-controls', card.id = 'claim-type-' + (i + 1));
    button.addEventListener('click', () => select(i));
    controls.append(button);
    return button;
  });
  function select(index) {
    cards.forEach((card, i) => {
      card.hidden = i !== index;
      buttons[i].setAttribute('aria-pressed', String(i === index));
    });
  }
  grid.before(controls);
  select(0);
  grid.classList.add('claim-inspector');

  for (const article of document.querySelectorAll('#review-paths .principle-list article')) {
    const summary = document.createElement('summary');
    const details = document.createElement('details');
    summary.textContent = article.querySelector('h3').textContent;
    article.querySelector('h3').remove();
    details.append(summary, ...article.childNodes);
    article.replaceWith(details);
  }
})();
