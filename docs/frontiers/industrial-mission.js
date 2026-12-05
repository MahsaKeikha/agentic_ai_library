(() => {
  const briefImage = document.querySelector('.room-brief figure img');
  const stageImages = ['f117-motor-cutaway', 'repair-platform', 'assurance-operations'];
  document.querySelectorAll('.room-brief-stages button').forEach((button, index) => {
    button.addEventListener('click', () => {
      briefImage.src = `frontiers/${stageImages[index]}.webp`;
    });
  });

  const systemImage = document.getElementById('industrial-system-image');
  const systemImages = {
    F36: 'mission-network',
    F117: 'f117-motor-cutaway',
    F114: 'repair-platform',
    F118: 'client-mission-operations',
    F119: 'assurance-operations',
    F37: 'gold-standard-core',
    F32: 'trust-evidence-network'
  };
  document.querySelectorAll('#architecture-grid button').forEach(button => {
    button.addEventListener('click', () => {
      systemImage.src = `frontiers/${systemImages[button.dataset.system]}.webp`;
    });
  });

  const share = document.getElementById('candidate-share');
  const meter = document.getElementById('industrial-share');
  function updateShare() {
    meter.value = share.valueAsNumber;
    meter.textContent = `${share.value}%`;
  }
  share.addEventListener('input', updateShare);
  updateShare();
})();
