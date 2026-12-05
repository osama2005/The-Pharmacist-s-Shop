/* Visitor appearance preferences: COLOR + FONT only (not site settings).
   Vanilla JS; persisted in localStorage. No backend. */
(function (global) {
  const STORE_KEY = 'pharmacy_themePrefs';
  const FONTS_LINK_ID = 'visitorFontsLink';
  const PALETTE_STYLE_ID = 'visitorPalette';
  const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Rubik&family=IBM+Plex+Sans+Arabic&family=Amiri&family=Alan+Sans&family=Readex+Pro&family=Lalezar&family=Reem+Kufi&display=swap';

  // Curated palettes (from ColorHunt) — 4 colors each. Applied to accent tokens.
  const PALETTES = [
    { id: 'default', name: 'الأصلي (ذهبي/أخضر)', colors: null, url: null },
    { id: 'p654d3e', name: 'ترابي دافئ', colors: ['#654D3E', '#8D9059', '#C5C598', '#F5EECD'], url: 'https://colorhunt.co/palette/654d3e8d9059c5c598f5eecd' },
    { id: 'p7b9268', name: 'أخضر زيتوني', colors: ['#7B9268', '#9CB687', '#F2F098', '#FBF9CA'], url: 'https://colorhunt.co/palette/7b92689cb687f2f098fbf9ca' },
    { id: 'p0b132b', name: 'بحري عميق', colors: ['#0B132B', '#1C2541', '#3A506B', '#5BC0BE'], url: 'https://colorhunt.co/palette/0b132b1c25413a506b5bc0be' },
    { id: 'pcb7087', name: 'وردي ناعم', colors: ['#CB7087', '#EDBECA', '#FFD6DC', '#FFF1E4'], url: 'https://colorhunt.co/palette/cb7087edbecaffd6dcfff1e4' },
    { id: 'p131b2b', name: 'كحلي وتركواز', colors: ['#131B2B', '#2F4A65', '#5B91A3', '#CFEAE0'], url: 'https://colorhunt.co/palette/131b2b2f4a635b91a3cfeae0' },
    { id: 'p28301c', name: 'غابة وتراب', colors: ['#28301C', '#323D25', '#9A7E3B', '#D2CF9A'], url: 'https://colorhunt.co/palette/28301c323d259a7e3bd2cf9a' },
    { id: 'pebebd8', name: 'زيتي دافئ', colors: ['#EBEBD8', '#637545', '#455230', '#9BA685'], url: 'https://colorhunt.co/palette/ebebd86375454552309ba685' },
    { id: 'p071b2b', name: 'سماوي بحري', colors: ['#071B2B', '#167D8D', '#B9E4E8', '#EEEEEE'], url: 'https://colorhunt.co/palette/071b2b167d8db9e4e8eeeeee' },
    { id: 'p1e3b2f', name: 'أخضر وكريمي', colors: ['#1E3B2F', '#7F8C6A', '#C8B48A', '#F5F0E6'], url: 'https://colorhunt.co/palette/1e3b2f7f8c6ac8b48af5f0e6' }
  ];

  // Arabic font choices (Google Fonts). 'Alexandria' is the built-in default.
  const FONTS = [
    { id: 'Alexandria', name: 'Alexandria', label: 'Alexandria (الخط الأساسي)' },
    { id: 'Rubik', name: 'Rubik', label: 'Rubik' },
    { id: 'IBM Plex Sans Arabic', name: 'IBM Plex Sans Arabic', label: 'IBM Plex Sans Arabic' },
    { id: 'Amiri', name: 'Amiri', label: 'Amiri' },
    { id: 'Alan Sans', name: 'Alan Sans', label: 'Alan Sans' },
    { id: 'Readex Pro', name: 'Readex Pro', label: 'Readex Pro' },
    { id: 'Lalezar', name: 'Lalezar', label: 'Lalezar' },
    { id: 'Reem Kufi', name: 'Reem Kufi', label: 'Reem Kufi' }
  ];
  const SAMPLE = 'مرحباً بك في صيدلية النور • صحة وجمال • ١٢٣٤٥٦';

  /* ---------- helpers ---------- */
  function readPrefs() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function writePrefs(p) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) {}
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  // color math
  function hexToRgb(hex) {
    let h = String(hex).trim().replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  }
  function luminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const a = [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function contrast(a, b) {
    const l1 = luminance(a), l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function mix(hexA, hexB, wA) { // wA: 0..1 weight of A
    const a = hexToRgb(hexA), b = hexToRgb(hexB);
    return rgbToHex(a.r * wA + b.r * (1 - wA), a.g * wA + b.g * (1 - wA), a.b * wA + b.b * (1 - wA));
  }
  // darken until it has decent contrast vs white (for buttons / accents with white text)
  function ensureOnWhite(hex, min) {
    min = min || 3.0;
    let c = hex, guard = 0;
    while (contrast(c, '#FFFFFF') < min && guard < 24) { c = mix(c, '#000000', 0.85); guard++; }
    return c;
  }

  /* ---------- fonts ---------- */
  function ensureFontsLink() {
    if (document.getElementById(FONTS_LINK_ID)) return;
    const link = document.createElement('link');
    link.id = FONTS_LINK_ID;
    link.rel = 'stylesheet';
    link.href = FONTS_HREF;
    document.head.appendChild(link);
  }
  function applyFont(name) {
    ensureFontsLink();
    const family = (name || 'Alexandria') + ",'Alexandria',Tahoma,Arial,sans-serif";
    document.documentElement.style.fontFamily = family;
    // body explicitly sets font-family; override too
    let styleEl = document.getElementById('visitorFontStyle');
    if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'visitorFontStyle'; document.head.appendChild(styleEl); }
    styleEl.textContent = "html,body,input,select,textarea,button{font-family:" + family + "}";
  }

  /* ---------- palette ---------- */
  // Push a color toward black/white until it reaches `min` contrast vs `bg`.
  function adjustToContrast(fg, bg, min) {
    min = min || 4.5;
    if (contrast(fg, bg) >= min) return fg;
    const bgLight = luminance(bg) > 0.5;
    const target = bgLight ? '#000000' : '#FFFFFF';
    let out = fg, i = 0;
    while (contrast(out, bg) < min && i < 30) { out = mix(out, target, 0.85); i++; }
    if (contrast(out, bg) < min) out = bgLight ? '#000000' : '#FFFFFF';
    return out;
  }
  function ensureLight(color, minLum) {
    let c = color, g = 0;
    while (luminance(c) < (minLum || 0.8) && g < 30) { c = mix(c, '#FFFFFF', 0.8); g++; }
    return c;
  }
  function ensureDark(color, maxLum) {
    let c = color, g = 0;
    while (luminance(c) > (maxLum == null ? 0.1 : maxLum) && g < 30) { c = mix(c, '#000000', 0.8); g++; }
    return c;
  }
  function ordered(colors) { return colors.slice().sort((a, b) => luminance(a) - luminance(b)); }

  // Build a full readable LIGHT theme from a 4-color palette.
  function buildLight(s) {
    const d0 = s[0], d1 = s[1], l1 = s[2], l0 = s[3];
    const bg = ensureLight(l0, 0.80);
    const card = ensureLight(mix(l0, '#FFFFFF', 0.5), 0.86);
    let dark = adjustToContrast(d0, bg, 4.5);
    dark = adjustToContrast(dark, card, 4.5);
    const muted = adjustToContrast(mix(d1, l1, 0.5), bg, 3.0);
    const border = adjustToContrast(mix(l1, bg, 0.55), bg, 1.18);
    const hover = mix(bg, dark, 0.95);
    let primary = adjustToContrast(d0, '#FFFFFF', 3.0);
    primary = adjustToContrast(primary, bg, 1.8);
    let secondary = adjustToContrast(mix(d0, d1, 0.5), '#FFFFFF', 2.6);
    secondary = adjustToContrast(secondary, bg, 1.5);
    let gold = contrast(l1, bg) >= 1.5 ? l1 : mix(d1, l1, 0.4);
    gold = adjustToContrast(gold, bg, 1.5);
    const goldLight = ensureLight(l0, 0.72);
    return { bg, card, dark, muted, border, hover, primary, secondary, gold, goldLight, deep: dark, deep2: adjustToContrast(d1, bg, 1.8) };
  }

  // Build a full readable DARK theme from a 4-color palette.
  function buildDark(s) {
    const d0 = s[0], d1 = s[1], l1 = s[2], l0 = s[3];
    const bg = ensureDark(d0, 0.10);
    const card = mix(bg, '#FFFFFF', 0.90);
    let dark = adjustToContrast(ensureLight(l0, 0.5), bg, 4.5); // text color
    dark = adjustToContrast(dark, card, 4.5);
    const muted = adjustToContrast(mix(l1, d1, 0.5), bg, 3.0);
    const border = adjustToContrast(mix(card, '#FFFFFF', 0.75), card, 1.15);
    const hover = mix(card, '#FFFFFF', 0.94);
    let primary = adjustToContrast(ensureLight(l1, 0.5), bg, 1.8);
    primary = adjustToContrast(primary, '#FFFFFF', 2.4);
    let secondary = adjustToContrast(ensureLight(mix(l1, l0, 0.5), 0.45), bg, 1.6);
    secondary = adjustToContrast(secondary, '#FFFFFF', 2.2);
    let gold = adjustToContrast(ensureLight(l1, 0.55), bg, 1.6);
    const goldLight = ensureLight(l0, 0.72);
    return { bg, card, dark, muted, border, hover, primary, secondary, gold, goldLight, deep: bg, deep2: card };
  }

  function themeVars(t, selector) {
    return `${selector}{
  --bg:${t.bg};--card:${t.card};--dark:${t.dark};--muted:${t.muted};
  --border:${t.border};--hover:${t.hover};
  --primary:${t.primary};--secondary:${t.secondary};
  --gold:${t.gold};--gold-light:${t.goldLight};
  --deep:${t.deep};--deep-2:${t.deep2};
}`;
  }

  function paletteCss(colors) {
    const s = ordered(colors);
    return themeVars(buildLight(s), 'html:not(.dark)') + '\n' + themeVars(buildDark(s), 'html.dark');
  }
  function applyPalette(colors) {
    let styleEl = document.getElementById(PALETTE_STYLE_ID);
    if (!colors) { if (styleEl) styleEl.textContent = ''; return; }
    if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = PALETTE_STYLE_ID; document.head.appendChild(styleEl); }
    styleEl.textContent = paletteCss(colors);
  }

  /* ---------- illustrative SVG previews ---------- */
  function paletteSvg(colors) {
    const parts = (colors || ['#C7A15A', '#E7CF9E', '#083D34', '#0B5A4B']).map((c, i) =>
      `<rect x="${i * 45}" y="0" width="45" height="60" fill="${c}"/>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 70" width="180" height="70">`
      + `<rect width="180" height="70" rx="12" fill="#FFFFFF"/>` + parts
      + `<rect x="0" y="60" width="180" height="10" fill="rgba(0,0,0,.06)"/>`
      + `<text x="90" y="68" font-size="9" text-anchor="middle" fill="${colors ? colors[0] : '#083D34'}">Aa 123 مرحبا</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  function fontSvg(font) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 64" width="220" height="64">`
      + `<rect width="220" height="64" rx="12" fill="#FFFFFF"/><rect x="1" y="1" width="218" height="62" rx="11" fill="none" stroke="#DED6C8"/>`
      + `<text x="110" y="28" font-size="17" font-family="${font},Tahoma,Arial" text-anchor="middle" fill="#34312C">صحة وجمال ١٢٣</text>`
      + `<text x="110" y="48" font-size="11" font-family="${font},Tahoma,Arial" text-anchor="middle" fill="#857D73">${font}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  /* ---------- settings UI ---------- */
  let panel = null;
  function closePanel() { if (panel) { panel.remove(); panel = null; } document.body.classList.remove('no-scroll'); }

  function injectSettingsButton() {
    document.querySelectorAll('.header-actions').forEach(actions => {
      if (actions.querySelector('.settings-toggle')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'settings-toggle';
      btn.setAttribute('aria-label', 'إعدادات المظهر');
      btn.title = 'إعدادات المظهر (اللون والخط)';
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
      btn.addEventListener('click', function(e){ e.preventDefault(); try { openPanel(); } catch (err) {} });
      // place immediately after the dark theme toggle
      const theme = actions.querySelector('.theme-toggle');
      if (theme && theme.nextSibling) actions.insertBefore(btn, theme.nextSibling);
      else if (theme) actions.appendChild(btn);
      else actions.insertBefore(btn, actions.firstChild);
    });
  }

  function openPanel() {
    try { closePanel(); } catch (e) {}
    ensureFontsLink();
    const prefs = readPrefs();
    const curPalette = prefs.palette || 'default';
    const curFont = prefs.font || 'Alexandria';

    const paletteCards = PALETTES.map(p => {
      const active = p.id === curPalette ? ' active' : '';
      const swatches = (p.colors || ['#C7A15A', '#E7CF9E', '#083D34', '#0B5A4B'])
        .map(c => `<span class="swatch" style="background:${c}" title="${c}"></span>`).join('');
      return `<button type="button" class="vp-card vp-palette${active}" data-palette="${p.id}" aria-label="${p.name}">
          <img class="vp-preview" src="${paletteSvg(p.colors)}" alt="${p.name}">
          <span class="vp-name">${p.name}</span>
          <span class="vp-swatches">${swatches}</span>
        </button>`;
    }).join('');

    const fontCards = FONTS.map(f => {
      const active = f.name === curFont ? ' active' : '';
      return `<button type="button" class="vp-card vp-font${active}" data-font="${f.name}" aria-label="${f.label}">
          <img class="vp-preview vp-font-preview" src="${fontSvg(f.name)}" alt="${f.label}">
          <span class="vp-name vp-sample" style="font-family:'${f.name}',Tahoma,Arial,sans-serif">${SAMPLE}</span>
          <span class="vp-meta">${f.label}</span>
        </button>`;
    }).join('');

    panel = document.createElement('div');
    panel.className = 'vp-overlay';
    panel.id = 'visitorSettings';
    panel.innerHTML = `
      <div class="vp-modal" role="dialog" aria-modal="true" aria-label="إعدادات المظهر">
        <div class="vp-head">
          <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg> إعدادات المظهر</h3>
          <button type="button" class="vp-close" id="vpClose" aria-label="إغلاق">×</button>
        </div>
        <p class="vp-note">تفضيلات شخصية لك فقط — <strong>اللون</strong> و <strong>الخط</strong>. لا يمكن هنا تعديل إعدادات الموقع. تُحفظ محلياً على هذا المتصفح.</p>

        <section class="vp-section">
          <h4>اللون</h4>
          <div class="vp-grid vp-palette-grid">${paletteCards}</div>
        </section>

        <section class="vp-section">
          <h4>الخط</h4>
          <div class="vp-grid vp-font-grid">${fontCards}</div>
        </section>

        <div class="vp-foot">
          <button type="button" class="btn btn-ghost btn-sm" id="vpReset">استعادة الافتراضي</button>
          <button type="button" class="btn btn-primary btn-sm" id="vpDone">تم</button>
        </div>
      </div>`;
    document.body.appendChild(panel);
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');

    panel.addEventListener('click', e => { if (e.target === panel) closePanel(); });
    document.getElementById('vpClose').addEventListener('click', closePanel);
    document.getElementById('vpDone').addEventListener('click', closePanel);
    document.getElementById('vpReset').addEventListener('click', () => { reset(); });

    panel.querySelectorAll('[data-palette]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.palette;
      const pal = PALETTES.find(p => p.id === id);
      const prefs = readPrefs();
      prefs.palette = id;
      writePrefs(prefs);
      applyPalette(pal && pal.colors ? pal.colors : null);
      panel.querySelectorAll('[data-palette]').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
    }));
    panel.querySelectorAll('[data-font]').forEach(b => b.addEventListener('click', () => {
      const name = b.dataset.font;
      const prefs = readPrefs();
      prefs.font = name;
      writePrefs(prefs);
      applyFont(name);
      panel.querySelectorAll('[data-font]').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
    }));
  }

  function reset() {
    writePrefs({ palette: 'default', font: 'Alexandria' });
    applyPalette(null);
    applyFont('Alexandria');
    closePanel();
    openPanel();
  }

  /* ---------- apply on load ---------- */
  function applyStored() {
    const prefs = readPrefs();
    const pal = PALETTES.find(p => p.id === (prefs.palette || 'default'));
    applyPalette(pal && pal.colors ? pal.colors : null);
    applyFont(prefs.font || 'Alexandria');
  }

  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel) closePanel(); });

  function init() { injectSettingsButton(); applyStored(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.VisitorPrefs = { PALETTES, FONTS, applyPalette, applyFont, openPanel, closePanel, reset };
})(window);
