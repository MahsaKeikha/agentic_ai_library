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
    const architectureVerdict = document.getElementById('architecture-case-verdict');
    const architectureStatus = architectureVerdict.closest('.refund-case-status');
    const checks = {
      shipment: [shipment, 'Shipment record available', 'Shipment record missing'],
      policy: [policy, 'Refund within policy', 'Refund outside policy'],
      safety: [safety, 'Safety review clear', 'Safety review unresolved'],
      approval: [approval, 'Simulated approval recorded', 'No human approval recorded']
    };
    const indicators = Array.from(document.querySelectorAll('[data-refund-check]'));
    function render() {
      verdict.textContent = gate.textContent;
      architectureVerdict.textContent = gate.textContent;
      indicators.forEach(indicator => {
        const [input, pass, hold] = checks[indicator.dataset.refundCheck];
        indicator.textContent = input.checked ? pass : hold;
        indicator.dataset.passed = String(input.checked);
      });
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
    architectureStatus.hidden = false;
    indicators.forEach(indicator => { indicator.hidden = false; });
  }

  document.querySelectorAll('.guide-section').forEach(chapter => {
    if (chapter.matches('#faq, #glossary')) return;
    const reference = Array.from(chapter.children).filter(child =>
      !child.matches('.eyebrow, h2, .guide-visual, .atlas-exhibit, #guide-layer-inspector, .refund-architecture')
    );
    if (!reference.length) return;
    const details = document.createElement('details');
    details.className = 'implementation-reference';
    const summary = document.createElement('summary');
    summary.textContent = 'Open chapter reference';
    if (chapter.id === 'architecture') {
      summary.textContent = 'Open the technical architecture and agent map';
      reference.unshift(...chapter.querySelectorAll(':scope > .atlas-exhibit, :scope > #guide-layer-inspector'));
    }
    details.append(summary, ...reference);
    chapter.append(details);
  });

  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('.guide-section, #guide-contents')) {
    target.scrollIntoView({ behavior: 'instant' });
  }
})();
