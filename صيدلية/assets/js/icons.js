/* Curated Lucide icons for a pharmacy storefront.
   Ensures suitable, valid Lucide names everywhere + aliases for invalid ones.
   No external icon font; Lucide UMD renders inline SVG. No framework. */
(function (global) {
  // Pharmacy-appropriate semantic map (semantic key -> Lucide name)
  const PHARMACY_ICONS = {
    pharmacy: 'pill', store: 'cross', medicine: 'pill', medicines: 'pills',
    consultation: 'stethoscope', 'pharmacist': 'stethoscope', health: 'heart-pulse',
    vitamin: 'pills', vitamins: 'pills', skin: 'droplets', hair: 'scissors',
    body: 'flower-2', 'personal-care': 'sparkles', safety: 'shield-check',
    delivery: 'truck', shipping: 'truck', original: 'badge-check', support: 'headphones',
    cart: 'shopping-bag', wishlist: 'heart', order: 'receipt-text', prescription: 'file-up',
    appointment: 'calendar-clock', inventory: 'boxes', coupon: 'ticket', discount: 'percent',
    backup: 'database-backup', dashboard: 'layout-dashboard', settings: 'settings'
  };
  // Aliases that normalize non-existent Lucide names to valid ones
  const ALIASES = { hospital: 'cross', 'medical-cross': 'cross', pharmacy: 'pill', medical: 'cross', syringe2: 'syringe' };

  function normalize() {
    document.querySelectorAll('[data-lucide]').forEach(el => {
      const n = (el.getAttribute('data-lucide') || '').trim();
      if (ALIASES[n]) el.setAttribute('data-lucide', ALIASES[n]);
    });
  }
  function refresh() {
    normalize();
    if (global.lucide && typeof global.lucide.createIcons === 'function') global.lucide.createIcons();
  }

  // Wrap lucide.createIcons so every call first normalizes names.
  function wrapLucide() {
    if (!global.lucide || !global.lucide.createIcons || global.lucide.__pharmacyWrapped) return;
    const orig = global.lucide.createIcons.bind(global.lucide);
    global.lucide.createIcons = function () { normalize(); return orig.apply(null, arguments); };
    global.lucide.__pharmacyWrapped = true;
  }

  wrapLucide();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
  else refresh();
  document.addEventListener('DOMContentLoaded', wrapLucide);

  global.PharmacyIcons = PHARMACY_ICONS;
  global.LucideAliases = ALIASES;
  global.refreshIcons = refresh;
})(window);
