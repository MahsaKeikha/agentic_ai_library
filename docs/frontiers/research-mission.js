(() => {
  const briefImage = document.querySelector('.room-brief figure img');
  const stageImages = ['flagship-observatory', 'trust-evidence-network', 'assurance-operations'];
  document.querySelectorAll('.room-brief-stages button').forEach((button, index) => {
    button.addEventListener('click', () => {
      briefImage.src = `frontiers/${stageImages[index]}.webp`;
    });
  });

  const systemImage = document.getElementById('research-system-image');
  const systemImages = {
    F36: 'mission-network',
    F02: 'flagship-observatory',
    F35: 'trust-evidence-network',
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
  const meter = document.getElementById('research-share');
  function updateShare() {
    meter.value = share.valueAsNumber;
    meter.textContent = `${share.value}%`;
  }
  share.addEventListener('input', updateShare);
  updateShare();
})();
