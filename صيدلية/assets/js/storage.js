/* StorageService - independent storage layer */
(function (global) {
  const PREFIX = 'pharmacy_';

  function safeParse(raw, fallback) {
    if (raw === null || raw === undefined) return fallback;
    try { return JSON.parse(raw); } catch (e) { console.error('Storage parse error', e); return fallback; }
  }

  function get(key, fallback) {
    try { return safeParse(localStorage.getItem(PREFIX + key), fallback); }
    catch (e) { console.error('Storage get error', e); return fallback; }
  }
  function set(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
    catch (e) { console.error('Storage set error', e); return false; }
  }
  function remove(key) {
    try { localStorage.removeItem(PREFIX + key); return true; }
    catch (e) { console.error('Storage remove error', e); return false; }
  }

  const StorageService = {
    // Products
    getProducts() { return get('products', []); },
    saveProduct(p) {
      const list = this.getProducts();
      const idx = list.findIndex(x => x.id === p.id);
      if (idx >= 0) list[idx] = p; else list.push(p);
      return set('products', list);
    },
    updateProduct(id, patch) {
      const list = this.getProducts();
      const idx = list.findIndex(x => x.id === id);
      if (idx < 0) return false;
      list[idx] = { ...list[idx], ...patch };
      return set('products', list);
    },
    deleteProduct(id) {
      const list = this.getProducts().filter(x => x.id !== id);
      set('products', list);
      // remove from cart
      const cart = this.getCart().filter(c => c.productId !== id);
      set('cart', cart);
      return true;
    },
    // Categories
    getCategories() { return get('categories', []); },
    saveCategory(c) {
      const list = this.getCategories();
      const idx = list.findIndex(x => x.id === c.id);
      if (idx >= 0) list[idx] = c; else list.push(c);
      return set('categories', list);
    },
    deleteCategory(id) {
      // delete category and subcategories
      const toDelete = new Set([id]);
      let changed = true;
      while (changed) {
        changed = false;
        this.getCategories().forEach(c => {
          if (c.parent && toDelete.has(c.parent) && !toDelete.has(c.id)) { toDelete.add(c.id); changed = true; }
        });
      }
      const list = this.getCategories().filter(c => !toDelete.has(c.id));
      set('categories', list);
      return true;
    },
    // Advertisements
    getAdvertisements() { return get('advertisements', []); },
    saveAdvertisement(a) {
      const list = this.getAdvertisements();
      const idx = list.findIndex(x => x.id === a.id);
      if (idx >= 0) list[idx] = a; else list.push(a);
      return set('advertisements', list);
    },
    updateAdvertisement(id, patch) {
      const list = this.getAdvertisements();
      const idx = list.findIndex(x => x.id === id);
      if (idx < 0) return false;
      list[idx] = { ...list[idx], ...patch };
      return set('advertisements', list);
    },
    deleteAdvertisement(id) {
      set('advertisements', this.getAdvertisements().filter(x => x.id !== id));
      return true;
    },
    // Discounts
    getDiscounts() { return get('discounts', []); },
    saveDiscount(d) {
      const list = this.getDiscounts();
      const idx = list.findIndex(x => x.id === d.id);
      if (idx >= 0) list[idx] = d; else list.push(d);
      return set('discounts', list);
    },
    updateDiscount(id, patch) {
      const list = this.getDiscounts();
      const idx = list.findIndex(x => x.id === id);
      if (idx < 0) return false;
      list[idx] = { ...list[idx], ...patch };
      return set('discounts', list);
    },
    deleteDiscount(id) {
      set('discounts', this.getDiscounts().filter(x => x.id !== id));
      return true;
    },
    // Coupons
    getCoupons() { return get('coupons', []); },
    saveCoupon(c) {
      const list = this.getCoupons();
      const idx = list.findIndex(x => x.id === c.id);
      if (idx >= 0) list[idx] = c; else list.push(c);
      return set('coupons', list);
    },
    deleteCoupon(id) {
      set('coupons', this.getCoupons().filter(x => x.id !== id));
      return true;
    },
    getAppliedCoupon() { return get('coupon', null); },
    setAppliedCoupon(c) { return set('coupon', c); },
    clearAppliedCoupon() { return remove('coupon'); },
    // Orders
    getOrders() { return get('orders', []); },
    createOrder(o) {
      const list = this.getOrders();
      list.unshift(o);
      return set('orders', list);
    },
    updateOrderStatus(id, status) {
      const list = this.getOrders();
      const idx = list.findIndex(x => x.id === id);
      if (idx < 0) return false;
      list[idx].status = status;
      return set('orders', list);
    },
    deleteOrder(id) {
      set('orders', this.getOrders().filter(x => x.id !== id));
      return true;
    },
    // Cart
    getCart() { return get('cart', []); },
    setCart(c) { return set('cart', c); },
    addToCart(productId, qty) {
      const cart = this.getCart();
      const existing = cart.find(c => c.productId === productId);
      if (existing) existing.qty += qty;
      else cart.push({ productId, qty });
      return set('cart', cart);
    },
    removeFromCart(productId) {
      set('cart', this.getCart().filter(c => c.productId !== productId));
      return true;
    },
    updateCartQuantity(productId, qty) {
      const cart = this.getCart();
      const item = cart.find(c => c.productId === productId);
      if (item) {
        if (qty <= 0) return this.removeFromCart(productId);
        item.qty = qty;
        set('cart', cart);
      }
      return true;
    },
    clearCart() { return set('cart', []); },
    // Wishlist (product ids)
    getWishlist() { return get('wishlist', []); },
    isInWishlist(id) { return this.getWishlist().indexOf(id) >= 0; },
    toggleWishlist(id) {
      const list = this.getWishlist();
      const i = list.indexOf(id);
      let added;
      if (i >= 0) { list.splice(i, 1); added = false; }
      else { list.push(id); added = true; }
      set('wishlist', list);
      return added;
    },
    // Recently viewed (product ids, most recent first)
    getRecentlyViewed() { return get('recentlyViewed', []); },
    addRecentlyViewed(id, max) {
      max = max || 8;
      const list = this.getRecentlyViewed().filter(x => x !== id);
      list.unshift(id);
      if (list.length > max) list.length = max;
      set('recentlyViewed', list);
      return list;
    },
    clearRecentlyViewed() { return set('recentlyViewed', []); },
    // Product reviews
    getReviews(productId) {
      const all = get('reviews', []);
      return productId ? all.filter(r => r.productId === productId) : all;
    },
    addReview(r) {
      const list = get('reviews', []);
      list.unshift(r);
      set('reviews', list);
      return true;
    },
    deleteReview(id) { set('reviews', get('reviews', []).filter(x => x.id !== id)); return true; },
    // Inventory log
    getInventoryLog() { return get('inventoryLog', []); },
    addInventoryLog(entry) {
      const list = this.getInventoryLog();
      list.unshift(entry);
      if (list.length > 200) list.length = 200;
      return set('inventoryLog', list);
    },
    // Settings
    getSettings() { return get('settings', {}); },
    saveSettings(s) {
      const cur = this.getSettings();
      return set('settings', { ...cur, ...s });
    },
    // Auth session
    getSession() { return get('session', null); },
    setSession(s) { return set('session', s); },
    clearSession() { return remove('session'); },
    // Generic
    resetAll() {
      const keys = ['products','categories','advertisements','discounts','coupons','orders','cart','wishlist','coupon','recentlyViewed','reviews','inventoryLog','settings','seeded','seedVersion'];
      keys.forEach(k => remove(k));
    },
    isSeeded() { return get('seeded', false); },
    markSeeded() { return set('seeded', true); },
    getSeedVersion() { return get('seedVersion', 0); },
    setSeedVersion(v) { return set('seedVersion', v); },
    setProducts(list) { return set('products', list || []); },
    // Backup / restore (all pharmacy_* keys in localStorage)
    exportAll() {
      const out = {};
      const skip = { theme: 1, themePrefs: 1, session: 1 }; // appearance + auth not backed up
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (!k || k.indexOf(PREFIX) !== 0) continue;
          const short = k.slice(PREFIX.length);
          if (skip[short]) continue;
          const raw = localStorage.getItem(k);
          let val;
          try { val = JSON.parse(raw); } catch (e) { val = raw; }
          out[short] = val;
        }
      } catch (e) {}
      return out;
    },
    importAll(obj) {
      if (!obj || typeof obj !== 'object') return false;
      Object.keys(obj).forEach(k => set(k, obj[k]));
      return true;
    },
  };

  global.StorageService = StorageService;
})(window);
