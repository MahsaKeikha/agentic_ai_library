(() => {
  'use strict';

  const get = id => document.getElementById(id);
  const systems = [...document.querySelectorAll('.portfolio-system')];
  const selector = get('portfolio-selector');
  const sectors = get('portfolio-sector');
  const controls = get('portfolio-controls');
  const comparison = get('portfolio-comparison');
  const status = get('portfolio-compare-status');
  const selected = new Set();
  const selectors = new Map();
  const heading = system => system.querySelector('h3').textContent;
  let active = systems.find(system => '#' + system.id === location.hash) || systems[0];

  for (const sector of new Set(systems.map(system => system.dataset.sector))) {
    sectors.add(new Option(sector));
  }
  systems.forEach(system => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls', system.id);
    const code = document.createElement('span');
    code.textContent = system.dataset.system;
    const name = document.createElement('strong');
    name.textContent = heading(system);
    button.append(code, name);
    button.addEventListener('click', () => show(system));
    selector.append(button);
    selectors.set(system, button);
    const path = system.querySelector('.portfolio-path');
    const pathItems = [...path.children];
    const readout = document.createElement('p');
    readout.className = 'portfolio-step-readout';
    readout.setAttribute('role', 'status');
    path.after(readout);
    const notes = [
      'Input · Inspect what the system observes and which evidence enters the workflow.',
      'Coordination · Inspect how the agents transform evidence into a candidate decision.',
      'Authority · Inspect who reviews the proposed outcome and where execution stops.'
    ];
    const steps = pathItems.map((item, index) => {
      const step = document.createElement('button');
      step.type = 'button';
      step.textContent = item.textContent;
      step.setAttribute('aria-pressed', String(index === 0));
      step.addEventListener('click', () => {
        steps.forEach((control, i) => control.setAttribute('aria-pressed', String(i === index)));
        readout.textContent = notes[index];
      });
      item.replaceChildren(step);
      return step;
    });
    readout.textContent = notes[0];
  });

  function show(system) {
    active = system;
    systems.forEach(item => {
      item.hidden = item !== active;
      selectors.get(item).setAttribute('aria-pressed', String(item === active));
    });
  }

  function filter() {
    const matches = systems.filter(system => {
      const visible = !sectors.value || system.dataset.sector === sectors.value;
      selectors.get(system).hidden = !visible;
      return visible;
    });
    show(matches.includes(active) ? active : matches[0]);
  }

  function syncComparison(message) {
    systems.forEach(system => {
      const button = system.querySelector('[data-add-system]');
      const included = selected.has(system);
      button.textContent = included ? 'Remove from comparison' : 'Add to comparison';
      button.setAttribute('aria-pressed', String(included));
    });

    comparison.replaceChildren(...Array.from(selected, system => {
      const article = document.createElement('article');
      const title = document.createElement('h3');
      title.textContent = system.dataset.system + ' · ' + heading(system);
      const score = document.createElement('p');
      score.textContent = 'Portfolio selection score: ' + system.dataset.score;
      const purpose = document.createElement('p');
      purpose.textContent = system.querySelector('.portfolio-purpose').textContent;
      const link = system.querySelector('a[href^="flagship-evidence"]').cloneNode(true);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove ' + system.dataset.system;
      remove.addEventListener('click', () => {
        selected.delete(system);
        syncComparison();
        get('portfolio-compare-title').focus({preventScroll: true});
      });
      article.append(title, score, purpose, link, remove);
      return article;
    }));
    status.textContent = message || (selected.size
      ? selected.size + ' of 3 systems selected. Scores describe portfolio selection priorities.'
      : 'Add systems from the explorer to compare their purpose and evidence.');
  }

  systems.forEach(system => {
    const button = system.querySelector('[data-add-system]');
    button.hidden = false;
    button.addEventListener('click', () => {
      if (selected.has(system)) {
        selected.delete(system);
      } else if (selected.size < 3) {
        selected.add(system);
      } else {
        syncComparison('Comparison is full. Remove one system before adding another.');
        status.scrollIntoView({block: 'nearest'});
        return;
      }
      syncComparison();
    });
  });

  get('portfolio-compare-title').tabIndex = -1;
  sectors.addEventListener('change', filter);
  controls.hidden = false;
  selector.hidden = false;
  get('portfolio-compare').hidden = false;
  filter();
})();
