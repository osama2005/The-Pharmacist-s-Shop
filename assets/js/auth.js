/* Auth (local, demo only) */
(function () {
  const DEMO_USER = { email: 'admin@pharmacy.local', password: 'admin123', name: 'صيدلي' };

  const form = document.getElementById('loginForm');
  if (!form) return;

  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const toggle = document.getElementById('togglePassword');
  const remember = document.getElementById('remember');
  const err = document.getElementById('loginError');

  if (toggle) {
    toggle.addEventListener('click', () => {
      password.type = password.type === 'password' ? 'text' : 'password';
      toggle.textContent = password.type === 'password' ? 'إظهار' : 'إخفاء';
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    err.textContent = '';
    const em = email.value.trim();
    const pw = password.value;
    if (!em || !pw) { err.textContent = 'يرجى إدخال البريد وكلمة المرور'; return; }
    if (em === DEMO_USER.email && pw === DEMO_USER.password) {
      StorageService.setSession({ email: em, name: DEMO_USER.name, loginAt: Date.now(), remember: !!remember.checked });
      window.location.href = 'admin/index.html';
    } else {
      err.textContent = 'بيانات الدخول غير صحيحة';
    }
  });
})();
