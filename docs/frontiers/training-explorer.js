(() => {
  const format = document.querySelector('#training-form select[name="format"]');
  document.querySelectorAll('[data-training-format]').forEach(link => {
    link.addEventListener('click', () => {
      format.value = link.dataset.trainingFormat;
    });
  });
})();
