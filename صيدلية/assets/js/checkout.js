/* Checkout helpers */
(function (global) {
  function createOrder(data) {
    const items = Cart.cartItems();
    if (!items.length) return null;

    // Calculate totals the same way the cart page does.
    const settings = StorageService.getSettings();
    const t = Cart.cartTotal();
    const subtotal = t.subtotal;
    const discount = t.discount || 0;
    const freeOver = settings.freeDeliveryOver || 0;
    const isPickup = data.deliveryMethod === 'استلام من الصيدلية';
    const deliveryFee = isPickup || (freeOver > 0 && subtotal >= freeOver)
      ? 0
      : (settings.deliveryFee || 0);
    const couponCode = t.coupon ? t.coupon.code : '';

    const order = {
      id: Common.uid(),
      orderNumber: 'ORD-' + Date.now().toString().slice(-6),
      customerName: data.name,
      phone: data.phone,
      city: data.city,
      district: data.district,
      address: data.address,
      deliveryMethod: data.deliveryMethod,
      notes: data.notes || '',
      prescription: data.prescription || null,
      items: items.map(i => ({
        productId: i.product.id,
        name: i.product.name,
        price: Prods.effectivePrice(i.product),
        qty: i.qty
      })),
      subtotal: subtotal,
      discount: discount,
      couponCode: couponCode,
      deliveryFee: deliveryFee,
      total: subtotal - discount + deliveryFee,
      createdAt: Date.now(),
      status: 'new'
    };
    // reduce stock
    items.forEach(i => {
      const p = StorageService.getProducts().find(x=>x.id===i.product.id);
      if (p) {
        const newQty = Math.max(0, (p.quantity||0) - i.qty);
        StorageService.updateProduct(p.id, { quantity: newQty });
        StorageService.addInventoryLog({ id: Common.uid(), productId: p.id, type: 'out', qty: i.qty, date: Date.now(), note: 'طلب ' + order.orderNumber });
      }
    });
    StorageService.createOrder(order);
    StorageService.clearCart();
    StorageService.clearAppliedCoupon();
    return order;
  }
  global.Checkout = { createOrder };
})(window);
