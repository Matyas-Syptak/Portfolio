(() => {
  const stage = document.querySelector('main');
  const fonts = document.getElementById('portfolio-fonts');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const bursts = [];
  const prefetched = new Set();
  let arriving = false;
  let layersStarted = false;

  function showFonts() { fonts.media = 'all'; }
  if (fonts.sheet) showFonts();
  else fonts.addEventListener('load', showFonts, { once: true });

  // Warm likely next pages so section jumps reuse the cache.
  function prefetch(href) {
    try {
      const url = new URL(href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return;
      const key = url.pathname + url.search;
      if (prefetched.has(key)) return;
      prefetched.add(key);
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'document';
      link.href = url.pathname + url.search;
      document.head.append(link);
    } catch {
      // Ignore malformed or unsupported URLs.
    }
  }

  function prefetchNavTargets() {
    for (const anchor of document.querySelectorAll('a[href]')) {
      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('http')) continue;
      prefetch(href);
    }
  }

  // Background decoration is painted once per resize.
  function startBackdrop() {
    const canvas = stage.querySelector('#backdrop');
    const context = canvas?.getContext('2d');
    if (!context) return;
    const styles = getComputedStyle(stage);
    const starlight = styles.getPropertyValue('--starlight').trim();
    const vineInk = styles.getPropertyValue('--vine-ink').trim();
    let seed = 14;
    function random() {
      seed = seed * 16807 % 2147483647;
      return (seed - 1) / 2147483646;
    }
    const stars = starlight ? Array.from({ length: 60 }, () => ({
      x: random(), y: random(), size: .3 + random(), opacity: .16 + .32 * random(),
    })) : [];

    new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      const scale = Math.min(1, Math.sqrt(580_000 / (width * height)));
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);

      if (starlight) {
        context.fillStyle = starlight;
        for (const star of stars) {
          context.globalAlpha = star.opacity;
          context.beginPath();
          context.arc(star.x * width, star.y * height, star.size, 0, Math.PI * 2);
          context.fill();
        }
      } else {
        context.strokeStyle = vineInk;
        context.globalAlpha = .11;
        context.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
          const x = width * (.76 + i * .077);
          context.beginPath();
          context.moveTo(x, height * 1.05);
          context.bezierCurveTo(x - 80, height * .65, x + 56, height * .35, x - 20, height * .12);
          context.stroke();
          for (let j = 0; j < 3; j++) {
            context.beginPath();
            context.ellipse(x + (j % 2 ? 18 : -18), height * (.3 + j * .22), 16 + j * 3, 42,
              -.5 + (j % 2), 0, Math.PI * 2);
            context.stroke();
          }
        }
      }
    }).observe(canvas);
  }

  function discard(burst) {
    const index = bursts.indexOf(burst);
    if (index === -1) return;
    bursts.splice(index, 1);
    for (const animation of burst.animations) animation.cancel();
    burst.element.remove();
  }

  function burstAt(clientX, clientY, className, animate) {
    if (reducedMotion.matches || document.hidden || arriving || !Element.prototype.animate) return;
    if (bursts.length === 2) discard(bursts[0]);
    const bounds = stage.getBoundingClientRect();
    const element = document.createElement('span');
    element.className = className;
    element.setAttribute('aria-hidden', 'true');
    element.style.left = (clientX - bounds.left) + 'px';
    element.style.top = (clientY - bounds.top) + 'px';
    stage.append(element);
    const animations = animate(element);
    const burst = { element, animations };
    bursts.push(burst);
    void Promise.allSettled(animations.map(animation => animation.finished)).then(() => discard(burst));
  }

  function clearBursts() {
    while (bursts.length) discard(bursts[0]);
  }

  function hideHeavyPaint() {
    // Drop live canvases before the outgoing snapshot so the seam is cheaper.
    for (const node of stage.querySelectorAll('.ink-marbling, #backdrop, #hero-shader-canvas')) {
      node.style.visibility = 'hidden';
    }
  }

  function startLayers() {
    if (layersStarted || document.hidden) return;
    layersStarted = true;
    startBackdrop();
    const jobs = [import('./ink-marbling.js')];
    if (document.getElementById('hero-title-shell')) jobs.push(import('./name.js'));
    void Promise.allSettled(jobs);
  }

  // Create each button's field on first interaction and pause it when inactive.
  for (const link of document.querySelectorAll('[data-theme="home"] .page-link')) {
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      const canvas = document.createElement('canvas');
      canvas.className = 'button-marble';
      canvas.setAttribute('aria-hidden', 'true');
      link.prepend(canvas);
      void import('./ink-marbling.js').then(({ initializeMarbling }) => initializeMarbling(link, canvas, true));
    };
    link.addEventListener('pointerenter', start, { once: true });
    link.addEventListener('focusin', start, { once: true });
  }
  function queueLayers() {
    if (layersStarted || document.hidden) return;
    requestAnimationFrame(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(startLayers, { timeout: 180 });
      else setTimeout(startLayers, 0);
    });
  }

  window.addEventListener('pagereveal', event => {
    if (!event.viewTransition) {
      queueLayers();
      return;
    }
    arriving = true;
    // A skipped native transition still leaves an ordinary, usable navigation.
    void event.viewTransition.ready.catch(() => {});
    // Start canvases as soon as the new page is ready, not after the seam ends.
    const release = () => {
      arriving = false;
      queueLayers();
    };
    void event.viewTransition.ready.then(release, release);
    void event.viewTransition.finished.then(() => { arriving = false; }, () => { arriving = false; });
  });
  window.addEventListener('pageswap', () => {
    clearBursts();
    hideHeavyPaint();
    prefetchNavTargets();
  });
  window.addEventListener('pagehide', clearBursts);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearBursts();
    else queueLayers();
  });
  reducedMotion.addEventListener('change', clearBursts);
  document.addEventListener('pointerenter', event => {
    const anchor = event.target.closest?.('a[href]');
    if (anchor) prefetch(anchor.getAttribute('href'));
  }, true);
  document.addEventListener('focusin', event => {
    const anchor = event.target.closest?.('a[href]');
    if (anchor) prefetch(anchor.getAttribute('href'));
  });
  stage.addEventListener('click', event => {
    const word = event.target.closest('.effect-word');
    if (word?.dataset.wordEffect === 'shake') {
      // Restart immediately on repeated clicks without stacking animations.
      if (!reducedMotion.matches && stage.animate) {
        stage.getAnimations().filter(animation => animation.id === 'website-shake')
          .forEach(animation => animation.cancel());
        const shake = stage.animate([
          { transform: 'translateX(0)' },
          { transform: 'translateX(-7px)' },
          { transform: 'translateX(6px)' },
          { transform: 'translateX(-4px)' },
          { transform: 'translateX(3px)' },
          { transform: 'translateX(0)' },
        ], { duration: 360, easing: 'ease-out' });
        shake.id = 'website-shake';
      }
    } else if (word) {
      const rect = word.getBoundingClientRect();
      const x = event.detail ? event.clientX : rect.left + rect.width / 2;
      const y = event.detail ? event.clientY : rect.top + rect.height / 2;
      void import('./word-effects.js').then(({ animateWordEffect }) => {
        burstAt(x, y, 'word-burst', element => animateWordEffect(element, word));
      });
    }
  }, { passive: true });

  queueLayers();
  if ('requestIdleCallback' in window) requestIdleCallback(prefetchNavTargets, { timeout: 900 });
  else setTimeout(prefetchNavTargets, 200);
})();
