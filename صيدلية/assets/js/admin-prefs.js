/* Pharmacist (admin) appearance: COLOR + FONT for the admin panel ONLY.
   Separate storage key from visitor prefs. Does NOT touch visitor pages. */
(function (global) {
  const STORE_KEY = 'pharmacy_adminPrefs';           // admin-only; visitors use pharmacy_themePrefs
  const PALETTE_STYLE_ID = 'adminPalette';
  const FONTS_LINK_ID = 'adminFontsLink';
  const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Rubik&family=IBM+Plex+Sans+Arabic&family=Amiri&family=Alan+Sans&family=Readex+Pro&family=Lalezar&family=Reem+Kufi&display=swap';

  const PALETTES = [
    { id: 'default', name: 'الأصلي (ذهبي/أخضر)', colors: null },
    { id: 'p654d3e', name: 'ترابي دافئ', colors: ['#654D3E', '#8D9059', '#C5C598', '#F5EECD'] },
    { id: 'p7b9268', name: 'أخضر زيتوني', colors: ['#7B9268', '#9CB687', '#F2F098', '#FBF9CA'] },
    { id: 'p0b132b', name: 'بحري عميق', colors: ['#0B132B', '#1C2541', '#3A506B', '#5BC0BE'] },
    { id: 'pcb7087', name: 'وردي ناعم', colors: ['#CB7087', '#EDBECA', '#FFD6DC', '#FFF1E4'] },
    { id: 'p131b2b', name: 'كحلي وتركواز', colors: ['#131B2B', '#2F4A65', '#5B91A3', '#CFEAE0'] },
    { id: 'p28301c', name: 'غابة وتراب', colors: ['#28301C', '#323D25', '#9A7E3B', '#D2CF9A'] },
    { id: 'pebebd8', name: 'زيتي دافئ', colors: ['#EBEBD8', '#637545', '#455230', '#9BA685'] },
    { id: 'p071b2b', name: 'سماوي بحري', colors: ['#071B2B', '#167D8D', '#B9E4E8', '#EEEEEE'] },
    { id: 'p1e3b2f', name: 'أخضر وكريمي', colors: ['#1E3B2F', '#7F8C6A', '#C8B48A', '#F5F0E6'] }
  ];
  const FONTS = [
    { id: 'Alexandria', name: 'Alexandria', label: 'Alexandria (الأساسي)' },
    { id: 'Rubik', name: 'Rubik', label: 'Rubik' },
    { id: 'IBM Plex Sans Arabic', name: 'IBM Plex Sans Arabic', label: 'IBM Plex Sans Arabic' },
    { id: 'Amiri', name: 'Amiri', label: 'Amiri' },
    { id: 'Alan Sans', name: 'Alan Sans', label: 'Alan Sans' },
    { id: 'Readex Pro', name: 'Readex Pro', label: 'Readex Pro' },
    { id: 'Lalezar', name: 'Lalezar', label: 'Lalezar' },
    { id: 'Reem Kufi', name: 'Reem Kufi', label: 'Reem Kufi' }
  ];
  const SAMPLE = 'صيدلية النور • صحة وجمال • ١٢٣٤٥٦';

  /* color math (contrast-safe) */
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function hexToRgb(hex){ let h=String(hex).trim().replace('#',''); if(h.length===3)h=h.split('').map(c=>c+c).join(''); const n=parseInt(h,16); return {r:(n>>16)&255,g:(n>>8)&255,b:n&255}; }
  function rgbToHex(r,g,b){ return '#'+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('').toUpperCase(); }
  function luminance(hex){ const{r,g,b}=hexToRgb(hex); const a=[r,g,b].map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}); return 0.2126*a[0]+0.7152*a[1]+0.0722*a[2]; }
  function contrast(a,b){ const l1=luminance(a),l2=luminance(b); return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05); }
  function mix(a,b,wA){ const x=hexToRgb(a),y=hexToRgb(b); return rgbToHex(x.r*wA+y.r*(1-wA), x.g*wA+y.g*(1-wA), x.b*wA+y.b*(1-wA)); }
  function adjustToContrast(fg,bg,min){ min=min||4.5; if(contrast(fg,bg)>=min)return fg; const bgLight=luminance(bg)>0.5; const target=bgLight?'#000000':'#FFFFFF'; let out=fg,i=0; while(contrast(out,bg)<min&&i<30){out=mix(out,target,0.85);i++;} if(contrast(out,bg)<min)out=bgLight?'#000000':'#FFFFFF'; return out; }
  function ensureLight(color,minLum){let c=color,g=0;while(luminance(c)<(minLum||0.8)&&g<30){c=mix(c,'#FFFFFF',0.8);g++;}return c;}
  function ensureDark(color,maxLum){let c=color,g=0;while(luminance(c)>(maxLum==null?0.1:maxLum)&&g<30){c=mix(c,'#000000',0.8);g++;}return c;}
  function ordered(colors){ return colors.slice().sort((a,b)=>luminance(a)-luminance(b)); }

  function buildLight(s){ const d0=s[0],d1=s[1],l1=s[2],l0=s[3]; const bg=ensureLight(l0,0.80),card=ensureLight(mix(l0,'#FFFFFF',0.5),0.86); let dark=adjustToContrast(d0,bg,4.5); dark=adjustToContrast(dark,card,4.5); return { bg,card,dark, muted:adjustToContrast(mix(d1,l1,0.5),bg,3.0), border:adjustToContrast(mix(l1,bg,0.55),bg,1.18), hover:mix(bg,dark,0.95), primary:adjustToContrast(adjustToContrast(d0,'#FFFFFF',3.0),bg,1.8), secondary:adjustToContrast(adjustToContrast(mix(d0,d1,0.5),'#FFFFFF',2.6),bg,1.5), gold:adjustToContrast(contrast(l1,bg)>=1.5?l1:mix(d1,l1,0.4),bg,1.5), goldLight:ensureLight(l0,0.72), deep:dark, deep2:adjustToContrast(d1,bg,1.8) }; }
  function buildDark(s){ const d0=s[0],d1=s[1],l1=s[2],l0=s[3]; const bg=ensureDark(d0,0.10),card=mix(bg,'#FFFFFF',0.90); let dark=adjustToContrast(ensureLight(l0,0.5),bg,4.5); dark=adjustToContrast(dark,card,4.5); return { bg,card,dark, muted:adjustToContrast(mix(l1,d1,0.5),bg,3.0), border:adjustToContrast(mix(card,'#FFFFFF',0.75),card,1.15), hover:mix(card,'#FFFFFF',0.94), primary:adjustToContrast(adjustToContrast(ensureLight(l1,0.5),bg,1.8),'#FFFFFF',2.4), secondary:adjustToContrast(adjustToContrast(ensureLight(mix(l1,l0,0.5),0.45),bg,1.6),'#FFFFFF',2.2), gold:adjustToContrast(ensureLight(l1,0.55),bg,1.6), goldLight:ensureLight(l0,0.72), deep:bg, deep2:card }; }
  function themeVars(t,sel){ return `${sel}{--bg:${t.bg};--card:${t.card};--dark:${t.dark};--muted:${t.muted};--border:${t.border};--hover:${t.hover};--primary:${t.primary};--secondary:${t.secondary};--gold:${t.gold};--gold-light:${t.goldLight};--deep:${t.deep};--deep-2:${t.deep2};}`; }
  function paletteCss(colors){ const s=ordered(colors); return themeVars(buildLight(s),'html:not(.dark)')+'\n'+themeVars(buildDark(s),'html.dark'); }

  /* SVG previews */
  function paletteSvg(colors){
    const parts=(colors||['#C7A15A','#E7CF9E','#083D34','#0B5A4B']).map((c,i)=>`<rect x="${i*45}" y="0" width="45" height="60" fill="${c}"/>`).join('');
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 70" width="180" height="70"><rect width="180" height="70" rx="12" fill="#FFFFFF"/>${parts}<rect x="0" y="60" width="180" height="10" fill="rgba(0,0,0,.06)"/><text x="90" y="68" font-size="9" text-anchor="middle" fill="${colors?colors[0]:'#083D34'}">Aa 123 مرحبا</text></svg>`;
    return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
  }
  function fontSvg(font){
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 64" width="220" height="64"><rect width="220" height="64" rx="12" fill="#FFFFFF"/><rect x="1" y="1" width="218" height="62" rx="11" fill="none" stroke="#DED6C8"/><text x="110" y="28" font-size="17" font-family="${font},Tahoma,Arial" text-anchor="middle" fill="#34312C">صحة وجمال ١٢٣</text><text x="110" y="48" font-size="11" font-family="${font},Tahoma,Arial" text-anchor="middle" fill="#857D73">${font}</text></svg>`;
    return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
  }

  /* prefs */
  function readPrefs(){ try{ return JSON.parse(localStorage.getItem(STORE_KEY))||{}; }catch(e){ return {}; } }
  function writePrefs(p){ try{ localStorage.setItem(STORE_KEY, JSON.stringify(p)); }catch(e){} }

  function applyPalette(colors){
    let el=document.getElementById(PALETTE_STYLE_ID);
    if(!colors){ if(el)el.textContent=''; return; }
    if(!el){ el=document.createElement('style'); el.id=PALETTE_STYLE_ID; document.head.appendChild(el); }
    el.textContent=paletteCss(colors);
  }
  function applyFont(name){
    let link=document.getElementById(FONTS_LINK_ID);
    if(!link){ link=document.createElement('link'); link.id=FONTS_LINK_ID; link.rel='stylesheet'; link.href=FONTS_HREF; document.head.appendChild(link); }
    const family=(name||'Alexandria')+",'Alexandria',Tahoma,Arial,sans-serif";
    let el=document.getElementById('adminFontStyle');
    if(!el){ el=document.createElement('style'); el.id='adminFontStyle'; document.head.appendChild(el); }
    el.textContent='html,body,input,select,textarea,button{font-family:'+family+'}';
  }

  function applyStored(){
    const prefs=readPrefs();
    const pal=PALETTES.find(p=>p.id===(prefs.palette||'default'));
    applyPalette(pal&&pal.colors?pal.colors:null);
    applyFont(prefs.font||'Alexandria');
  }

  /* render pickers into a container */
  function render(containerId){
    const host=document.getElementById(containerId||'adminAppearance');
    if(!host) return;
    const prefs=readPrefs();
    const curPalette=prefs.palette||'default';
    const curFont=prefs.font||'Alexandria';
    const paletteCards=PALETTES.map(p=>{
      const active=p.id===curPalette?' active':'';
      const swatches=(p.colors||['#C7A15A','#E7CF9E','#083D34','#0B5A4B']).map(c=>`<span class="ap-swatch" style="background:${c}" title="${c}"></span>`).join('');
      return `<button type="button" class="ap-card${active}" data-ap-palette="${p.id}" aria-label="${p.name}"><img class="ap-preview" src="${paletteSvg(p.colors)}" alt="${p.name}"><span class="ap-name">${p.name}</span><span class="ap-swatches">${swatches}</span></button>`;
    }).join('');
    const fontCards=FONTS.map(f=>{
      const active=f.name===curFont?' active':'';
      return `<button type="button" class="ap-card${active}" data-ap-font="${f.name}" aria-label="${f.label}"><img class="ap-preview" src="${fontSvg(f.name)}" alt="${f.label}"><span class="ap-name ap-sample" style="font-family:'${f.name}',Tahoma,Arial,sans-serif">${SAMPLE}</span><span class="ap-meta">${f.label}</span></button>`;
    }).join('');

    host.innerHTML=`
      <div class="ap-section"><h4>اللون (لصفحة الصيدلي فقط)</h4><div class="ap-grid ap-palette-grid">${paletteCards}</div></div>
      <div class="ap-section"><h4>الخط (لصفحة الصيدلي فقط)</h4><div class="ap-grid ap-font-grid">${fontCards}</div></div>
      <div class="ap-foot"><button type="button" class="btn btn-ghost btn-sm" id="apReset">استعادة الافتراضي</button></div>`;

    // load admin fonts for live samples
    let link=document.getElementById(FONTS_LINK_ID);
    if(!link){ link=document.createElement('link'); link.id=FONTS_LINK_ID; link.rel='stylesheet'; link.href=FONTS_HREF; document.head.appendChild(link); }

    host.querySelectorAll('[data-ap-palette]').forEach(b=>b.addEventListener('click',()=>{
      const id=b.dataset.apPalette; const pal=PALETTES.find(p=>p.id===id);
      const prefs=readPrefs(); prefs.palette=id; writePrefs(prefs);
      applyPalette(pal&&pal.colors?pal.colors:null);
      host.querySelectorAll('[data-ap-palette]').forEach(x=>x.classList.remove('active')); b.classList.add('active');
    }));
    host.querySelectorAll('[data-ap-font]').forEach(b=>b.addEventListener('click',()=>{
      const name=b.dataset.apFont; const prefs=readPrefs(); prefs.font=name; writePrefs(prefs);
      applyFont(name); host.querySelectorAll('[data-ap-font]').forEach(x=>x.classList.remove('active')); b.classList.add('active');
    }));
    const reset=document.getElementById('apReset');
    if(reset) reset.addEventListener('click',()=>{ writePrefs({palette:'default',font:'Alexandria'}); applyPalette(null); applyFont('Alexandria'); render(containerId); });
  }

  applyStored();
  global.AdminPrefs = { PALETTES, FONTS, applyPalette, applyFont, applyStored, render, STORE_KEY };
})(window);
