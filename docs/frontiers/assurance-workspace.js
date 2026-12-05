(() => {
  const form = document.getElementById('verification-form');
  if (form) {
    const gates = [...form.querySelectorAll('#gate-list input')];
    const progress = document.getElementById('assurance-gate-progress');
    const count = document.getElementById('assurance-gate-count');
    const score = document.getElementById('assurance-score-preview');
    const panels = [...form.querySelectorAll('#dimension-list .dimension-row')];
    const nav = document.getElementById('dimension-inspector-nav');
    const inputs = panels.map(panel => panel.querySelector('input'));
    let active = 0;
    const buttons = panels.map((panel, index) => {
      const dimension = DIMENSIONS[index];
      const button = document.createElement('button');
      const points = document.createElement('small');
      const meter = document.createElement('span');
      button.type = 'button';
      button.append(dimension.label, points, meter);
      meter.className = 'dimension-meter';
      meter.setAttribute('aria-hidden', 'true');
      panel.id = 'dimension-panel-' + dimension.id;
      button.setAttribute('aria-controls', panel.id);
      button.addEventListener('click', () => select(index));
      nav.append(button);
      return {button, points, meter};
    });

    function valid(input) {
      return input.value !== '' && Number(input.value) >= 0 && Number(input.value) <= 5;
    }

    function refresh() {
      const assessment = assess();
      progress.value = gates.filter(gate => gate.checked).length;
      progress.max = gates.length;
      count.value = progress.value + ' / ' + gates.length;
      score.value = inputs.every(valid) ? assessment.score + ' / 100' : 'Check dimension scores';
      assessment.details.forEach((dimension, index) => {
        const {points, meter} = buttons[index];
        points.textContent = valid(inputs[index]) ? dimension.points.toFixed(1) + ' / ' + dimension.weight : 'Check score';
        meter.style.setProperty('--points', valid(inputs[index]) ? (dimension.adjusted / 5 * 100) + '%' : '0%');
      });
      const dimension = assessment.details[active];
      const validRating = valid(inputs[active]);
      document.getElementById('dimension-adjusted').textContent = validRating ? dimension.adjusted + ' / 5' : '—';
      document.getElementById('dimension-points').textContent = validRating ? dimension.points.toFixed(1) + ' / ' + dimension.weight : '—';
      document.getElementById('dimension-explanation').textContent = !validRating ? 'Enter a score from 0 to 5.'
        : dimension.adjusted < dimension.raw ? 'The selected evidence caps this rating. Stronger evidence can support a higher score.'
        : 'The selected evidence supports this rating under the scoring rules.';
    }

    function select(index) {
      active = index;
      panels.forEach((panel, i) => {
        panel.hidden = i !== index;
        buttons[i].button.setAttribute('aria-pressed', String(i === index));
      });
      refresh();
    }

    form.addEventListener('input', refresh);
    form.addEventListener('reset', () => requestAnimationFrame(refresh));
    form.addEventListener('submit', () => {
      const invalid = inputs.findIndex(input => !valid(input));
      if (invalid >= 0) select(invalid);
    }, true);
    select(0);
    nav.hidden = false;
    document.querySelector('.dimension-readout').hidden = false;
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
