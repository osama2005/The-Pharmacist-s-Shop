/* Storefront enhancements: quick view, mini cart, wishlist, live search.
   Vanilla JS, loaded after products.js + cart.js on visitor pages. */
(function (global) {
  if (typeof StorageService === 'undefined' || typeof Cart === 'undefined' || typeof Common === 'undefined') return;

  const inPages = /\/pages\//.test(location.pathname);
  const base = inPages ? '' : 'pages/';
  const homeBase = inPages ? '../' : '';
  const esc = Common.escapeHtml;
  const money = Common.formatMoney;

  const links = {
    product: id => base + 'product.html?id=' + encodeURIComponent(id),
    category: id => base + 'category.html?cat=' + encodeURIComponent(id),
    categoryQuery: q => base + 'category.html?q=' + encodeURIComponent(q),
    cart: base + 'cart.html',
    checkout: base + 'checkout.html',
    wishlist: base + 'wishlist.html',
    home: homeBase + 'index.html'
  };

  function icons() { if (global.lucide) global.lucide.createIcons(); }
  function productById(id) { return StorageService.getProducts().find(p => p.id === id); }

  /* ---------------- Wishlist ---------------- */
  function updateWishBadge() {
    const n = StorageService.getWishlist().length;
    document.querySelectorAll('.wish-badge').forEach(el => {
      el.textContent = n;
      el.style.display = n > 0 ? 'inline-flex' : 'none';
    });
  }
  function injectWishlistIcon() {
    const actions = document.querySelector('.header-actions');
    if (!actions || actions.querySelector('.wish-icon')) return;
    const cart = actions.querySelector('.cart-icon');
    const a = document.createElement('a');
    a.href = links.wishlist;
    a.className = 'wish-icon';
    a.setAttribute('aria-label', 'المفضلة');
    a.title = 'المفضلة';
    a.innerHTML = '<i data-lucide="heart"></i><span class="wish-badge">0</span>';
    if (cart) actions.insertBefore(a, cart); else actions.appendChild(a);
    updateWishBadge();
  }
  function setCardWishState(id) {
    const saved = StorageService.isInWishlist(id);
    document.querySelectorAll('[data-wish="' + CSS.escape(id) + '"]').forEach(b => b.classList.toggle('active', saved));
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-wish]');
    if (!btn) return;
    e.preventDefault();
    const id = btn.dataset.wish;
    const added = StorageService.toggleWishlist(id);
    setCardWishState(id);
    updateWishBadge();
    Common.toast(added ? 'أُضيف إلى المفضلة' : 'أُزيل من المفضلة', added ? 'success' : 'info');
    document.dispatchEvent(new CustomEvent('wishlist:change', { detail: { id, added } }));
    icons();
  });

  /* ---------------- Quick view ---------------- */
  let qvProduct = null;
  let qvMax = 1;
  function ensureQuickView() {
    if (document.getElementById('qvOverlay')) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="qv-overlay" id="qvOverlay" aria-hidden="true">
        <div class="qv-modal" role="dialog" aria-modal="true" aria-label="معاينة سريعة">
          <button type="button" class="qv-close" id="qvClose" aria-label="إغلاق">×</button>
          <div class="qv-media"><img id="qvImg" alt=""></div>
          <div class="qv-body">
            <span class="p-cat" id="qvCat"></span>
            <h3 id="qvName"></h3>
            <div class="p-rating"><span class="stars">★★★★★</span><span id="qvRating"></span></div>
            <p class="qv-desc" id="qvDesc"></p>
            <div class="pd-price" id="qvPriceRow">
              <span class="price-now" id="qvPrice"></span>
              <span class="price-old" id="qvOld"></span>
            </div>
            <div class="qv-stock" id="qvStock"></div>
            <div class="pd-buy">
              <div class="qty-control">
                <button type="button" data-qv-dec aria-label="تقليل">−</button>
                <input type="number" id="qvQty" value="1" min="1">
                <button type="button" data-qv-inc aria-label="زيادة">+</button>
              </div>
              <button type="button" class="btn btn-primary" id="qvAdd"><i data-lucide="shopping-bag"></i> إضافة إلى السلة</button>
            </div>
            <a class="btn btn-outline" id="qvDetails" href="#">التفاصيل الكاملة</a>
          </div>
        </div>
      </div>`;
    document.body.appendChild(wrap.firstElementChild);
    const ov = document.getElementById('qvOverlay');
    document.getElementById('qvClose').addEventListener('click', closeQuickView);
    ov.addEventListener('click', e => { if (e.target === ov) closeQuickView(); });
    document.getElementById('qvAdd').addEventListener('click', () => {
      if (!qvProduct || !Prods.inStock(qvProduct)) return;
      const id = qvProduct.id;
      const qty = parseInt(document.getElementById('qvQty').value || 1);
      closeQuickView();
      const r = Cart.addToCart(id, qty);
      if (r.ok) { Common.toast('تمت الإضافة إلى السلة', 'success'); }
      else Common.toast(r.msg, 'error');
    });
    document.getElementById('qvQty').addEventListener('change', () => clampQvQty());
    ov.addEventListener('click', e => {
      if (e.target.closest('[data-qv-dec]')) { document.getElementById('qvQty').value = Math.max(1, (parseInt(document.getElementById('qvQty').value || 1)) - 1); }
      if (e.target.closest('[data-qv-inc]')) { document.getElementById('qvQty').value = Math.min(qvMax, (parseInt(document.getElementById('qvQty').value || 1)) + 1); }
    });
  }
  function clampQvQty() {
    const i = document.getElementById('qvQty');
    let v = parseInt(i.value || 1);
    if (isNaN(v)) v = 1;
    v = Math.max(1, Math.min(v, qvMax || 1));
    i.value = v;
  }
  function openQuickView(id) {
    const p = productById(id);
    if (!p) return;
    ensureQuickView();
    qvProduct = p;
    qvMax = p.quantity || 1;
    const ep = Prods.effectivePrice(p);
    const disc = Prods.discountPercent(p);
    const stock = Prods.inStock(p);
    const rating = Number(p.rating) || 4.8;
    const reviews = Number(p.reviews) || 0;
    let catName = '';
    if (typeof Cats !== 'undefined') {
      const cats = StorageService.getCategories();
      const c = Cats.getCategoryById(cats, p.subcategoryId || p.categoryId);
      catName = c ? c.name : '';
    }
    document.getElementById('qvImg').src = p.image || '';
    document.getElementById('qvImg').alt = p.name || '';
    document.getElementById('qvCat').textContent = catName;
    document.getElementById('qvName').textContent = p.name || '';
    document.getElementById('qvRating').textContent = rating.toFixed(1) + (reviews ? ` (${reviews})` : '');
    document.getElementById('qvDesc').textContent = p.description || '';
    document.getElementById('qvPrice').textContent = money(ep);
    const old = document.getElementById('qvOld');
    if (disc > 0) { old.textContent = money(p.price); old.style.display = ''; } else { old.textContent = ''; old.style.display = 'none'; }
    document.getElementById('qvStock').innerHTML = `<span class="avail ${stock ? 'in' : 'out'}"><span class="dot"></span>${stock ? 'متوفر — ' + (p.quantity || 0) + ' قطعة' : 'نفد المخزون'}</span>`;
    document.getElementById('qvQty').value = 1;
    document.getElementById('qvQty').max = qvMax;
    document.getElementById('qvAdd').disabled = !stock;
    document.getElementById('qvDetails').href = links.product(p.id);
    const ov = document.getElementById('qvOverlay');
    ov.classList.add('open'); ov.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    icons();
  }
  function closeQuickView() {
    const ov = document.getElementById('qvOverlay');
    if (ov) { ov.classList.remove('open'); ov.setAttribute('aria-hidden', 'true'); }
    document.body.classList.remove('no-scroll');
    qvProduct = null;
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-quick]');
    if (!btn) return;
    e.preventDefault();
    openQuickView(btn.dataset.quick);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    closeQuickView();
    closeMiniCart();
    document.querySelectorAll('.search-suggest.open').forEach(b => b.classList.remove('open'));
  });

  /* ---------------- Mini cart ---------------- */
  let miniEl = null;
  function ensureMiniCart() {
    if (document.getElementById('miniCartOverlay')) return document.getElementById('miniCartOverlay');
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="mini-cart-overlay" id="miniCartOverlay" aria-hidden="true">
        <aside class="mini-cart" role="dialog" aria-modal="true" aria-label="سلة المشتريات">
          <div class="mini-head">
            <h3><i data-lucide="shopping-bag"></i> سلة المشتريات</h3>
            <button type="button" class="mini-close" id="miniClose" aria-label="إغلاق">×</button>
          </div>
          <div class="mini-items" id="miniItems"></div>
          <div class="mini-foot" id="miniFoot"></div>
        </aside>
      </div>`;
    document.body.appendChild(wrap.firstElementChild);
    miniEl = document.getElementById('miniCartOverlay');
    document.getElementById('miniClose').addEventListener('click', closeMiniCart);
    miniEl.addEventListener('click', e => { if (e.target === miniEl) closeMiniCart(); });
    document.getElementById('miniItems').addEventListener('click', e => {
      const b = e.target.closest('[data-mini-remove]');
      if (!b) return;
      StorageService.removeFromCart(b.dataset.miniRemove);
      Cart.updateCartBadge();
      renderMiniCart();
    });
    return miniEl;
  }
  function renderMiniCart() {
    const el = ensureMiniCart();
    const items = Cart.cartItems();
    const t = Cart.cartTotal();
    const itemsEl = document.getElementById('miniItems');
    const footEl = document.getElementById('miniFoot');

    if (!items.length) {
      itemsEl.innerHTML = `<div class="mini-empty"><i data-lucide="shopping-cart"></i><p>السلة فارغة</p><span>أضف منتجات لتظهر هنا.</span></div>`;
      footEl.innerHTML = `<a class="btn btn-primary" href="${links.wishlist}">تصفّح منتجاتك المفضلة</a>
        <a class="btn btn-outline" href="${links.category('')}">مواصلة التسوق</a>`;
      icons();
      return;
    }

    itemsEl.innerHTML = items.map(i => {
      const ep = Prods.effectivePrice(i.product);
      return `<div class="mini-item">
        <img src="${esc(i.product.image || '')}" alt="${esc(i.product.name)}" loading="lazy">
        <div class="mi-info">
          <h4>${esc(i.product.name)}</h4>
          <span>${i.qty} × ${money(ep)}</span>
        </div>
        <div class="mi-side">
          <strong>${money(ep * i.qty)}</strong>
          <button type="button" data-mini-remove="${i.product.id}" aria-label="حذف">×</button>
        </div>
      </div>`;
    }).join('');

    footEl.innerHTML = `
      <div class="mini-row"><span>المجموع الفرعي</span><strong>${money(t.subtotal)}</strong></div>
      ${t.discount > 0 ? `<div class="mini-row mini-discount"><span>خصم ${esc(t.coupon ? t.coupon.code : '')}</span><strong>-${money(t.discount)}</strong></div>` : ''}
      <div class="mini-row mini-total"><span>الإجمالي</span><strong>${money(t.netSubtotal)}</strong></div>
      <p class="mini-note">رسوم التوصيل تُحسب عند إتمام الطلب.</p>
      <a class="btn btn-primary" href="${links.checkout}">إتمام الطلب</a>
      <a class="btn btn-outline" href="${links.cart}">عرض السلة الكاملة</a>
      <button type="button" class="btn btn-ghost" id="miniContinue">مواصلة التسوق</button>`;
    const cont = document.getElementById('miniContinue');
    if (cont) cont.addEventListener('click', closeMiniCart);
    icons();
  }
  function openMiniCart() {
    const el = ensureMiniCart();
    renderMiniCart();
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }
  function closeMiniCart() {
    const el = document.getElementById('miniCartOverlay');
    if (el) { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); }
    document.body.classList.remove('no-scroll');
  }
  global.openMiniCart = openMiniCart;
  global.closeMiniCart = closeMiniCart;

  // Open the mini cart when clicking the header cart icon.
  document.addEventListener('click', e => {
    const cartLink = e.target.closest('.cart-icon');
    if (!cartLink) return;
    e.preventDefault();
    openMiniCart();
  });

  /* Wrap Cart.addToCart to notify + auto-open the mini cart. */
  (function wrapAddToCart(){
    const orig = Cart.addToCart;
    if (Cart.__wrapped) return;
    Cart.addToCart = function (productId, qty) {
      const r = orig(productId, qty);
      if (r.ok) {
        Cart.updateCartBadge();
        document.dispatchEvent(new CustomEvent('cart:added', { detail: { productId, qty } }));
      }
      return r;
    };
    Cart.__wrapped = true;
  })();
  document.addEventListener('cart:added', () => {
    if (document.getElementById('miniCartOverlay')?.classList.contains('open')) renderMiniCart();
    else openMiniCart();
  });

  /* ---------------- Live search suggestions ---------------- */
  function renderSuggest(q, box) {
    const products = Prods.searchProducts(StorageService.getProducts(), q).slice(0, 5);
    const ql = q.toLowerCase();
    const cats = StorageService.getCategories()
      .filter(c => c.visible !== false && (c.name || '').toLowerCase().includes(ql))
      .slice(0, 4);
    let html = '';

    if (products.length) {
      html += '<div class="ss-head">منتجات</div>';
      html += products.map(p => `
        <a class="ss-item" href="${links.product(p.id)}">
          <span class="ss-thumb"><img src="${esc(p.image || '')}" alt="" loading="lazy"></span>
          <span class="ss-text"><strong>${esc(p.name)}</strong><small>${money(Prods.effectivePrice(p))}</small></span>
        </a>`).join('');
    }
    if (cats.length) {
      html += '<div class="ss-head">أقسام</div>';
      html += cats.map(c => `<a class="ss-item ss-cat" href="${links.category(c.id)}"><i data-lucide="folder"></i><span class="ss-text"><strong>${esc(c.name)}</strong></span></a>`).join('');
    }
    if (!html) html = `<div class="ss-empty">لا توجد نتائج مطابقة</div>`;
    html += `<a class="ss-all" href="${links.categoryQuery(q)}">عرض كل النتائج لـ "${esc(q)}"</a>`;

    box.innerHTML = html;
    box.classList.add('open');
    icons();
  }
  function setupSearch() {
    document.querySelectorAll('.search-bar').forEach(form => {
      const input = form.querySelector('input');
      if (!input) return;
      let box = form.querySelector('.search-suggest');
      if (!box) { box = document.createElement('div'); box.className = 'search-suggest'; form.appendChild(box); }
      let t;
      input.addEventListener('input', () => {
        clearTimeout(t);
        const q = input.value.trim();
        if (q.length < 2) { box.classList.remove('open'); return; }
        t = setTimeout(() => renderSuggest(q, box), 120);
      });
      input.addEventListener('focus', () => {
        const q = input.value.trim();
        if (q.length >= 2) renderSuggest(q, box);
      });
      input.addEventListener('keydown', e => { if (e.key === 'Escape') box.classList.remove('open'); });
      form.addEventListener('submit', () => box.classList.remove('open'));
      document.addEventListener('click', e => { if (!form.contains(e.target)) box.classList.remove('open'); });
    });
  }

  /* ---------------- Init ---------------- */
  function init() {
    injectWishlistIcon();
    setupSearch();
    updateWishBadge();
    if (typeof Cart.updateCartBadge === 'function') Cart.updateCartBadge();
    icons();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.Storefront = { openQuickView: openQuickView, closeQuickView, openMiniCart, closeMiniCart, updateWishBadge, links };
})(window);
