/* Product helpers */
(function (global) {
  function effectivePrice(product, discounts) {
    discounts = discounts || StorageService.getDiscounts();
    const now = Date.now();
    const activeDisc = discounts.find(d => d.productId === product.id && d.active !== false &&
      (!d.startDate || new Date(d.startDate).getTime() <= now) &&
      (!d.endDate || new Date(d.endDate).getTime() >= now));
    if (activeDisc) {
      if (activeDisc.priceAfter) return Number(activeDisc.priceAfter);
      if (activeDisc.percent) return Math.round(product.price * (1 - activeDisc.percent/100));
    }
    // product-level discount
    if (product.discountPrice && product.discountPrice < product.price) {
      const s = product.discountStart ? new Date(product.discountStart).getTime() : null;
      const e = product.discountEnd ? new Date(product.discountEnd).getTime() : null;
      if ((!s || now>=s) && (!e || now<=e)) return Number(product.discountPrice);
    }
    return Number(product.price);
  }
  function discountPercent(product, discounts) {
    const ep = effectivePrice(product, discounts);
    if (ep >= product.price) return 0;
    return Math.round((1 - ep/product.price)*100);
  }
  function inStock(product) { return (product.quantity || 0) > 0 && product.available !== false; }
  function searchProducts(list, q) {
    q = (q||'').trim().toLowerCase();
    if (!q) return list;
    return list.filter(p => (p.name||'').toLowerCase().includes(q) || (p.description||'').toLowerCase().includes(q) || (p.manufacturer||'').toLowerCase().includes(q));
  }
  function sortProducts(list, mode) {
    const arr = list.slice();
    switch (mode) {
      case 'price-asc': return arr.sort((a,b)=>effectivePrice(a)-effectivePrice(b));
      case 'price-desc': return arr.sort((a,b)=>effectivePrice(b)-effectivePrice(a));
      case 'name': return arr.sort((a,b)=> (a.name||'').localeCompare(b.name||'','ar'));
      case 'newest': return arr.sort((a,b)=> (b.createdAt||0)-(a.createdAt||0));
      default: return arr;
    }
  }

  // Shared premium product card markup (used by the home and category pages).
  function cardHtml(product, opts) {
    opts = opts || {};
    const ep = effectivePrice(product);
    const disc = discountPercent(product);
    const stock = inStock(product);
    const base = opts.base || '';
    const href = base + 'product.html?id=' + encodeURIComponent(product.id);
    const name = Common.escapeHtml(product.name);
    const image = Common.escapeHtml(product.image || '');
    const category = opts.category ? Common.escapeHtml(opts.category) : '';
    const rating = Number(product.rating) || 4.8;
    const reviews = Number(product.reviews) || 0;
    const saved = (typeof StorageService !== 'undefined' && StorageService.isInWishlist) ? StorageService.isInWishlist(product.id) : false;
    const badges = [
      disc > 0 ? `<span class="p-badge p-badge-sale">-${disc}%</span>` : '',
      product.isNew ? '<span class="p-badge p-badge-new">جديد</span>' : (product.featured ? '<span class="p-badge p-badge-hot">مميز</span>' : '')
    ].filter(Boolean).join('');

    return `<article class="product-card-store">
      <div class="p-media">
        <a href="${href}" class="p-media-link"><img data-src="${image}" alt="${name}" loading="lazy"></a>
        <div class="p-badges">${badges}</div>
        <button type="button" class="p-wish ${saved ? 'active' : ''}" data-wish="${product.id}" aria-label="أضف ${name} إلى المفضلة" title="المفضلة"><i data-lucide="heart"></i></button>
        <button type="button" class="p-quick" data-quick="${product.id}">عرض سريع</button>
      </div>
      <div class="info">
        ${category ? `<span class="p-cat">${category}</span>` : ''}
        <h4><a href="${href}">${name}</a></h4>
        <div class="p-rating"><span class="stars">★★★★★</span><span>${rating.toFixed(1)}${reviews ? ` (${reviews})` : ''}</span></div>
        <div class="price-row">
          <span class="price-now">${Common.formatMoney(ep)}</span>
          ${disc > 0 ? `<span class="price-old">${Common.formatMoney(product.price)}</span>` : ''}
        </div>
        <div class="p-actions">
          <span class="avail ${stock ? 'in' : 'out'}"><span class="dot"></span>${stock ? 'متوفر' : 'نفد المخزون'}</span>
          <button type="button" class="p-add" onclick="addCart('${product.id}')" ${stock ? '' : 'disabled'} aria-label="أضف ${name} إلى السلة"><i data-lucide="shopping-bag"></i></button>
        </div>
      </div>
    </article>`;
  }

  global.Prods = { effectivePrice, discountPercent, inStock, searchProducts, sortProducts, cardHtml };
})(window);
