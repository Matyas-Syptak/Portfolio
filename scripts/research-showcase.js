// A small scroll-driven zoom opens the two-lab view, then restores its scale.
// Reduced-motion visitors retain the same static, readable layout.
(() => {
  const showcase = document.querySelector('.research-showcase');
  if (!showcase || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let visible = false, frame = 0;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  function update() {
    frame = 0;
    if (!visible) return;
    const rect = showcase.getBoundingClientRect();
    const progress = clamp((innerHeight - rect.top) / (innerHeight + rect.height), 0, 1);
    // A sine curve starts and ends at normal size without a sudden change.
    const amount = matchMedia('(max-width: 759px)').matches ? .025 : .06;
    showcase.style.setProperty('--research-scale', (1 - amount * Math.sin(Math.PI * progress)).toFixed(4));
  }
  function schedule() { if (visible && !frame) frame = requestAnimationFrame(update); }
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible) schedule();
    else if (frame) { cancelAnimationFrame(frame); frame = 0; }
  }).observe(showcase);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
})();