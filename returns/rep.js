// ===== 🚚 شاشة المندوب (الصلاحية «مندوب») - استلام المرتجعات من الفروع =====
// بيشوف الفروع المنتظرة، يختار، ويستلم بالسكان زي «استلام فواتير» في التطبيق المجمع، ويأكد ← المرتجع بيترفع لوحده.
// بيستخدم من index.html: api / esc / sn / dt / toast / msg / $. السيرفر: RepReturns.gs
(function () {
  const S = { wait: [], done: [], cur: null, lines: [], extra: [], pend: {}, tab: 'left', q: '', saving: false, timer: null, poll: null, busy: false };
  const key = s => String(s || '').toLowerCase().replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
  const digits = v => String(v == null ? '' : v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const WAITB = 'مستني الفرع', AGREE = 'الفرع وافق';
  // الكرتونة فيها كام: من آخر الاسم («... *12») زي استلام الفواتير
  const packOf = n => { const m = /[*×]\s*(\d{1,4})\s*$/.exec(String(n || '').trim()); return m && +m[1] >= 2 ? +m[1] : 0; };
  const cartons = (q, p) => { const c = Math.floor(q / p), r = q - c * p; return '= ' + [c ? c + ' كرتونة' : '', r ? r + ' فرط' : ''].filter(Boolean).join(' + '); };

  const css = document.createElement('style');
  css.textContent = `
  body.repmode .tabs, body.repmode #savBar, body.repmode .shareb, body.repmode main > *:not(#repSec) { display: none !important; }
  body.repmode main { padding: 12px; max-width: 640px; }
  .rp-h { display: flex; align-items: center; gap: 10px; margin: 4px 2px 12px; } .rp-h h2 { margin: 0; flex: 1; font-size: 20px; color: var(--navy); }
  .rp-card { display: block; width: 100%; text-align: right; background: var(--sf); border-radius: 18px; box-shadow: var(--shadow); padding: 16px; margin-bottom: 12px; border: 2px solid transparent; color: var(--text); }
  .rp-card.mine { border-color: #F0883E; background: var(--soft); } .rp-card.lock { opacity: .65; }
  .rp-card .nm { font-size: 21px; font-weight: 800; color: var(--navy); } .rp-card .mt { color: var(--muted); font-weight: 600; margin-top: 4px; font-size: 14px; }
  .rp-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; } .rp-row .sp { flex: 1; }
  .rp-full { position: fixed; inset: 0; background: var(--bg); z-index: 20; display: flex; flex-direction: column; }
  .rp-top { background: linear-gradient(135deg, var(--main), var(--main-2)); color: #fff; padding: calc(10px + env(safe-area-inset-top)) 12px 0; }
  .rp-top .rp-row { flex-wrap: nowrap; } .rp-top b { font-size: 17px; } .rp-top button { background: rgba(255,255,255,.16); color: #fff; padding: 8px 12px; }
  .rp-tabs { display: flex; overflow-x: auto; gap: 2px; margin-top: 8px; } .rp-tabs button { background: none; border-radius: 0; white-space: nowrap; padding: 10px 12px; opacity: .75; } .rp-tabs button.on { opacity: 1; box-shadow: inset 0 -3px #fff; }
  .rp-prog { padding: 10px 14px 4px; font-weight: 700; } .rp-prog i { display: block; height: 8px; border-radius: 8px; background: #DDE4EE; overflow: hidden; margin-top: 6px; } .rp-prog i span { display: block; height: 100%; background: var(--green); }
  .rp-list { flex: 1; overflow-y: auto; padding: 8px 12px 16px; }
  .rp-it { display: flex; width: 100%; align-items: center; gap: 10px; text-align: right; background: var(--sf); border-radius: 14px; padding: 12px 14px; margin-bottom: 8px; box-shadow: 0 1px 5px rgba(11,61,110,.07); color: var(--text); border-inline-start: 5px solid #CBD5E1; }
  .rp-it .n { flex: 1; font-weight: 700; } .rp-it .n small { display: block; font-weight: 600; color: var(--muted); } .rp-it .q { font-size: 20px; font-weight: 800; text-align: left; white-space: nowrap; } .rp-it .q small { display: block; font-size: 13px; }
  .rp-it.ok { border-color: var(--green); } .rp-it.short { border-color: var(--red); } .rp-it.over { border-color: #F0883E; }
  .rp-bot { background: var(--sf); box-shadow: 0 -4px 18px rgba(11,61,110,.1); padding: 10px 12px calc(10px + env(safe-area-inset-bottom)); }
  .rp-bot input { width: 100%; margin-bottom: 8px; font-size: 16px; } .rp-bot .rp-row { flex-wrap: nowrap; } .rp-scan { flex: 1; height: 72px; font-size: 22px; border-radius: 20px; background: linear-gradient(135deg, var(--main), var(--main-2)); color: #fff; } .rp-fin { width: 92px; height: 72px; border-radius: 20px; background: var(--sf); color: var(--navy); border: 2px solid var(--line); }
  .rp-ov { position: fixed; inset: 0; background: rgba(11,30,50,.5); z-index: 45; display: flex; align-items: flex-end; justify-content: center; }
  .rp-sh { background: var(--sf); color: var(--text); width: 100%; max-width: 640px; border-radius: 24px 24px 0 0; padding: 20px 18px calc(18px + env(safe-area-inset-bottom)); max-height: calc(92vh / var(--z, 1)); overflow-y: auto; }
  .rp-sh h3 { margin: 0 0 12px; font-size: 20px; } .rp-sh .big { background: var(--soft); border-radius: 16px; padding: 12px; text-align: center; margin-bottom: 12px; font-weight: 700; } .rp-sh .big b { display: block; font-size: 42px; line-height: 1.25; color: var(--navy); }
  .rp-sh .btn { width: 100%; margin-bottom: 10px; padding: 13px; font-size: 18px; } .rp-sh .btn.green { font-size: 22px; padding: 16px; } .rp-sh input { width: 100%; font-size: 20px; text-align: center; margin-bottom: 10px; } .rp-sh label { font-weight: 700; font-size: 14px; flex: 1; }
  .rp-cam { position: fixed; inset: 0; background: #000; z-index: 40; } .rp-cam video { width: 100%; height: 100%; object-fit: cover; } .rp-cam .bx { position: absolute; left: 7%; right: 7%; top: 32%; height: 24%; border: 3px solid #fff; border-radius: 18px; box-shadow: 0 0 0 2000px rgba(0,0,0,.4); }
  .rp-cam .cb { position: absolute; bottom: calc(26px + env(safe-area-inset-bottom)); left: 16px; right: 16px; display: flex; gap: 10px; } .rp-cam .cb button { flex: 1; padding: 15px; font-size: 17px; background: #fff; color: var(--navy); }
  .rp-cam .tx { position: absolute; top: calc(24px + env(safe-area-inset-top)); left: 16px; right: 16px; color: #fff; text-align: center; font-weight: 800; font-size: 18px; z-index: 1; }
  .rp-ask { background: #FFF4E5; color: #8A4B00; border-radius: 12px; padding: 10px 12px; margin: 6px 12px 0; font-weight: 700; }
  body.repmode #toast { z-index: 60; top: calc(14px + env(safe-area-inset-top)); bottom: auto; }
  body.repmode { background: var(--bg) !important; color: var(--text); zoom: var(--z, 1); }
  body.repmode header { background: linear-gradient(135deg, var(--main), var(--main-2)) !important; }
  body.repmode header #shareH, body.repmode header #instH, body.repmode header #me, body.repmode header .btn.ghost { display: none !important; }
  body.repmode header .hbar { flex-wrap: nowrap; }
  body.repmode input { background: var(--sf); color: var(--text); border-color: var(--line); } body.repmode input::placeholder { color: var(--muted); }
  body.repmode .btn.ghost { background: var(--sf); color: var(--navy); border-color: var(--line); } body.repmode .empty, body.repmode .mbox { background: var(--sf); color: var(--muted); } body.repmode .mbox .btn.ghost { color: var(--navy); }
  body.repmode .btn.soft { background: var(--soft); color: var(--navy); }
  .rp-gear { width: 46px; height: 46px; padding: 0; border-radius: 50%; background: rgba(255,255,255,.18); color: #fff; display: grid; place-items: center; overflow: hidden; flex: none; border: 1.5px solid rgba(255,255,255,.45); } .rp-gear svg { width: 26px; height: 26px; }
  .st-av { position: relative; width: 96px; height: 96px; border-radius: 50%; margin: 2px auto 6px; padding: 0; display: grid; place-items: center; background: linear-gradient(135deg, var(--main), var(--main-2)); color: #fff; font-size: 40px; font-weight: 800; } .st-av img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; } .st-av i { position: absolute; bottom: -2px; left: -2px; width: 34px; height: 34px; border-radius: 50%; background: var(--sf); display: grid; place-items: center; font-style: normal; font-size: 17px; box-shadow: var(--shadow); }
  .st-n { text-align: center; font-weight: 800; font-size: 20px; } .st-h { text-align: center; color: var(--muted); font-size: 13px; font-weight: 600; margin-bottom: 10px; }
  .st-r { display: flex; width: 100%; align-items: center; gap: 12px; padding: 13px 6px; background: none; color: var(--text); border-radius: 0; border-top: 1px solid var(--line); text-align: right; font-size: 17px; } .st-r > span:first-child { font-size: 21px; width: 28px; text-align: center; } .st-r .l { flex: 1; font-weight: 700; } .st-r .l small { display: block; color: var(--muted); font-weight: 600; font-size: 12.5px; }
  .st-t { width: 50px; height: 29px; border-radius: 15px; background: #B8C2D0; position: relative; flex: none; transition: background .2s; } .st-t::after { content: ''; position: absolute; top: 3px; right: 3px; width: 23px; height: 23px; border-radius: 50%; background: #fff; transition: right .2s; } .st-t.on { background: var(--green); } .st-t.on::after { right: 24px; }
  .st-sk { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 2px 0 14px; } .st-sk button { padding: 10px 4px 8px; font-size: 13px; border: 2.5px solid transparent; } .st-sk button.on { border-color: var(--green); } .st-sk button b { display: block; height: 26px; border-radius: 8px; margin-bottom: 6px; }
  .st-z { display: flex; align-items: center; gap: 10px; padding: 0 0 14px; } .st-z button { width: 58px; height: 50px; background: var(--soft); color: var(--navy); font-weight: 800; padding: 0; } .st-z span { flex: 1; text-align: center; font-weight: 800; }
  .rp-pad { direction: ltr; display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; margin: 4px -8px 10px; background: var(--soft); padding: 6px; border-radius: 16px; } .rp-pad button { height: 54px; padding: 0; font-size: 30px; font-weight: 900; background: var(--sf); color: var(--text); box-shadow: 0 1px 3px rgba(0,0,0,.16); touch-action: manipulation; user-select: none; } .rp-pad button.o { color: var(--navy); font-size: 26px; } .rp-pad button.d { color: var(--red); font-size: 19px; } .rp-pad button.e { background: linear-gradient(135deg, var(--main), var(--main-2)); color: #fff; font-size: 21px; grid-column: span 2; }
  .rp-sh input.act { border-color: var(--main); box-shadow: 0 0 0 3px var(--soft); }`;
  document.head.appendChild(css);

  // ---------- ⚙️ الإعدادات (بتتحفظ على الموبايل) ----------
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; };
  // نفس ثيمات التطبيق المجمع (lib/skins.dart): [id, الاسم, الأساسي, الغامق, الخلفية, خلفية2, السطح, الكلام, الكلام الخفيف, ليلي]
  const SKINS = [['classic', '💙 مدقق الأزرق', '#1479D3', '#0B4F95', '#F2F6FB', '#E4EEF9', '#FFFFFF', '#1B2633', '#6B7785', 0], ['mint', '🌿 نعناع', '#0E9F8C', '#07695E', '#EFFAF7', '#DDF4EE', '#FFFFFF', '#15302C', '#5E7A75', 0],
    ['sunset', '🌅 غروب', '#F2643B', '#D6336C', '#FFF5EF', '#FFE6DA', '#FFFFFF', '#3A1F1A', '#8A6A62', 0], ['lavender', '💜 لافندر', '#7C5CD6', '#4E3AA6', '#F6F2FF', '#EAE2FF', '#FFFFFF', '#261D3D', '#746A8C', 0],
    ['night', '🌙 ليل أزرق', '#1E88E5', '#0A2A4F', '#0D1726', '#20385A', '#172A44', '#EAF2FF', '#8FA6C4', 1], ['gold', '✨ فحمي ذهبي', '#C9A24A', '#8A6A1F', '#141414', '#38332A', '#242424', '#F5EFE3', '#A89F8C', 1]];
  const SIZES = [[.82, 'صغير جدًا'], [.91, 'صغير'], [1, 'وسط'], [1.1, 'كبير شوية'], [1.2, 'كبير'], [1.32, 'كبير جدًا']];
  const skinId = () => SKINS.some(k => k[0] === ls('rep_skin')) ? ls('rep_skin') : 'classic';
  const sizeI = () => { const x = parseInt(ls('rep_size'), 10); return x >= 0 && x < SIZES.length ? x : 2; };
  const padOn = () => ls('rep_pad') !== '0';
  function applyLook() {
    const k = SKINS.find(x => x[0] === skinId()), b = document.body.style;
    const v = { '--main': k[2], '--main-2': k[3], '--bg': k[4], '--soft': k[5], '--sf': k[6], '--text': k[7], '--muted': k[8], '--navy': k[9] ? k[7] : k[3], '--line': k[9] ? 'rgba(255,255,255,.16)' : '#E3E8F0', '--z': SIZES[sizeI()][0] };
    Object.keys(v).forEach(n => b.setProperty(n, v[n]));
    if (k[9]) { b.setProperty('--red', '#FF7B7B'); b.setProperty('--green', '#4CC776'); } else { b.removeProperty('--red'); b.removeProperty('--green'); }
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = k[2];
  }
  // حسابي (الصورة وكلمة السر) على السيرفر الأساسي - الصور في درايف ekotb55. لو السيرفر لسه من غيرهم الخانات ما بتظهرش
  const MAIN = 'https://script.google.com/macros/s/AKfycbxUjxuVtROKO7MrxHtmBfzOxsjgwgfvWMVodCHxUdxuFszmgTyWMQFavjt82iJ8U0s/exec';
  async function mapi(action, data) {
    let j;
    try { const r = await fetch(MAIN + '?action=' + action, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ token }, data || {})) }); j = await r.json(); }
    catch (e) { throw new Error('النت فصل أو السيرفر ما ردّش - حاول تاني'); }
    if (!j.ok) throw new Error(j.error || 'حصلت مشكلة');
    return j;
  }
  const phK = () => 'rep_ph_' + me;
  let ph = null, acc = false; // ph = { id, img }
  async function loadMe() {
    try { ph = JSON.parse(ls(phK()) || 'null'); } catch (e) { ph = null; }
    try {
      const j = await mapi('repMe', { have: ph ? ph.id : '' });
      acc = true;
      if (!j.photo) { ph = null; ls(phK(), null); } else if (j.image) { ph = { id: j.photo, img: 'data:image/jpeg;base64,' + j.image }; ls(phK(), JSON.stringify(ph)); }
    } catch (e) { acc = false; }
    paintGear();
  }
  const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-2.88 1.2V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-2.9-1.2l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0-1.2-2.88H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.2-2.9l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 2.88-1.2V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 2.9 1.2l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0 1.2 2.88H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></svg>';
  const gear = document.createElement('button'); gear.className = 'rp-gear'; gear.type = 'button'; gear.title = 'الإعدادات'; gear.setAttribute('aria-label', 'الإعدادات'); gear.innerHTML = GEAR;
  gear.onclick = () => settings();
  function paintGear() { const a = document.querySelector('.st-av'); if (a) a.innerHTML = avIn(); }
  const avIn = () => (ph && ph.img ? '<img src="' + esc(ph.img) + '" alt="صورتك">' : esc(String(me || '؟').trim().charAt(0))) + (acc ? '<i>📷</i>' : '');
  const row = (id, ic, l, sub, end) => '<button class="st-r" type="button" id="' + id + '"><span>' + ic + '</span><span class="l">' + l + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (end || '') + '</button>';
  let viaPop = false, swallow = false;
  async function settings() {
    const inst = !$('instH').classList.contains('hidden');
    history.pushState({ rep: 2 }, ''); viaPop = false;
    const v = await sheet('<button class="st-av" id="stAv" type="button" aria-label="صورتك">' + avIn() + '</button><div class="st-n">' + esc(me) + '</div><div class="st-h">🚚 مندوب' + (acc ? ' · دوس على الصورة تغيّرها' : '') + '</div>' +
      '<div class="st-r"><span>🎨</span><span class="l">الثيم</span></div><div class="st-sk">' + SKINS.map(k => '<button type="button" data-sk="' + k[0] + '" style="background:' + k[4] + ';color:' + k[7] + '"><b style="background:linear-gradient(135deg,' + k[2] + ',' + k[3] + ')"></b>' + k[1] + '</button>').join('') + '</div>' +
      '<div class="st-r"><span>🔠</span><span class="l">حجم التطبيق<small>الكتابة والزراير كلها</small></span></div><div class="st-z"><button type="button" data-z="1" style="font-size:25px" aria-label="كبّر" dir="ltr">أ+</button><span id="stZ"></span><button type="button" data-z="-1" style="font-size:16px" aria-label="صغّر" dir="ltr">أ-</button></div>' +
      row('stPad', '⌨️', 'كيبورد الأرقام بتاع الجرد', 'بيظهر وانت بتكتب الكمية في الاستلام', '<span class="st-t"></span>') +
      row('stShare', '🔗', 'مشاركة التطبيق', 'اللينك وصورة QR') + (inst ? row('stInst', '📲', 'حمّل التطبيق على الموبايل') : '') +
      (acc ? row('stPass', '🔑', 'تغيير كلمة السر') : '') + row('stOut', '🚪', '<span style="color:var(--red)">خروج</span>') +
      '<button class="btn ghost" data-v="" style="margin-top:10px">قفل</button>', el => {
      const paint = () => { el.querySelectorAll('[data-sk]').forEach(b => b.classList.toggle('on', b.dataset.sk === skinId())); el.querySelector('#stZ').textContent = SIZES[sizeI()][1]; el.querySelector('#stPad .st-t').classList.toggle('on', padOn()); };
      paint();
      el.addEventListener('click', e => {
        const k = e.target.closest('[data-sk]'), z = e.target.closest('[data-z]');
        if (k) { ls('rep_skin', k.dataset.sk); applyLook(); paint(); }
        if (z) { ls('rep_size', String(Math.max(0, Math.min(SIZES.length - 1, sizeI() + Number(z.dataset.z))))); applyLook(); paint(); }
      });
      el.querySelector('#stPad').onclick = () => { ls('rep_pad', padOn() ? '0' : '1'); paint(); };
      const go = (id, val) => { const b = el.querySelector('#' + id); if (b) b.onclick = () => shClose(val); };
      go('stShare', 'share'); go('stInst', 'inst'); go('stPass', 'pass'); go('stOut', 'out'); if (acc) go('stAv', 'photo');
    });
    if (!viaPop) { swallow = true; history.back(); } // الرجوع ده بتاعنا: ما يقفلش النافذة اللي هتتفتح بعده
    viaPop = false;
    if (v === 'share') return shareApp();
    if (v === 'inst') return install();
    if (v === 'photo') return photo();
    if (v === 'pass') return passwd();
    if (v === 'out' && await ask('تخرج من حسابك؟', 'هتحتاج تدخل بكلمة السر تاني.', 'خروج', true)) logout();
  }
  async function photo() {
    const v = await sheet('<h3 style="text-align:center">صورتك</h3><button class="btn" data-v="cam">📷 صوّر نفسك</button><button class="btn soft" data-v="gal">🖼️ صورة من المعرض</button>' + (ph ? '<button class="btn ghost" data-v="del" style="color:var(--red)">شيل الصورة</button>' : '') + '<button class="btn ghost" data-v="">رجوع</button>');
    if (!v) return;
    if (v === 'del') { try { await mapi('repPhoto', { image: '' }); ph = null; ls(phK(), null); toast('الصورة اتشالت'); } catch (e) { toast(msg(e)); } return; }
    const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; if (v === 'cam') f.setAttribute('capture', 'user');
    f.onchange = async () => {
      if (!f.files[0]) return;
      toast('بيرفع الصورة…');
      try {
        const u = URL.createObjectURL(f.files[0]);
        const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('الصورة مش واضحة - اختار صورة تانية')); i.src = u; });
        const m = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 360;
        c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 360, 360); URL.revokeObjectURL(u);
        const d = c.toDataURL('image/jpeg', .82), j = await mapi('repPhoto', { image: d.split(',')[1] });
        ph = { id: j.photo, img: d }; ls(phK(), JSON.stringify(ph)); toast('الصورة اتحفظت ✓');
      } catch (e) { toast(msg(e)); }
    };
    f.click();
  }
  const passwd = () => sheet('<h3>تغيير كلمة السر</h3>' + [['pO', 'كلمة السر الحالية', 'current-password'], ['pN', 'كلمة السر الجديدة', 'new-password'], ['pR', 'اكتب الجديدة تاني', 'new-password']].map(x => '<label>' + x[1] + '<input id="' + x[0] + '" type="password" autocomplete="' + x[2] + '"></label>').join('') + '<div class="err" id="pE"></div><button class="btn green" id="pS">حفظ</button><button class="btn ghost" data-v="">رجوع</button>', el => {
    const q = i => el.querySelector('#' + i), b = q('pS');
    b.onclick = async () => {
      const o = q('pO').value.trim(), n = q('pN').value.trim(), e = q('pE'); e.textContent = '';
      if (!o || !n) return void (e.textContent = 'اكتب كلمة السر الحالية والجديدة');
      if (n.length < 4) return void (e.textContent = 'كلمة السر لازم 4 حروف أو أرقام على الأقل');
      if (n !== q('pR').value.trim()) return void (e.textContent = 'الكلمتين الجداد مش زي بعض');
      b.disabled = true; b.textContent = 'بيحفظ…';
      try { await mapi('repPass', { old: o, next: n }); shClose(); toast('كلمة السر اتغيرت ✓'); }
      catch (x) { e.textContent = msg(x); b.disabled = false; b.textContent = 'حفظ'; }
    };
  });

  // ---------- ⌨️ كيبورد الجرد ----------
  // «2×12+3» ← 27 · null لو مش مكتوب صح
  function calc(t) {
    t = digits(t).replace(/[xX*]/g, '×').replace(/\s+/g, '');
    if (!/^\d+([×+]\d+)*$/.test(t)) return null;
    return t.split('+').reduce((a, p) => a + p.split('×').reduce((m, n) => m * Number(n), 1), 0);
  }
  const PAD = [['back', '⌫ مسح', 'd'], ['3'], ['2'], ['1'], ['×', '×', 'o'], ['6'], ['5'], ['4'], ['+', '+', 'o'], ['9'], ['8'], ['7'], ['clear', 'C', 'd'], ['0'], ['enter', '', 'e']];
  const padHtml = label => padOn() ? '<div class="rp-pad">' + PAD.map(k => '<button type="button" data-k="' + k[0] + '" class="' + (k[2] || '') + '">' + (k[0] === 'enter' ? '↵ ' + label : k[1] || k[0]) + '</button>').join('') + '</div>' : '';
  // inputs: خانات الأرقام (أول واحدة هي الشغالة) · others: خانات الكلام (الكيبورد بيستخبى وانت بتكتب فيها)
  function wirePad(el, inputs, enter, others) {
    inputs.forEach(i => { i.onkeydown = e => { if (e.key === 'Enter') enter(); }; });
    const pad = el.querySelector('.rp-pad'); if (!pad) return;
    let act = null, fresh = true;
    const use = i => { act = i; fresh = true; inputs.forEach(x => x.classList.toggle('act', x === i)); pad.classList.remove('hidden'); };
    inputs.forEach(i => { i.setAttribute('inputmode', 'none'); i.readOnly = true; i.addEventListener('click', () => { if (document.activeElement && document.activeElement !== i) document.activeElement.blur(); use(i); }); });
    (others || []).forEach(o => o.addEventListener('focus', () => { pad.classList.add('hidden'); inputs.forEach(x => x.classList.remove('act')); }));
    use(inputs[0]); if (others && others.length) { pad.classList.add('hidden'); inputs[0].classList.remove('act'); }
    pad.addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if (!b) return;
      e.stopPropagation(); try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) {}
      const k = b.dataset.k; if (k === 'enter') return enter();
      let t = act.value;
      if (k === 'clear') t = '';
      else if (k === 'back') t = t.slice(0, -1);
      else if (k === '×' || k === '+') { if (!t || /[×+]$/.test(t)) return; t += k; }
      else t = fresh || t === '0' ? k : t + k; // أول رقم بيمسح اللي في الخانة
      fresh = false; act.value = t;
    });
  }

  // ---------- صوت المسحة ----------
  let ac = null;
  function beep(ok) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      (ok ? [[2200, 0, .1]] : [[330, 0, .18], [220, .22, .3]]).forEach(x => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ok ? 'square' : 'sawtooth'; o.frequency.value = x[0]; g.gain.value = .5; o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + x[1]); o.stop(ac.currentTime + x[1] + x[2]); });
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate(ok ? 60 : [200, 80, 200]); } catch (e) {}
  }

  // ---------- الفروع المنتظرة ----------
  const sec = document.createElement('div'); sec.id = 'repSec';
  function home() {
    const by = {};
    S.wait.forEach(r => { (by[r.store] = by[r.store] || []).push(r); });
    const stores = sSort(Object.keys(by));
    const chip = t => '<span class="chip ' + (t === 'تالف' ? 'c-bad' : 'c-ok') + '">' + esc(t) + '</span>';
    sec.innerHTML = '<div class="rp-h"><h2>↩️ الفروع المنتظرة (' + stores.length + ')</h2><button class="btn soft" data-a="reload">🔄 تحديث</button></div>' +
      (stores.length ? stores.map(s => by[s].map(r => {
        const lock = r.rep && !r.mine;
        return '<button class="rp-card' + (r.mine ? ' mine' : lock ? ' lock' : '') + '" data-a="open" data-id="' + esc(r.id) + '"><div class="rp-row"><span class="nm">🏪 ' + esc(sn(s)) + '</span><span class="sp"></span>' + chip(r.type) + '</div>' +
          '<div class="mt">مرتجع رقم ' + r.no + ' · ' + r.items + ' صنف · ' + num(r.qty) + ' قطعة · اتعمل ' + dt(r.at) + '</div>' +
          (r.mine ? '<div class="mt" style="color:#B45309">▶ كمّل الاستلام</div>' : lock ? '<div class="mt" style="color:#B45309">🔒 بيستلمه ' + esc(r.rep) + '</div>' : '') + '</button>';
      }).join('')).join('') : '<div class="empty">✅ مفيش مرتجعات منتظرة دلوقتي</div>') +
      (S.done.length ? '<div class="rp-h" style="margin-top:22px"><h2 style="font-size:17px">اللي استلمته (آخر يومين)</h2></div>' + S.done.map(r =>
        '<div class="rp-card"><div class="rp-row"><b>' + esc(sn(r.store)) + '</b> <span class="mt" style="margin:0">رقم ' + r.no + ' · ' + r.items + ' صنف · ' + dt(r.repDone) + '</span><span class="sp"></span>' + stateChip(r) + '</div></div>').join('') : '');
  }
  function stateChip(r) {
    if (r.wh === 'اتلغى') return '<span class="chip c-wait">اتلغى - مفيش أصناف</span>';
    return r.posId ? '<span class="chip c-ok">✓ اترفع #' + esc(r.posId) + '</span>' : '<span class="chip c-warn">✓ اتأكد - المخزن هيرفعه</span>';
  }
  async function reload(first) {
    if (first) sec.innerHTML = '<div class="empty">بيحمّل الفروع…</div>';
    try {
      const j = await api('repList', { disp: first ? 1 : 0 });
      S.wait = j.wait || []; S.done = j.done || [];
      if (j.disp) {
        const n = {}, o = {};
        Object.keys(j.disp.names || {}).forEach(k => { n[sdK(k)] = j.disp.names[k]; });
        Object.keys(j.disp.order || {}).forEach(k => { o[sdK(k)] = Number(j.disp.order[k]); });
        SD = { n, o }; try { localStorage.setItem('retSD', JSON.stringify(SD)); } catch (e) {}
      }
      home();
    } catch (e) {
      if (first) sec.innerHTML = '<div class="empty">' + esc(msg(e)) + '<br><br><button class="btn" data-a="reload">جرّب تاني</button></div>'; else toast(msg(e));
    }
  }
  sec.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'reload') return reload(!S.wait.length && !S.done.length);
    const r = S.wait.find(x => x.id === b.dataset.id); if (r) open(r, b);
  });

  // ---------- الاستلام ----------
  const pk = id => 'rep_p_' + id;
  const keep = () => { try { localStorage.setItem(pk(S.cur.id), JSON.stringify({ p: S.pend, x: S.exDirty ? S.extra : null })); } catch (e) {} };
  async function open(r, btn) {
    if (S.busy) return;
    if (r.rep && !r.mine) return toast('المرتجع ده بيستلمه ' + r.rep + ' دلوقتي');
    if (!r.mine && !(await ask('تبدأ استلام مرتجع ' + sn(r.store) + '؟', r.items + ' صنف · ' + num(r.qty) + ' قطعة · ' + r.type + '. الفرع مش هيقدر يعدّل فيه بعد ما تبدأ.', 'ابدأ الاستلام'))) return;
    S.busy = true; if (btn) btn.disabled = true;
    try {
      const j = await api('repStart', { id: r.id });
      S.cur = j.ret; S.lines = j.lines; S.extra = j.ret.extra || []; S.pend = {}; S.exDirty = false; S.tab = 'left'; S.q = '';
      try { const c = JSON.parse(localStorage.getItem(pk(r.id)) || 'null'); if (c) { S.pend = c.p || {}; if (c.x) { S.extra = c.x; S.exDirty = true; } } } catch (e) {}
      overlay();
      scr.classList.remove('hidden'); history.pushState({ rep: 1 }, ''); draw(true); queue(); pollOn();
    } catch (e) { toast(msg(e)); reload(); }
    S.busy = false; if (btn) btn.disabled = false;
  }
  // اللي اتسجل على الموبايل ولسه ما اترفعش بيتحط فوق بيانات السيرفر
  function overlay() { S.lines.forEach(l => { if (l.n in S.pend) { const g = S.pend[l.n]; if (g !== l.got) { l.got = g; l.ask = g !== null && g < l.qty ? WAITB : ''; } } }); }
  const isShort = l => l.got !== null && l.got < l.qty, isOver = l => l.got !== null && l.got > l.qty;
  const waiting = () => S.lines.filter(l => isShort(l) && l.ask !== AGREE);

  const scr = document.createElement('div'); scr.className = 'rp-full hidden';
  scr.innerHTML = '<div class="rp-top"><div class="rp-row"><button data-a="back">➜</button><b id="rpT" style="flex:1"></b><span id="rpS" style="font-size:13px;font-weight:700"></span><button data-a="rel" title="سيب الاستلام لمندوب تاني">🔓 سيبه</button></div><div class="rp-tabs" id="rpTabs"></div></div>' +
    '<div class="rp-prog" id="rpP"></div><div id="rpA"></div><div class="rp-list" id="rpL"></div>' +
    '<div class="rp-bot"><input id="rpQ" enterkeyhint="search" autocomplete="off" placeholder="دوّر بالاسم أو اكتب الباركود"><div class="rp-row"><button class="rp-scan" data-a="cam">📷 اعمل سكان</button><button class="rp-fin" data-a="fin">✅<br>خلصت</button></div></div>';

  function item(l) {
    const st = l.got === null ? '' : isShort(l) ? 'short' : isOver(l) ? 'over' : 'ok', p = packOf(l.name);
    return '<button class="rp-it ' + st + '" data-n="' + l.n + '"><span class="n">' + esc(l.name) + '<small>' + (p ? cartons(l.qty, p) : esc(l.barcode.split(/[,،]/)[0])) + '</small>' +
      (isShort(l) ? '<small style="color:' + (l.ask === AGREE ? 'var(--green)' : '#B45309') + '">' + (l.ask === AGREE ? '✓ الفرع وافق' : '⏳ مستني رد الفرع') + '</small>' : '') + '</span>' +
      '<span class="q">' + num(l.qty) + (l.got === null ? '' : '<small style="color:' + (st === 'ok' ? 'var(--green)' : st === 'short' ? 'var(--red)' : '#C2570C') + '">وصل ' + num(l.got) + '</small>') + '</span></button>';
  }
  function draw(top) {
    if (!S.cur) return;
    const L = S.lines, left = L.filter(l => l.got === null), sh = L.filter(isShort), ov = L.filter(isOver), ok = L.filter(l => l.got !== null && l.got >= l.qty), w = waiting().length;
    $('rpT').textContent = sn(S.cur.store) + ' · مرتجع ' + S.cur.no + ' (' + S.cur.type + ')';
    $('rpTabs').innerHTML = [['left', 'المتبقي (' + left.length + ')'], ['short', '🔻 ناقص (' + sh.length + ')'], ['over', '🔺 زيادة (' + (ov.length + S.extra.length) + ')'], ['ok', 'اتسلم (' + ok.length + ')']]
      .map(t => '<button class="' + (S.tab === t[0] ? 'on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>').join('');
    $('rpP').innerHTML = 'اتسجل ' + (L.length - left.length) + ' من ' + L.length + ' صنف<i><span style="width:' + (L.length ? (L.length - left.length) / L.length * 100 : 100) + '%"></span></i>';
    $('rpA').innerHTML = w ? '<div class="rp-ask">⏳ ' + w + (w === 1 ? ' صنف مستني' : ' أصناف مستنية') + ' رد الفرع. الفرع بيرد من «المرتجعات» في التطبيق بتاعه.</div>' : '';
    const q = key(S.q);
    let h;
    if (q && !/^\d+$/.test(q)) { const f = L.filter(l => q.split(' ').every(x => key(l.name).includes(x))); h = f.map(item).join('') || '<div class="empty">مفيش صنف بالاسم ده في المرتجع</div>'; }
    else if (S.tab === 'left') h = left.map(item).join('') || '<div class="empty">✅ مفيش أصناف متبقية<br>دوس «خلصت»</div>';
    else if (S.tab === 'short') h = sh.map(item).join('') || '<div class="empty">مفيش أصناف ناقصة 👍</div>';
    else if (S.tab === 'over') h = (ov.map(item).join('') + S.extra.map((e, i) => '<button class="rp-it over" data-x="' + i + '"><span class="n">' + esc(e.name || e.code) + '<small>مش في المرتجع' + (e.name && e.code ? ' · ' + esc(e.code) : '') + '</small></span><span class="q">' + num(e.qty) + '</span></button>').join('')) || '<div class="empty">مفيش أصناف زيادة</div>';
    else h = ok.map(item).join('') || '<div class="empty">لسه مفيش أصناف اتسلمت</div>';
    $('rpL').innerHTML = h; if (top) $('rpL').scrollTop = 0;
    const n = Object.keys(S.pend).length + (S.exDirty ? 1 : 0);
    $('rpS').textContent = n ? (S.saving ? 'بيحفظ…' : '☁️ ' + n + ' مستني') : '✓ محفوظ';
  }
  function setGot(l, g) { l.got = g; l.ask = g !== null && g < l.qty ? WAITB : ''; S.pend[l.n] = g; keep(); draw(); queue(); }

  // ---------- الحفظ ----------
  function queue(ms) { clearTimeout(S.timer); if (Object.keys(S.pend).length || S.exDirty) S.timer = setTimeout(flush, ms || 900); }
  let flushing = null;
  function flush() { if (flushing) return flushing; flushing = doFlush().finally(() => { flushing = null; }); return flushing; }
  async function doFlush() {
    clearTimeout(S.timer);
    while (S.cur && (Object.keys(S.pend).length || S.exDirty)) {
      const id = S.cur.id, sent = Object.assign({}, S.pend), ex = S.exDirty; S.exDirty = false; S.saving = true; draw();
      try {
        const d = { id, items: Object.keys(sent).map(n => ({ n: +n, got: sent[n] })) }; if (ex) d.extra = S.extra;
        const j = await api('repSave', d);
        if (!S.cur || S.cur.id !== id) return true;
        Object.keys(sent).forEach(n => { if (S.pend[n] === sent[n]) delete S.pend[n]; });
        S.saving = false; keep(); take(j.lines);
      } catch (e) {
        S.saving = false; if (ex) S.exDirty = true;
        if (/اتأكد خلاص|اتلغى|بيستلمه|اتفك/.test(msg(e))) { gone(msg(e)); return false; }
        draw(); queue(6000); return false;
      }
    }
    return true;
  }
  function take(lines) {
    const has = {}; lines.forEach(l => { has[l.n] = 1; });
    const cut = S.lines.filter(l => !has[l.n]);
    if (cut.length) { beep(true); toast('✓ الفرع مسح: ' + cut.map(l => l.name).join(' • ')); cut.forEach(l => { delete S.pend[l.n]; }); }
    S.lines = lines; overlay(); draw();
  }
  function gone(t) { try { localStorage.removeItem(pk(S.cur.id)); } catch (e) {} leave(); alert('⚠️ ' + t); reload(); }
  function pollOn() {
    clearInterval(S.poll);
    S.poll = setInterval(async () => {
      if (!S.cur || document.hidden || S.saving || S.confirming || !waiting().length || Object.keys(S.pend).length) return;
      const id = S.cur.id;
      try { const j = await api('repGet', { id }); if (S.cur && S.cur.id === id && !S.saving && !S.confirming) take(j.lines); }
      catch (e) { if (S.cur && /اتأكد خلاص|اتلغى|بيستلمه|اتفك/.test(msg(e))) gone(msg(e)); }
    }, 8000);
  }
  function leave() { camStop(); shClose(); clearInterval(S.poll); clearTimeout(S.timer); S.cur = null; S.pend = {}; S.exDirty = false; scr.classList.add('hidden'); $('rpQ').value = ''; }

  // ---------- النوافذ ----------
  let sh = null, shRes = null;
  function shClose(v) { if (sh) { sh.remove(); sh = null; const f = shRes; shRes = null; if (f) f(v === undefined ? null : v); } }
  function sheet(html, wire) {
    shClose();
    return new Promise(res => {
      shRes = res; sh = document.createElement('div'); sh.className = 'rp-ov'; sh.innerHTML = '<div class="rp-sh">' + html + '</div>';
      sh.onclick = e => { if (e.target === sh) return shClose(); const b = e.target.closest('[data-v]'); if (b) shClose(b.dataset.v); };
      document.body.appendChild(sh); if (wire) wire(sh);
    });
  }
  const ask = (t, b, ok, red) => sheet('<h3>' + esc(t) + '</h3><p style="line-height:1.8;font-weight:600">' + esc(b) + '</p><button class="btn' + (red ? '' : ' green') + '" data-v="1">' + esc(ok) + '</button><button class="btn ghost" data-v="">رجوع</button>').then(v => v === '1');

  async function lineSheet(l, fromCam) {
    const p = packOf(l.name), g = l.got;
    const v = await sheet('<h3>' + esc(l.name) + '</h3><div class="big">الكمية المطلوبة<b>' + num(l.qty) + '</b>' + (p ? cartons(l.qty, p) : '') + (g !== null ? '<div>اتسجل قبل كده: ' + num(g) + '</div>' : '') + '</div>' +
      '<button class="btn green" data-v="ok">✓ الكمية تمام</button>' +
      '<div class="rp-row" style="flex-wrap:nowrap">' + (p ? '<label>كراتين (فيها ' + p + ')<input id="rpC" inputmode="numeric" value="' + (g ? Math.floor(g / p) || '' : '') + '"></label><label>فرط<input id="rpG" inputmode="numeric" value="' + (g ? g % p || '' : '') + '"></label>' : '<label>أو اكتب الكمية اللي وصلت فعلاً<input id="rpG" inputmode="numeric" value="' + (g === null ? '' : g) + '"></label>') + '</div>' +
      (padOn() ? padHtml('سجّل') : '<button class="btn soft" id="rpSv">سجّل الكمية دي</button>') + (g === 0 ? '' : '<button class="btn ghost" data-v="none" style="color:var(--red)">🚫 الصنف مش موجود خالص</button>') + (g !== null ? '<button class="btn ghost" data-v="undo">رجّعه ما اتسلمش</button>' : ''), el => {
      const go = () => {
        const A = p ? el.querySelector('#rpC').value.trim() : '', B = el.querySelector('#rpG').value.trim(), a = A ? calc(A) : 0, b = B ? calc(B) : 0;
        if ((!A && !B) || a === null || b === null) return toast('اكتب الكمية بالأرقام');
        shClose('q' + (a * p + b));
      };
      const sv = el.querySelector('#rpSv'); if (sv) sv.onclick = e => { e.stopPropagation(); go(); };
      wirePad(el, [...el.querySelectorAll('input')], go);
    });
    if (!v || !S.cur) { return; }
    const x = S.lines.find(z => z.n === l.n); if (!x) return;
    const got = v === 'ok' ? x.qty : v === 'none' ? 0 : v === 'undo' ? null : +v.slice(1);
    setGot(x, got);
    toast(got === null ? 'رجع للمتبقي' : got < x.qty ? '🔻 ناقص ' + num(x.qty - got) + ' - اتبعت للفرع يرد' : '✓ ' + x.name);
    if (fromCam && got !== null) camStart();
  }
  async function extraSheet(code, i, fromCam) {
    const e0 = i === undefined ? S.extra.find(x => x.code && x.code === code) : S.extra[i];
    const v = await sheet('<h3>الصنف ده مش في المرتجع</h3>' + (code ? '<p style="direction:ltr;text-align:right;font-weight:700">' + esc(code) + '</p>' : '') + '<p style="font-weight:600;line-height:1.7">لو هتاخده سجّله زيادة علشان يبان للمخزن. مش هيترفع على السيستم.</p>' +
      '<label>اسم الصنف<input id="rpXn" value="' + esc(e0 ? e0.name : '') + '"></label><label>الكمية<input id="rpXq" inputmode="numeric" value="' + (e0 ? e0.qty : '') + '"></label>' + padHtml('سجّل') + '<button class="btn" id="rpXs">سجّله زيادة</button>' + (e0 ? '<button class="btn ghost" data-v="del" style="color:var(--red)">ما استلمتوش</button>' : '') + '<button class="btn ghost" data-v="">رجوع</button>', el => {
      const go = () => { const q = calc(el.querySelector('#rpXq').value), n = el.querySelector('#rpXn').value.trim(); if (!q) return toast('اكتب الكمية بالأرقام'); if (!n && !code) return toast('اكتب اسم الصنف'); shClose(JSON.stringify({ code: code || '', name: n, qty: q })); };
      el.querySelector('#rpXs').onclick = ev => { ev.stopPropagation(); go(); };
      wirePad(el, [el.querySelector('#rpXq')], go, [el.querySelector('#rpXn')]);
    });
    if (v && S.cur) {
      S.extra = S.extra.filter(x => x !== e0); if (v !== 'del') S.extra.push(JSON.parse(v));
      S.exDirty = true; keep(); draw(); queue();
    }
    if (fromCam && S.cur) camStart();
  }

  // ---------- الباركود ----------
  const bc = c => String(c).trim().replace(/^0+(?=\d)/, '');
  function onCode(raw, cam) {
    const c = bc(digits(raw)); if (!c || !S.cur) return;
    const m = S.lines.filter(l => l.barcode.split(/[,،\s]+/).some(x => x && bc(x) === c));
    const l = m.find(x => x.got === null) || m[0];
    if (l) { beep(true); return lineSheet(l, cam); }
    beep(false); extraSheet(String(raw).trim(), undefined, cam);
  }
  let cam = null;
  function loadZx() { return window.ZXing ? Promise.resolve() : new Promise((ok, bad) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'; s.onload = ok; s.onerror = () => bad(new Error('مقدرتش أشغّل قارئ الباركود - اتأكد من النت')); document.head.appendChild(s); }); }
  function eanOk(c) { if (!/^\d+$/.test(c)) return false; let s = 0; for (let i = c.length - 2, w = 3; i >= 0; i--, w = 4 - w) s += +c[i] * w; return (10 - s % 10) % 10 === +c[c.length - 1]; }
  async function camStart() {
    if (cam) return;
    const el = document.createElement('div'); el.className = 'rp-cam';
    el.innerHTML = '<video playsinline muted></video><div class="bx"></div><div class="tx">حط الباركود جوه المربع</div><div class="cb"><button data-c="t">🔦 الفلاش</button><button data-c="x">✕ قفل</button></div>';
    document.body.appendChild(el);
    const me = cam = { el, alive: true, stream: null }, vid = el.querySelector('video');
    let torch = false;
    el.onclick = async e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      if (b.dataset.c === 'x') return camStop();
      try { torch = !torch; await me.stream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch }] }); } catch (x) { toast('الموبايل ده مش بيدعم الفلاش من التطبيق'); }
    };
    try {
      const size = { width: { ideal: 1920 }, height: { ideal: 1080 } };
      const gum = v => navigator.mediaDevices.getUserMedia({ video: Object.assign(v, size), audio: false });
      let st = await gum({ facingMode: 'environment' });
      // نفس الكاميرا المحفوظة في باقي تطبيقات مدقق، وإلا الأساسية
      try {
        const cur = (st.getVideoTracks()[0].getSettings() || {}).deviceId, all = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
        const want = all.find(d => d.deviceId && d.deviceId === localStorage.getItem('mdqCamDev')) || all.find(d => /camera2 0\b/.test(d.label || ''));
        if (want && want.deviceId !== cur) { st.getTracks().forEach(t => t.stop()); st = await gum({ deviceId: { exact: want.deviceId } }).catch(() => gum({ facingMode: 'environment' })); }
      } catch (e) {}
      if (!me.alive) return st.getTracks().forEach(t => t.stop());
      me.stream = st; vid.srcObject = st; await vid.play();
      try { st.getVideoTracks()[0].applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {}); } catch (e) {}
      let read, last = '';
      const hit = (c, f) => {
        c = String(c || '').trim(); if (c.length < 3 || (/^(ean|upc)/i.test(f) && !eanOk(c))) return;
        if (c !== last) { last = c; return; } // لازم يتقري مرتين ورا بعض بنفس الأرقام
        camStop(); onCode(c, true);
      };
      const F = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'];
      if ('BarcodeDetector' in window) { const det = new BarcodeDetector({ formats: F }); read = async s => { const r = await det.detect(s); if (r[0]) hit(r[0].rawValue, r[0].format); }; }
      else {
        await loadZx(); const Z = window.ZXing, h = new Map([[Z.DecodeHintType.POSSIBLE_FORMATS, F.map(f => Z.BarcodeFormat[f.toUpperCase()])], [Z.DecodeHintType.TRY_HARDER, true]]), rd = new Z.MultiFormatReader(); rd.setHints(h);
        read = async s => { try { const r = rd.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(s)))); hit(r.getText(), Z.BarcodeFormat[r.getBarcodeFormat()]); } finally { rd.reset(); } };
      }
      const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
      const tick = async () => {
        if (!me.alive) return;
        try {
          const vw = vid.videoWidth, vh = vid.videoHeight, pr = vid.getBoundingClientRect(), br = el.querySelector('.bx').getBoundingClientRect();
          if (vw) {
            const k = Math.max(pr.width / vw, pr.height / vh), ox = pr.left + (pr.width - vw * k) / 2, oy = pr.top + (pr.height - vh * k) / 2;
            const x = Math.max(0, (br.left - ox) / k), y = Math.max(0, (br.top - oy) / k), w = Math.min(vw - x, br.width / k), hh = Math.min(vh - y, br.height / k), z = Math.min(1, 1000 / w);
            cv.width = Math.round(w * z); cv.height = Math.round(hh * z); cx.drawImage(vid, x, y, w, hh, 0, 0, cv.width, cv.height); await read(cv);
          }
        } catch (e) {}
        setTimeout(tick, 50);
      };
      tick();
    } catch (e) {
      if (me.alive) { camStop(); toast(/NotAllowed|Permission|denied/i.test(String(e.name || e.message)) ? 'لازم تسمح للتطبيق يستخدم الكاميرا' : /قارئ/.test(e.message) ? e.message : 'الكاميرا مش شغالة - اكتب الباركود أو دوّر بالاسم'); }
    }
  }
  function camStop() { if (!cam) return; const c = cam; cam = null; c.alive = false; if (c.stream) c.stream.getTracks().forEach(t => t.stop()); c.el.remove(); }

  // ---------- التأكيد ----------
  async function finish() {
    if (S.confirming) return;
    const left = S.lines.filter(l => l.got === null);
    if (left.length) { S.tab = 'left'; S.q = ''; $('rpQ').value = ''; draw(true); beep(false); return toast('فاضل ' + left.length + ' صنف - سجّل الكمية أو دوس «الصنف مش موجود»'); }
    if (!(await flush()) || Object.keys(S.pend).length) return toast('فيه أصناف لسه ما اتحفظتش - اتأكد من النت وجرّب تاني');
    const w = waiting();
    if (w.length) { S.tab = 'short'; draw(true); beep(false); return toast('⏳ مستني الفرع يرد على ' + w.length + ' صنف ناقص'); }
    const sh = S.lines.filter(isShort), ov = S.lines.filter(isOver), row = (a, b) => '<div class="rp-row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span style="flex:1;font-weight:700">' + esc(a) + '</span><b>' + b + '</b></div>';
    const pcs = S.lines.reduce((a, l) => a + Math.min(l.got, l.qty), 0), n = S.lines.filter(l => l.got > 0).length;
    const v = await sheet('<h3>مراجعة أخيرة · ' + esc(sn(S.cur.store)) + '</h3><div class="big">هتستلم<b>' + n + ' صنف</b>' + num(pcs) + ' قطعة · ' + esc(S.cur.type) + '</div>' +
      (sh.length ? '<b style="color:var(--red)">🔻 ناقص (الفرع وافق)</b>' + sh.map(l => row(l.name, num(l.got) + ' من ' + num(l.qty))).join('') : '') +
      (ov.length || S.extra.length ? '<b style="color:#C2570C;display:block;margin-top:10px">🔺 زيادة (مش هتترفع على السيستم)</b>' + ov.map(l => row(l.name, '+' + num(l.got - l.qty))).join('') + S.extra.map(e => row(e.name || e.code, '+' + num(e.qty))).join('') : '') +
      '<p style="font-weight:700;color:#8A4B00">⚠️ بعد التأكيد المرتجع بيترفع على السيستم وما ينفعش يترجع.</p><button class="btn green" data-v="1">✓ أكدت الاستلام</button><button class="btn ghost" data-v="">رجوع</button>');
    if (v !== '1' || !S.cur) return;
    const id = S.cur.id; S.confirming = true;
    const o = document.createElement('div'); o.className = 'rp-ov'; o.style.alignItems = 'center';
    o.innerHTML = '<div class="rp-sh" style="border-radius:24px;width:86%;text-align:center"><img src="../icon.png" alt="مدقق" style="width:64px"><h3 style="margin-top:10px">بيتأكد ويترفع على السيستم…</h3><p style="font-weight:600">ممكن ياخد دقيقة - ما تقفلش الصفحة</p></div>'; document.body.appendChild(o);
    try {
      const j = await api('repConfirm', { id });
      try { localStorage.removeItem(pk(id)); } catch (e) {}
      o.remove(); leave(); S.confirming = false; beep(true);
      const r = j.ret;
      await sheet('<h3 style="text-align:center">✅ ' + (j.empty ? 'المرتجع اتلغى' : 'اتأكد الاستلام') + '</h3><p style="text-align:center;font-weight:700;line-height:1.9">' + (j.empty ? 'مفيش ولا صنف اتسلم، فمفيش حاجة اترفعت.' : r.posId ? 'مرتجع ' + esc(sn(r.store)) + ' اترفع على السيستم - فاتورة رقم ' + esc(r.posId) + '<br>والورقة ظهرت للكاشير يطبعها.' : 'استلامك متسجل، بس الرفع على السيستم ما كملش. المخزن هيرفعه من عنده - مش مطلوب منك حاجة.') + '</p><button class="btn" data-v="">تمام</button>');
      reload();
    } catch (e) {
      o.remove(); S.confirming = false;
      if (/النت فصل/.test(msg(e))) { leave(); await reload(); alert('⚠️ النت فصل وانت بتأكد. لو المرتجع ظاهر تحت «اللي استلمته» يبقى اتأكد، ولو لسه في المنتظرة افتحه ودوس «خلصت» تاني.'); }
      else { alert('❌ ' + msg(e)); if (S.cur) { try { take((await api('repGet', { id })).lines); } catch (x) {} } }
    }
  }

  scr.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) { S.tab = b.dataset.t; S.q = ''; $('rpQ').value = ''; return draw(true); }
    if (b.dataset.n) { const l = S.lines.find(x => x.n === +b.dataset.n); return l && lineSheet(l); }
    if (b.dataset.x) return extraSheet(S.extra[+b.dataset.x].code, +b.dataset.x);
    if (b.dataset.a === 'cam') return camStart();
    if (b.dataset.a === 'fin') return finish();
    if (b.dataset.a === 'back') return history.back();
    if (b.dataset.a === 'rel' && await ask('تسيب الاستلام ده؟', 'كل الكميات اللي سجلتها هتتمسح، والمرتجع يرجع متاح لأي مندوب.', 'سيبه', true)) {
      const id = S.cur.id; if (flushing) await flushing;
      try { await api('repRelease', { id }); try { localStorage.removeItem(pk(id)); } catch (x) {} leave(); toast('المرتجع رجع متاح'); reload(); } catch (x) { toast(msg(x)); }
    }
  });

  let armed = false;
  addEventListener('popstate', async () => {
    if (swallow) { swallow = false; return; }
    if (!S.cur) { if (sh) { viaPop = true; shClose(); } return; }
    if (S.confirming || cam || sh) { if (!S.confirming) { camStop(); shClose(); } return history.pushState({ rep: 1 }, ''); }
    await flush(); if (S.cur) { leave(); reload(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { camStop(); if (S.cur) flush(); } else if (S.cur) queue(100); else if (armed) reload(); });
  addEventListener('online', () => { if (S.cur) queue(100); });

  window.repStartUI = function () {
    if (armed) return; armed = true;
    applyLook(); document.querySelector('header .hbar').appendChild(gear); loadMe();
    document.querySelector('main').appendChild(sec); document.body.appendChild(scr);
    $('rpQ').addEventListener('input', e => { S.q = digits(e.target.value); draw(); });
    $('rpQ').addEventListener('keydown', e => { if (e.key === 'Enter') { const v = digits(e.target.value).trim(); if (/^\d{3,}$/.test(v)) { e.target.value = ''; S.q = ''; e.target.blur(); draw(); onCode(v); } } });
    reload(true);
    setInterval(() => { if (!S.cur && !document.hidden) reload(); }, 60000);
  };
  if (typeof isRep === 'function' && isRep() && document.body.classList.contains('repmode')) window.repStartUI();
})();
