(() => {
  const section = document.getElementById('published-evidence');
  const table = section.querySelector('.status-table');
  const collections = [...table.tBodies[0].rows].map(row => {
    const [collection, proof, boundary] = row.cells;
    return {title: collection.querySelector('strong').textContent, source: collection.lastChild.textContent.trim(), proof: proof.textContent, boundary: boundary.textContent};
  });
  const cards = [
    ['district-model.webp', 'atlas.html', 'Open architecture catalog'],
    ['gold-standard-core.webp', 'https://github.com/MahsaKeikha/agentic_ai_library/blob/main/docs/MATURITY_REGISTRY.md', 'Open maturity registry'],
    ['flagship-observatory.webp', 'flagships.html', 'Explore flagship simulations'],
    ['f117-motor-cutaway.webp', 'flagship-evidence.html#f117', 'Open F117 evidence']
  ];
  const labelsByCollection = [
    ['Architecture catalog', 'Public repository history', 'Catalog scope'],
    ['Maturity registry', 'CI and held-out tests', 'Atlas standard scope'],
    ['Scenario library', 'Inspectable event trace', 'Synthetic environment'],
    ['F117 case record', 'Telemetry and policy trace', 'Simulated outcomes']
  ];
  const panel = document.getElementById('evidence-collection-explorer');
  const controls = panel.querySelector('.collection-controls');
  const image = panel.querySelector('img');
  const link = panel.querySelector('a');
  const traceButtons = [...panel.querySelectorAll('[data-trace]')];
  const tracePanels = [...panel.querySelectorAll('[data-trace-panel]')];
  function selectTrace(stage) {
    traceButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.trace === stage)));
    tracePanels.forEach(item => { item.hidden = item.dataset.tracePanel !== stage; });
  }
  traceButtons.forEach(button => button.addEventListener('click', () => selectTrace(button.dataset.trace)));
  const buttons = collections.map(({title}, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = title;
    button.addEventListener('click', () => select(i));
    controls.append(button);
    return button;
  });

  function select(index) {
    const {title, source, proof, boundary} = collections[index];
    const [asset, url, label] = cards[index];
    panel.querySelector('h3').textContent = title;
    panel.querySelector('[data-source]').textContent = source;
    traceButtons.forEach((button, i) => { button.querySelector('strong').textContent = labelsByCollection[index][i]; });
    selectTrace('proof');
    panel.querySelector('[data-proof]').textContent = proof;
    panel.querySelector('[data-boundary]').textContent = boundary;
    image.src = 'frontiers/' + asset;
    link.href = url;
    link.textContent = label + ' ↗';
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  select(0);
  table.hidden = true;
  panel.hidden = false;

  const links = ['atlas.html','atlas.html','https://github.com/MahsaKeikha/agentic_ai_library/blob/main/docs/MATURITY_REGISTRY.md','flagships.html','verification-registry.html','verification-registry.html'];
  const labels = ['Browse reference architectures','Inspect repository links','Inspect recorded maturity evidence','Try synthetic scenarios','Check published review records','Check published evidence boundaries'];
  document.querySelectorAll('.claim-inspector article').forEach((card, i) => {
    const anchor = document.createElement('a');
    anchor.href = links[i];
    anchor.textContent = labels[i] + ' ↗';
    card.append(anchor);
  });
})();
