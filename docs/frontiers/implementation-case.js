(() => {
  const walkthrough = document.querySelector('#walkthrough .ex-controls');
  const options = document.querySelector('.implementation-case-options');
  const result = document.querySelector('.implementation-case-result');
  const verdict = document.getElementById('implementation-verdict');
  const approve = document.getElementById('implementation-approve');

  if (walkthrough) {
    const [shipment, policy, safety, approval] = walkthrough.querySelectorAll('input');
    const gate = walkthrough.querySelector('output');
    const presets = {
      complete: [true, true, true],
      missing: [false, true, true],
      outside: [true, false, true]
    };
    const choices = Array.from(options.querySelectorAll('input'));
    function render() {
      verdict.textContent = gate.textContent;
      result.dataset.state = !shipment.checked || !policy.checked || !safety.checked
        ? 'escalate' : approval.checked ? 'approved' : 'review';
      approve.disabled = result.dataset.state !== 'review';
      const activePreset = choices.find(choice =>
        presets[choice.value].every((value, index) => value === [shipment, policy, safety][index].checked)
      );
      choices.forEach(choice => { choice.checked = choice === activePreset; });
    }
    function refreshGate() {
      approval.dispatchEvent(new Event('change', { bubbles: true }));
      render();
    }
    function applyPreset(choice) {
      [shipment.checked, policy.checked, safety.checked] = presets[choice.value];
      approval.checked = false;
      refreshGate();
    }
    options.addEventListener('change', event => applyPreset(event.target));
    approve.addEventListener('click', () => {
      approval.checked = true;
      refreshGate();
    });
    walkthrough.addEventListener('change', render);
    document.querySelector('#walkthrough [data-reset]').addEventListener('click', render);
    applyPreset(choices[0]);
    options.hidden = false;
    result.hidden = false;
  }

  document.querySelectorAll('.guide-section').forEach(chapter => {
    if (chapter.matches('#faq, #glossary')) return;
    const reference = Array.from(chapter.children).filter(child =>
      !child.matches('.eyebrow, h2, .guide-visual, .atlas-exhibit, #guide-layer-inspector')
    );
    if (!reference.length) return;
    const details = document.createElement('details');
    details.className = 'implementation-reference';
    const summary = document.createElement('summary');
    summary.textContent = 'Open chapter reference';
    details.append(summary, ...reference);
    chapter.append(details);
  });
})();
