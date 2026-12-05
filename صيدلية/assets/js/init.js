/* Seed initial data on first run */
(function () {
  if (typeof StorageService === 'undefined') return;
  const version = (typeof SEED_VERSION !== 'undefined') ? SEED_VERSION : 1;

  // If seed version changed, reset products (and ads/discounts) to new seed
  if (StorageService.getSeedVersion() < version) {
    StorageService.setProducts((typeof INITIAL_DATA !== 'undefined') ? INITIAL_DATA.products : []);
    // clear ads & discounts
    (StorageService.getAdvertisements() || []).forEach(a => StorageService.deleteAdvertisement(a.id));
    (StorageService.getDiscounts() || []).forEach(d => StorageService.deleteDiscount(d.id));
    // clear coupons
    (StorageService.getCoupons() || []).forEach(c => StorageService.deleteCoupon(c.id));
    if (typeof INITIAL_DATA !== 'undefined') {
      (INITIAL_DATA.advertisements || []).forEach(a => StorageService.saveAdvertisement(a));
      (INITIAL_DATA.discounts || []).forEach(d => StorageService.saveDiscount(d));
      (INITIAL_DATA.coupons || []).forEach(c => StorageService.saveCoupon(c));
    }
    // products were reset: drop anything referencing stale ids
    StorageService.clearCart();
    StorageService.clearAppliedCoupon();
    StorageService.setSeedVersion(version);
  }

  if (StorageService.isSeeded()) return;
  if (typeof INITIAL_DATA === 'undefined') return;
  const D = INITIAL_DATA;
  D.categories.forEach(c => StorageService.saveCategory(c));
  D.products.forEach(p => StorageService.saveProduct(p));
  D.advertisements.forEach(a => StorageService.saveAdvertisement(a));
  D.discounts.forEach(d => StorageService.saveDiscount(d));
  (D.coupons || []).forEach(c => StorageService.saveCoupon(c));
  StorageService.saveSettings(D.settings);
  StorageService.markSeeded();
  StorageService.setSeedVersion(version);
})();
