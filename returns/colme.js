// ===== 💰 إعدادات المحصّل (24/12/2026): حجم الشاشة (7 درجات) · ثيمات · صورة وترحيب · كيبورد أرقام · الدخول بالبصمة =====
// للدور «محصل» بس (body.colmode). كل الإعدادات بتتحفظ على الموبايل: col_skin / col_size / col_pad / col_bio.
// السيرفر: CollectorMe.gs (colMe / colPhoto على النشر الأساسي ekotb55 · colBioOn / colBioLogin / colBioOff / colBioList على API)
// بيستخدم من index.html: api / esc / toast / msg / $ / me / token / logout / install / shareApp / isCol / money / sn
// ومن collect.js: CR / crFormDraw / crConfDraw / crUsers / crTot / crDraw   ومن التحصيل: colStores / colShown / colDrawCards
(function () {
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; };
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; };
  const colOn = () => typeof isCol === 'function' && isCol() && document.body.classList.contains('colmode');

  const css = document.createElement('style');
  css.textContent = `
  body.colmode { zoom: var(--z, 1); }
  body.colmode header #me, body.colmode header > .hbar > .btn.ghost, body.colmode header #instH { display: none !important; }
  body.colmode header .hbar { flex-wrap: nowrap; gap: 10px; padding: 8px 12px; } body.colmode header .hbar img { height: 36px; }
  body.colmode header .title { font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cm-gear { width: 46px; height: 46px; padding: 0; border-radius: 50%; background: var(--soft); color: var(--main-2); display: grid; place-items: center; overflow: hidden; flex: none; border: 2px solid var(--line); font-size: 18px; font-weight: 800; }
  .cm-gear img { width: 100%; height: 100%; object-fit: cover; } .cm-gear svg { width: 24px; height: 24px; }
  /* 👋 الترحيب */
  .cmhi { display: flex; align-items: center; gap: 14px; background: linear-gradient(135deg, var(--main), var(--main-2)); color: #fff; border-radius: 22px; padding: 14px 16px; margin-bottom: 12px; box-shadow: var(--shadow); }
  .cmhi .av { width: 64px; height: 64px; border-radius: 50%; flex: none; background: rgba(255,255,255,.22); border: 2.5px solid rgba(255,255,255,.7); display: grid; place-items: center; font-size: 28px; font-weight: 800; overflow: hidden; padding: 0; color: #fff; }
  .cmhi .av img { width: 100%; height: 100%; object-fit: cover; }
  .cmhi .tx { flex: 1; min-width: 0; } .cmhi .g { font-size: 19px; font-weight: 800; line-height: 1.4; } .cmhi .d { font-size: 13px; opacity: .88; font-weight: 600; }
  .cmhi .ch { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 7px; } .cmhi .ch span { background: rgba(255,255,255,.2); border-radius: 20px; padding: 3px 11px; font-size: 13px; font-weight: 700; white-space: nowrap; }
  /* 📐 الترتيب على التطبيق: البحث فوق ← الفروع ← النتيجة (بتتفتح وتتقفل) ← التحصيلات النهارده تحت خالص */
  body.colmode #colSec > .clsearch { width: 100%; margin: 0 0 12px; background: var(--card); box-shadow: var(--shadow); }
  body.colmode .clwrap.cmshut { display: none !important; }
  .cmcalt { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 10px; background: var(--card); color: var(--navy); border: 2px solid var(--line); border-radius: 18px; padding: 14px 16px; margin: 16px 0 10px; font-size: 16px; box-shadow: var(--shadow); text-align: right; }
  .cmcalt b { color: var(--main-2); font-size: 14px; white-space: nowrap; } .cmcalt.open { border-color: var(--main); }
  body.colmode #crBox { margin-top: 14px; }
  /* 🔢 كيبورد الأرقام */
  .cmamt { display: block; width: 100%; text-align: center; font-size: 34px !important; font-weight: 800; letter-spacing: .5px; color: var(--navy); background: var(--soft) !important; border: 2px solid var(--line) !important; border-radius: 16px !important; padding: 10px !important; caret-color: transparent; }
  .cmpad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 10px 0 12px; direction: ltr; }
  .cmpad button { height: 58px; font-size: 26px; font-weight: 800; border-radius: 16px; background: var(--card); color: var(--text); border: 1.5px solid var(--line); box-shadow: 0 2px 0 var(--line); padding: 0; }
  .cmpad button:active { transform: translateY(2px); box-shadow: none; } .cmpad button.k2 { font-size: 20px; background: var(--soft); color: var(--main-2); }
  /* 🔒 قفل البصمة + زرار الدخول */
  .cmlock { position: fixed; inset: 0; z-index: 70; background: linear-gradient(160deg, var(--main), var(--main-2)); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 24px; text-align: center; }
  .cmlock .av { width: 108px; height: 108px; border-radius: 50%; background: rgba(255,255,255,.2); border: 3px solid rgba(255,255,255,.75); display: grid; place-items: center; font-size: 46px; font-weight: 800; overflow: hidden; } .cmlock .av img { width: 100%; height: 100%; object-fit: cover; }
  .cmlock h2 { margin: 0; font-size: 24px; } .cmlock p { margin: 0; opacity: .9; font-weight: 600; }
  .cmfp { width: 96px; height: 96px; border-radius: 50%; background: #fff; color: var(--main-2); display: grid; place-items: center; padding: 0; box-shadow: 0 10px 30px rgba(0,0,0,.2); } .cmfp svg { width: 56px; height: 56px; }
  .cmlock .lnk { background: none; color: #fff; text-decoration: underline; font-weight: 700; opacity: .9; }
  .cmbio { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; margin: 4px 0 12px; padding: 12px; background: var(--soft); color: var(--main-2); border: 2px solid var(--main); border-radius: 14px; font-size: 16px; }
  .cmbio .av { width: 38px; height: 38px; border-radius: 50%; overflow: hidden; background: var(--main); color: #fff; display: grid; place-items: center; font-weight: 800; flex: none; } .cmbio .av img { width: 100%; height: 100%; object-fit: cover; }
  .cm-tg { width: 52px; height: 30px; border-radius: 30px; background: #C9D3E0; position: relative; flex: none; transition: .2s; } .cm-tg::after { content: ''; position: absolute; top: 3px; right: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: .2s; }
  .cm-tg.on { background: var(--green); } .cm-tg.on::after { right: 25px; }
  .crbio { font-size: 12.5px; color: #1F7A35; font-weight: 700; margin-top: 3px; } .crbio button { padding: 2px 10px; font-size: 12px; margin-inline-start: 6px; }
  /* 🌙 الثيمات الغامقة */
  body.colmode.cmdark { --card: var(--sf); }
  body.colmode.cmdark header, body.colmode.cmdark .clwrap, body.colmode.cmdark .clc, body.colmode.cmdark .stat, body.colmode.cmdark .empty, body.colmode.cmdark .mbox,
  body.colmode.cmdark .crp, body.colmode.cmdark .btn.ghost, body.colmode.cmdark input, body.colmode.cmdark select, body.colmode.cmdark .clsearch input { background: var(--sf) !important; color: var(--text); border-color: var(--line); }
  body.colmode.cmdark .clsearch, body.colmode.cmdark .cal .d, body.colmode.cmdark .crhn, body.colmode.cmdark .clsearch .clq button { background: var(--soft); color: var(--text); }
  body.colmode.cmdark .cal .d.saved { background: #E03131; color: #fff; } body.colmode.cmdark .cal .d.part { background: #7A2E2E; color: #FFD8D8; }
  body.colmode.cmdark .cldebt { background: #1C2C48; border-color: #34507F; color: #BFD3FB; } body.colmode.cmdark .crw, body.colmode.cmdark .clnight.bad, body.colmode.cmdark .cldebt.bad { background: #3A2A14; border-color: #7A5420; color: #FFD29A; }
  body.colmode.cmdark .clnight.ok { background: #16321F; border-color: #2E6B40; color: #8EE0A6; } body.colmode.cmdark .crr.wait { background: #33291A; }
  body.colmode.cmdark .clc.ctot { background: var(--soft) !important; } body.colmode.cmdark .crt { color: #7EDC98; }
  body.colmode.cmdark .btn.soft, body.colmode.cmdark .cmpad button.k2, body.colmode.cmdark .cal .ch button, body.colmode.cmdark .clc summary, body.colmode.cmdark .crhd summary, body.colmode.cmdark .cm-gear, body.colmode.cmdark .cmcalt b { color: var(--text); }
  body.colmode.cmdark .chip.c-bad { background: #4A1F22; color: #FFB4B4; } body.colmode.cmdark .chip.c-ok { background: #173A25; color: #8EE0A6; }
  `;
  document.head.appendChild(css);

  // ---------- 🎨 الثيمات (الأول = شكل «إدارة أبو سمرة» البرتقالي، والباقي زي المندوب والتطبيق المجمع) ----------
  // [id, الاسم, الأساسي, الغامق, الخلفية, الناعم, السطح, الكلام, الكلام الخفيف, ليلي]
  const SKINS = [['orange', '🧡 أبو سمرة', '#D9480F', '#B23A0A', '#F6F7FB', '#FFF1EA', '#FFFFFF', '#17212E', '#6B7785', 0],
    ['classic', '💙 مدقق الأزرق', '#1479D3', '#0B4F95', '#F2F6FB', '#E4EEF9', '#FFFFFF', '#1B2633', '#6B7785', 0], ['mint', '🌿 نعناع', '#0E9F8C', '#07695E', '#EFFAF7', '#DDF4EE', '#FFFFFF', '#15302C', '#5E7A75', 0],
    ['sunset', '🌅 غروب', '#F2643B', '#D6336C', '#FFF5EF', '#FFE6DA', '#FFFFFF', '#3A1F1A', '#8A6A62', 0], ['lavender', '💜 لافندر', '#7C5CD6', '#4E3AA6', '#F6F2FF', '#EAE2FF', '#FFFFFF', '#261D3D', '#746A8C', 0],
    ['night', '🌙 ليل أزرق', '#1E88E5', '#0A2A4F', '#0D1726', '#20385A', '#172A44', '#EAF2FF', '#8FA6C4', 1], ['gold', '✨ فحمي ذهبي', '#C9A24A', '#8A6A1F', '#141414', '#38332A', '#242424', '#F5EFE3', '#A89F8C', 1]];
  // 📏 7 درجات لحجم الشاشة كلها
  const SIZES = [[.8, 'صغير جدًا'], [.88, 'صغير'], [.94, 'صغير شوية'], [1, 'وسط'], [1.08, 'كبير شوية'], [1.18, 'كبير'], [1.3, 'كبير جدًا']];
  const skinId = () => SKINS.some(k => k[0] === ls('col_skin')) ? ls('col_skin') : 'orange';
  const sizeI = () => { const x = parseInt(ls('col_size'), 10); return x >= 0 && x < SIZES.length ? x : 3; };
  const padOn = () => ls('col_pad') !== '0';
  function applyLook() {
    const k = SKINS.find(x => x[0] === skinId()), b = document.body.style, dark = !!k[9];
    const v = { '--main': k[2], '--main-2': k[3], '--bg': k[4], '--soft': k[5], '--sf': k[6], '--card': k[6], '--text': k[7], '--muted': k[8], '--navy': dark ? k[7] : k[3],
      '--line': dark ? 'rgba(255,255,255,.16)' : '#E3E8F0', '--acc-soft': k[5], '--z': SIZES[sizeI()][0] };
    Object.keys(v).forEach(n => b.setProperty(n, v[n]));
    if (dark) { b.setProperty('--red', '#FF7B7B'); b.setProperty('--green', '#4CC776'); } else { b.removeProperty('--red'); b.removeProperty('--green'); }
    document.body.classList.toggle('cmdark', dark);
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = k[2];
  }
  function clearLook() { ['--main', '--main-2', '--bg', '--soft', '--sf', '--card', '--text', '--muted', '--navy', '--line', '--acc-soft', '--z', '--red', '--green'].forEach(n => document.body.style.removeProperty(n)); document.body.classList.remove('cmdark'); }

  // ---------- 📷 الصورة (على السيرفر الأساسي، علشان فولدر الصور في درايف ekotb55) ----------
  const MAIN = 'https://script.google.com/macros/s/AKfycbxUjxuVtROKO7MrxHtmBfzOxsjgwgfvWMVodCHxUdxuFszmgTyWMQFavjt82iJ8U0s/exec';
  async function mapi(action, data) {
    let j;
    try { const r = await fetch(MAIN + '?action=' + action, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ token }, data || {})) }); j = await r.json(); }
    catch (e) { throw new Error('النت فصل أو السيرفر ما ردّش - حاول تاني'); }
    if (!j.ok) throw new Error(j.error || 'حصلت مشكلة');
    return j;
  }
  const phK = n => 'col_ph_' + (n || me);
  const phOf = n => { try { return JSON.parse(ls(phK(n)) || 'null'); } catch (e) { return null; } };
  let ph = null, acc = false; // acc = السيرفر بيدعم الصورة
  async function loadMe() {
    ph = phOf();
    try {
      const j = await mapi('colMe', { have: ph ? ph.id : '' });
      acc = true;
      if (!j.photo) { ph = null; ls(phK(), null); } else if (j.image) { ph = { id: j.photo, img: 'data:image/jpeg;base64,' + j.image }; ls(phK(), JSON.stringify(ph)); }
    } catch (e) { acc = false; }
    paintAv();
  }
  const first = n => String(n || '').trim().split(/\s+/)[0] || '';
  const avHtml = (p, n) => p && p.img ? '<img src="' + esc(p.img) + '" alt="">' : esc(String(n || '؟').trim().charAt(0) || '؟');
  function paintAv() {
    gear.innerHTML = ph && ph.img ? '<img src="' + esc(ph.img) + '" alt="">' : GEAR;
    document.querySelectorAll('.cmav').forEach(a => { a.innerHTML = avHtml(ph, me) + (a.classList.contains('st-av') && acc ? '<i>📷</i>' : ''); });
  }

  // ---------- 👋 الترحيب ----------
  const hi = document.createElement('div'); hi.id = 'cmHi'; hi.className = 'cmhi';
  function greet() { const h = new Date().getHours(); return h >= 4 && h < 12 ? 'صباح الخير' : h >= 12 && h < 17 ? 'نهارك سعيد' : 'مساء الخير'; }
  function hello() {
    if (!colOn()) return;
    const chips = [];
    try {
      if (typeof CR !== 'undefined' && CR) {
        const mine = (CR.hands || []).find(x => x.me);
        chips.push('👛 معاك دلوقتي ' + money(mine ? mine.amount : 0) + ' ج');
        if (CR.paid && typeof crTot === 'function' && typeof colShown === 'function') {
          const r = crTot(colShown());
          if (!r.wait && (r.ok + r.mid + r.bad)) chips.push(r.bad + r.mid ? '🏪 فاضل ' + (r.bad + r.mid) + ' فرع' : '✅ كل الفروع خلصت');
        }
      }
    } catch (e) {}
    const d = new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
    hi.innerHTML = '<button class="av cmav" type="button" aria-label="الإعدادات">' + avHtml(ph, me) + '</button><div class="tx"><div class="g">' + greet() + ' يا ' + esc(first(me)) + ' 👋</div><div class="d">' + esc(d) + '</div>' +
      (chips.length ? '<div class="ch">' + chips.map(c => '<span>' + esc(c) + '</span>').join('') + '</div>' : '') + '</div>';
    hi.querySelector('.av').onclick = () => settings();
  }

  // ---------- ⚙️ الإعدادات ----------
  const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-2.88 1.2V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-2.9-1.2l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0-1.2-2.88H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.2-2.9l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 2.88-1.2V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 2.9 1.2l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0 1.2 2.88H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></svg>';
  const FP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 11v3.5c0 2.2-.7 4.2-1.9 5.8"/><path d="M8.5 8.6A4.5 4.5 0 0 1 16.5 11v2.5c0 1.7-.3 3.3-.9 4.8"/><path d="M5.6 7.2A7.5 7.5 0 0 1 19.5 11v1.5"/><path d="M7.5 11c0-.5.1-1 .2-1.4M7.5 13.5v1c0 1.6-.4 3.1-1.1 4.4"/><path d="M4.6 15.5c.3-1 .4-2 .4-3v-1.5c0-1 .2-2 .6-2.9"/><path d="M19.4 16c-.2 1.2-.5 2.3-1 3.3"/><path d="M12.7 4.1A7.5 7.5 0 0 0 7 5.4"/></svg>';
  const gear = document.createElement('button'); gear.className = 'cm-gear'; gear.type = 'button'; gear.title = 'الإعدادات'; gear.setAttribute('aria-label', 'الإعدادات'); gear.innerHTML = GEAR;
  gear.onclick = () => settings();

  let sh = null, shRes = null;
  function shClose(v) { if (sh) { sh.remove(); sh = null; const f = shRes; shRes = null; if (f) f(v === undefined ? null : v); } }
  function sheet(html, wire) {
    shClose();
    return new Promise(res => {
      shRes = res; sh = document.createElement('div'); sh.className = 'rp-ov'; sh.style.zIndex = 65; sh.innerHTML = '<div class="rp-sh">' + html + '</div>';
      sh.onclick = e => { if (e.target === sh) return shClose(); const b = e.target.closest('[data-v]'); if (b) shClose(b.dataset.v); };
      document.body.appendChild(sh); if (wire) wire(sh);
    });
  }
  const ask = (t, b, ok, red) => sheet('<h3>' + esc(t) + '</h3><p style="line-height:1.8;font-weight:600">' + esc(b) + '</p><button class="btn' + (red ? '' : ' green') + '" data-v="1">' + esc(ok) + '</button><button class="btn ghost" data-v="">رجوع</button>').then(v => v === '1');
  const row = (id, ic, l, sub, end) => '<button class="st-r" type="button" id="' + id + '"><span>' + ic + '</span><span class="l">' + l + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (end || '') + '</button>';

  async function settings() {
    const inst = $('instH') && !$('instH').classList.contains('hidden'), bioOk = await bioAvail(), bio = bioGet();
    const v = await sheet('<button class="st-av cmav" id="stAv" type="button" aria-label="صورتك"></button><div class="st-n">' + esc(me) + '</div><div class="st-h">💰 محصّل' + (acc ? ' · دوس على الصورة تغيّرها' : '') + '</div>' +
      '<div class="st-r"><span>🎨</span><span class="l">الثيم</span></div><div class="st-sk">' + SKINS.map(k => '<button type="button" data-sk="' + k[0] + '" style="background:' + k[4] + ';color:' + k[7] + '"><b style="background:linear-gradient(135deg,' + k[2] + ',' + k[3] + ')"></b>' + k[1] + '</button>').join('') + '</div>' +
      '<div class="st-r"><span>🔠</span><span class="l">حجم الشاشة<small>7 درجات · الكتابة والزراير كلها</small></span></div><div class="st-z"><button type="button" data-z="1" style="font-size:25px" aria-label="كبّر" dir="ltr">أ+</button><span id="stZ"></span><button type="button" data-z="-1" style="font-size:16px" aria-label="صغّر" dir="ltr">أ-</button></div>' +
      row('stPad', '🔢', 'كيبورد الأرقام بتاع التطبيق', 'لكتابة مبلغ التحصيل بدل كيبورد الموبايل', '<span class="cm-tg' + (padOn() ? ' on' : '') + '" id="tgPad"></span>') +
      (bioOk ? row('stBio', '👆', 'الدخول بالبصمة', bio ? 'متفعّلة على الموبايل ده' : 'تفتح التطبيق بصباعك بدل كلمة السر', '<span class="cm-tg' + (bio ? ' on' : '') + '"></span>') : '') +
      row('stShare', '🔗', 'مشاركة التطبيق', 'اللينك وصورة QR') + (inst ? row('stInst', '📲', 'حمّل التطبيق على الموبايل') : '') +
      row('stOut', '🚪', '<span style="color:var(--red)">خروج</span>') +
      '<button class="btn ghost" data-v="" style="margin-top:10px">قفل</button>', el => {
      const paint = () => { el.querySelectorAll('[data-sk]').forEach(b => b.classList.toggle('on', b.dataset.sk === skinId())); el.querySelector('#stZ').textContent = SIZES[sizeI()][1] + ' (' + (sizeI() + 1) + ' من 7)'; };
      paint(); paintAv();
      el.addEventListener('click', e => {
        const k = e.target.closest('[data-sk]'), z = e.target.closest('[data-z]');
        if (k) { ls('col_skin', k.dataset.sk); applyLook(); paint(); }
        if (z) { ls('col_size', String(Math.max(0, Math.min(SIZES.length - 1, sizeI() + Number(z.dataset.z))))); applyLook(); paint(); }
      });
      el.querySelector('#stPad').onclick = () => { ls('col_pad', padOn() ? '0' : '1'); el.querySelector('#tgPad').classList.toggle('on', padOn()); };
      const go = (id, val) => { const b = el.querySelector('#' + id); if (b) b.onclick = () => shClose(val); };
      go('stShare', 'share'); go('stInst', 'inst'); go('stOut', 'out'); go('stBio', 'bio'); if (acc) go('stAv', 'photo');
    });
    if (v === 'share') return shareApp();
    if (v === 'inst') return install();
    if (v === 'photo') return photo();
    if (v === 'bio') return bio ? bioOff() : bioOn();
    if (v === 'out' && await ask('تخرج من حسابك؟', bioGet() ? 'تقدر تدخل تاني بالبصمة.' : 'هتحتاج تدخل بكلمة السر تاني.', 'خروج', true)) logout();
  }
  async function photo() {
    const v = await sheet('<h3 style="text-align:center">صورتك</h3><button class="btn" data-v="cam">📷 صوّر نفسك</button><button class="btn soft" data-v="gal">🖼️ صورة من المعرض</button>' + (ph ? '<button class="btn ghost" data-v="del" style="color:var(--red)">شيل الصورة</button>' : '') + '<button class="btn ghost" data-v="">رجوع</button>');
    if (!v) return;
    if (v === 'del') { try { await mapi('colPhoto', { image: '' }); ph = null; ls(phK(), null); paintAv(); hello(); toast('الصورة اتشالت'); } catch (e) { toast(msg(e)); } return; }
    const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; if (v === 'cam') f.setAttribute('capture', 'user');
    f.onchange = async () => {
      if (!f.files[0]) return;
      toast('بيرفع الصورة…');
      try {
        const u = URL.createObjectURL(f.files[0]);
        const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('الصورة مش واضحة - اختار صورة تانية')); i.src = u; });
        const m = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 360;
        c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 360, 360); URL.revokeObjectURL(u);
        const d = c.toDataURL('image/jpeg', .82), j = await mapi('colPhoto', { image: d.split(',')[1] });
        ph = { id: j.photo, img: d }; ls(phK(), JSON.stringify(ph)); paintAv(); hello(); toast('الصورة اتحفظت ✓');
      } catch (e) { toast(msg(e)); }
    };
    f.click();
  }

  // ---------- 👆 البصمة: بتتأكد على الموبايل نفسه (WebAuthn)، والسيرفر بيدّي الموبايل مفتاح دخول ----------
  const b64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const rnd = n => crypto.getRandomValues(new Uint8Array(n));
  function bioGet() { try { const b = JSON.parse(ls('col_bio') || 'null'); return b && b.cred && b.id && b.key && b.email ? b : null; } catch (e) { return null; } }
  let bioOkC = null;
  async function bioAvail() {
    if (bioOkC !== null) return bioOkC;
    try { bioOkC = !!(window.PublicKeyCredential && window.isSecureContext && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { bioOkC = false; }
    return bioOkC;
  }
  async function fpCheck(cred) {
    const a = await navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: unb64(cred), transports: ['internal'] }], userVerification: 'required', timeout: 60000 } });
    if (!a) throw new Error('البصمة ما اتأكدتش');
  }
  const fpErr = e => e && (e.name === 'NotAllowedError' || e.name === 'AbortError') ? 'البصمة اتلغت أو الوقت خلص - جرّب تاني' : msg(e);
  async function bioOn() {
    if (!(await bioAvail())) return toast('الموبايل ده مفيهوش بصمة أو قفل شاشة');
    try {
      const c = await navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: 'إدارة أبو سمرة' }, user: { id: rnd(16), name: String(me), displayName: String(me) },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none' } });
      if (!c) throw new Error('البصمة ما اتسجلتش');
      const old = bioGet(), dev = (navigator.userAgentData && navigator.userAgentData.platform) || (/Android/i.test(navigator.userAgent) ? 'أندرويد' : /iPhone|iPad/i.test(navigator.userAgent) ? 'آيفون' : 'كمبيوتر');
      const j = await api('colBioOn', { dev: dev, old: old ? old.id : '' });
      ls('col_bio', JSON.stringify({ cred: b64(c.rawId), id: j.id, key: j.key, email: j.email, name: me }));
      ss('col_unlocked', '1');
      toast('👆 الدخول بالبصمة اتفعّل ✓');
    } catch (e) { toast(fpErr(e)); }
  }
  async function bioOff() {
    const b = bioGet(); if (!b) return;
    if (!(await ask('تلغي الدخول بالبصمة؟', 'هتدخل بكلمة السر بعد كده على الموبايل ده.', 'إلغاء البصمة', true))) return;
    try { await api('colBioOff', { id: b.id }); } catch (e) {}
    ls('col_bio', null); toast('البصمة اتلغت');
  }
  // أول دخول بكلمة السر على موبايل فيه بصمة: نسأل مرة واحدة
  async function bioOffer() {
    if (bioGet() || ls('col_bio_ask') === me || !(await bioAvail())) return;
    ls('col_bio_ask', me);
    if (await ask('👆 تدخل بالبصمة المرة الجاية؟', 'تفتح التطبيق بصباعك من غير ما تكتب كلمة السر. تقدر تلغيها في أي وقت من ⚙️ الإعدادات.', 'فعّل البصمة')) bioOn();
  }
  // الدخول بالبصمة من شاشة الدخول (الجلسة خلصت أو عمل خروج)
  async function bioLogin(btn) {
    const b = bioGet(); if (!b) return;
    if (btn) btn.disabled = true;
    try {
      await fpCheck(b.cred);
      const j = await api('colBioLogin', { email: b.email, id: b.id, key: b.key });
      token = j.token; me = j.name; myRole = j.role || '';
      try { localStorage.setItem('retd', JSON.stringify({ token, me, role: myRole })); } catch (e) {}
      ss('col_unlocked', '1');
      const box = document.getElementById('cmBioL'); if (box) box.remove();
      start();
    } catch (e) {
      const t = fpErr(e);
      if (/اتلغت من الإدارة|كلمة السر اتغيرت|موقوف/.test(t)) { ls('col_bio', null); const box = document.getElementById('cmBioL'); if (box) box.remove(); }
      $('lErr').textContent = t;
    }
    if (btn) btn.disabled = false;
  }
  async function loginBtn() {
    const b = bioGet(); if (!b || token || !(await bioAvail()) || document.getElementById('cmBioL')) return;
    const p = phOf(b.name), x = document.createElement('button'); x.id = 'cmBioL'; x.type = 'button'; x.className = 'cmbio';
    x.innerHTML = '<span class="av">' + avHtml(p, b.name) + '</span><span>👆 ادخل بالبصمة — ' + esc(first(b.name)) + '</span>';
    x.onclick = () => bioLogin(x);
    const card = document.querySelector('#login .login-card'), h = card && card.querySelector('h2'); if (h) h.after(x);
    if (!ss('col_auto_fp')) { ss('col_auto_fp', '1'); bioLogin(x); } // أول ما يفتح: البصمة بتطلب لوحدها مرة
  }
  // 🔒 قفل الفتح: الجلسة لسه شغالة بس البصمة متفعّلة ← لازم البصمة كل ما التطبيق يتفتح
  function lock() {
    const b = bioGet(); if (!b || ss('col_unlocked') || document.querySelector('.cmlock')) return;
    const o = document.createElement('div'); o.className = 'cmlock';
    o.innerHTML = '<div class="av">' + avHtml(phOf(b.name) || ph, me) + '</div><h2>' + greet() + ' يا ' + esc(first(me)) + ' 👋</h2><p>افتح بالبصمة</p>' +
      '<button class="cmfp" type="button" aria-label="افتح بالبصمة">' + FP + '</button><div class="err" style="color:#fff"></div><button class="lnk" type="button">ادخل بكلمة السر</button>';
    const go = async () => {
      const e = o.querySelector('.err'); e.textContent = '';
      try { await fpCheck(b.cred); ss('col_unlocked', '1'); o.remove(); } catch (x) { e.textContent = fpErr(x); }
    };
    o.querySelector('.cmfp').onclick = go;
    o.querySelector('.lnk').onclick = () => logout();
    document.body.appendChild(o); go();
  }

  // ---------- 🔢 كيبورد الأرقام (في خانة مبلغ التحصيل) ----------
  const fmt = s => { const [a, d] = String(s).split('.'); return (a ? Number(a).toLocaleString('en-US') : '0') + (d !== undefined ? '.' + d : ''); };
  function pad(inp) {
    if (!inp || inp.dataset.cm) return;
    inp.dataset.cm = '1';
    let raw = String(crNum(inp.value) > 0 ? crNum(inp.value) : '');
    inp.readOnly = true; inp.setAttribute('inputmode', 'none'); inp.classList.add('cmamt');
    const show = () => { inp.value = raw ? fmt(raw) : ''; inp.placeholder = '0'; };
    const k = document.createElement('div'); k.className = 'cmpad';
    k.innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map(x => '<button type="button" data-k="' + x + '"' + (x === '⌫' || x === '.' ? ' class="k2"' : '') + '>' + x + '</button>').join('') +
      '<button type="button" data-k="000" class="k2" style="grid-column:span 2">000</button><button type="button" data-k="C" class="k2">مسح</button>';
    k.addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if (!b) return;
      const x = b.dataset.k;
      if (x === '⌫') raw = raw.slice(0, -1);
      else if (x === 'C') raw = '';
      else if (x === '.') { if (raw.indexOf('.') === -1) raw = (raw || '0') + '.'; }
      else {
        const add = (raw === '0' ? '' : raw) + x, dd = add.split('.')[1];
        if ((dd && dd.length > 2) || add.replace('.', '').length > 9) return;
        if (x === '000' && !raw) return;
        raw = add;
      }
      try { navigator.vibrate && navigator.vibrate(12); } catch (z) {}
      show();
    });
    (inp.closest('label') || inp).after(k);
    show();
  }
  function hookCr() {
    if (typeof crFormDraw === 'function' && !crFormDraw.cm) {
      const f0 = crFormDraw;
      window.crFormDraw = function () { const r = f0.apply(this, arguments); if (colOn() && padOn()) pad(document.getElementById('crA')); return r; };
      window.crFormDraw.cm = 1;
    }
    if (typeof crDraw === 'function' && !crDraw.cm) { const d0 = crDraw; window.crDraw = function () { const r = d0.apply(this, arguments); hello(); return r; }; window.crDraw.cm = 1; }
    if (typeof colDrawCards === 'function' && !colDrawCards.cm) { const c0 = colDrawCards; window.colDrawCards = function () { const r = c0.apply(this, arguments); hello(); return r; }; window.colDrawCards.cm = 1; }
    // ⚙️ مين يأكد (للمدير ومدير المخزن): مين عنده بصمة + إلغاءها
    if (typeof crConf === 'function' && !crConf.cm) {
      const k0 = crConf;
      window.crConf = async function () { await k0.apply(this, arguments); try { bioMap = (await api('colBioList')).bio || {}; if (document.querySelector('#mbox .crf') && typeof crConfDraw === 'function') crConfDraw(); } catch (e) {} };
      window.crConf.cm = 1;
    }
  }
  let bioMap = {};
  // بيتنده من crConfDraw في collect.js لكل يوزر
  window.cmBioRow = function (x) {
    const b = x && bioMap[x.email]; if (!b) return '';
    return '<div class="crbio">👆 بصمة على ' + b.n + ' موبايل' + (b.last ? ' · آخر دخول ' + esc(dt(b.last)) : '') + '<button class="btn ghost sm" onclick="cmBioKill(\'' + esc(x.email).replace(/'/g, '') + '\')">إلغاء البصمة</button></div>';
  };
  window.cmBioKill = async function (email) {
    const u = (typeof crUsers !== 'undefined' ? crUsers : []).find(x => x.email === email);
    if (!confirm('تلغي الدخول بالبصمة لـ«' + (u ? u.name : email) + '» على كل موبايلاته؟\nهيدخل بكلمة السر بعد كده.')) return;
    try { await api('colBioOff', { email }); delete bioMap[email]; toast('البصمة اتلغت ✓'); if (typeof crConfDraw === 'function') crConfDraw(); } catch (e) { toast(msg(e)); }
  };

  // ---------- 📐 ترتيب شاشة المحصّل ----------
  let calWrap = null, calT = null;
  function calUpd() {
    if (!calT) return;
    const shut = calWrap.classList.contains('cmshut'), sel = ($('clSel') && $('clSel').textContent.trim()) || 'اختار يوم';
    calT.classList.toggle('open', !shut);
    calT.innerHTML = '<span>📅 ' + esc(sel) + '</span><b>' + (shut ? 'غيّر اليوم ▾' : 'اقفل النتيجة ▴') + '</b>';
  }
  function calOpen(on) {
    if (!calWrap) return;
    calWrap.classList.toggle('cmshut', !on); calUpd();
    if (on) setTimeout(() => calT.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  }
  function layout() {
    const sec = $('colSec'); if (!sec || sec.dataset.cm) return;
    const srch = sec.querySelector('.clsearch'), wrap = sec.querySelector('.clwrap');
    if (!srch || !wrap || !$('clDebt') || !$('clStats') || !$('clList') || !$('crBox')) { sec.prepend(hi); return; }
    sec.dataset.cm = '1';
    calWrap = wrap; calT = document.createElement('button'); calT.type = 'button'; calT.id = 'cmCalT'; calT.className = 'cmcalt';
    calT.onclick = () => calOpen(calWrap.classList.contains('cmshut'));
    sec.prepend(hi, srch, $('clDebt'), $('clStats'), $('clList'));
    sec.append(calT, wrap, $('crBox'));
    wrap.classList.add('cmshut');
    new MutationObserver(calUpd).observe($('clSel'), { childList: true, characterData: true, subtree: true });
    calUpd();
    // «عرض» بيقفل النتيجة
    if (typeof colLoad === 'function' && !colLoad.cm) { const l0 = colLoad; window.colLoad = function () { if (colOn()) calOpen(false); return l0.apply(this, arguments); }; window.colLoad.cm = 1; }
  }

  // ---------- البداية ----------
  let armed = false;
  window.cmStartUI = function () {
    hookCr();
    if (!colOn() || armed) return; armed = true;
    applyLook();
    document.querySelector('header .hbar').appendChild(gear);
    layout();
    ph = phOf(); paintAv(); hello(); loadMe();
    if (bioGet()) lock(); else setTimeout(bioOffer, 1500);
  };
  hookCr();
  if (colOn()) window.cmStartUI();
  else if (!token) { loginBtn(); }
  // شاشة الدخول بتاعة أي حد تاني: ما تاخدش ثيم المحصّل
  if (!colOn()) clearLook();
})();
