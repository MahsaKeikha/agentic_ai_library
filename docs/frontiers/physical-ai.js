(() => {
  const element = (id) => document.getElementById(id);
  const cycles = element('physical-cycles');
  const mismatch = element('physical-mismatch');
  const reset = element('physical-reset');
  const budget = 28;

  function update() {
    const motion = 4 * Number(cycles.value);
    const reference = budget - motion;
    const offset = Number(mismatch.value);
    const rmse = Math.hypot(0.12 / Math.sqrt(motion), 0.24 / Math.sqrt(reference), offset);
    element('physical-cycles-value').value = cycles.value;
    element('physical-mismatch-value').value = offset.toFixed(2);
    element('physical-motion').value = motion;
    element('physical-reference').value = reference;
    element('physical-rmse').value = rmse.toFixed(4);
    element('physical-motion-fill').style.width = (100 * motion / budget) + '%';
    element('physical-floor').textContent = offset
      ? 'Systematic error floor · ' + offset.toFixed(2) + ' model units'
      : 'With a matched reference, error comes from reading noise.';
  }

  for (const input of [cycles, mismatch]) input.addEventListener('input', update);
  reset.addEventListener('click', () => {
    cycles.value = cycles.defaultValue;
    mismatch.value = mismatch.defaultValue;
    update();
  });
  reset.disabled = false;
  update();
})();
