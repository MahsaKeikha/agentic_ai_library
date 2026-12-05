const questions = [
  "Agent roles are explicit, non-overlapping, and include prohibited authority.",
  "The system has defined escalation paths for ambiguous or high-impact decisions.",
  "Orchestration, handoffs, retries, and failure states are explicit and testable.",
  "Agent disagreement or unavailable dependencies have deterministic fallback behavior.",
  "External tools use structured inputs, validation, least privilege, and bounded side effects.",
  "Consequential tool actions are separated from ordinary analytical actions.",
  "Memory has explicit scope, retention, correction, deletion, and sensitive-data rules.",
  "Material memory or retrieved evidence retains source and provenance.",
  "The system has repeatable held-out tests that cover normal and failure paths.",
  "Adversarial tests include prompt injection, corrupted context, stale evidence, and tool failures.",
  "Traces capture agent outputs, tool calls, approvals, errors, and external actions.",
  "Operators can identify, investigate, and reconstruct failed workflows.",
  "Security and privacy controls include least privilege, secret protection, and data minimization.",
  "The system has tested controls for prompt injection, privilege escalation, and unsafe tool use.",
  "Protected actions are formally defined and cannot execute outside their authorization model.",
  "Human approvals are meaningful, attributable, and placed before consequential execution.",
  "Material claims and decisions preserve evidence lineage, assumptions, and decision records.",
  "The system can distinguish known facts, model inference, external evidence, and unresolved uncertainty.",
  "Release criteria, rollback, incident response, ownership, and regression controls are documented.",
  "Production changes are monitored and reevaluated when models, tools, prompts, policies, or dependencies change."
];
const dimensions = [
  ['Specialization', 'Inspect agent role definitions and escalation records. Look for an explicit owner and prohibited actions.'],
  ['Orchestration', 'Inspect workflow transitions, retry limits, and a trace from a failed dependency.'],
  ['Deterministic controls', 'Inspect tool schemas and tests for invalid inputs, duplicate requests, and unauthorized actions.'],
  ['Memory governance', 'Inspect retention rules and a record showing how stored evidence was sourced, corrected, or deleted.'],
  ['Evaluation', 'Inspect held-out scenarios and repeatable test results for normal and adverse conditions.'],
  ['Observability', 'Inspect a trace that links the initiating request, tool calls, approvals, and final outcome.'],
  ['Security and privacy', 'Inspect access scopes, secret handling, and the results of unauthorized-action tests.'],
  ['Human authority', 'Inspect a protected-action trace that shows who approved the action and what happened when approval was absent.'],
  ['Evidence provenance', 'Inspect decision records for sources, assumptions, and unresolved uncertainty.'],
  ['Lifecycle management', 'Inspect release criteria, rollback rehearsal results, and the ownership of incident response.']
];
const labels = ['No evidence', 'Ad hoc', 'Partial', 'Managed', 'Strong'];
const maturity = [
  [90, 'Gold Standard Candidate', 'Verify critical controls, protected actions, adverse-condition tests, and production operations against recorded evidence.'],
  [75, 'Production Candidate', 'Verify critical blockers and strengthen the weakest evidence before consequential deployment.'],
  [60, 'Managed', 'Use the lowest-rated dimensions to identify which controls need stronger tests or clearer ownership.'],
  [40, 'Emerging', 'Standardize workflows, permissions, evaluation, and approvals before increasing autonomy.'],
  [0, 'Experimental', 'Start with explicit agent boundaries, deterministic authority controls, repeatable tests, and traceability.']
];
const byId = id => document.getElementById(id);
const form = byId('readiness-form');
const answers = Array(questions.length).fill(null);
const result = byId('result-shell');
const dimensionList = byId('readiness-dimensions');
const questionList = byId('readiness-questions');
let active = 0;
let latestScore = null;
let latestBand = 'Not completed';

const dimensionButtons = dimensions.map(([name], i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = `<span>${name}</span><small></small><i aria-hidden="true"></i>`;
  button.addEventListener('click', () => showDimension(i, true));
  dimensionList.append(button);
  return button;
});

function updateCoverage() {
  const completed = answers.filter(value => value !== null).length;
  byId('readiness-count').textContent = `${completed} / ${questions.length}`;
  byId('readiness-progress').value = completed;
  byId('readiness-calculate').disabled = completed !== questions.length;
  byId('readiness-missing').disabled = completed === questions.length;
  dimensionButtons.forEach((button, i) => {
    const pair = answers.slice(i * 2, i * 2 + 2);
    const count = pair.filter(value => value !== null).length;
    const points = pair.reduce((sum, value) => sum + (value ?? 0), 0);
    button.querySelector('small').textContent = count === 2 ? `${points}/8 pts` : `${count}/2 rated`;
    button.style.setProperty('--readiness-fill', `${points / 8 * 100}%`);
    if (i === active) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
}

function showDimension(index, focus = false, focusQuestion) {
  active = index;
  byId('readiness-position').textContent = `DIMENSION ${index + 1} / ${dimensions.length}`;
  byId('readiness-dimension').textContent = dimensions[index][0];
  byId('readiness-evidence').textContent = dimensions[index][1];
  questionList.innerHTML = [index * 2, index * 2 + 1].map(i => `
    <fieldset><legend>${questions[i]}</legend>
      <div class="readiness-options">${labels.map((label, value) => `
        <label><input type="radio" name="q${i}" data-question="${i}" value="${value}" ${answers[i] === value ? 'checked' : ''}>
        <span><strong>${value}</strong>${label}</span></label>`).join('')}</div>
    </fieldset>`).join('');
  byId('readiness-back').disabled = index === 0;
  byId('readiness-next').disabled = index === dimensions.length - 1;
  updateCoverage();
  if (focusQuestion !== undefined) questionList.querySelector(`[name="q${focusQuestion}"]`).focus();
  else if (focus) byId('readiness-dimension').focus();
}

form.addEventListener('change', event => {
  const { question } = event.target.dataset;
  if (question === undefined) return;
  answers[Number(question)] = Number(event.target.value);
  latestScore = null;
  latestBand = 'Not completed';
  byId('lead-score').value = latestBand;
  byId('lead-band').value = latestBand;
  result.hidden = true;
  updateCoverage();
});
byId('readiness-back').addEventListener('click', () => showDimension(active - 1, true));
byId('readiness-next').addEventListener('click', () => showDimension(active + 1, true));
byId('readiness-missing').addEventListener('click', () => {
  const missing = answers.indexOf(null);
  if (missing >= 0) showDimension(Math.floor(missing / 2), false, missing);
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (answers.includes(null)) return;
  latestScore = Math.round(answers.reduce((sum, value) => sum + value, 0) / 80 * 100);
  const [, band, summary] = maturity.find(([minimum]) => latestScore >= minimum);
  latestBand = band;
  const ranked = dimensions.map(([name], i) => ({ name, points: answers[i * 2] + answers[i * 2 + 1] }))
    .sort((a, b) => a.points - b.points);
  const priority = ranked[0].points === 8 ? 'All dimensions received full marks. Independently verify the supporting evidence.'
    : 'Review first · ' + ranked.filter(item => item.points === ranked[0].points).map(item => item.name).join(', ') + ` (${ranked[0].points}/8 each)`;
  byId('score-number').textContent = latestScore;
  byId('score-band').textContent = band;
  byId('score-summary').textContent = summary;
  byId('readiness-priority').textContent = priority;
  byId('lead-score').value = String(latestScore);
  byId('lead-band').value = band;
  byId('copy-result').textContent = 'Copy result';
  result.hidden = false;
  byId('score-band').focus();
});
byId('copy-result').addEventListener('click', async event => {
  if (latestScore === null) return;
  const button = event.currentTarget;
  const text = `Agentic AI Readiness Score: ${latestScore}/100\nMaturity: ${latestBand}\n${byId('readiness-priority').textContent}\nhttps://multiagentaiatlas.com/index.html#scorecard`;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Copy unavailable';
  }
});
showDimension(0);
byId('readiness-console').hidden = false;

const leadForm=document.getElementById('lead-form'),leadStatus=document.getElementById('lead-status');function qualify(d){let s=0;if(['Immediately','Within 30 days'].includes(d.timeline))s+=3;else if(d.timeline==='1-3 months')s+=2;else if(d.timeline==='3-6 months')s+=1;if(['Pre-production','Production'].includes(d.stage))s+=3;else if(d.stage==='Pilot')s+=2;else if(d.stage==='Prototype')s+=1;if(['201-1,000','1,001-5,000','5,001+'].includes(d.company_size))s+=2;else if(d.company_size==='51-200')s+=1;if(Number(d.agents||0)>=5)s+=1;if(Number(d.tools_count||0)>=3)s+=1;if(d.readiness_score!=='Not completed'&&Number(d.readiness_score)<75)s+=1;return s>=8?'A - Priority':s>=5?'B - Qualified':'C - Nurture'}function inquiryText(data){return ['Agentic AI Readiness Assessment Inquiry',`Qualification: ${data.qualification}`,`Name: ${data.name}`,`Work email: ${data.email}`,`Company: ${data.company}`,`Role: ${data.role}`,`Company size: ${data.company_size}`,`Industry: ${data.industry}`,`Stage: ${data.stage}`,`Timeline: ${data.timeline}`,`Agents: ${data.agents}`,`External tools: ${data.tools_count}`,`Readiness score: ${data.readiness_score}`,`Readiness band: ${data.readiness_band}`,'','System description:',data.system_description,'','Tools/systems involved:',data.tools_description||'Not provided','','Primary concern:',data.primary_concern].join('\n')}leadForm?.addEventListener('submit',async e=>{e.preventDefault();leadStatus.className='form-status';if(!leadForm.reportValidity())return;const fd=new FormData(leadForm);if(fd.get('website'))return;const data=Object.fromEntries(fd.entries());delete data.website;delete data.consent;data.qualification=qualify(data);data._subject=`${data.qualification} | Agentic AI Assessment | ${data.company}`;data._template='table';data.source='Agentic AI Gold Standard website';data.submitted_at=new Date().toISOString();const endpoint=(window.AGENTIC_LEAD_ENDPOINT||'').trim();if(!endpoint){leadStatus.textContent='Private submission is not configured. Nothing was transmitted.';return}const submit=leadForm.querySelector('.lead-submit'),original=submit.textContent;submit.disabled=true;submit.textContent='Sending securely...';try{const response=await fetch(endpoint,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify(data)});if(!response.ok)throw new Error();leadStatus.textContent='Thank you. Your assessment inquiry was submitted. Continue to the discovery-call page to choose a time.';leadStatus.classList.add('success');const old=document.querySelector('.schedule-after-submit');if(old)old.remove();const a=document.createElement('a');a.href=(window.AGENTIC_SCHEDULING_URL||window.AGENTIC_SCHEDULING_FALLBACK_URL||'').trim();a.className='button secondary schedule-after-submit';a.textContent='Continue to discovery call';leadStatus.after(a);leadForm.reset();document.getElementById('lead-score').value=latestScore===null?'Not completed':String(latestScore);document.getElementById('lead-band').value=latestBand}catch{leadStatus.textContent='The submission service could not be reached. Nothing was posted publicly. Please try again.';leadStatus.classList.add('error')}finally{submit.disabled=false;submit.textContent=original}});document.querySelectorAll('a[href="#architectures"]').forEach(a=>a.setAttribute('href','atlas.html'));