// Placeholder frames can later contain images; the arrows rotate their positions.
(() => {
  const carousel = document.querySelector('.photo-carousel');
  if (!carousel) return;
  const frames = Array.from(carousel.querySelectorAll('.photo-frame'));
  const status = carousel.querySelector('[data-carousel-status]');
  let center = 2;
  function update() {
    frames.forEach((frame, index) => {
      const position = ((index - center + frames.length + 2) % frames.length) - 2;
      frame.dataset.position = position;
    });
    status.textContent = `Photo placeholder ${center + 1} of ${frames.length}`;
  }
  carousel.querySelectorAll('[data-carousel]').forEach(button => button.addEventListener('click', () => {
    center = (center + (button.dataset.carousel === 'next' ? 1 : -1) + frames.length) % frames.length;
    update();
  }));
})();