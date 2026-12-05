/* Simple, dependency-free page transitions for visitor + admin pages.
   - page fade/slide on load
   - scroll reveal (IntersectionObserver + MutationObserver for dynamic content)
   - respects prefers-reduced-motion (CSS handles)
   No framework. */
(function (global) {
  const REVEAL_SELECTORS = '.section, .card, .stat-card, .page-hero, .hero, .checkout-card, .contact-info-card, .contact-form-card, .order-success, .review-form-card, .vp-card, .ap-card';

  let io = null;
  const reduced = () => {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (e) { return false; }
  };

  function setupIO() {
    if (reduced() || !('IntersectionObserver' in window)) return null;
    return new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); if (io) io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  }

  function scan(root) {
    if (reduced()) return;
    if (!io) io = setupIO();
    const scope = (root && root.querySelectorAll) ? root : document;
    // elements matching selectors
    scope.querySelectorAll(REVEAL_SELECTORS).forEach(el => {
      if (el.dataset.revealBound) return;
      // don't reveal things already marked in (e.g. injected after previous scan)
      el.dataset.revealBound = '1';
      el.classList.add('reveal');
      if (io) io.observe(el); else el.classList.add('in');
    });
    // if scope itself matches
    if (root && root.nodeType === 1 && typeof root.matches === 'function' && root.matches(REVEAL_SELECTORS) && !root.dataset.revealBound) {
      root.dataset.revealBound = '1';
      root.classList.add('reveal');
      if (io) io.observe(root); else root.classList.add('in');
    }
  }

  function pageIn() {
    // page-level fade/slide; safe fallback if JS reduced motion
    document.body.classList.add('page-loaded');
  }

  function init() {
    pageIn();
    scan(document);
    // observe dynamically injected content (products rendered after load, admin tables, modals...)
    if (!reduced() && 'MutationObserver' in window) {
      const mo = new MutationObserver(mutations => {
        mutations.forEach(m => {
          m.addedNodes.forEach(node => {
            if (node.nodeType !== 1) return;
            scan(node);
          });
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.Transitions = { scan, pageIn, reduced };
})(window);
