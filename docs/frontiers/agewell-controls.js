(() => {
  'use strict';

  const exercises = {
    'agewell-lab': {
      name: 'Assisted living continuity',
      routeOptions: [
        {name: 'Main elevator out', candidates: [['Garden lift', 8, true], ['Service ramp', 12, true], ['Stairwell', 3, false]]},
        {name: 'Garden lift also out', candidates: [['Service ramp', 12, true], ['Stairwell', 3, false]]},
        {name: 'All step-free routes out', candidates: [['Stairwell', 3, false]]}
      ],
      gates: [
        ['Route verified', 'Keep the resident informed and ask facilities to verify a safe alternative.'],
        ['Staff support available', 'Queue the transfer for a coordinator.'],
        ['Resident accepts the route', 'Offer a choice of timing or an alternate route.']
      ],
      evidence: 'Record route inspection, staff availability and the resident’s chosen option.'
    },
    'horizon-0': {
      name: 'Adaptive-home permissions',
      action: 'Stage the resident-selected reversible adjustment.',
      gates: [
        ['Resident permission active', 'Stop optional sensing and sharing.'],
        ['Manual controls available', 'Restore manual controls before testing the adjustment.']
      ],
      evidence: 'Test that revoking permission reaches every dependent service.'
    },
    'horizon-1': {
      name: 'District heat detour',
      action: 'Offer the verified cooler route to the resident.',
      gates: [
        ['Shaded route inspected', 'Keep the route unverified until it is checked.'],
        ['Accessible destination open', 'Locate an available accessible destination first.']
      ],
      evidence: 'Document shade, grade, rest points and destination hours.'
    },
    'horizon-2': {
      name: 'Provider continuity',
      action: 'Prepare the minimum record handoff for review.',
      gates: [
        ['Replacement provider selected', 'Ask the resident to select a provider.'],
        ['Transfer scope approved', 'Retain service access and pause optional record transfer.']
      ],
      evidence: 'Verify handoff completeness and revocation at the previous provider.'
    },
    'aw-values': {
      name: 'Choice without monitoring',
      action: 'Offer the service through the resident’s chosen channel.',
      gates: [
        ['Non-digital channel staffed', 'Assign a staffed in-person or telephone channel.'],
        ['Service works with monitoring off', 'Remove the monitoring dependency before offering the service.']
      ],
      evidence: 'Complete the same service request with optional monitoring disabled.'
    },
    'agewell-origin': {
      name: 'Home-to-city permissions',
      action: 'Make the selected preference available to the authorized service.',
      gates: [
        ['Service purpose declared', 'Specify why the service needs the preference.'],
        ['Resident approved this recipient', 'Keep the preference local to the home.']
      ],
      evidence: 'Trace the allowed recipient and demonstrate permission expiry.'
    },
    'aw-intro': {
      name: 'Moving-home handoff',
      action: 'Stage the approved accessibility preferences for transfer.',
      gates: [
        ['Receiving provider ready', 'Schedule a handoff with a named receiving provider.'],
        ['Old access can be revoked', 'Resolve the previous provider’s access before transferring.']
      ],
      evidence: 'Verify continuity of controls after the resident moves.'
    },
    'life-map': {
      name: 'Door-to-destination route',
      action: 'Offer the verified end-to-end itinerary.',
      gates: [
        ['Home exit is step-free', 'Find a verified accessible exit.'],
        ['Vehicle is accessible', 'Reserve suitable transport.'],
        ['Destination can receive the resident', 'Confirm entry and receiving availability.']
      ],
      evidence: 'Verify all three legs as one trip with the resident.'
    },
    'aw-agents': {
      name: 'Role-scoped handoff',
      action: 'Release the role-filtered synthetic handoff.',
      gates: [
        ['Recipient role verified', 'Hold the handoff until the recipient’s role is verified.'],
        ['Payload limited to required fields', 'Remove fields the receiving agent does not need.']
      ],
      evidence: 'Demonstrate that mobility receives access requirements only.'
    },
    'agewell-runtime': {
      name: 'Runtime evidence review',
      action: 'Accept the synthetic run for engineering review.',
      gates: [
        ['Decision trace captured', 'Run the simulation and inspect its trace.'],
        ['Authority boundary tested', 'Test a protected action and verify the denial.']
      ],
      evidence: 'Attach a synthetic run identifier and its protected-action result.'
    },
    'aw-human': {
      name: 'Consent withdrawal',
      action: 'Resume only services within the revised consent scope.',
      gates: [
        ['Dependent services confirmed revocation', 'Keep affected optional processing paused.'],
        ['Essential access tested without monitoring', 'Provide a human service channel before changing access.']
      ],
      evidence: 'Confirm revocation and check that essential services remain reachable.'
    },
    'aw-real': {
      name: 'Pilot release gate',
      action: 'Propose a bounded pilot for stakeholder review.',
      gates: [
        ['Read-only workflow verified', 'Start with read-only evidence collection.'],
        ['Resident representatives reviewed scope', 'Bring resident representatives into pilot review.'],
        ['Rollback rehearsed', 'Rehearse recovery and name its accountable owner.']
      ],
      evidence: 'Collect a baseline, resident feedback and rollback records.'
    },
    'aw-global': {
      name: 'Civic participation access',
      action: 'Publish the accessible participation options.',
      gates: [
        ['Step-free venue route verified', 'Review the venue route with participants.'],
        ['In-person and remote channels tested', 'Test alternate participation channels.']
      ],
      evidence: 'Verify that residents can participate using the channel they choose.'
    },
    'aw-cta': {
      name: 'Discovery brief readiness',
      action: 'Carry the synthetic outcome into a discovery conversation.',
      gates: [
        ['Initial workflow identified', 'Choose one workflow for discovery.'],
        ['Accountable sponsor identified', 'Identify who owns the first decision.']
      ],
      evidence: 'Bring the desired outcome and ownership boundary to the first conversation.'
    }
  };

  const inquiry = document.getElementById('agewell-inquiry');
  const context = document.getElementById('agewell-inquiry-context');
  const form = document.getElementById('agewell-inquiry-form');
  let selectedExercise = null;
  const clearContext = document.getElementById('agewell-clear-context');
  clearContext.disabled = true;

  for (const [id, exercise] of Object.entries(exercises)) {
    const mount = document.querySelector(`[data-agewell-control="${id}"]`);
    if (!mount) continue;
    mount.innerHTML = `
      <div class="agewell-controls-input">
        <fieldset><legend>${exercise.name}</legend>
          ${exercise.routeOptions ? `<label class="agewell-route-input">Facility state
            <select>${exercise.routeOptions.map((option, i) => `<option value="${i}">${option.name}</option>`).join('')}</select>
          </label>` : ''}
          ${exercise.gates.map(([label], i) => `<label><input type="checkbox"${i === 0 ? ' checked' : ''}> ${label}</label>`).join('')}
        </fieldset>
        <button type="button" class="agewell-reset">Reset inputs</button>
      </div>
      <div class="agewell-controls-output">
        <div role="status" aria-atomic="true">
          <strong class="agewell-verdict"></strong>
          <p class="agewell-next"></p>
          <ul class="agewell-decisions"></ul>
        </div>
        <details>
          <summary>Inspect the rule and evidence</summary>
          <p>All ${exercise.gates.length} conditions must pass. An unmet condition holds the proposed step and exposes its recovery path.</p>
          ${exercise.routeOptions ? '<p>Filter to step-free routes, then rank them by estimated time. The fastest suitable route still requires all three checks.</p>' : ''}
          <p>${exercise.evidence}</p>
        </details>
        <button type="button" class="agewell-use-result">Use this result in a project inquiry</button>
      </div>`;
    const inputs = [...mount.querySelectorAll('input')];
    const verdict = mount.querySelector('.agewell-verdict');
    const next = mount.querySelector('.agewell-next');
    const decisions = mount.querySelector('.agewell-decisions');
    const routeInput = mount.querySelector('select');

    function findRoute() {
      if (!routeInput) return null;
      const candidates = exercise.routeOptions[routeInput.selectedIndex].candidates;
      return candidates.filter(([, , stepFree]) => stepFree)
        .sort((a, b) => a[1] - b[1])[0] || null;
    }

    function evaluate() {
      const route = findRoute();
      const eligible = inputs.every(input => input.checked) && (!routeInput || route !== null);
      verdict.textContent = eligible ? 'Eligible in simulation' : 'Hold for review';
      verdict.dataset.state = eligible ? 'eligible' : 'hold';
      next.textContent = eligible
        ? (route ? `Offer the ${route[0]} route (estimated ${route[1]} min) and reserve support.` : exercise.action)
        : 'Resolve each held condition before proceeding.';
      decisions.replaceChildren(...exercise.gates.map(([label, recovery], i) => {
        const item = document.createElement('li');
        item.textContent = inputs[i].checked ? `Pass · ${label}` : `Hold · ${recovery}`;
        return item;
      }));
      if (routeInput) {
        const item = document.createElement('li');
        item.textContent = route
          ? `Candidate · ${route[0]} (${route[1]} min), pending all checks.`
          : 'Hold · No step-free route is available. Ask a coordinator to arrange support.';
        decisions.append(item);
      }
      return {eligible, route, gates: exercise.gates.map(([label], i) => `${label}: ${inputs[i].checked ? 'pass' : 'hold'}`)};
    }

    inputs.forEach(input => input.addEventListener('change', evaluate));
    routeInput?.addEventListener('change', evaluate);
    mount.querySelector('.agewell-reset').addEventListener('click', () => {
      inputs.forEach(input => { input.checked = input.defaultChecked; });
      if (routeInput) routeInput.selectedIndex = 0;
      evaluate();
    });
    mount.querySelector('.agewell-use-result').addEventListener('click', () => {
      const result = evaluate();
      const routeContext = routeInput ? [`Facility: ${routeInput.selectedOptions[0].text}`, `Route: ${result.route?.[0] || 'none'}`] : [];
      selectedExercise = [exercise.name, result.eligible ? 'eligible' : 'held', ...routeContext, ...result.gates].join(' | ');
      clearContext.disabled = false;
      context.textContent = `Attached synthetic exercise: ${exercise.name} (${result.eligible ? 'eligible' : 'held'}).`;
      inquiry.scrollIntoView();
      form.elements.namedItem('engagement').focus({preventScroll: true});
    });
    evaluate();
  }

  const status = document.getElementById('agewell-inquiry-status');
  const submit = form.querySelector('[type=submit]');
  const engagement = form.elements.namedItem('engagement');
  const briefLabel = document.getElementById('agewell-brief-label');
  const prompts = {
    'Design a pilot': 'Which workflow should the pilot start with?',
    'Hire for a role': 'What role and outcomes are you hiring for?',
    'Research collaboration': 'What research question would we explore together?',
    'Speaking or advisory': 'What audience, decision, or project needs support?'
  };
  engagement.addEventListener('change', () => {
    briefLabel.textContent = prompts[engagement.value] || 'What would you like to build or discuss?';
  });

  function clearSelectedExercise() {
    clearContext.disabled = true;
    selectedExercise = null;
    context.textContent = 'No simulation result attached.';
  }
  clearContext.addEventListener('click', clearSelectedExercise);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity()) return;
    const fields = new FormData(form);
    if (fields.get('website')) return;
    const endpoint = window.AGENTIC_LEAD_ENDPOINT;
    if (!endpoint) {
      status.textContent = 'The inquiry service is unavailable. Use the discovery-call link.';
      return;
    }
    const data = Object.fromEntries(fields);
    delete data.website;
    data.source = 'AGEWELL CITY engineering showcase';
    data._subject = 'AGEWELL CITY | ' + data.engagement;
    data._template = 'table';
    if (selectedExercise) data.synthetic_exercise = selectedExercise;
    submit.disabled = true;
    status.textContent = 'Sending inquiry…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {Accept: 'application/json', 'Content-Type': 'application/json'},
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (!response.ok || ![true, 'true'].includes(result.success)) throw new Error();
      status.textContent = 'Your inquiry was submitted. You can also book a discovery call.';
      form.reset();
      clearSelectedExercise();
      briefLabel.textContent = 'What would you like to build or discuss?';
    } catch {
      status.textContent = 'Submission could not be confirmed. Try again or book a discovery call.';
    } finally {
      submit.disabled = false;
    }
  });
})();
