(() => {
  const flagship = document.querySelector('#partner-form select[name="flagship"]');
  document.querySelectorAll('[data-partner-flagship]').forEach(link => {
    link.addEventListener('click', () => {
      flagship.value = link.dataset.partnerFlagship;
    });
  });

  const checklist = document.querySelector('.partner-checks');
  const checks = Array.from(checklist.querySelectorAll('input'));
  const note = document.getElementById('partner-readiness-output');
  const missing = ['a measurable outcome', 'a decision owner and experts', 'an evidence review plan'];
  function updateReadiness() {
    const gaps = missing.filter((_, index) => !checks[index].checked);
    note.textContent = gaps.length
      ? `Before discovery, identify ${new Intl.ListFormat('en').format(gaps)}.`
      : 'Bring those details to the application so the first discussion can focus on scope.';
  }
  checklist.addEventListener('change', updateReadiness);
  updateReadiness();
  note.hidden = false;
})();
