// ===== ⚙️ ضبط الشاشة لباقي مستخدمي «إدارة أبو سمرة» (26/12/2026): حجم الشاشة (8 درجات) · ثيمات · مشاركة · خروج =====
// لكل الأدوار ما عدا المندوب (rep.js) والمحصّل (colme.js) — ليهم الإعدادات بتاعتهم وما بتتأثرش بالملف ده.
// بيتحفظ على الجهاز بس: lk_skin / lk_size. كل الستايل جوه ‎@media screen علشان الطباعة تفضل زي ما هي.
// بيستخدم من index.html: $ / esc / me / myRole / token / isCol / isRep / logout / install / shareApp / fitSoon   ومن rep.js: ستايل ‎.rp-ov / .rp-sh / .st-*
(function () {
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; };
  // [id, الاسم, الأساسي, الغامق, الخلفية, الناعم, السطح, الكلام, الكلام الخفيف, ليلي] — «base» = الشكل الأصلي من غير أي تغيير
  const SKINS = [['base', '🌈 الأساسي', '#1E57CC', '#6A3FE0', '#F3F5FB', '#FFF1EA', '#FFFFFF', '#17212E', '#6B7785', 0],
    ['orange', '🧡 أبو سمرة', '#D9480F', '#B23A0A', '#F6F7FB', '#FFF1EA', '#FFFFFF', '#17212E', '#6B7785', 0],
    ['classic', '💙 أزرق', '#1479D3', '#0B4F95', '#F2F6FB', '#E4EEF9', '#FFFFFF', '#1B2633', '#6B7785', 0], ['mint', '🌿 نعناع', '#0E9F8C', '#07695E', '#EFFAF7', '#DDF4EE', '#FFFFFF', '#15302C', '#5E7A75', 0],
    ['sunset', '🌅 غروب', '#F2643B', '#D6336C', '#FFF5EF', '#FFE6DA', '#FFFFFF', '#3A1F1A', '#8A6A62', 0], ['lavender', '💜 لافندر', '#7C5CD6', '#4E3AA6', '#F6F2FF', '#EAE2FF', '#FFFFFF', '#261D3D', '#746A8C', 0],
    ['night', '🌙 ليل أزرق', '#1E88E5', '#0F4C8A', '#0D1726', '#20385A', '#172A44', '#EAF2FF', '#9DB2CE', 1], ['gold', '✨ فحمي ذهبي', '#B8903A', '#7A5D1B', '#141414', '#38332A', '#242424', '#F5EFE3', '#B5AC99', 1]];
  const SIZES = [[.75, 'صغير جدًا'], [.85, 'صغير'], [.93, 'صغير شوية'], [1, 'الأصلي'], [1.1, 'كبير شوية'], [1.2, 'كبير'], [1.35, 'كبير جدًا'], [1.5, 'أكبر حاجة']], MID = 3;
  const skin = () => SKINS.find(k => k[0] === ls('lk_skin')) || SKINS[0];
  const sizeI = () => { const x = parseInt(ls('lk_size'), 10); return x >= 0 && x < SIZES.length ? x : MID; };
  const on = () => !!token && !isCol() && !isRep() && !$('app').classList.contains('hidden');

  const css = document.createElement('style'), dyn = document.createElement('style'), drk = document.createElement('style');
  css.textContent = `
  .lk-gear { display: none; }
  @media screen {
    body.lk { zoom: var(--z, 1); }
    body.lk .shareb, body.lk #hOut { display: none; }
    body.lk .lk-gear { width: 44px; height: 44px; padding: 0; border-radius: 50%; background: rgba(255,255,255,.18); color: #fff; border: 1.5px solid rgba(255,255,255,.4); display: grid; place-items: center; flex: none; } .lk-gear svg { width: 24px; height: 24px; }
    body.lk .lk-gear:hover { background: rgba(255,255,255,.3); }
    body.lk .mbox, body.lk .odb, body.lk #crLog .crlogb { max-height: calc(92vh / var(--z, 1)) !important; }
    @media (max-width: 700px) { /* الموبايل: المقاسات الكبيرة ما تطلعش بره الشاشة */
      body.lk #instH { display: none; } body.lk .hbar .title { font-size: calc(13px / max(1, var(--z, 1))); } body.lk .hbar img { height: calc(32px / max(1, var(--z, 1))); } body.lk .lk-gear { width: calc(44px / max(1, var(--z, 1))); height: calc(44px / max(1, var(--z, 1))); }
      body.lk .tab { font-size: calc(clamp(10.5px, 3.1vw, 13px) / max(1, var(--z, 1)) * (1 + (max(1, var(--z, 1)) - 1) * .5)); }
      body.lk .clwrap { padding: 10px; } body.lk .clside, body.lk .cal { min-width: 0; width: 100%; flex: 1 1 100%; } body.lk .rcharts { grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); } body.lk .filters > *, body.lk .filters input, body.lk .filters select { max-width: 100%; min-width: 0; }
    }
    .lk-sh .st-sk { grid-template-columns: repeat(2, 1fr); } @media (min-width: 480px) { .lk-sh .st-sk { grid-template-columns: repeat(4, 1fr); } }
    .lk-sh .st-sk button { box-shadow: none; }
    .lk-dots { display: flex; justify-content: center; gap: 4px; direction: ltr; margin: 0 0 10px; } .lk-dots button { flex: 0 1 34px; min-width: 0; height: 34px; padding: 0; background: none; display: grid; place-items: center; }
    .lk-dots button::before { content: ''; width: 14px; height: 14px; border-radius: 50%; background: var(--line); border: 2px solid var(--muted); } .lk-dots button.on::before { width: 22px; height: 22px; background: var(--main); border-color: var(--main); }
  }
  @media screen and (min-width: 700px) { .rp-ov.lk-ov { align-items: center; } .rp-ov.lk-ov .rp-sh { border-radius: 24px; max-width: 520px; } }
  `;
  document.head.append(css, drk, dyn);

  // ---------- 🌙 الثيمات الغامقة: بنقرا ستايل الصفحة نفسه ونطلّع منه نسخة ليلية (أي تاب جديد بيدخل لوحده) ----------
  function hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255; const x = Math.max(r, g, b), n = Math.min(r, g, b), l = (x + n) / 2, d = x - n;
    if (!d) return [0, 0, l];
    const h = x === r ? (g - b) / d + (g < b ? 6 : 0) : x === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [Math.round(h * 60), l > .5 ? d / (2 - x - n) : d / (x + n), l];
  }
  const KEEP = ['74,54,0', '107,82,0', '33,56,0']; // كلام غامق على أصفر/أخضر فاقع: زي ما هو
  function swap(val, kind) {
    return val.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b|rgb\((\d+), ?(\d+), ?(\d+)\)|\bwhite\b/gi, (m, hx, r, g, b) => {
      if (/^white$/i.test(m)) hx = 'fff';
      if (hx) { if (hx.length === 3) hx = hx.replace(/./g, '$&$&'); r = parseInt(hx.slice(0, 2), 16); g = parseInt(hx.slice(2, 4), 16); b = parseInt(hx.slice(4), 16); }
      r = +r; g = +g; b = +b;
      const c = hsl(r, g, b), gray = Math.max(r, g, b) - Math.min(r, g, b) < 14;
      if (kind === 'text') {
        if (KEEP.includes([r, g, b].join()) || c[2] > .58) return m;
        return gray || c[1] < .3 ? (c[2] < .3 ? 'var(--text)' : 'var(--muted)') : 'hsl(' + c[0] + ',75%,75%)';
      }
      if (kind === 'line') return c[2] < .7 ? m : gray || c[1] < .45 ? 'var(--line)' : 'hsl(' + c[0] + ',35%,38%)';
      if (c[2] < .8) return m;
      if (c[2] > .995) return 'var(--sf)';
      return gray ? 'var(--sf2)' : 'hsl(' + c[0] + ',' + (c[2] > .9 ? '32%,21%' : '38%,28%') + ')';
    });
  }
  function cut(s, ch) { const out = []; let d = 0, a = ''; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if (c === ch && !d) { out.push(a); a = ''; } else a += c; } out.push(a); return out.map(x => x.trim()).filter(Boolean); }
  function decls(st) {
    return cut(st.cssText, ';').map(d => {
      const i = d.indexOf(':'), p = d.slice(0, i).trim(), v = d.slice(i + 1).trim();
      if (p.startsWith('--')) return '';
      if (/^background/.test(p)) return p + ':' + swap(v, 'bg');
      if (p === 'color') return p + ':' + swap(v, 'text');
      if (/^border/.test(p) && !/radius|spacing|collapse/.test(p)) return p + ':' + swap(v, 'line');
      return '';
    }).filter(Boolean).join(';');
  }
  function night(rules) {
    let out = '';
    for (const r of rules) {
      if (r.type === 4) { if (!/print/.test(r.conditionText)) { const x = night(r.cssRules); if (x) out += '@media ' + r.conditionText + '{' + x + '}\n'; } continue; }
      if (r.type !== 1) continue;
      const sel = cut(r.selectorText, ',').filter(s => !/^(:root|html|\*|body(\[[^\]]*\])?)$/.test(s) && !/(^|[^(])\.(rep|col)mode|#printArea|#login|login-card|\bimg\b|\.lk-|\.st-sk/.test(s));
      const d = sel.length ? decls(r.style) : '';
      if (d) out += sel.map(s => /^body\b/.test(s) ? 'body.lkdark' + s.slice(4) : /^\.ro-/.test(s) ? '.lkdark' + s : '.lkdark ' + s).join(',') + '{' + d + '}\n';
    }
    return out;
  }
  function nightCss() {
    let out = '';
    for (const s of document.styleSheets) {
      if ([css, dyn, drk].includes(s.ownerNode)) continue;
      try { out += night(s.cssRules); } catch (e) {} // الخطوط من جوجل: ما بتتقريش
    }
    return '@media screen {\n' + out + `
    .lkdark { color-scheme: dark; }
    .lkdark .btn.soft, .lkdark .rp-sh .btn.soft { background: var(--soft); color: var(--text); }
    .lkdark .rp-sh .btn.ghost { background: var(--sf2); color: var(--text); border-color: var(--line); }
    .lkdark [style*="color:#1F7A35"], .lkdark [style*="color:#1F9E3E"], .lkdark [style*="color: rgb(31, 122, 53)"] { color: #7EDC98 !important; }
    .lkdark [style*="color:#C25E00"], .lkdark [style*="color:#B45309"] { color: #FFB066 !important; } .lkdark [style*="color:#C62828"] { color: #FF9A9A !important; }
    .lkdark ::placeholder { color: var(--muted); }
    }`;
  }

  function apply() {
    const k = skin(), dark = !!k[9], z = SIZES[sizeI()][0], b = document.body, base = k[0] === 'base';
    b.classList.add('lk'); b.classList.toggle('lkdark', dark);
    window.lkZoom = z;
    const v = { '--main': k[2], '--main-2': k[3], '--bg': k[4], '--soft': k[5], '--sf': k[6], '--sf2': k[5], '--card': k[6], '--text': k[7], '--muted': k[8], '--navy': dark ? k[7] : k[3],
      '--line': dark ? 'rgba(255,255,255,.16)' : '#E3E8F0', '--acc': k[2], '--acc-2': k[2], '--acc-soft': k[5], '--acc-ring': k[2] + '33' };
    if (dark) { v['--red'] = '#FF7B7B'; v['--green'] = '#4CC776'; }
    // ‎.lk.lk.lk علشان يغلب لون كل تاب (body[data-tab=…])
    dyn.textContent = '@media screen { body.lk { --z: ' + z + '; }' + (base ? '' : ' body.lk.lk.lk {' + Object.keys(v).map(n => n + ':' + v[n]).join(';') + '; background: var(--bg); color: var(--text); }' +
      ' body.lk header { background: linear-gradient(115deg, ' + k[3] + ', ' + k[2] + '); box-shadow: 0 8px 22px rgba(0,0,0,.18); }' +
      ' #app .tabs .tab.on { background: linear-gradient(135deg, ' + k[2] + ', ' + k[3] + ') !important; box-shadow: 0 6px 16px ' + k[2] + '55; }' +
      ' body.lk .rhero, body.lk #toast { background: linear-gradient(135deg, ' + k[2] + ', ' + k[3] + '); }') + ' }';
    drk.textContent = dark ? nightCss() : '';
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = k[2];
    if (typeof fitSoon === 'function') fitSoon();
    window.dispatchEvent(new Event('resize')); // مساعد مدقق بيظبط طوله
  }

  const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-2.88 1.2V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-2.9-1.2l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0-1.2-2.88H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.2-2.9l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 2.88-1.2V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 2.9 1.2l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0 1.2 2.88H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></svg>';
  const gear = document.createElement('button'); gear.type = 'button'; gear.className = 'lk-gear'; gear.id = 'lkGear'; gear.title = 'الضبط'; gear.setAttribute('aria-label', 'الضبط'); gear.innerHTML = GEAR;
  gear.onclick = () => settings();
  document.querySelector('header .hbar').appendChild(gear);

  let sh = null;
  const close = () => { if (sh) { sh.remove(); sh = null; } };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  function sheet(html) {
    close();
    sh = document.createElement('div'); sh.className = 'rp-ov lk-ov'; sh.style.zIndex = 65; sh.innerHTML = '<div class="rp-sh lk-sh">' + html + '</div>';
    sh.onclick = e => { if (e.target === sh || e.target.closest('[data-x]')) close(); };
    document.body.appendChild(sh); return sh;
  }
  const row = (id, ic, l, sub) => '<button class="st-r" type="button" id="' + id + '"><span>' + ic + '</span><span class="l">' + l + (sub ? '<small>' + sub + '</small>' : '') + '</span></button>';
  function settings() {
    const inst = !$('instH').classList.contains('hidden');
    const el = sheet('<h3 style="text-align:center">⚙️ الضبط</h3><div class="st-n">' + esc(me) + '</div><div class="st-h">' + esc(myRole || '') + '</div>' +
      '<div class="st-r"><span>🔠</span><span class="l">حجم الشاشة<small>8 درجات · الكتابة والزراير والجداول</small></span></div>' +
      '<div class="st-z"><button type="button" data-z="1" style="font-size:25px" aria-label="كبّر" dir="ltr">أ+</button><span id="lkZ"></span><button type="button" data-z="-1" style="font-size:16px" aria-label="صغّر" dir="ltr">أ-</button></div>' +
      '<div class="lk-dots">' + SIZES.map((s, i) => '<button type="button" data-i="' + i + '" aria-label="' + s[1] + '"></button>').join('') + '</div>' +
      '<div class="st-r"><span>🎨</span><span class="l">الثيم</span></div><div class="st-sk">' + SKINS.map(k => '<button type="button" data-sk="' + k[0] + '" style="background:' + k[4] + ';color:' + k[7] + '"><b style="background:linear-gradient(135deg,' + k[2] + ',' + k[3] + ')"></b>' + k[1] + '</button>').join('') + '</div>' +
      row('lkReset', '↺', 'رجّع الشكل الأصلي', 'الحجم والثيم زي الأول') + row('lkShare', '🔗', 'مشاركة التطبيق', 'اللينك وصورة QR') + (inst ? row('lkInst', '📲', 'حمّل التطبيق على الجهاز') : '') +
      row('lkOut', '🚪', '<span style="color:var(--red)">خروج</span>') + '<button class="btn ghost" data-x type="button" style="margin-top:10px">قفل</button>');
    const paint = () => {
      const i = sizeI(); el.querySelector('#lkZ').textContent = SIZES[i][1] + ' (' + (i + 1) + ' من ' + SIZES.length + ')';
      el.querySelectorAll('[data-sk]').forEach(b => b.classList.toggle('on', b.dataset.sk === skin()[0])); el.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
    };
    const size = i => { ls('lk_size', String(Math.max(0, Math.min(SIZES.length - 1, i)))); apply(); paint(); };
    paint();
    el.addEventListener('click', e => {
      const k = e.target.closest('[data-sk]'), z = e.target.closest('[data-z]'), i = e.target.closest('[data-i]');
      if (k) { ls('lk_skin', k.dataset.sk); apply(); paint(); }
      if (z) size(sizeI() + Number(z.dataset.z));
      if (i) size(Number(i.dataset.i));
    });
    const go = (id, f) => { const b = el.querySelector('#' + id); if (b) b.onclick = f; };
    go('lkReset', () => { ls('lk_skin', null); ls('lk_size', null); apply(); paint(); });
    go('lkShare', () => { close(); shareApp(); }); go('lkInst', () => { close(); install(); });
    go('lkOut', () => {
      const a = sheet('<h3>تخرج من حسابك؟</h3><p style="line-height:1.8;font-weight:600">هتحتاج تدخل بكلمة السر تاني. الحجم والثيم هيفضلوا محفوظين على الجهاز.</p><button class="btn" id="lkYes" type="button">خروج</button><button class="btn ghost" data-x type="button">رجوع</button>');
      a.querySelector('#lkYes').onclick = () => logout();
    });
  }
  window.lkStart = () => { if (on()) apply(); };
  window.lkStart(); // لو الدخول محفوظ
})();
