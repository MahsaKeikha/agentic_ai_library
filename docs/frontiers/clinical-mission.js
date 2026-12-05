(() => {
  const briefImage = document.querySelector('.room-brief figure img');
  const stageImages = ['care-operations', 'connected-care', 'assurance-operations'];
  document.querySelectorAll('.room-brief-stages button').forEach((button, index) => {
    button.addEventListener('click', () => {
      briefImage.src = `frontiers/${stageImages[index]}.webp`;
    });
  });

  const systemImage = document.getElementById('clinical-system-image');
  const systemImages = {
    F36: 'mission-network',
    F52: 'care-operations',
    F35: 'trust-evidence-network',
    F109: 'connected-care',
    F37: 'gold-standard-core',
    F09: 'assurance-operations',
    F32: 'client-mission-operations'
  };
  document.querySelectorAll('#architecture-grid button').forEach(button => {
    button.addEventListener('click', () => {
      systemImage.src = `frontiers/${systemImages[button.dataset.system]}.webp`;
    });
  });

  const share = document.getElementById('candidate-share');
  const meter = document.getElementById('clinical-share');
  function updateShare() {
    meter.value = share.valueAsNumber;
    meter.textContent = `${share.value}%`;
  }
  share.addEventListener('input', updateShare);
  updateShare();
})();
