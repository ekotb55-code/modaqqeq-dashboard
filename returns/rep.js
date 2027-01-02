// ===== 🚚 شاشة المندوب (الصلاحية «مندوب») - استلام المرتجعات من الفروع =====
// بيشوف الفروع المنتظرة، يختار، يعمل سكان لكل صنف (كامل / مش كامل)، ويأكد ← المرتجع بيترفع لوحده.
// بيستخدم من index.html: api / esc / sn / dt / toast / msg / $. السيرفر: RepReturns.gs
(function () {
  const S = { wait: [], done: [], cur: null, lines: [], extra: [], pend: {}, tab: 'left', q: '', saving: false, timer: null, poll: null, busy: false, at: 0, old: '', bio: false };
  const key = s => String(s || '').toLowerCase().replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
  const digits = v => String(v == null ? '' : v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  // القاعدة (22/12): المندوب ما بيكتبش أرقام. يا يستلم الكمية المكتوبة كاملة، يا الصنف يتلغي من المرتجع والفرع بيتبلّغ (got = 0)
  // الكرتونة فيها كام: من آخر الاسم («... *12») زي استلام الفواتير
  const packOf = n => { const m = /[*×]\s*(\d{1,4})\s*$/.exec(String(n || '').trim()); return m && +m[1] >= 2 ? +m[1] : 0; };
  const cartons = (q, p) => { const c = Math.floor(q / p), r = q - c * p; return '= ' + [c ? c + ' كرتونة' : '', r ? r + ' فرط' : ''].filter(Boolean).join(' + '); };

  const css = document.createElement('style');
  css.textContent = `
  body.repmode .tabs, body.repmode #savBar, body.repmode .shareb, body.repmode main > *:not(#repSec) { display: none !important; }
  body.repmode main { padding: calc(12px + env(safe-area-inset-top)) 12px 12px; max-width: 640px; }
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
  .rp-ov { position: fixed; inset: 0; background: rgba(8,20,36,.72); z-index: 45; display: flex; align-items: flex-end; justify-content: center; }
  .rp-sh { background: var(--sf); color: var(--text); width: 100%; max-width: 640px; border-radius: 24px 24px 0 0; padding: 20px 18px calc(18px + env(safe-area-inset-bottom)); max-height: calc(92vh / var(--z, 1)); overflow-y: auto; }
  .rp-sh h3 { margin: 0 0 12px; font-size: 20px; } .rp-sh .big { background: var(--soft); border-radius: 16px; padding: 12px; text-align: center; margin-bottom: 12px; font-weight: 700; } .rp-sh .big b { display: block; font-size: 42px; line-height: 1.25; color: var(--navy); }
  .rp-sh .btn { width: 100%; margin-bottom: 10px; padding: 13px; font-size: 18px; } .rp-sh .btn.green { font-size: 22px; padding: 16px; } .rp-sh input { width: 100%; font-size: 20px; text-align: center; margin-bottom: 10px; } .rp-sh label { font-weight: 700; font-size: 14px; flex: 1; }
  .rp-pic { flex: none; width: 58px; height: 58px; border-radius: 12px; background: #fff; border: 1px solid var(--line); display: grid; place-items: center; overflow: hidden; } .rp-pic img { width: 100%; height: 100%; object-fit: contain; min-width: 0; min-height: 0; } .rp-pic img.no { width: 58%; height: 58%; opacity: .45; }
  .rp-pic.lg { width: 168px; height: 168px; border-radius: 20px; margin: 0 auto 12px; position: relative; } .rp-pic.lg.has { cursor: zoom-in; } .rp-pic.lg.has::after { content: '🔍'; position: absolute; bottom: 6px; left: 8px; font-size: 18px; }
  .rp-pic.wait { animation: rpw 1s ease-in-out infinite alternate; } @keyframes rpw { to { opacity: .45; } }
  .rp-sh h3.it { text-align: center; margin: 0 0 2px; line-height: 1.5; } .rp-bcd { text-align: center; direction: ltr; color: var(--muted); font-weight: 600; margin-bottom: 12px; }
  .rp-zoom { position: fixed; inset: 0; background: rgba(8,16,28,.94); z-index: 55; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 18px; } .rp-zoom b { color: #fff; font-size: 18px; text-align: center; } .rp-zoom img { width: 100%; max-width: 600px; height: 62%; object-fit: contain; background: #fff; border-radius: 18px; }
  .rp-cam { position: fixed; inset: 0; background: #000; z-index: 40; } .rp-cam video { width: 100%; height: 100%; object-fit: cover; } .rp-cam .bx { position: absolute; left: 7%; right: 7%; top: 32%; height: 24%; border: 3px solid #fff; border-radius: 18px; box-shadow: 0 0 0 2000px rgba(0,0,0,.4); }
  .rp-cam .cb { position: absolute; bottom: calc(26px + env(safe-area-inset-bottom)); left: 16px; right: 16px; display: flex; gap: 10px; } .rp-cam .cb button { flex: 1; padding: 15px; font-size: 17px; background: #fff; color: var(--navy); }
  .rp-cam .tx { position: absolute; top: calc(24px + env(safe-area-inset-top)); left: 16px; right: 16px; color: #fff; text-align: center; font-weight: 800; font-size: 18px; z-index: 1; }
  .rp-ask { background: #FFF4E5; color: #8A4B00; border-radius: 12px; padding: 10px 12px; margin: 6px 12px 0; font-weight: 700; }
  body.repmode #toast { z-index: 60; top: calc(14px + env(safe-area-inset-top)); bottom: auto; }
  body.repmode { background: var(--bg) !important; color: var(--text); zoom: var(--z, 1); }
  body.repmode header { display: none !important; } /* (24/12) من غير هيدر: الترحيب أول حاجة فوق، زي المحصّل */
  body.repmode input { background: var(--sf); color: var(--text); border-color: var(--line); } body.repmode input::placeholder { color: var(--muted); }
  body.repmode .btn.ghost { background: var(--sf); color: var(--navy); border-color: var(--line); } body.repmode .empty, body.repmode .mbox { background: var(--sf); color: var(--muted); } body.repmode .mbox .btn.ghost { color: var(--navy); }
  body.repmode .btn.soft { background: var(--soft); color: var(--navy); }
  .rp-find { width: 100%; margin: 0 0 12px; font-size: 16px; padding: 13px 16px; border-radius: 18px; box-shadow: var(--shadow); }
  .rp-old { text-align: center; color: var(--muted); font-weight: 700; font-size: 13px; margin: 0 0 10px; }
  .st-av { position: relative; width: 96px; height: 96px; border-radius: 50%; margin: 2px auto 6px; padding: 0; display: grid; place-items: center; background: linear-gradient(135deg, var(--main), var(--main-2)); color: #fff; font-size: 40px; font-weight: 800; } .st-av img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; } .st-av i { position: absolute; bottom: -2px; left: -2px; width: 34px; height: 34px; border-radius: 50%; background: var(--sf); display: grid; place-items: center; font-style: normal; font-size: 17px; box-shadow: var(--shadow); }
  .st-n { text-align: center; font-weight: 800; font-size: 20px; } .st-h { text-align: center; color: var(--muted); font-size: 13px; font-weight: 600; margin-bottom: 10px; }
  .st-r { display: flex; width: 100%; align-items: center; gap: 12px; padding: 13px 6px; background: none; color: var(--text); border-radius: 0; border-top: 1px solid var(--line); text-align: right; font-size: 17px; } .st-r > span:first-child { font-size: 21px; width: 28px; text-align: center; } .st-r .l { flex: 1; font-weight: 700; } .st-r .l small { display: block; color: var(--muted); font-weight: 600; font-size: 12.5px; }
  .st-sk { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 2px 0 14px; } .st-sk button { padding: 10px 4px 8px; font-size: 13px; border: 2.5px solid transparent; } .st-sk button.on { border-color: var(--green); } .st-sk button b { display: block; height: 26px; border-radius: 8px; margin-bottom: 6px; }
  .st-z { display: flex; align-items: center; gap: 10px; padding: 0 0 14px; } .st-z button { width: 58px; height: 50px; background: var(--soft); color: var(--navy); font-weight: 800; padding: 0; } .st-z span { flex: 1; text-align: center; font-weight: 800; }
`;
  document.head.appendChild(css);

  // ---------- ⚙️ الإعدادات (بتتحفظ على الموبايل) ----------
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; };
  // نفس ثيمات التطبيق المجمع (lib/skins.dart): [id, الاسم, الأساسي, الغامق, الخلفية, خلفية2, السطح, الكلام, الكلام الخفيف, ليلي]
  const SKINS = [['orange', '🧡 أبو سمرة', '#D9480F', '#B23A0A', '#F6F7FB', '#FFF1EA', '#FFFFFF', '#17212E', '#6B7785', 0], ['classic', '💙 مدقق الأزرق', '#1479D3', '#0B4F95', '#F2F6FB', '#E4EEF9', '#FFFFFF', '#1B2633', '#6B7785', 0], ['mint', '🌿 نعناع', '#0E9F8C', '#07695E', '#EFFAF7', '#DDF4EE', '#FFFFFF', '#15302C', '#5E7A75', 0],
    ['sunset', '🌅 غروب', '#F2643B', '#D6336C', '#FFF5EF', '#FFE6DA', '#FFFFFF', '#3A1F1A', '#8A6A62', 0], ['lavender', '💜 لافندر', '#7C5CD6', '#4E3AA6', '#F6F2FF', '#EAE2FF', '#FFFFFF', '#261D3D', '#746A8C', 0],
    ['night', '🌙 ليل أزرق', '#1E88E5', '#0A2A4F', '#0D1726', '#20385A', '#172A44', '#EAF2FF', '#8FA6C4', 1], ['gold', '✨ فحمي ذهبي', '#C9A24A', '#8A6A1F', '#141414', '#38332A', '#242424', '#F5EFE3', '#A89F8C', 1]];
  // 📏 7 درجات زي المحصّل (24/12). اللي كان مختار من الـ6 القديمة (rep_size) بيتحوّل لأقرب درجة
  const SIZES = [[.8, 'صغير جدًا'], [.88, 'صغير'], [.94, 'صغير شوية'], [1, 'وسط'], [1.08, 'كبير شوية'], [1.18, 'كبير'], [1.3, 'كبير جدًا']];
  if (ls('rep_size7') === null && ls('rep_size') !== null) { const o = [0, 1, 3, 4, 5, 6][parseInt(ls('rep_size'), 10)]; if (o !== undefined) ls('rep_size7', String(o)); }
  const skinId = () => SKINS.some(k => k[0] === ls('rep_skin')) ? ls('rep_skin') : 'orange';
  const sizeI = () => { const x = parseInt(ls('rep_size7'), 10); return x >= 0 && x < SIZES.length ? x : 3; };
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
    paintAv();
  }
  function paintAv() { const a = document.querySelector('.st-av'); if (a) a.innerHTML = avIn(); hello(); }
  const avIn = () => (ph && ph.img ? '<img src="' + esc(ph.img) + '" alt="صورتك">' : esc(String(me || '؟').trim().charAt(0))) + (acc ? '<i>📷</i>' : '');
  const row = (id, ic, l, sub, end) => '<button class="st-r" type="button" id="' + id + '"><span>' + ic + '</span><span class="l">' + l + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (end || '') + '</button>';
  // 👋 الترحيب (نفس شكل المحصّل - الستايل والأدوات من colme.js)
  const hi = document.createElement('div'); hi.className = 'cmhi';
  const isToday = d => !!d && new Date(d).toDateString() === new Date().toDateString();
  function hello() {
    const K = window.cmKit; if (!K || !armed) return;
    const n = new Set(S.wait.map(r => r.store)).size, got = S.done.filter(r => r.wh !== 'اتلغى' && isToday(r.repDone)).length, chips = [];
    if (S.at) chips.push(n ? '🏪 ' + n + ' فرع منتظر' : '✅ مفيش فروع منتظرة', '✅ استلمت النهارده ' + got + ' مرتجع');
    hi.innerHTML = '<button class="av" type="button" aria-label="الإعدادات">' + K.avHtml(ph, me) + '</button><div class="tx"><div class="g">' + K.greet() + ' يا ' + esc(K.first(me)) + ' 👋</div><div class="d">' + esc(new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })) + '</div>' +
      (chips.length ? '<div class="ch">' + chips.map(c => '<span>' + c + '</span>').join('') + '</div>' : '') + '</div><button class="st" type="button" aria-label="الإعدادات">' + K.GEAR + '</button>';
    hi.querySelector('.av').onclick = hi.querySelector('.st').onclick = () => settings();
  }
  // 📦 الانترو: كراتين ومنتجات نازلة (شكل المحصّل بالظبط بس بدل الفلوس)
  function drawBox(x, z, p) {
    x.lineWidth = 2;
    if (p.k) { // علبة منتج
      const w = z * .4, h = z * .62, c = ['#2FA36B', '#3B82F6', '#EC5F8B', '#FFC93C'][Math.floor(p.c * 4)];
      x.fillStyle = c; x.strokeStyle = 'rgba(0,0,0,.28)'; x.fillRect(-w / 2, -h / 2, w, h); x.strokeRect(-w / 2, -h / 2, w, h);
      x.fillStyle = '#fff'; x.fillRect(-w / 2 + 2, -h * .08, w - 4, h * .3); x.fillStyle = '#334155'; x.fillRect(-w * .3, -h / 2 - h * .16, w * .6, h * .16);
    } else { // كرتونة
      const w = z * .92, h = z * .7;
      x.fillStyle = '#D9A066'; x.strokeStyle = '#8A5A2B'; x.fillRect(-w / 2, -h / 2, w, h); x.strokeRect(-w / 2, -h / 2, w, h);
      x.fillStyle = '#F3D9B1'; x.fillRect(-w * .09, -h / 2 + 1, w * .18, h - 2);
      x.beginPath(); x.moveTo(-w / 2, -h * .2); x.lineTo(w / 2, -h * .2); x.stroke();
    }
  }
  window.repIntro = function (fromLoad) {
    hello();
    const n = new Set(S.wait.map(r => r.store)).size;
    window.cmKit.intro(fromLoad, { ph, line: n ? '🏪 ' + n + ' فرع منتظر' : 'يلا بينا نستلم 💪', draw: drawBox, offer: () => S.bio && !S.cur && !sh });
  };
  let viaPop = false, swallow = false;
  async function settings() {
    const K = window.cmKit, inst = !$('instH').classList.contains('hidden'), bio = K && K.bioMine(), bioOk = K && (bio || S.bio) && await K.bioAvail();
    if (sh || S.cur) return; // فتح حاجة تانية في الثانية دي
    history.pushState({ rep: 2 }, ''); viaPop = false;
    const v = await sheet('<button class="st-av" id="stAv" type="button" aria-label="صورتك">' + avIn() + '</button><div class="st-n">' + esc(me) + '</div><div class="st-h">🚚 مندوب' + (acc ? ' · دوس على الصورة تغيّرها' : '') + '</div>' +
      '<div class="st-r"><span>🎨</span><span class="l">الثيم</span></div><div class="st-sk">' + SKINS.map(k => '<button type="button" data-sk="' + k[0] + '" style="background:' + k[4] + ';color:' + k[7] + '"><b style="background:linear-gradient(135deg,' + k[2] + ',' + k[3] + ')"></b>' + k[1] + '</button>').join('') + '</div>' +
      '<div class="st-r"><span>🔠</span><span class="l">حجم الشاشة<small>7 درجات · الكتابة والزراير كلها</small></span></div><div class="st-z"><button type="button" data-z="1" style="font-size:25px" aria-label="كبّر" dir="ltr">أ+</button><span id="stZ"></span><button type="button" data-z="-1" style="font-size:16px" aria-label="صغّر" dir="ltr">أ-</button></div>' +
      (bioOk ? row('stBio', '👆', 'الدخول بالبصمة', bio ? 'متفعّلة على الموبايل ده' : 'تفتح التطبيق بصباعك بدل كلمة السر', '<span class="cm-tg' + (bio ? ' on' : '') + '"></span>') : '') +
      row('stShare', '🔗', 'مشاركة التطبيق', 'اللينك وصورة QR') + (inst ? row('stInst', '📲', 'حمّل التطبيق على الموبايل') : '') +
      (acc ? row('stPass', '🔑', 'تغيير كلمة السر') : '') + row('stOut', '🚪', '<span style="color:var(--red)">خروج</span>') +
      '<button class="btn ghost" data-v="" style="margin-top:10px">قفل</button>', el => {
      const paint = () => { el.querySelectorAll('[data-sk]').forEach(b => b.classList.toggle('on', b.dataset.sk === skinId())); el.querySelector('#stZ').textContent = SIZES[sizeI()][1] + ' (' + (sizeI() + 1) + ' من 7)'; };
      paint();
      el.addEventListener('click', e => {
        const k = e.target.closest('[data-sk]'), z = e.target.closest('[data-z]');
        if (k) { ls('rep_skin', k.dataset.sk); applyLook(); paint(); }
        if (z) { ls('rep_size7', String(Math.max(0, Math.min(SIZES.length - 1, sizeI() + Number(z.dataset.z))))); applyLook(); paint(); }
      });
      const go = (id, val) => { const b = el.querySelector('#' + id); if (b) b.onclick = () => shClose(val); };
      go('stShare', 'share'); go('stInst', 'inst'); go('stPass', 'pass'); go('stOut', 'out'); go('stBio', 'bio'); if (acc) go('stAv', 'photo');
    });
    if (!viaPop) { swallow = true; history.back(); } // الرجوع ده بتاعنا: ما يقفلش النافذة اللي هتتفتح بعده
    viaPop = false;
    if (v === 'share') return shareApp();
    if (v === 'inst') return install();
    if (v === 'photo') return photo();
    if (v === 'pass') return passwd();
    if (v === 'bio') return bio ? K.bioOff(ask) : K.bioOn();
    if (v === 'out' && await ask('تخرج من حسابك؟', bio ? 'تقدر تدخل تاني بالبصمة.' : 'هتحتاج تدخل بكلمة السر تاني.', 'خروج', true)) logout();
  }
  async function photo() {
    const v = await sheet('<h3 style="text-align:center">صورتك</h3><button class="btn" data-v="cam">📷 صوّر نفسك</button><button class="btn soft" data-v="gal">🖼️ صورة من المعرض</button>' + (ph ? '<button class="btn ghost" data-v="del" style="color:var(--red)">شيل الصورة</button>' : '') + '<button class="btn ghost" data-v="">رجوع</button>');
    if (!v) return;
    if (v === 'del') { try { await mapi('repPhoto', { image: '' }); ph = null; ls(phK(), null); paintAv(); toast('الصورة اتشالت'); } catch (e) { toast(msg(e)); } return; }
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
        ph = { id: j.photo, img: d }; ls(phK(), JSON.stringify(ph)); paintAv(); toast('الصورة اتحفظت ✓');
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
      try { await mapi('repPass', { old: o, next: n }); const t = window.cmKit ? await window.cmKit.bioRenew() : ''; shClose(); toast('كلمة السر اتغيرت ✓' + t); }
      catch (x) { e.textContent = msg(x); b.disabled = false; b.textContent = 'حفظ'; }
    };
  });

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
  const find = document.createElement('input'); find.className = 'rp-find'; find.type = 'search'; find.placeholder = '🔍 دوّر على فرع'; find.autocomplete = 'off'; find.setAttribute('aria-label', 'دوّر على فرع');
  const box = document.createElement('div'); sec.append(hi, find, box);
  find.oninput = () => home();
  // 💾 آخر قايمة محفوظة على الموبايل: بتظهر فورًا وبعدين بتتحدّث (الاستلام نفسه السيرفر هو اللي بيأكده)
  const cacheK = () => 'rep_cache_' + me;
  function cacheShow() {
    try { const c = JSON.parse(ls(cacheK()) || 'null'); if (!c || !isToday(c.at)) return false; S.wait = c.wait || []; S.done = c.done || []; S.at = c.at; S.old = 'بيحدّث القايمة…'; home(); return true; } catch (e) { return false; }
  }
  function home() {
    const by = {}, fq = key(find.value), hit = r => !fq || key(sn(r.store)).includes(fq) || key(r.store).includes(fq), wait = S.wait.filter(hit), done = S.done.filter(hit);
    hello();
    wait.forEach(r => { (by[r.store] = by[r.store] || []).push(r); });
    const stores = sSort(Object.keys(by));
    const chip = t => '<span class="chip ' + (t === 'تالف' ? 'c-bad' : 'c-ok') + '">' + esc(t) + '</span>';
    box.innerHTML = (S.old ? '<div class="rp-old">' + esc(S.old) + '</div>' : '') + '<div class="rp-h"><h2>↩️ الفروع المنتظرة (' + stores.length + ')</h2><button class="btn soft" data-a="reload">🔄 تحديث</button></div>' +
      (stores.length ? stores.map(s => by[s].map(r => {
        const lock = r.rep && !r.mine;
        return '<button class="rp-card' + (r.mine ? ' mine' : lock ? ' lock' : '') + '" data-a="open" data-id="' + esc(r.id) + '"><div class="rp-row"><span class="nm">🏪 ' + esc(sn(s)) + '</span><span class="sp"></span>' + chip(r.type) + '</div>' +
          '<div class="mt">مرتجع رقم ' + r.no + ' · ' + r.items + ' صنف · ' + num(r.qty) + ' قطعة · اتعمل ' + dt(r.at) + '</div>' +
          (r.mine ? '<div class="mt" style="color:#B45309">▶ كمّل الاستلام</div>' : lock ? '<div class="mt" style="color:#B45309">🔒 بيستلمه ' + esc(r.rep) + '</div>' : '') + '</button>';
      }).join('')).join('') : '<div class="empty">' + (fq ? 'مفيش فرع منتظر بالاسم ده' : '✅ مفيش مرتجعات منتظرة دلوقتي') + '</div>') +
      (done.length ? '<div class="rp-h" style="margin-top:22px"><h2 style="font-size:17px">اللي استلمته (آخر يومين)</h2></div>' + done.map(r =>
        '<div class="rp-card"><div class="rp-row"><b>' + esc(sn(r.store)) + '</b> <span class="mt" style="margin:0">رقم ' + r.no + ' · ' + r.items + ' صنف · ' + dt(r.repDone) + '</span><span class="sp"></span>' + stateChip(r) + '</div>' + showBtn(r) + '</div>').join('') : '');
  }
  // المندوب يظهر المرتجع للكاشير اللي فاتح (حتى لو اتخفى أو اتطبع)
  function showBtn(r) {
    if (r.wh === 'اتلغى') return '';
    const st = r.hid ? '🙈 الكاشير أخفاه' : r.prints && !(r.shown && r.shown > (r.lastPrint || '')) ? '🖨️ اتطبع ' + r.prints + ' مرة' : '👁️ ظاهر عند الكاشير';
    return '<div class="rp-row" style="margin-top:10px"><span class="mt" style="margin:0">' + st + '</span><span class="sp"></span><button class="btn soft" data-a="show" data-id="' + esc(r.id) + '">🖨️ أظهره للكاشير</button></div>';
  }
  async function showIt(id, b) {
    if (b) b.disabled = true;
    try {
      const j = await api('repShow', { id });
      const i = S.done.findIndex(x => x.id === id); if (i >= 0) S.done[i] = j.ret;
      home(); beep(true);
      await sheet('<h3 style="text-align:center">🖨️ المرتجع بقى ظاهر للكاشير</h3><p style="text-align:center;font-weight:700;line-height:1.9">مرتجع رقم ' + j.ret.no + ' · ' + esc(sn(j.ret.store)) + '<br>قول للكاشير يدوس «🔄 تحديث المرتجعات» في الوردية، وهيظهر له فوق يطبعه.</p><button class="btn" data-v="">تمام</button>');
    } catch (e) { toast(msg(e)); }
    if (b) b.disabled = false;
  }
  function stateChip(r) {
    if (r.wh === 'اتلغى') return '<span class="chip c-wait">اتلغى - مفيش أصناف</span>';
    return r.posId ? '<span class="chip c-ok">✓ اترفع #' + esc(r.posId) + '</span>' : '<span class="chip c-warn">✓ اتأكد - المخزن هيرفعه</span>';
  }
  async function reload(first) {
    if (first && !S.at) box.innerHTML = '<div class="empty">بيحمّل الفروع…</div>';
    try {
      const j = await api('repList', { disp: first ? 1 : 0 });
      S.wait = j.wait || []; S.done = j.done || []; S.bio = !!j.bio; S.at = Date.now(); S.old = '';
      ls(cacheK(), JSON.stringify({ wait: S.wait, done: S.done, at: S.at }));
      if (j.disp) {
        const n = {}, o = {};
        Object.keys(j.disp.names || {}).forEach(k => { n[sdK(k)] = j.disp.names[k]; });
        Object.keys(j.disp.order || {}).forEach(k => { o[sdK(k)] = Number(j.disp.order[k]); });
        SD = { n, o }; try { localStorage.setItem('retSD', JSON.stringify(SD)); } catch (e) {}
      }
      home();
    } catch (e) {
      if (S.old) { S.old = '⚠️ دي آخر قايمة محفوظة (الساعة ' + new Date(S.at).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }) + ') - دوس «تحديث»'; home(); }
      if (first && !S.at) box.innerHTML = '<div class="empty">' + esc(msg(e)) + '<br><br><button class="btn" data-a="reload">جرّب تاني</button></div>'; else toast(msg(e));
    }
  }
  sec.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'reload') return reload(!S.at);
    if (b.dataset.a === 'show') return showIt(b.dataset.id, b);
    const r = S.wait.find(x => x.id === b.dataset.id); if (r) open(r, b);
  });

  // ---------- الاستلام ----------
  const pk = id => 'rep_p_' + id;
  const keep = () => { try { localStorage.setItem(pk(S.cur.id), JSON.stringify({ p: S.pend })); } catch (e) {} };
  async function open(r, btn) {
    if (S.busy) return;
    if (r.rep && !r.mine) return toast('المرتجع ده بيستلمه ' + r.rep + ' دلوقتي');
    if (!r.mine && !(await ask('تبدأ استلام مرتجع ' + sn(r.store) + '؟', r.items + ' صنف · ' + num(r.qty) + ' قطعة · ' + r.type + '. الفرع مش هيقدر يعدّل فيه بعد ما تبدأ.', 'ابدأ الاستلام'))) return;
    S.busy = true; if (btn) btn.disabled = true;
    try {
      const j = await api('repStart', { id: r.id });
      S.cur = j.ret; S.lines = j.lines; S.pend = {}; S.tab = 'left'; S.q = '';
      try { const c = JSON.parse(localStorage.getItem(pk(r.id)) || 'null'); if (c) { S.pend = c.p || {}; Object.keys(S.pend).forEach(n => { if (S.pend[n] === null || typeof S.pend[n] !== 'object') S.pend[n] = { g: S.pend[n], h: 'اختيار' }; }); } } catch (e) {}
      overlay(); imgLoad(S.cur.store);
      scr.classList.remove('hidden'); history.pushState({ rep: 1 }, ''); draw(true); queue();
    } catch (e) { toast(msg(e)); reload(); }
    S.busy = false; if (btn) btn.disabled = false;
  }
  // اللي اتسجل على الموبايل ولسه ما اترفعش بيتحط فوق بيانات السيرفر
  function overlay() { S.lines.forEach(l => { if (l.n in S.pend) { const p = S.pend[l.n]; l.got = p.g; l.how = p.g === null ? '' : p.h; } }); }
  // الفوارغ (النظام الجديد بس): المندوب بيكتب اللي لقاه. الصنف العادي: كامل أو مرفوض
  const isFar = l => !!(S.cur && S.cur.rv && l.empty);
  const isShort = l => l.got !== null && l.got < l.qty && !(isFar(l) && l.got > 0);
  const isMod = l => isFar(l) && l.got > 0 && l.got !== l.qty, isLess = l => isMod(l) && l.got < l.qty;
  const howTxt = l => !S.cur || !S.cur.rv || l.got === null || !l.how ? '' : l.how === 'سكان' ? '📷 استلام بالسكان' : '👆 استلام بالاختيار';

  // ---------- 🖼️ صور الأصناف ----------
  // نفس مصدر الصور اللي في التطبيق المجمع وقت عمل المرتجع: سيرفر الجرد (pos-assist) بيرجّع الرابط، والموبايل بيحمّل الصورة متصغّرة
  // الروابط بتتحفظ على الموبايل (أسبوع، واللي مالوش صورة يوم) علشان ما نطلبهاش كل مرة. لو حاجة وقعت: لوجو مدقق والاستلام بيكمّل عادي
  const IMG_API = 'https://script.google.com/macros/s/AKfycbxiYCsRbeAIv4thVAdpfri8UsbFvKUvZqDxBvE3RLfzc_JrXlWAhnaIYJn84mWDbzAb/exec', IMG_KEY = 'b4d1771abd401101';
  const DAY = 864e5, code1 = l => String(l.barcode || '').split(/[,،\s]+/).filter(Boolean)[0] || '';
  const thumb = (u, w) => 'https://images.weserv.nl/?url=' + encodeURIComponent(u.replace(/^https?:\/\//, '')) + '&w=' + w + '&h=' + w + '&fit=inside&q=70&output=jpg&maxage=1y';
  let imgs = {}, imgStore = '', imgWait = {}; // imgs = { الباركود: [الرابط أو '', الوقت] } للفرع المفتوح
  const imgBad = {};
  const imgK = s => 'rep_im_' + s;
  function imgLoad(store) {
    imgStore = store; imgWait = {};
    try { imgs = JSON.parse(ls(imgK(store)) || '{}') || {}; } catch (e) { imgs = {}; }
    Object.keys(imgs).forEach(c => { const x = imgs[c]; if (!x || Date.now() - x[1] > (x[0] ? 7 : 1) * DAY) delete imgs[c]; });
    imgFetch(store, S.lines.map(code1).filter((c, i, a) => c && !(c in imgs) && a.indexOf(c) === i));
  }
  async function imgFetch(store, codes) {
    codes.forEach(c => { imgWait[c] = 1; });
    for (let i = 0; i < codes.length && store === imgStore; i += 15) { // السيرفر بياخد 15 في المرة
      const part = codes.slice(i, i + 15);
      let m = null;
      try {
        const r = await fetch(IMG_API + '?key=' + IMG_KEY + '&action=posImgs&jstore=' + encodeURIComponent(store), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ codes: part }) });
        const j = await r.json(); if (j.ok) m = j.imgs || {};
      } catch (e) {}
      if (store !== imgStore) return;
      part.forEach(c => { delete imgWait[c]; if (m && c in m) imgs[c] = [String(m[c] || ''), Date.now()]; });
      if (m) ls(imgK(store), JSON.stringify(imgs));
      picPaint(part);
      if (!m) { const rest = codes.slice(i + 15); rest.forEach(c => { delete imgWait[c]; }); picPaint(rest); return; } // وقع: لوجو دلوقتي، وبنجرّب تاني لما المرتجع يتفتح
    }
  }
  const picUrl = c => { const x = imgs[c]; return x && x[0] && !imgBad[x[0]] ? x[0] : ''; };
  const picIn = c => { const u = picUrl(c); return u ? '<img src="' + esc(thumb(u, 320)) + '" data-u="' + esc(u) + '" alt="" loading="lazy" decoding="async">' : '<img class="no" src="../icon.png" alt="">'; };
  const picCls = c => picUrl(c) ? 'has' : imgWait[c] ? 'wait' : '';
  const pic = (l, big) => { const c = code1(l); return '<span class="rp-pic ' + (big ? 'lg ' : '') + picCls(c) + '" data-pic="' + esc(c) + '">' + picIn(c) + '</span>'; };
  function picPaint(codes) {
    document.querySelectorAll('[data-pic]').forEach(el => {
      const c = el.dataset.pic; if (codes.indexOf(c) < 0) return;
      el.classList.remove('has', 'wait'); if (picCls(c)) el.classList.add(picCls(c)); el.innerHTML = picIn(c);
    });
  }
  // الصورة اتمسحت من البرنامج أو ما حمّلتش: لوجو مدقق مكانها
  document.addEventListener('error', e => {
    const t = e.target, u = t && t.dataset && t.dataset.u; if (!u) return;
    const p = t.closest('[data-pic]'); if (!p) return;
    imgBad[u] = 1; picPaint([p.dataset.pic]);
  }, true);
  addEventListener('online', () => { Object.keys(imgBad).forEach(u => { delete imgBad[u]; }); if (S.cur) imgLoad(S.cur.store); });
  let zm = null;
  function zoomClose() { if (zm) { zm.remove(); zm = null; } }
  function zoom(c, name) {
    const u = picUrl(c); if (!u) return;
    zoomClose(); zm = document.createElement('div'); zm.className = 'rp-zoom';
    zm.innerHTML = '<b>' + esc(name) + '</b><img src="' + esc(thumb(u, 320)) + '" alt=""><button class="btn" type="button">✕ قفل</button>';
    const i = zm.querySelector('img'), big = new Image(); big.onload = () => { i.src = big.src; }; big.src = thumb(u, 1000); // الصغيرة على طول، والكبيرة أول ما توصل
    zm.onclick = zoomClose; document.body.appendChild(zm);
  }

  const scr = document.createElement('div'); scr.className = 'rp-full hidden';
  scr.innerHTML = '<div class="rp-top"><div class="rp-row"><button data-a="back">➜</button><b id="rpT" style="flex:1"></b><span id="rpS" style="font-size:13px;font-weight:700"></span><button data-a="rel" title="سيب الاستلام لمندوب تاني">🔓 سيبه</button></div><div class="rp-tabs" id="rpTabs"></div></div>' +
    '<div class="rp-prog" id="rpP"></div><div class="rp-list" id="rpL"></div>' +
    '<div class="rp-bot"><input id="rpQ" enterkeyhint="search" autocomplete="off" placeholder="دوّر بالاسم أو اكتب الباركود"><div class="rp-row"><button class="rp-scan" data-a="cam">📷 اعمل سكان</button><button class="rp-fin" data-a="fin">✅<br>خلصت</button></div></div>';

  function item(l) {
    const st = l.got === null ? '' : isShort(l) ? 'short' : 'ok', p = packOf(l.name);
    return '<button class="rp-it ' + st + '" data-n="' + l.n + '">' + pic(l) + '<span class="n">' + esc(l.name) + '<small>' + (p ? cartons(l.qty, p) : esc(l.barcode.split(/[,،]/)[0])) + (howTxt(l) ? ' · ' + howTxt(l) : '') + (isMod(l) ? ' · ✏️ الفرع كاتب ' + num(l.qty) : '') + '</small></span>' +
      '<span class="q">' + num(isMod(l) ? l.got : l.qty) + (st ? '<small style="color:var(--' + (st === 'ok' ? 'green' : 'red') + ')">' + (isMod(l) ? '✏️ اتعدّل' : st === 'ok' ? '✓ اتسلم' : '🚫 اتلغى') + '</small>' : '') + '</span></button>';
  }
  function draw(top) {
    if (!S.cur) return;
    const L = S.lines, left = L.filter(l => l.got === null), sh = L.filter(isShort), ok = L.filter(l => l.got !== null && !isShort(l));
    $('rpT').textContent = sn(S.cur.store) + ' · مرتجع ' + S.cur.no + ' (' + S.cur.type + ')';
    $('rpTabs').innerHTML = [['left', 'المتبقي (' + left.length + ')'], ['ok', '✓ اتسلم (' + ok.length + ')'], ['short', '🚫 مش كامل (' + sh.length + ')']]
      .map(t => '<button class="' + (S.tab === t[0] ? 'on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>').join('');
    $('rpP').innerHTML = 'اتسجل ' + (L.length - left.length) + ' من ' + L.length + ' صنف<i><span style="width:' + (L.length ? (L.length - left.length) / L.length * 100 : 100) + '%"></span></i>';
    const q = key(S.q);
    let h;
    if (q && !/^\d+$/.test(q)) { const f = L.filter(l => q.split(' ').every(x => key(l.name).includes(x))); h = f.map(item).join('') || '<div class="empty">مفيش صنف بالاسم ده في المرتجع</div>'; }
    else if (S.tab === 'left') h = left.map(item).join('') || '<div class="empty">✅ مفيش أصناف متبقية<br>دوس «خلصت»</div>';
    else if (S.tab === 'short') h = sh.map(item).join('') || '<div class="empty">كل الأصناف كاملة 👍</div>';
    else h = ok.map(item).join('') || '<div class="empty">لسه مفيش أصناف اتسلمت</div>';
    $('rpL').innerHTML = h; if (top) $('rpL').scrollTop = 0;
    const n = Object.keys(S.pend).length;
    $('rpS').textContent = n ? (S.saving ? 'بيحفظ…' : '☁️ ' + n + ' مستني') : '✓ محفوظ';
  }
  function setGot(l, g, h) { l.got = g; l.how = g === null ? '' : h || 'اختيار'; S.pend[l.n] = { g, h: l.how }; keep(); draw(); queue(); }

  // ---------- الحفظ ----------
  function queue(ms) { clearTimeout(S.timer); if (Object.keys(S.pend).length) S.timer = setTimeout(flush, ms || 900); }
  let flushing = null;
  function flush() { if (flushing) return flushing; flushing = doFlush().finally(() => { flushing = null; }); return flushing; }
  async function doFlush() {
    clearTimeout(S.timer);
    while (S.cur && Object.keys(S.pend).length) {
      const id = S.cur.id, sent = Object.assign({}, S.pend); S.saving = true; draw();
      try {
        const d = { id, items: Object.keys(sent).map(n => ({ n: +n, got: sent[n].g, how: sent[n].h })) };
        const j = await api('repSave', d);
        if (!S.cur || S.cur.id !== id) return true;
        Object.keys(sent).forEach(n => { if (S.pend[n] === sent[n]) delete S.pend[n]; });
        S.saving = false; keep(); take(j.lines);
      } catch (e) {
        S.saving = false;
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
  function leave() { camStop(); shClose(); clearTimeout(S.timer); S.cur = null; S.pend = {}; scr.classList.add('hidden'); $('rpQ').value = ''; }

  // ---------- النوافذ ----------
  let sh = null, shRes = null;
  function shClose(v) { zoomClose(); if (sh) { sh.remove(); sh = null; const f = shRes; shRes = null; if (f) f(v === undefined ? null : v); } }
  function sheet(html, wire) {
    shClose();
    return new Promise(res => {
      shRes = res; sh = document.createElement('div'); sh.className = 'rp-ov'; sh.innerHTML = '<div class="rp-sh">' + html + '</div>';
      sh.onclick = e => { if (e.target === sh) return shClose(); const b = e.target.closest('[data-v]'); if (b) shClose(b.dataset.v); };
      document.body.appendChild(sh); if (wire) wire(sh);
    });
  }
  const ask = (t, b, ok, red) => sheet('<h3>' + esc(t) + '</h3><p style="line-height:1.8;font-weight:600">' + esc(b) + '</p><button class="btn' + (red ? '' : ' green') + '" data-v="1">' + esc(ok) + '</button><button class="btn ghost" data-v="">رجوع</button>').then(v => v === '1');

  // scan: الصنف اتفتح بالكاميرا (بيتكتب «استلام بالسكان»). غير كده «استلام بالاختيار»
  async function lineSheet(l, scan) {
    const p = packOf(l.name), g = l.got, no = isShort(l), full = g !== null && !no, far = isFar(l);
    const v = await sheet(pic(l, true) + '<h3 class="it">' + esc(l.name) + '</h3><div class="rp-bcd">' + esc(code1(l)) + '</div><div class="big">' + (far ? '🛢️ الفرع كاتب' : 'الكمية المطلوبة') + '<b>' + num(l.qty) + '</b>' + (p ? cartons(l.qty, p) : '') + '</div>' +
      (full ? '<p style="text-align:center;font-weight:800;color:var(--green)">✓ اتسلم' + (isMod(l) ? ' ' + num(g) + ' (اتعدّل)' : '') + (howTxt(l) ? ' · ' + howTxt(l) : '') + '</p>' : no ? '<p style="text-align:center;font-weight:800;color:var(--red)">🚫 مش كامل - اتلغى من المرتجع</p>' : far ? '' : '<p style="text-align:center;font-weight:700;color:var(--muted);margin-top:0">لو لقيت أكتر، خد ' + num(l.qty) + ' بس. ولو أقل، ما تستلمش منه حاجة.</p>') +
      (far ? '<label style="display:block;text-align:center">اللي استلمته فعلًا (الفوارغ بس بتتعدّل)</label><div class="rp-row" style="flex-wrap:nowrap;margin:6px 0 10px"><button class="btn soft" type="button" data-q="1" style="width:64px;margin:0" aria-label="زوّد">+</button><input id="lsQ" type="text" inputmode="numeric" autocomplete="off" aria-label="الكمية" style="flex:1;margin:0;font-weight:800;font-size:26px" value="' + (g || l.qty) + '"><button class="btn soft" type="button" data-q="-1" style="width:64px;margin:0" aria-label="نقّص">−</button></div><div class="err" id="lsE" style="min-height:22px;text-align:center"></div>' : '') +
      (full && !far ? '' : '<button class="btn green" ' + (far ? 'type="button" id="lsOk"' : 'data-v="ok"') + '>✓ استلمت ' + num(far ? g || l.qty : l.qty) + '</button>') +
      (no ? '' : '<button class="btn ghost" data-v="none" style="color:var(--red)">🚫 ' + (far ? 'مفيش منه حاجة' : 'مش كامل') + ' - الغي الصنف</button>') +
      (g !== null ? '<button class="btn ghost" data-v="undo">↩ رجّعه للمتبقي</button>' : ''), el => {
      el.querySelector('.rp-pic').onclick = () => zoom(code1(l), l.name);
      if (!far) return;
      const q = el.querySelector('#lsQ'), ok = el.querySelector('#lsOk'), val = () => { const t = digits(q.value).trim(); return /^\d{1,5}$/.test(t) && +t > 0 ? +t : 0; };
      const show = () => { const n = val(); ok.textContent = '✓ استلمت ' + (n ? num(n) : ''); el.querySelector('#lsE').textContent = !n ? 'اكتب عدد صحيح' : n < l.qty ? 'أقل من المكتوب بـ' + num(l.qty - n) + ' - الفرع لازم يأكد بالباسوورد' : n > l.qty ? 'أزيد من المكتوب بـ' + num(n - l.qty) : ''; };
      q.oninput = show; q.onfocus = () => q.select();
      el.querySelectorAll('[data-q]').forEach(b => { b.onclick = () => { q.value = Math.max(1, Math.min(99999, val() + +b.dataset.q)); show(); }; });
      ok.onclick = () => { if (val()) shClose('q' + val()); else show(); };
    });
    if (!v || !S.cur) return;
    const x = S.lines.find(z => z.n === l.n); if (!x) return;
    const got = v === 'ok' ? x.qty : v[0] === 'q' ? +v.slice(1) : v === 'none' ? 0 : null;
    setGot(x, got, scan ? 'سكان' : 'اختيار');
    toast(got === null ? 'رجع للمتبقي' : got ? '✓ ' + x.name + (isMod(x) ? ' (' + num(got) + ' بدل ' + num(x.qty) + ')' : '') : S.cur.rv ? '🚫 الصنف مرفوض - ما تستلمش منه حاجة' : '🚫 الصنف اتلغى والفرع اتبلّغ - ما تستلمش منه حاجة');
    if (got !== null && !S.lines.some(z => z.got === null)) return allDone();
    if (scan && got !== null) camStart();
  }
  // آخر صنف اتسجل: رسالة لوحدها، والتأكيد بإيد المندوب
  async function allDone() {
    const sh = S.lines.filter(isShort).length, ok = S.lines.length - sh;
    beep(true);
    const v = await sheet('<h3 style="text-align:center">✅ كل الأصناف اتسجلت</h3><p style="text-align:center;font-weight:700;line-height:1.9">' + esc(sn(S.cur.store)) + ' · مرتجع ' + S.cur.no + '<br>✓ اتسلم: ' + ok + ' صنف' + (sh ? '<br><span style="color:var(--red)">🚫 مش كامل: ' + sh + ' صنف</span>' : '') + '</p>' +
      '<button class="btn green" data-v="1">✓ أكّد الاستلام</button><button class="btn ghost" data-v="">أراجع الأصناف</button>');
    if (v === '1' && S.cur) finish();
  }
  async function notIn(code, fromCam) {
    await sheet('<h3 style="color:var(--red)">🚫 الصنف ده مش في المرتجع</h3><p style="direction:ltr;text-align:right;font-weight:700">' + esc(code) + '</p><p style="font-weight:700;line-height:1.8">ما تستلموش من الفرع. لو شايف إنه موجود في القايمة، دوّر عليه بالاسم ودوس عليه.</p><button class="btn" data-v="">تمام</button>');
    if (fromCam && S.cur) camStart();
  }

  // ---------- الباركود ----------
  const bc = c => String(c).trim().replace(/^0+(?=\d)/, '');
  function onCode(raw, cam) {
    const c = bc(digits(raw)); if (!c || !S.cur) return;
    const m = S.lines.filter(l => l.barcode.split(/[,،\s]+/).some(x => x && bc(x) === c));
    const l = m.find(x => x.got === null) || m[0];
    if (l) { beep(true); return lineSheet(l, cam); }
    beep(false); notIn(String(raw).trim(), cam);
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
    if (left.length) { S.tab = 'left'; S.q = ''; $('rpQ').value = ''; draw(true); beep(false); return toast('فاضل ' + left.length + ' صنف - اعمل له سكان، أو دوس عليه واختار «مش كامل»'); }
    if (!(await flush()) || Object.keys(S.pend).length) return toast('فيه أصناف لسه ما اتحفظتش - اتأكد من النت وجرّب تاني');
    const sh = S.lines.filter(isShort), got = S.lines.filter(l => !isShort(l)), mod = got.filter(isMod), less = got.some(isLess), pcs = got.reduce((a, l) => a + (isMod(l) ? l.got : l.qty), 0);
    const v = await sheet('<h3>مراجعة أخيرة · ' + esc(sn(S.cur.store)) + '</h3><div class="big">هتستلم<b>' + got.length + ' صنف</b>' + num(pcs) + ' قطعة · ' + esc(S.cur.type) + '</div>' +
      (sh.length ? '<b style="color:var(--red)">🚫 مش كامل - اتلغى (ما تاخدش منه حاجة)</b>' + sh.map(l => '<div class="rp-row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span style="flex:1;font-weight:700">' + esc(l.name) + '</span><b>' + num(l.qty) + '</b></div>').join('') : '') +
      (mod.length ? '<b style="color:#B45309">✏️ فوارغ عدّلتها</b>' + mod.map(l => '<div class="rp-row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span style="flex:1;font-weight:700">' + esc(l.name) + '</span><b>' + num(l.qty) + ' ← ' + num(l.got) + '</b></div>').join('') : '') +
      '<p style="font-weight:700;color:var(--red)">⚠️ ' + (got.length ? 'بعد التأكيد المرتجع بيترفع على السيستم وما ينفعش يترجع.' : 'كل الأصناف مش كاملة - المرتجع كله هيتلغى.') + '</p><button class="btn green" data-v="1">✓ ' + (got.length ? 'أكدت الاستلام' : 'الغي المرتجع') + '</button><button class="btn ghost" data-v="">رجوع</button>');
    if (v !== '1' || !S.cur) return;
    if ((sh.length || less) && S.cur.rv) return signSheet(); // 🔒 حد من الفرع لازم يأكد الأصناف المرفوضة
    return sendConfirm();
  }
  // 🔒 المندوب رفض أصناف: يدّي الموبايل للفرع، يشوف الأصناف ويكتب اسمه وكلمة المرور (زي التحصيل). كلمة المرور ما بتتحفظش في أي مكان
  const ids = l => l.map(x => x.n).sort((a, b) => a - b).join(',');
  async function signSheet(user, bad) {
    if (!S.cur) return;
    const no = S.lines.filter(isShort), less = S.lines.filter(isLess), rej = no.concat(less), all = no.length === S.lines.length;
    let cred = null;
    const names = typeof crNames === 'function' ? crNames(S.cur.store) : [];
    await sheet('<h3>🔒 تأكيد الفرع · ' + esc(sn(S.cur.store)) + '</h3><p style="font-weight:700;line-height:1.9;margin:0 0 8px">ادّي الموبايل لحد من الفرع.<br>المندوب <b>' + esc(me) + '</b> ' + (no.length ? 'ما استلمش الأصناف دي' + (all ? '، والمرتجع كله هيتلغى' : '') + '. شيلها من المرتجع عندك:' : 'استلم فوارغ أقل من المكتوب:') + '</p>' +
      no.map(l => '<div class="rp-row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span style="flex:1;font-weight:700">🚫 ' + esc(l.name) + '</span><b>' + num(l.qty) + '</b></div>').join('') +
      (no.length && less.length ? '<p style="font-weight:700;margin:12px 0 0">واستلم فوارغ أقل من المكتوب:</p>' : '') +
      less.map(l => '<div class="rp-row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span style="flex:1;font-weight:700">🛢️ ' + esc(l.name) + '</span><b>' + num(l.qty) + ' ← ' + num(l.got) + '</b></div>').join('') +
      (names.length ? '<div class="rp-row" style="margin-top:12px">' + names.map((n, i) => '<button class="btn soft" type="button" style="width:auto;padding:8px 14px;font-size:15px" data-nm="' + i + '">' + esc(n) + '</button>').join('') + '</div>' : '') +
      '<label style="display:block;margin-top:12px">اسم المستخدم بتاعك<input id="sgU" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(user || '') + '"></label><label style="display:block">كلمة المرور<input id="sgP" type="password" autocomplete="off"></label>' +
      '<div class="err" id="sgE" style="min-height:22px">' + esc(bad || '') + '</div><button class="btn green" type="button" id="sgOk">✓ ' + (no.length ? 'أأكد إني شلتها من المرتجع' : 'أأكد الكمية دي') + '</button><button class="btn ghost" data-v="">رجوع</button>', el => {
      const q = i => el.querySelector('#' + i);
      el.querySelectorAll('[data-nm]').forEach(b => { b.onclick = () => { q('sgU').value = names[+b.dataset.nm]; q('sgP').focus(); }; });
      const go = () => { const u = q('sgU').value.trim(), p = q('sgP').value; if (!u || !p) { q('sgE').textContent = 'اكتب اسم المستخدم وكلمة المرور'; return; } cred = { cUser: u, cPass: p }; q('sgP').value = ''; shClose('1'); };
      q('sgOk').onclick = go; q('sgP').onkeydown = e => { if (e.key === 'Enter') go(); };
    });
    if (!cred || !S.cur) return;
    return sendConfirm(Object.assign(cred, { rej: ids(rej) }));
  }
  async function sendConfirm(cred) {
    const id = S.cur.id, store = S.cur.store; S.confirming = true;
    const o = document.createElement('div'); o.className = 'rp-ov'; o.style.alignItems = 'center';
    o.innerHTML = '<div class="rp-sh" style="border-radius:24px;width:86%;text-align:center"><img src="../icon.png" alt="مدقق" style="width:64px"><h3 style="margin-top:10px">بيتأكد ويترفع على السيستم…</h3><p style="font-weight:600">ممكن ياخد دقيقة - ما تقفلش الصفحة</p></div>'; document.body.appendChild(o);
    try {
      const j = await api('repConfirm', Object.assign({ id }, cred || {}));
      const cu = cred && cred.cUser; cred = null;
      if (j.need) { // الفرع لسه ما أكدش، أو البيانات غلط
        o.remove(); S.confirming = false; beep(false);
        if (/اتغيرت/.test(j.bad || '') || !cu) { try { take((await api('repGet', { id })).lines); } catch (x) {} S.cur.rv = 1; }
        return signSheet(cu, j.bad);
      }
      if (cu && typeof crNameAdd === 'function') crNameAdd(store, cu); // الاسم بس
      try { localStorage.removeItem(pk(id)); } catch (e) {}
      o.remove(); leave(); S.confirming = false; beep(true);
      const r = j.ret;
      const w = await sheet('<h3 style="text-align:center">✅ ' + (j.empty ? 'المرتجع اتلغى' : 'تم الاستلام') + '</h3><p style="text-align:center;font-weight:700;line-height:1.9">' + (j.empty ? 'مفيش ولا صنف اتسلم، فمفيش حاجة اترفعت.' : r.posId ? 'مرتجع ' + esc(sn(r.store)) + ' اترفع على السيستم - فاتورة رقم ' + esc(r.posId) + '<br>والورقة ظهرت للكاشير يطبعها.' : 'استلامك متسجل، بس الرفع على السيستم ما كملش. المخزن هيرفعه من عنده - مش مطلوب منك حاجة.') + '</p><button class="btn" data-v="">تمام</button>' + (j.empty ? '' : '<button class="btn ghost" data-v="show">🖨️ أظهره للكاشير</button>'));
      await reload();
      if (w === 'show') showIt(id);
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
    if (b.dataset.a === 'cam') return camStart();
    if (b.dataset.a === 'fin') return finish();
    if (b.dataset.a === 'back') return history.back();
    if (b.dataset.a === 'rel' && await ask('تسيب الاستلام ده؟', 'كل اللي سجلته هيتمسح، والمرتجع يرجع متاح لأي مندوب.', 'سيبه', true)) {
      const id = S.cur.id; if (flushing) await flushing;
      try { await api('repRelease', { id }); try { localStorage.removeItem(pk(id)); } catch (x) {} leave(); toast('المرتجع رجع متاح'); reload(); } catch (x) { toast(msg(x)); }
    }
  });

  let armed = false;
  addEventListener('popstate', async () => {
    if (swallow) { swallow = false; return; }
    if (zm) { zoomClose(); return history.pushState({ rep: S.cur ? 1 : 2 }, ''); }
    if (!S.cur) { if (sh) { viaPop = true; shClose(); } return; }
    if (S.confirming || cam || sh) { if (!S.confirming) { camStop(); shClose(); } return history.pushState({ rep: 1 }, ''); }
    await flush(); if (S.cur) { leave(); reload(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { camStop(); if (S.cur) flush(); } else if (S.cur) queue(100); else if (armed) reload(); });
  addEventListener('online', () => { if (S.cur) queue(100); });

  window.repStartUI = function () {
    if (armed) return; armed = true;
    applyLook(); try { ph = JSON.parse(ls(phK()) || 'null'); } catch (e) {}
    document.querySelector('main').appendChild(sec); document.body.appendChild(scr);
    $('rpQ').addEventListener('input', e => { S.q = digits(e.target.value); draw(); });
    $('rpQ').addEventListener('keydown', e => { if (e.key === 'Enter') { const v = digits(e.target.value).trim(); if (/^\d{3,}$/.test(v)) { e.target.value = ''; S.q = ''; e.target.blur(); draw(); onCode(v); } } });
    cacheShow(); hello(); loadMe(); reload(true);
    if (window.cmKit) window.repIntro(false); // لسه داخل. في الجلسة المحفوظة colme.js بيناديه أول ما يتحمّل
    setInterval(() => { if (!S.cur && !document.hidden) reload(); }, 60000);
  };
  if (typeof isRep === 'function' && isRep() && document.body.classList.contains('repmode')) window.repStartUI();
})();
