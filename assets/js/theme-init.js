/* Early theme bootstrap (loaded in <head> before CSS paints).
   Applies the saved light/dark choice immediately to avoid a white flash
   when navigating while dark mode is active. No backend; localStorage only. */
(function () {
  try {
    var theme = localStorage.getItem('pharmacy_theme') || 'light';
    var dark = theme === 'dark';
    var html = document.documentElement;
    html.classList.toggle('dark', dark);
    html.style.colorScheme = dark ? 'dark' : 'light';
  } catch (e) {}
})();
