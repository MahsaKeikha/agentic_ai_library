(() => {
  const element = (id) => document.getElementById(id);
  const cycles = element('physical-cycles');
  const mismatch = element('physical-mismatch');
  const reset = element('physical-reset');
  const budget = 28;


  const presets = {
    matched: { cycles: 2, mismatch: 0 },
    mismatch: { cycles: 2, mismatch: 0.10 },
    motion: { cycles: 6, mismatch: 0 },
  };
  const presetButtons = [...document.querySelectorAll('[data-physical-preset]')];
  const error = (motion, offset) =>
    Math.hypot(0.12 / Math.sqrt(motion), 0.24 / Math.sqrt(budget - motion), offset);

  function drawPlot(motion, offset) {
    const allocations = [4, 8, 12, 16, 20, 24];
    const tick = Math.ceil(error(24, offset) * 25) / 100;
    const x = (allocation) => 60 + (allocation - 4) * 21;
    const y = (rmse) => 211 - 178 * rmse / (tick * 4);
    const grid = Array.from({ length: 5 }, (_, index) => {
      const level = index * tick;
      return `<path d="M60 ${y(level)}H480" stroke="#345269"/>
        <text x="50" y="${y(level) + 4}" text-anchor="end">${level.toFixed(2)}</text>`;
    }).join('');
    const axis = allocations.map((allocation) =>
      `<text x="${x(allocation)}" y="235" text-anchor="middle">${allocation}</text>`).join('');
    const series = (bias, color, dash = '') => `<polyline fill="none" stroke="${color}"
      stroke-width="3" stroke-dasharray="${dash}"
      points="${allocations.map((allocation) => `${x(allocation)},${y(error(allocation, bias))}`).join(' ')}"/>`;

    const plot = element('physical-plot');
    plot.innerHTML = `<g fill="#bed5e1" font-family="system-ui" font-size="14">
      ${grid}${axis}<text x="60" y="22">Model-unit RMSE</text>
      <text x="270" y="266" text-anchor="middle">Readings allocated to motion</text></g>
      ${series(0, '#82e5ec')}${offset ? series(offset, '#c4b1ff', '6 4') : ''}
      <circle cx="${x(motion)}" cy="${y(error(motion, offset))}" r="6" fill="white" stroke="#17354a" stroke-width="2"/>`;
    plot.setAttribute('aria-label', 'Expected calibration error for six allocations. Selected result: ' + error(motion, offset).toFixed(4) + ' model units.');
  }

  function update() {
    const motion = 4 * Number(cycles.value);
    const reference = budget - motion;
    const offset = Number(mismatch.value);
    const rmse = error(motion, offset);
    element('physical-cycles-value').value = cycles.value;
    element('physical-mismatch-value').value = offset.toFixed(2);
    element('physical-motion').value = motion;
    element('physical-reference').value = reference;
    element('physical-rmse').value = rmse.toFixed(4);
    element('physical-motion-fill').style.width = (100 * motion / budget) + '%';
    element('physical-floor').textContent = offset
      ? 'Systematic error floor · ' + offset.toFixed(2) + ' model units'
      : 'With a matched reference, error comes from reading noise.';
    for (const button of presetButtons) {
      const preset = presets[button.dataset.physicalPreset];
      button.setAttribute('aria-pressed', String(motion === 4 * preset.cycles && offset === preset.mismatch));
    }
    drawPlot(motion, offset);
  }

  for (const input of [cycles, mismatch]) input.addEventListener('input', update);
  reset.addEventListener('click', () => {
    cycles.value = cycles.defaultValue;
    mismatch.value = mismatch.defaultValue;
    update();
  });
  for (const button of presetButtons) {
    button.addEventListener('click', () => {
      const preset = presets[button.dataset.physicalPreset];
      cycles.value = preset.cycles;
      mismatch.value = preset.mismatch;
      update();
    });
  }
  const observationDesign = element('physical-observation-design');
  const observationResults = {
    passive: 'Rank 1 of 4. Only the combined reading is identifiable.',
    balanced: 'Rank 3 of 4. Actuator and environment terms separate. Sensor offset still looks like intention.',
    reference: 'Rank 4 of 4 in the matched-reference model. All four terms are identifiable.',
  };
  observationDesign.addEventListener('change', () => {
    element('physical-observation-result').textContent = observationResults[observationDesign.value];
  });

  update();
})();
