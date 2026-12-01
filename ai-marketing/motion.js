/* One-time, quiet scroll reveals. Content stays visible without JavaScript. */
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const selectors = [
    '.hero-copy', '.cooperation-heading', '.cooperation-panel',
    '.cooperation-closing', '.growth-heading', '.growth-card',
    '.growth-value-banner', '.team-heading', '.team-stage', '.team-card',
    '.gift-board', '.distribution-copy', '.distribution-diagram',
    '.core-heading', '.product-preview', '.creation-workflow',
    '.core-case-heading', '.core-case', '.pilot'
  ];
  const elements = [...document.querySelectorAll(selectors.join(','))];
  const pending = new Set();
  const animations = new Set();
  const compact = window.matchMedia('(max-width: 700px)').matches;
  let disabled = false;

  function reveal(element, immediate = false) {
    observer.unobserve(element);
    if (!pending.delete(element)) return;
    element.classList.remove('reveal-pending');
    if (immediate || disabled || typeof element.animate !== 'function') return;
    const animation = element.animate([
      { opacity: 0, transform: `translateY(${compact ? 18 : 26}px)` },
      { opacity: 1, transform: 'translateY(0)' }
    ], {
      duration: 560,
      delay: Number(element.dataset.revealDelay || 0),
      easing: 'cubic-bezier(.22,.61,.36,1)',
      fill: 'backwards'
    });
    animations.add(animation);
    animation.finished.then(
      () => animations.delete(animation),
      () => animations.delete(animation)
    );
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) reveal(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -56px 0px' });

  elements.forEach(element => {
    const box = element.getBoundingClientRect();
    // Restored scroll positions and anchor links should not hide earlier content.
    if (box.bottom <= 0) return;
    const siblings = element.matches('.team-card')
      ? [...document.querySelectorAll('.team-card')]
      : [...element.parentElement.children]
      .filter(sibling => sibling.matches('.team-card,.growth-card,.core-case,.cooperation-panel'));
    const index = Math.max(0, siblings.indexOf(element));
    element.dataset.revealDelay = compact ? '0' : String(Math.min(index * 75, 360));
    pending.add(element);
    element.classList.add('reveal-pending');
    observer.observe(element);
  });

  // Keyboard navigation must reveal a link immediately, even before scrolling.
  document.addEventListener('focusin', event => {
    for (const element of pending) {
      if (element.contains(event.target)) reveal(element, true);
    }
  });

  function showEverything() {
    disabled = true;
    observer.disconnect();
    pending.forEach(element => element.classList.remove('reveal-pending'));
    pending.clear();
    animations.forEach(animation => animation.cancel());
    animations.clear();
  }
  reducedMotion.addEventListener('change', event => {
    if (event.matches) showEverything();
  });
  window.addEventListener('beforeprint', showEverything);
})();
