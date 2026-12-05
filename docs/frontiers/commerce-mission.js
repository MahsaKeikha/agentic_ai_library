(() => {
  const briefImage = document.querySelector('.room-brief figure img');
  const stageImages = ['civic-workshop', 'trust-evidence-network', 'assurance-operations'];
  document.querySelectorAll('.room-brief-stages button').forEach((button, index) => {
    button.addEventListener('click', () => {
      briefImage.src = `frontiers/${stageImages[index]}.webp`;
    });
  });

  const systemImage = document.getElementById('commerce-system-image');
  const systemImages = {
    F14: 'civic-workshop',
    F25: 'client-mission-operations',
    F36: 'mission-network',
    F04: 'learning-commons',
    F35: 'trust-evidence-network',
    F102: 'assurance-operations',
    F37: 'gold-standard-core',
    F09: 'trust-evidence-network',
    F32: 'client-mission-operations'
  };
  document.querySelectorAll('#architecture-grid button').forEach(button => {
    button.addEventListener('click', () => {
      systemImage.src = `frontiers/${systemImages[button.dataset.system]}.webp`;
    });
  });

  const share = document.getElementById('candidate-share');
  const meter = document.getElementById('commerce-share');
  function updateShare() {
    meter.value = share.valueAsNumber;
    meter.textContent = `${share.value}%`;
  }
  share.addEventListener('input', updateShare);
  updateShare();
})();
