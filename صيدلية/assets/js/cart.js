/* Cart helpers */
(function (global) {
  function cartItems() {
    const cart = StorageService.getCart();
    const products = StorageService.getProducts();
    return cart.map(c => {
      const p = products.find(x => x.id === c.productId);
      return p ? { product: p, qty: c.qty } : null;
    }).filter(Boolean);
  }
  function subtotalOf(items) {
    let subtotal = 0;
    items.forEach(i => { subtotal += Prods.effectivePrice(i.product) * i.qty; });
    return subtotal;
  }
  // Discount granted by an applied coupon on a given subtotal.
  function couponDiscount(coupon, subtotal) {
    if (!coupon) return 0;
    if (coupon.code) {
      const real = (StorageService.getCoupons() || []).find(c =>
        String(c.code).toUpperCase() === String(coupon.code).toUpperCase() && c.active !== false);
      if (!real) return 0;
      coupon = real; // always honor the latest stored values
    }
    if (coupon.active === false) return 0;
    if (coupon.min && subtotal < coupon.min) return 0;
    let d = 0;
    if (coupon.percent) d = Math.round(subtotal * Number(coupon.percent) / 100);
    else if (coupon.amount) d = Number(coupon.amount);
    return Math.max(0, Math.min(d, subtotal));
  }
  function cartTotal() {
    const items = cartItems();
    const subtotal = subtotalOf(items);
    const coupon = StorageService.getAppliedCoupon();
    const discount = couponDiscount(coupon, subtotal);
    return {
      subtotal,
      count: items.reduce((s,i)=>s+i.qty,0),
      items,
      coupon,
      discount,
      netSubtotal: Math.max(0, subtotal - discount)
    };
  }
  // Coupon actions
  function applyCoupon(code) {
    code = (code || '').trim();
    if (!code) return { ok:false, msg:'أدخل كود الخصم' };
    const upper = code.toUpperCase();
    const subtotal = cartTotal().subtotal;
    const coupon = (StorageService.getCoupons() || []).find(c =>
      String(c.code).toUpperCase() === upper && c.active !== false);
    if (!coupon) return { ok:false, msg:'كود الخصم غير صحيح' };
    if (coupon.min && subtotal < coupon.min) {
      return { ok:false, msg:'الحد الأدنى لاستخدام هذا الكود هو ' + Common.formatMoney(coupon.min) };
    }
    StorageService.setAppliedCoupon({ ...coupon });
    return { ok:true, coupon };
  }
  function removeCoupon() { StorageService.clearAppliedCoupon(); return true; }
  // Delivery fee used by both cart and checkout.
  function deliveryFee(subtotal, pickup) {
    const settings = StorageService.getSettings();
    const freeOver = settings.freeDeliveryOver || 0;
    if (pickup) return 0;
    if (freeOver > 0 && subtotal >= freeOver) return 0;
    return settings.deliveryFee || 0;
  }
  function addToCart(productId, qty) {
    qty = qty || 1;
    const p = StorageService.getProducts().find(x=>x.id===productId);
    if (!p) return { ok:false, msg:'المنتج غير موجود' };
    const stock = p.quantity || 0;
    const cart = StorageService.getCart();
    const ex = cart.find(c=>c.productId===productId);
    const current = ex ? ex.qty : 0;
    if (current + qty > stock) return { ok:false, msg:'الكمية المطلوبة تتجاوز المخزون' };
    StorageService.addToCart(productId, qty);
    return { ok:true };
  }
  function updateQty(productId, qty) {
    const p = StorageService.getProducts().find(x=>x.id===productId);
    if (!p) return { ok:false, msg:'المنتج غير موجود' };
    if (qty > (p.quantity||0)) return { ok:false, msg:'الكمية تتجاوز المخزون' };
    StorageService.updateCartQuantity(productId, qty);
    return { ok:true };
  }
  function updateCartBadge() {
    const b = document.querySelectorAll('.cart-badge');
    const count = cartTotal().count;
    b.forEach(el => { el.textContent = count; el.style.display = count>0?'inline-flex':'none'; });
  }
  global.Cart = { cartItems, cartTotal, addToCart, updateQty, updateCartBadge, applyCoupon, removeCoupon, couponDiscount, deliveryFee };
})(window);
