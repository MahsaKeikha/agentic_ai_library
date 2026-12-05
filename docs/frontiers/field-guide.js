(() => {
  const input = document.getElementById('field-search');
  const status = document.getElementById('field-search-status');
  const groups = Array.from(document.querySelectorAll('.field-volume'), panel => ({
    panel,
    initiallyOpen: panel.open,
    entries: Array.from(panel.querySelectorAll('li'))
  }));

  input.closest('.field-search').hidden = false;
  input.addEventListener('input', () => {
    const query = input.value.toLowerCase().trim().replace(/\s+/g, ' ');
    const terms = query.split(' ').filter(Boolean);
    const reference = /^(?:chapter \d+|appendix [a-z])$/.test(query);
    let count = 0;
    groups.forEach(({ panel, entries, initiallyOpen }) => {
      entries.forEach(entry => {
        const text = entry.textContent.toLowerCase();
        const label = entry.querySelector('span').textContent.toLowerCase();
        entry.hidden = reference ? label !== query : !terms.every(term => text.includes(term));
        if (!entry.hidden) count++;
      });
      panel.hidden = entries.every(entry => entry.hidden);
      panel.open = terms.length ? !panel.hidden : initiallyOpen;
    });
    status.hidden = terms.length === 0;
    status.textContent = count === 0 ? 'No matching chapters or appendices.' : `${count} matching ${count === 1 ? 'entry' : 'entries'}`;
  });
})();
