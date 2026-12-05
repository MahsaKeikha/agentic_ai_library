const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const core = require('../docs/smart-city-agentic-ai-core.js');

const docs = join(__dirname, '..', 'docs');
const base = 'https://multiagentaiatlas.com/';
const repo = 'https://github.com/MahsaKeikha/agentic_ai_library/blob/main/';
const page = 'smart-city-evidence.html';
const metricLabels = {
  grid_load_pct: ['Grid load', '%'],
  metro_capacity_pct: ['Metro capacity', '%'],
  emergency_eta_min: ['Emergency travel time', ' min'],
  flood_depth_cm: ['Flood depth', ' cm'],
  traffic_index: ['Traffic index', ''],
};

function measure(id, keys) {
  const options = { run_id: 'reference-' + id };
  const start = core.createState(id, options);
  const end = core.runScenario(id, options);
  const metrics = Object.fromEntries(keys.map((key) => [
    key, { initial: start.city[key], final: end.city[key] },
  ]));
  return { id, result: end.status, metrics, counts: end.counters };
}

const heat = measure('heat', ['grid_load_pct', 'metro_capacity_pct', 'emergency_eta_min']);
const flood = measure('flood', ['flood_depth_cm', 'traffic_index', 'emergency_eta_min']);
const held = core.injectSecondaryFault(core.runScenario('flood', { run_id: 'reference-flood' }));
const test = core.runSelfTest();
if (!test.ok) throw new Error('Smart City runtime self-tests failed.');

const report = {
  schema_version: 'smart-city-reference-results.v1',
  model: 'Synthetic city operations simulation',
  runtime_version: core.VERSION,
  self_tests: { passed: test.passed, total: test.total },
  scenarios: [heat, flood],
  secondary_fault: { scenario: 'flood', result: held.status, blockers: held.blockers.map(({ code }) => code) },
};

function scenarioCard(scenario, title, recommendation) {
  const rows = Object.entries(scenario.metrics).map(([key, value]) => {
    const [label, unit] = metricLabels[key];
    return `<tr><th scope="row">${label}</th><td>${value.initial}${unit}</td><td>${value.final}${unit}</td></tr>`;
  }).join('\n');
  return `<article class="city-evidence-case">
    <p class="city-evidence-status">${scenario.result === 'STABILIZED' ? 'Stabilized in simulation' : scenario.result}</p>
    <h3>${title}</h3><p>${recommendation}</p>
    <table><caption>Modeled values before and after the run</caption>
      <thead><tr><th scope="col">Metric</th><th scope="col">Baseline</th><th scope="col">Result</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p>${scenario.counts.handoffs} agent handoffs · ${scenario.counts.tool_calls} simulated tool calls</p>
    <a href="smart-city-agentic-ai.html?scenario=${scenario.id}#city-runtime">Open ${scenario.id === 'heat' ? 'the heat scenario' : 'the flood scenario'}</a>
  </article>`;
}

const title = 'Smart City Simulation Results and Methods | Multi-Agent AI Atlas';
const description = 'Reproduce the Smart City Agentic AI heat and flood scenarios, inspect modeled outcomes, and see how stale telemetry triggers a review hold.';
const artwork = 'smart-city-art/flagship/twin.webp';
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${base}${page}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${base}${page}">
<meta property="og:image" content="${base}${artwork}">
<meta property="og:image:alt" content="A miniature city model beside its wireframe digital twin">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="smart-city-art/flagship/panorama.webp" type="image/webp">
<link rel="stylesheet" href="styles.css?v=20261204-v11">
<link rel="stylesheet" href="smart-city-project.css?v=1">
<link rel="stylesheet" href="smart-city-evidence.css?v=1">
</head>
<body class="city-project city-project-detail">
<a class="city-skip" href="#city-content">Skip to content</a>
<header class="city-detail-header"><div class="container"><a class="city-atlas-brand" href="index.html">Multi-Agent AI Atlas</a><a href="smart-city-agentic-ai.html">Smart City Agentic AI</a></div></header>
<main id="city-content">
<section class="city-project-hero"><div class="container city-project-hero-grid">
<div><p class="city-project-kicker">Research evidence</p><h1>Smart city simulation results</h1><p>Two scenarios show how the shared city model changes as agents coordinate. A third check shows when the runtime pauses for review.</p><a class="city-project-button" href="#city-reference-runs">Inspect the reference runs</a></div>
<figure><img src="${artwork}" alt="A miniature city model beside its wireframe digital twin" width="830" height="464" fetchpriority="high"><figcaption>Concept illustration</figcaption></figure>
</div></section>
<section class="container city-evidence-section" id="city-reference-runs" aria-labelledby="city-runs-title">
<h2 id="city-runs-title">Reference runs</h2>
<p>These are deterministic outputs from predefined synthetic inputs. They describe changes inside the model. Field effectiveness, infrastructure reliability, and operational safety would require separate validation.</p>
<div class="city-evidence-grid">
${scenarioCard(heat, 'Extreme heat and transit disruption', 'The simulation coordinates grid demand and transit service while keeping hospital power protected.')}
${scenarioCard(flood, 'Flooding and emergency access', 'The simulation coordinates pumping, road capacity and emergency access around a tunnel disruption.')}
</div>
<article class="city-evidence-case city-evidence-hold">
<p class="city-evidence-status">Review hold in simulation</p>
<h3>Stale pump telemetry after the flood run</h3>
<p>Inject a secondary fault after the reference flood scenario. The runtime enters <code>${held.status}</code> and records <code>${report.secondary_fault.blockers.join(', ')}</code>. Earlier actions stay in the run history.</p>
<a href="smart-city-agentic-ai.html?scenario=flood#city-runtime">Open the flood scenario and inject a second fault</a>
</article>
</section>
<section class="container city-evidence-section" aria-labelledby="city-method-title">
<h2 id="city-method-title">Reproduce the results</h2>
<p>Runtime ${core.VERSION} passed ${test.passed} of ${test.total} built-in checks when this report was generated. The report captures the initial and final metrics and the secondary-fault blocker directly from the runtime.</p>
<ol><li>Open a scenario in Mission Control and select <strong>Run Smart City</strong>.</li><li>Inspect the event trace and decision graph, then export a decision package to see the full run record.</li><li>Run <code>node scripts/build_smart_city_evidence.js --check</code> from the repository to compare the published references with the current runtime.</li></ol>
<div class="city-evidence-links"><a href="smart-city-reference-results.json" download>Download reference results (JSON)</a><a href="${repo}docs/smart-city-agentic-ai-core.js">Read the simulation source</a><a href="${repo}tests/test_smart_city_agentic_ai_runtime.js">Review the integration tests</a></div>
</section>
</main>
<footer class="city-detail-footer"><div class="container"><a href="smart-city-agentic-ai.html">Mission Control</a><a href="smart-city-infrastructure.html">Urban IoT</a><a href="smart-city-architecture.html">City architecture</a><a href="smart-city-governance.html">Governance</a></div></footer>
</body>
</html>
`;

for (const [filename, content] of [
  [page, html],
  ['smart-city-reference-results.json', JSON.stringify(report, null, 2) + '\n'],
]) {
  const path = join(docs, filename);
  if (process.argv.includes('--check')) {
    if (readFileSync(path, 'utf8') !== content) throw new Error(filename + ' is out of date.');
  } else {
    writeFileSync(path, content);
  }
}
