/* Mandatory first-page login gate (pharmacist) + a "go to login" button.
   - Loaded first on every page EXCEPT login.html.
   - No session -> redirect to login.html (loop-safe, relative).
   - On successful login, a session exists (StorageService.setSession).
   No backend; session in localStorage 'pharmacy_session'. */
(function () {
  var LOGIN = 'login.html';

  function isLoginPage() { return /\/login\.html$/i.test(location.pathname) || /(^|\/)login\.html$/i.test(location.pathname); }
  function inSubDir() { return /\/(admin|pages)\//i.test(location.pathname); }
  function loginHref() { return (inSubDir() ? '../' : '') + LOGIN; }
  function hasSession() { try { return !!localStorage.getItem('pharmacy_session'); } catch (e) { return false; } }

  // ---- 1) mandatory gate ----
  if (!isLoginPage() && !hasSession()) {
    // Avoid redirect loops; only act once per tick.
    try { location.replace(loginHref()); } catch (e) { location.href = loginHref(); }
    return;
  }

  // ---- 2) inject a "go to login" button on visitor + pharmacist pages ----
  function injectGotoLogin() {
    if (!hasSession()) return; // gated anyway
    document.querySelectorAll('.header-actions, .admin-header').forEach(function (host) {
      if (host.querySelector('.goto-login')) return;
      var a = document.createElement('a');
      a.href = loginHref();
      a.className = 'goto-login';
      a.setAttribute('aria-label', 'تسجيل الدخول');
      a.title = 'تسجيل الدخول';
      a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg><span class="goto-login-label">تسجيل الدخول</span>';
      // visitor pages: prepend into header-actions; admin: append into admin-header
      if (host.classList.contains('admin-header')) host.appendChild(a); else host.insertBefore(a, host.firstChild);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectGotoLogin);
  else injectGotoLogin();
})();
