/* Common utilities */
(function (global) {
  function uid() { return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9); }
  function escapeHtml(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function formatMoney(n) {
    const num = Number(n) || 0;
    return num.toLocaleString('ar-IQ') + ' د.ع';
  }
  function formatDate(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    return d.toLocaleDateString('ar-IQ') + ' ' + d.toLocaleTimeString('ar-IQ', {hour:'2-digit',minute:'2-digit'});
  }
  function shortDate(ts) {
    if (!ts) return '';
    return new Date(ts).toLocaleDateString('ar-IQ');
  }
  function toast(msg, type) {
    type = type || 'info';
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const t = document.createElement('div');
    t.className = 'toast toast-' + type;
    t.innerHTML = '<span>' + escapeHtml(msg) + '</span>';
    container.appendChild(t);
    setTimeout(() => { t.classList.add('toast-hide'); }, 2500);
    setTimeout(() => { t.remove(); }, 3000);
  }
  function confirmDialog(message) {
    return new Promise(resolve => {
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.innerHTML = `
        <div class="modal modal-sm">
          <div class="modal-header"><h3>تأكيد</h3></div>
          <div class="modal-body"><p>${escapeHtml(message)}</p></div>
          <div class="modal-footer">
            <button class="btn btn-outline" id="cdCancel">إلغاء</button>
            <button class="btn btn-danger" id="cdOk">تأكيد</button>
          </div>
        </div>`;
      document.body.appendChild(overlay);
      overlay.querySelector('#cdCancel').onclick = () => { overlay.remove(); resolve(false); };
      overlay.querySelector('#cdOk').onclick = () => { overlay.remove(); resolve(true); };
    });
  }
  function openModal(html, opts) {
    opts = opts || {};
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = '<div class="modal ' + (opts.size||'') + '">' + html + '</div>';
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    return { overlay, close };
  }
  function closeModal() { const o = document.querySelector('.modal-overlay'); if (o) o.remove(); }

  // Simple chart (bar) renderer into container
  function renderBarChart(container, data) {
    if (!container) return;
    container.innerHTML = '';
    const max = Math.max(1, ...data.map(d=>d.value));
    const wrap = document.createElement('div');
    wrap.className = 'bar-chart';
    data.forEach(d => {
      const row = document.createElement('div');
      row.className = 'bar-row';
      row.innerHTML = `<div class="bar-label">${escapeHtml(d.label)}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${(d.value/max*100).toFixed(1)}%"></div></div>
        <div class="bar-val">${d.value}</div>`;
      wrap.appendChild(row);
    });
    container.appendChild(wrap);
  }

  // Lazy load images
  function setupLazyImages() {
    const imgs = document.querySelectorAll('img[data-src]');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            const img = e.target;
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            io.unobserve(img);
          }
        });
      });
      imgs.forEach(i => io.observe(i));
    } else {
      imgs.forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
    }
  }

  function applyTheme() {
    const t = localStorage.getItem('pharmacy_theme') || 'light';
    const dark = t === 'dark';
    document.documentElement.classList.toggle('dark', dark);
    try { document.documentElement.style.colorScheme = dark ? 'dark' : 'light'; } catch (e) {}
    updateThemeButtons();
  }
  function toggleTheme() {
    const cur = localStorage.getItem('pharmacy_theme') || 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('pharmacy_theme', next); } catch (e) {}
    const dark = next === 'dark';
    document.documentElement.classList.toggle('dark', dark);
    try { document.documentElement.style.colorScheme = dark ? 'dark' : 'light'; } catch (e) {}
    updateThemeButtons();
  }
  function updateThemeButtons() {
    const dark = document.documentElement.classList.contains('dark');
    document.querySelectorAll('.theme-toggle').forEach(b => {
      b.title = dark ? 'الوضع الفاتح' : 'الوضع الداكن';
      b.setAttribute('aria-label', dark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن');
      b.setAttribute('aria-pressed', dark ? 'true' : 'false');
    });
  }
  // Keep light/dark in sync if another tab changes it.
  try {
    window.addEventListener('storage', e => {
      if (e.key === 'pharmacy_theme') applyTheme();
    });
  } catch (e) {}
  // apply on load
  try { applyTheme(); } catch(e){}

  /* Apply configured site logo (pharmacist-uploaded) or default letter. */
  function applyLogo() {
    try {
      let logo = null, letter = 'ص';
      if (typeof StorageService !== 'undefined' && StorageService.getSettings) {
        const s = StorageService.getSettings() || {};
        logo = s.logo || s.logoImage || null;
        if (s.logoLetter) letter = s.logoLetter;
      }
      document.querySelectorAll('.logo .mark').forEach(mark => {
        if (logo) {
          mark.innerHTML = '<img src="' + escapeHtml(logo) + '" alt="logo" class="mark-img-inner">';
          mark.classList.add('mark-img');
        } else {
          mark.textContent = letter;
          mark.classList.remove('mark-img');
        }
      });
    } catch (e) {}
  }
  // `.mark` inside `.logo`, applied after DOM + seeding
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyLogo);
  else applyLogo();
  document.addEventListener('DOMContentLoaded', applyLogo);

  function requireAuth() {
    const session = StorageService.getSession();
    if (!session) { window.location.href = (location.pathname.includes('/admin/') ? '../login.html' : 'login.html'); return false; }
    return true;
  }

  function logout() {
    StorageService.clearSession();
    const base = location.pathname.includes('/admin/') ? '../login.html' : 'login.html';
    window.location.href = base;
  }

  global.Common = { uid, escapeHtml, formatMoney, formatDate, shortDate, toast, confirmDialog, openModal, closeModal, renderBarChart, setupLazyImages, requireAuth, logout, applyTheme, toggleTheme, updateThemeButtons, applyLogo };
})(window);
