// ===== 🧭 ضمانات استلام الفواتير (29/12/2026). السيرفر: RecvGuard.gs =====
// 1) شاشة «مسؤول منطقة» (body.areamode): فروعه + كام صنف محتاج مراجعة، يبدأ زيارة، يعدّ اللي على الرف ويكتبه (وصورة وملاحظة لو حب).
//    الشاشة عمياء: أسامي الأصناف بس — من غير كميات ولا رصيد السيستم ولا السبب. وبعد ما يبعت ما بيعرفش النتيجة.
// 2) تبويب «🧭 مراجعات الاستلام» للمدير ومدير المخزن: النتيجة، رصيد السيستم وقت العد، الحكاية، تقرير PDF، واتساب، التقييمات.
// بيستخدم من index.html: api / esc / sn / dt / num / toast / msg / $ / me / myRole / logout / doPrint / sSort / showTab / closeModal / fitSoon
(function () {
  const css = document.createElement('style');
  css.textContent = `
  body.areamode .tabs, body.areamode #savBar, body.areamode .shareb, body.areamode main > *:not(#arSec) { display: none !important; }
  body.areamode header { display: none !important; }
  body.areamode main { padding: calc(12px + env(safe-area-inset-top)) 12px 90px; max-width: 640px; margin: 0 auto; }
  body.areamode #toast { z-index: 60; top: calc(14px + env(safe-area-inset-top)); bottom: auto; }
  .ar-h { display: flex; align-items: center; gap: 10px; margin: 4px 2px 14px; } .ar-h h2 { margin: 0; flex: 1; font-size: 20px; color: var(--navy); } .ar-h small { display: block; color: var(--muted); font-size: 13px; font-weight: 600; }
  .ar-bell { background: #FFF4E0; color: #8A5300; border-radius: 16px; padding: 12px 14px; font-weight: 800; margin-bottom: 10px; line-height: 1.7; }
  .ar-card { display: flex; align-items: center; gap: 12px; width: 100%; text-align: right; background: #fff; border-radius: 18px; box-shadow: 0 4px 14px rgba(11,61,110,.08); padding: 16px; margin-bottom: 10px; border: 2px solid transparent; font: inherit; color: var(--text); cursor: pointer; }
  .ar-card.has { border-color: #F0883E; } .ar-card.none { opacity: .6; cursor: default; }
  .ar-card .nm { flex: 1; font-size: 19px; font-weight: 800; color: var(--navy); } .ar-card .nm small { display: block; font-size: 14px; color: var(--muted); font-weight: 600; margin-top: 3px; }
  .ar-card .go { background: var(--main); color: #fff; border-radius: 14px; padding: 10px 14px; font-weight: 800; white-space: nowrap; }
  .ar-it { background: #fff; border-radius: 16px; box-shadow: 0 2px 10px rgba(11,61,110,.07); padding: 14px; margin-bottom: 10px; border-inline-start: 5px solid #CBD5E1; } .ar-it.done { border-color: var(--green); }
  .ar-it .nm { font-weight: 800; font-size: 17px; color: var(--navy); margin-bottom: 10px; line-height: 1.6; }
  .ar-it .rw { display: flex; gap: 8px; align-items: center; } .ar-it input.q { flex: 1; font-size: 22px; text-align: center; padding: 10px; border-radius: 14px; min-width: 0; }
  .ar-it .ic { flex: none; width: 52px; height: 52px; border-radius: 14px; border: 1.5px solid var(--line); background: #fff; font-size: 22px; cursor: pointer; } .ar-it .ic.on { background: #EAF7EE; border-color: #2FA84F; }
  .ar-it textarea { width: 100%; margin-top: 8px; font: inherit; font-size: 15px; border-radius: 12px; border: 1.5px solid var(--line); padding: 8px 10px; min-height: 60px; }
  .ar-it img.ph { display: block; max-width: 140px; max-height: 140px; border-radius: 12px; margin-top: 8px; }
  .ar-bot { position: fixed; left: 0; right: 0; bottom: 0; background: #fff; box-shadow: 0 -4px 18px rgba(11,61,110,.1); padding: 10px 12px calc(10px + env(safe-area-inset-bottom)); z-index: 15; }
  .ar-bot .btn { width: 100%; max-width: 616px; display: block; margin: 0 auto; font-size: 20px; padding: 16px; border-radius: 18px; }
  .ar-thx { text-align: center; padding: 50px 16px; } .ar-thx b { display: block; font-size: 64px; } .ar-thx h3 { color: var(--navy); font-size: 22px; }
  /* تبويب الإدارة */
  .rg-f { display: flex; gap: 8px; flex-wrap: wrap; align-items: flex-end; margin: 12px 0; } .rg-f label { display: flex; flex-direction: column; font-weight: 700; font-size: 13px; color: var(--navy); gap: 3px; }
  .rg-v { display: flex; gap: 6px; flex-wrap: wrap; margin: 0 0 12px; } .rg-v button { font: inherit; font-weight: 800; padding: 8px 14px; border-radius: 14px; border: 2px solid var(--line); background: #fff; color: var(--navy); cursor: pointer; } .rg-v button.on { background: var(--main); border-color: var(--main); color: #fff; }
  .rg-ev { border-top: 1px solid var(--line); padding: 8px 0; line-height: 1.7; } .rg-ev b { color: var(--navy); } .rg-ev small { color: var(--muted); }
  .rg-note { color: var(--muted); font-size: 13px; margin: 6px 0 12px; line-height: 1.7; }
  .rg-act { display: flex; gap: 6px; flex-wrap: wrap; }
  td.rg-res { white-space: nowrap; font-weight: 800; }`;
  document.head.appendChild(css);

  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const digits = v => String(v == null ? '' : v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(',', '.');
  const box = h => { $('mbox').innerHTML = h; $('modal').classList.remove('hidden'); };

  // ===================== 1) شاشة مسؤول المنطقة =====================
  const A = { me: null, visit: null, busy: false };
  let sec = null;
  function isArea() { return String(myRole || '').replace(/[\u064B-\u0652]/g, '').trim() === 'مسؤول منطقة'; }
  window.isArea = isArea;
  const dKey = () => 'ar_draft_' + (A.visit && A.visit.visit);
  const draft = () => { try { return JSON.parse(ls(dKey()) || '{}') || {}; } catch (e) { return {}; } };
  const keep = d => ls(dKey(), JSON.stringify(d));

  async function home() {
    A.visit = null;
    sec.innerHTML = '<div class="ar-h"><h2>أهلاً ' + esc(me) + '<small>🧭 مسؤول منطقة</small></h2><button class="btn ghost" id="arOut">خروج</button></div><div id="arBody"><div class="empty">بيحمّل…</div></div>';
    $('arOut').onclick = () => logout();
    try {
      const j = await api('areaMe');
      A.me = j;
      if (j.open) return start(j.open.store);
      const has = j.stores.filter(s => s.n > 0);
      $('arBody').innerHTML = (has.length ? has.map(s => '<div class="ar-bell">🔔 عندك ' + s.n + ' ' + (s.n === 1 ? 'صنف محتاج' : 'أصناف محتاجة') + ' مراجعة في ' + esc(sn(s.store)) + '</div>').join('') : '<div class="ar-bell" style="background:#EAF7EE;color:#1F7A35">✅ مفيش أصناف محتاجة مراجعة دلوقتي</div>') +
        j.stores.map(s => '<button class="ar-card ' + (s.n ? 'has' : 'none') + '" data-s="' + esc(s.store) + '"' + (s.n ? '' : ' disabled') + '><span class="nm">🏪 ' + esc(sn(s.store)) + '<small>' + (s.n ? s.n + ' صنف محتاج مراجعة' : 'مفيش حاجة') + '</small></span>' + (s.n ? '<span class="go">ابدأ المراجعة</span>' : '') + '</button>').join('');
      $('arBody').querySelectorAll('[data-s]').forEach(b => { b.onclick = () => start(b.dataset.s); });
    } catch (e) { $('arBody').innerHTML = '<div class="empty">' + esc(msg(e)) + '<br><br><button class="btn" onclick="arHome()">حاول تاني</button></div>'; }
  }
  window.arHome = home;

  async function start(store) {
    if (A.busy) return;
    A.busy = true;
    sec.innerHTML = '<div class="empty">بيجهّز أصناف ' + esc(sn(store)) + '…</div>';
    try {
      A.visit = await api('areaStart', { store: store });
      draw();
    } catch (e) { toast(msg(e)); home(); }
    A.busy = false;
  }

  function draw() {
    const v = A.visit, d = draft();
    const left = v.items.filter(x => !(d[x.id] && d[x.id].qty !== '' && d[x.id].qty != null)).length;
    sec.innerHTML = '<div class="ar-h"><h2>🏪 ' + esc(sn(v.store)) + '<small>عدّ كل صنف على الرف واكتب العدد · ' + (left ? 'لسه ' + left + ' من ' + v.items.length : 'كله اتكتب ✓') + '</small></h2><button class="btn ghost" id="arBack">رجوع</button></div>' +
      '<div class="rg-note">راجع الصنف ده: عدّ كل اللي موجود منه في المحل (الرف والمخزن) واكتب العدد بالقطعة. تقدر تصوّر أو تكتب ملاحظة لو حبيت.</div>' +
      v.items.map(x => {
        const c = d[x.id] || {};
        return '<div class="ar-it' + (c.qty !== undefined && c.qty !== '' ? ' done' : '') + '" data-id="' + esc(x.id) + '"><div class="nm">' + esc(x.name) + '</div>' +
          '<div class="rw"><input class="q" type="text" inputmode="decimal" placeholder="العدد" autocomplete="off" value="' + esc(c.qty == null ? '' : c.qty) + '">' +
          '<button type="button" class="ic' + (c.note ? ' on' : '') + '" data-a="note" title="ملاحظة" aria-label="ملاحظة">📝</button>' +
          '<button type="button" class="ic' + (c.photo ? ' on' : '') + '" data-a="pic" title="صوّر" aria-label="صوّر">📷</button></div>' +
          (c.showNote || c.note ? '<textarea placeholder="ملاحظة (اختياري)">' + esc(c.note || '') + '</textarea>' : '') +
          (c.photo ? '<img class="ph" src="' + c.photo + '" alt="">' : '') + '</div>';
      }).join('') +
      '<div class="ar-bot"><button class="btn green" id="arSend">✅ ابعت المراجعة</button></div>';
    $('arBack').onclick = () => home();
    $('arSend').onclick = send;
    sec.querySelectorAll('.ar-it').forEach(el => {
      const id = el.dataset.id, upd = f => { const dd = draft(); dd[id] = Object.assign(dd[id] || {}, f); keep(dd); };
      el.querySelector('input.q').addEventListener('input', e => { const t = digits(e.target.value).replace(/[^\d.]/g, ''); if (t !== e.target.value) e.target.value = t; upd({ qty: t }); el.classList.toggle('done', t !== ''); });
      const ta = el.querySelector('textarea'); if (ta) ta.addEventListener('input', e => upd({ note: e.target.value }));
      el.querySelector('[data-a="note"]').onclick = () => { upd({ showNote: true }); draw(); const t = sec.querySelector('.ar-it[data-id="' + id + '"] textarea'); if (t) t.focus(); };
      el.querySelector('[data-a="pic"]').onclick = () => pic(id, upd);
    });
  }

  function pic(id, upd) {
    const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.setAttribute('capture', 'environment');
    f.onchange = async () => {
      if (!f.files[0]) return;
      try {
        const u = URL.createObjectURL(f.files[0]);
        const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('الصورة مش واضحة - صوّر تاني')); i.src = u; });
        const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        upd({ photo: c.toDataURL('image/jpeg', 0.7) });
        draw();
      } catch (e) { toast(msg(e)); }
    };
    f.click();
  }

  function gps() {
    return new Promise(res => {
      if (!navigator.geolocation) return res(null);
      let done = false; const fin = v => { if (!done) { done = true; res(v); } };
      setTimeout(() => fin(null), 9000);
      try { navigator.geolocation.getCurrentPosition(p => fin({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }), () => fin(null), { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }); } catch (e) { fin(null); }
    });
  }

  async function send() {
    if (A.busy) return;
    const v = A.visit, d = draft();
    const miss = v.items.filter(x => !d[x.id] || d[x.id].qty === '' || d[x.id].qty == null || isNaN(Number(d[x.id].qty)));
    if (miss.length) { toast('لسه ' + miss.length + ' صنف ما اتكتبش عدده'); const el = sec.querySelector('.ar-it[data-id="' + miss[0].id + '"] input.q'); if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } return; }
    A.busy = true;
    const b = $('arSend'); b.disabled = true; b.textContent = 'بيبعت…';
    try {
      const where = await gps();
      await api('areaSubmit', { visit: v.visit, gps: where, counts: v.items.map(x => ({ id: x.id, qty: Number(d[x.id].qty), note: d[x.id].note || '', photo: d[x.id].photo || '' })) });
      ls(dKey(), null);
      A.visit = null;
      sec.innerHTML = '<div class="ar-thx"><b>✅</b><h3>اتسجلت المراجعة، شكراً</h3><button class="btn" id="arDone" style="margin-top:20px">رجوع للفروع</button></div>';
      $('arDone').onclick = () => home();
    } catch (e) { toast(msg(e)); b.disabled = false; b.textContent = '✅ ابعت المراجعة'; }
    A.busy = false;
  }

  window.areaStartUI = function () {
    if (sec) return;
    sec = document.createElement('div'); sec.id = 'arSec';
    document.querySelector('main').appendChild(sec);
    home();
  };
  if (isArea() && document.body.classList.contains('areamode')) window.areaStartUI();

  // ===================== 2) تبويب الإدارة =====================
  const G = { list: [], visits: [], stores: [], rate: null, view: 'rev', st: 'open', busy: false, loaded: false };
  const isBoss = () => myRole === 'مدير' || myRole === 'مدير المخزن';
  const day = d => { const x = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return x.toISOString().slice(0, 10); };
  const typeChip = t => '<span class="chip ' + ({ '🚩': 'c-bad', '🔴': 'c-bad', '⚠️': 'c-warn', '🔁': 'c-wait', '🎯': 'c-ok' }[t] || 'c-wait') + '">' + esc(t + ' ' + ({ '🚩': 'اتعمله سكان', '🔴': 'ناقص', '⚠️': 'محتاج مراجعة', '🔁': 'تبديل', '🎯': 'تجربة' }[t] || '')) + '</span>';
  const resCell = x => x.res ? '<b style="color:' + (/🚩/.test(x.res) ? 'var(--red)' : /✅/.test(x.res) ? 'var(--green)' : '#B26B00') + '">' + esc(x.res) + '</b><br><small>عدّ ' + num(x.count) + (x.sys === null ? '' : ' · السيستم ' + num(x.sys)) + '</small>' : '';
  const stChip = s => '<span class="chip ' + ({ 'مستني المراجعة': 'c-wait', 'في الزيارة': 'c-warn', 'اتراجع': 'c-ok', 'اتقفل': 'c-ok', 'للمخزن': 'c-warn' }[s] || 'c-wait') + '">' + esc(s) + '</span>';

  function rgShown() {
    const f = G.st;
    return G.list.filter(x => x.type !== '🎯' && (f === 'all' || (f === 'open' ? x.st !== 'اتقفل' : f === 'flag' ? /🚩/.test(x.res) : f === 'wh' ? x.type === '🔁' : x.st === f)));
  }
  window.rgOpenTab = function () {
    const s = $('rgSec'); if (!s) return;
    if (!s.dataset.ok) {
      s.dataset.ok = 1;
      const now = new Date(), from = new Date(now.getTime() - 13 * 864e5);
      s.innerHTML = '<div class="rg-f"><label>من<input type="date" id="rgFrom" value="' + day(from) + '"></label><label>لحد<input type="date" id="rgTo" value="' + day(now) + '"></label>' +
        '<label>الفرع<select id="rgStore"><option value="">كل الفروع</option></select></label>' +
        '<button class="btn" id="rgGo">عرض</button><button class="btn soft" id="rgPrint">🖨️ تقرير PDF</button><button class="btn green" id="rgWa">📤 واتساب</button></div>' +
        '<div class="rg-v" id="rgV"></div><div class="stats" id="rgStats"></div><div id="rgBody"><div class="empty">بيحمّل…</div></div>';
      $('rgGo').onclick = () => rgLoad();
      $('rgStore').onchange = () => rgLoad();
      $('rgPrint').onclick = rgPrint; $('rgWa').onclick = rgWa;
    }
    rgLoad();
  };
  async function rgLoad(quiet) {
    if (G.busy) return; G.busy = true;
    if (!quiet && $('rgBody')) $('rgBody').innerHTML = '<div class="empty">بيحمّل…</div>';
    try {
      const q = { from: $('rgFrom') ? $('rgFrom').value : '', to: $('rgTo') ? $('rgTo').value : '', store: $('rgStore') ? $('rgStore').value : '' };
      const [j, r] = await Promise.all([api('rgList', q), G.view === 'rate' ? api('rgRate', q) : Promise.resolve(null)]);
      G.list = j.list || []; G.visits = j.visits || []; G.stores = j.stores || []; if (r) G.rate = r; G.loaded = true;
      rgBadge();
      if ($('rgStore') && $('rgStore').options.length <= 1) $('rgStore').innerHTML = '<option value="">كل الفروع</option>' + sSort(G.stores).map(s => '<option value="' + esc(s) + '">' + esc(sn(s)) + '</option>').join('');
      if ($('rgBody')) rgDraw();
    } catch (e) { if (!quiet && $('rgBody')) $('rgBody').innerHTML = '<div class="empty">' + esc(msg(e)) + '</div>'; }
    G.busy = false;
  }
  function rgBadge() {
    const b = $('rgBd'); if (!b) return;
    const n = G.list.filter(x => /🚩/.test(x.res) && x.st !== 'اتقفل').length;
    b.textContent = n; b.classList.toggle('hidden', !n);
  }
  function rgDraw() {
    const views = [['rev', '📋 المراجعات'], ['rate', '⭐ التقييم'], ['vis', '🧭 زيارات مسؤولين المنطقة']];
    $('rgV').innerHTML = views.map(v => '<button class="' + (G.view === v[0] ? 'on' : '') + '" data-v="' + v[0] + '">' + v[1] + '</button>').join('');
    $('rgV').querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { G.view = b.dataset.v; if (G.view === 'rate') rgLoad(); else rgDraw(); }; });
    const L = G.list.filter(x => x.type !== '🎯');
    const cnt = f => L.filter(f).length;
    $('rgStats').innerHTML = [
      ['🚩 الشكوى طلعت غلط', cnt(x => /🚩/.test(x.res)), 's-red', '🚩'], ['✅ مظبوط', cnt(x => /✅/.test(x.res)), 's-green', '✅'],
      ['ناقص بعد العد', cnt(x => x.res === 'ناقص'), 's-orange', '🔻'], ['مستني مسؤول المنطقة', cnt(x => x.st === 'مستني المراجعة' || x.st === 'في الزيارة'), 's-yellow', '⏳'],
      ['🔁 للمخزن (تبديل)', cnt(x => x.type === '🔁' && x.st !== 'اتقفل'), 's-purple', '🔁'], ['⚡ من غير عدّ', L.reduce((a, x) => a + (x.fast || 0), 0), 's-blue', '⚡']
    ].map(x => '<div class="stat vivid ' + x[2] + '"><span class="ic">' + x[3] + '</span><div class="l">' + x[0] + '</div><div class="v num">' + x[1] + '</div></div>').join('');
    if (G.view === 'rate') return rateDraw();
    if (G.view === 'vis') return visDraw();
    const fl = [['open', 'المفتوحة'], ['flag', '🚩 اتمسكت'], ['مستني المراجعة', 'مستني'], ['اتراجع', 'اتراجع'], ['wh', '🔁 للمخزن'], ['اتقفل', 'اتقفلت'], ['all', 'الكل']];
    const list = rgShown();
    $('rgBody').innerHTML = '<div class="rg-v">' + fl.map(f => '<button class="' + (G.st === f[0] ? 'on' : '') + '" data-f="' + esc(f[0]) + '">' + f[1] + '</button>').join('') + '</div>' +
      '<div class="rg-note">🚩 = اتعمله سكان وبعدين اتقال ناقص · 🔴 = ناقص · ⚠️ = ألوان على باركود واحد · 🔁 = تبديل (بيروح للمخزن مش لمسؤول المنطقة). النتيجة: «🚩 زيادة» يعني اللي على الرف أكتر من السيستم = الشكوى طلعت غلط.</div>' +
      (list.length ? '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>التاريخ</th><th>الفرع</th><th>الصنف</th><th>النوع</th><th>الناقص</th><th class="hide-sm">استلمه</th><th class="hide-sm">الطريقة</th><th>الحالة</th><th>النتيجة</th><th></th></tr></thead><tbody>' +
        list.map(x => '<tr><td class="num">' + dt(x.at) + '</td><td>' + esc(sn(x.store)) + '</td><td><b>' + esc(x.name) + '</b><br><small style="color:var(--muted)">' + esc(x.why) + (x.fast ? ' · ⚡' + x.fast : '') + '</small></td>' +
          '<td>' + typeChip(x.type) + '</td><td class="num"><b>' + num(x.miss) + '</b><br><small>من ' + num(x.want) + '</small></td><td class="hide-sm">' + esc(x.by) + '</td><td class="hide-sm">' + esc(x.via) + (x.scans ? '<br><small>سكان ' + x.scans + '</small>' : '') + '</td>' +
          '<td>' + stChip(x.st) + (x.closeWhy ? '<br><small>' + esc(x.closeWhy) + '</small>' : '') + '</td><td class="rg-res">' + resCell(x) + (x.area ? '<br><small>' + esc(x.area) + '</small>' : '') + '</td>' +
          '<td><div class="rg-act"><button class="arb" data-story="' + esc(x.id) + '">📖 الحكاية</button>' + (x.photo ? '<button class="arb" data-ph="' + esc(x.id) + '">📷</button>' : '') +
          (x.st !== 'اتقفل' && x.st !== 'في الزيارة' ? '<button class="arb" data-close="' + esc(x.id) + '">✔️ اقفل</button>' : '') + '</div></td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">مفيش مراجعات هنا</div>');
    $('rgBody').querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { G.st = b.dataset.f; rgDraw(); }; });
    $('rgBody').querySelectorAll('[data-story]').forEach(b => { b.onclick = () => story(b.dataset.story); });
    $('rgBody').querySelectorAll('[data-ph]').forEach(b => { b.onclick = () => photo(b.dataset.ph); });
    $('rgBody').querySelectorAll('[data-close]').forEach(b => { b.onclick = () => closeOne(b.dataset.close); });
    if (typeof fitSoon === 'function') fitSoon();
  }
  function rateDraw() {
    const r = G.rate;
    if (!r) { $('rgBody').innerHTML = '<div class="empty">بيحمّل…</div>'; return; }
    const pct = (a, b) => b ? Math.round(a * 100 / b) + '%' : '-';
    $('rgBody').innerHTML = '<h3>🏪 الفروع</h3>' + (r.branches.length ? '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>الفرع</th><th>استلامات اتقفلت</th><th>شكاوى ناقص</th><th>🚩 طلعت غلط</th><th>✅ مظبوطة</th><th>🔁 تبديل</th><th>سكان</th><th>بحث/قايمة</th><th>نسبة السكان</th><th>⚡</th></tr></thead><tbody>' +
      r.branches.map(b => '<tr><td>' + esc(sn(b.store)) + '</td><td class="num">' + b.receipts + '</td><td class="num">' + b.claims + '</td><td class="num"><b style="color:var(--red)">' + b.caught + '</b></td><td class="num">' + b.ok + '</td><td class="num">' + b.swaps + '</td><td class="num">' + b.scan + '</td><td class="num">' + b.hand + '</td><td class="num">' + pct(b.scan, b.scan + b.hand) + '</td><td class="num">' + b.fast + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">مفيش بيانات</div>') +
      '<h3>👤 الموظفين</h3>' + (r.staff.length ? '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>الموظف</th><th>الفرع</th><th>سجّل</th><th>سكان</th><th>بحث/قايمة</th><th>نسبة السكان</th><th>⚡ من غير عدّ</th><th>شكاوى</th><th>🚩 طلعت غلط</th></tr></thead><tbody>' +
      r.staff.map(e => '<tr><td>' + esc(e.who) + '</td><td>' + esc(sn(e.store)) + '</td><td class="num">' + e.saves + '</td><td class="num">' + e.scan + '</td><td class="num">' + e.hand + '</td><td class="num">' + pct(e.scan, e.saves) + '</td><td class="num"><b>' + e.fast + '</b></td><td class="num">' + e.claims + '</td><td class="num"><b style="color:var(--red)">' + e.caught + '</b></td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">مفيش بيانات</div>') +
      '<h3>🧭 مسؤولين المنطقة</h3><div class="rg-note">أصناف التجربة بتتخلط مع أصناف المراجعة ومسؤول المنطقة ما يعرفهاش. لو عدّه طلع زي السيستم يبقى بيعدّ بجد.</div>' +
      (r.areas.length ? '<table class="tbl"><thead><tr><th>مسؤول المنطقة</th><th>زيارات</th><th>أصناف راجعها</th><th>أصناف تجربة</th><th>التجربة مظبوطة</th></tr></thead><tbody>' +
        r.areas.map(a => '<tr><td>' + esc(a.area) + '</td><td class="num">' + a.visits + '</td><td class="num">' + a.items + '</td><td class="num">' + a.dec + '</td><td class="num"><b>' + a.decOk + ' (' + pct(a.decOk, a.dec) + ')</b></td></tr>').join('') + '</tbody></table>' : '<div class="empty">مفيش زيارات لسه</div>');
    if (typeof fitSoon === 'function') fitSoon();
  }
  function visDraw() {
    const v = G.visits;
    $('rgBody').innerHTML = v.length ? '<table class="tbl"><thead><tr><th>مسؤول المنطقة</th><th>الفرع</th><th>بدأ</th><th>خلص</th><th>أصناف</th><th>التجربة مظبوطة</th><th>المكان</th></tr></thead><tbody>' +
      v.map(x => '<tr><td>' + esc(x.area) + '</td><td>' + esc(sn(x.store)) + '</td><td class="num">' + dt(x.start) + '</td><td class="num">' + (x.end ? dt(x.end) : '<span class="chip c-warn">لسه</span>') + '</td><td class="num">' + x.n + '</td><td class="num">' + esc(x.decOk || '-') + '</td><td>' +
        (x.gps ? '<a href="https://maps.google.com/?q=' + encodeURIComponent(x.gps.split(' ')[0]) + '" target="_blank" rel="noopener">📍 الخريطة</a>' : '-') + '</td></tr>').join('') + '</tbody></table>' : '<div class="empty">مفيش زيارات في الفترة دي</div>';
  }
  async function story(id) {
    box('<div class="empty">بيحمّل…</div>');
    try {
      const j = await api('rgStory', { id: id }), x = j.r, rc = j.receipt;
      box('<h3 style="margin-top:0;color:var(--navy)">📖 ' + esc(x.name) + '</h3>' +
        '<div style="line-height:2">' + typeChip(x.type) + ' ' + esc(x.why) + '<br>🏪 ' + esc(sn(x.store)) + ' · ' + esc(x.title || (rc && rc.title) || '') +
        (rc && rc.closedBy ? '<br>قفل الاستلام: ' + esc(rc.closedBy) + ' · ' + dt(rc.closedAt) : '') +
        '<br>المطلوب ' + num(x.want) + ' · اتسجل ' + num(x.got) + ' · الناقص <b>' + num(x.miss) + '</b>' +
        (x.res ? '<br>العدّ في الفرع: <b>' + num(x.count) + '</b> · رصيد السيستم وقت العدّ: <b>' + (x.sys === null ? '-' : num(x.sys)) + '</b> → ' + resCell(x).split('<br>')[0] + '<br>عدّه: ' + esc(x.area) + ' · ' + dt(x.countAt) + (x.note ? '<br>ملاحظته: ' + esc(x.note) : '') : '') +
        (x.closeWhy ? '<br>اتقفلت: ' + esc(x.closeWhy) + ' (' + esc(x.closedBy) + ')' : '') + '</div>' +
        '<h4 style="margin:14px 0 4px">🕒 السجل</h4>' + (j.events.length ? j.events.map(e => '<div class="rg-ev"><b>' + esc(e.act) + '</b>' + (e.q !== null && e.q !== undefined ? ' · الكمية ' + num(e.q) : '') + (e.fast ? ' · <b style="color:#B26B00">⚡ من غير عدّ</b>' : '') +
          '<br><small>' + esc(e.who) + ' · ' + new Date(e.t).toLocaleString('ar-EG', { day: 'numeric', month: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' }) + (e.way ? ' · ' + esc(e.way) : '') + (e.code ? ' · باركود ' + esc(e.code) : '') + '</small></div>').join('') : '<div class="rg-note">مفيش سجل للصنف ده (الاستلام اتعمل قبل السجل ما يشتغل، أو من نسخة قديمة من التطبيق).</div>') +
        '<div style="margin-top:14px"><button class="btn ghost" onclick="closeModal()">قفل</button></div>');
    } catch (e) { box('<div class="empty">' + esc(msg(e)) + '</div><button class="btn ghost" onclick="closeModal()">قفل</button>'); }
  }
  async function photo(id) {
    box('<div class="empty">بيحمّل الصورة…</div>');
    try { const j = await api('rgPhoto', { id: id }); box('<img src="' + j.src + '" style="width:100%;border-radius:16px" alt=""><div style="margin-top:12px"><button class="btn ghost" onclick="closeModal()">قفل</button></div>'); }
    catch (e) { box('<div class="empty">' + esc(msg(e)) + '</div><button class="btn ghost" onclick="closeModal()">قفل</button>'); }
  }
  function closeOne(id) {
    const x = G.list.find(r => r.id === id); if (!x) return;
    box('<h3 style="margin-top:0;color:var(--navy)">✔️ قفل مراجعة: ' + esc(x.name) + '</h3><div class="rg-note">' + esc(sn(x.store)) + ' · ناقص ' + num(x.miss) + '</div>' +
      '<div style="display:grid;gap:8px"><button class="btn" data-w="wh">المخزن اعترف بالغلط</button><button class="btn" data-w="next">الصنف اتبعت في الطلبية اللي بعدها</button><button class="btn soft" data-w="other">سبب تاني</button></div>' +
      '<label style="display:block;margin-top:10px;font-weight:700">ملاحظة (اختياري)<input type="text" id="rgCn" style="width:100%;margin-top:4px"></label>' +
      '<div style="margin-top:12px"><button class="btn ghost" onclick="closeModal()">رجوع</button></div>');
    $('mbox').querySelectorAll('[data-w]').forEach(b => {
      b.onclick = async () => {
        $('mbox').querySelectorAll('button').forEach(z => { z.disabled = true; });
        try {
          const j = await api('rgClose', { id: id, why: b.dataset.w, note: $('rgCn').value, from: $('rgFrom').value, to: $('rgTo').value, store: $('rgStore').value });
          G.list = j.list || G.list; G.visits = j.visits || G.visits; closeModal(); toast('المراجعة اتقفلت'); rgBadge(); rgDraw();
        } catch (e) { toast(msg(e)); $('mbox').querySelectorAll('button').forEach(z => { z.disabled = false; }); }
      };
    });
  }
  function rgPrint() {
    const list = rgShown();
    if (!list.length) return toast('مفيش مراجعات تتطبع');
    doPrint('<div>من ' + esc($('rgFrom').value) + ' لحد ' + esc($('rgTo').value) + ($('rgStore').value ? ' · ' + esc(sn($('rgStore').value)) : '') + '</div><br>' +
      '<table><thead><tr><th>التاريخ</th><th>الفرع</th><th>الصنف</th><th>النوع</th><th>السبب</th><th>الناقص</th><th>استلمه</th><th>الحالة</th><th>العدّ</th><th>السيستم</th><th>النتيجة</th></tr></thead><tbody>' +
      list.map(x => '<tr><td>' + dt(x.at) + '</td><td>' + esc(sn(x.store)) + '</td><td>' + esc(x.name) + '</td><td>' + esc(x.type) + '</td><td>' + esc(x.why) + (x.fast ? ' ⚡' + x.fast : '') + '</td><td>' + num(x.miss) + '</td><td>' + esc(x.by) + '</td><td>' + esc(x.st) + '</td><td>' + (x.count === null ? '' : num(x.count)) + '</td><td>' + (x.sys === null ? '' : num(x.sys)) + '</td><td>' + esc(x.res) + '</td></tr>').join('') +
      '</tbody></table>', 'مراجعات استلام الفواتير - أبو سمرة');
  }
  async function rgWa() {
    const list = rgShown();
    if (!list.length) return toast('مفيش مراجعات تتبعت');
    const by = {};
    list.forEach(x => { (by[x.store] = by[x.store] || []).push(x); });
    let t = '🧭 مراجعات استلام الفواتير\nمن ' + $('rgFrom').value + ' لحد ' + $('rgTo').value + '\n';
    Object.keys(by).forEach(s => {
      t += '\n🏪 ' + sn(s) + ':\n';
      by[s].forEach(x => { t += '- ' + x.type + ' ' + x.name + ': ناقص ' + num(x.miss) + (x.res ? ' ← ' + x.res + ' (عدّ ' + num(x.count) + (x.sys === null ? '' : ' / السيستم ' + num(x.sys)) + ')' : ' ← ' + x.st) + '\n'; });
    });
    t += '\nمدقق';
    try { if (navigator.share) { await navigator.share({ text: t }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  }
  // الإشعار على التبويب: بيحمّل في الخلفية للمدير ومدير المخزن
  window.rgBoot = function () {
    const t = $('tabRg'); if (!t) return;
    t.classList.toggle('hidden', !isBoss());
    if (isBoss() && !G.loaded) setTimeout(() => rgLoad(true), 2500);
  };
  try { if (token && !document.body.classList.contains('areamode') && !document.body.classList.contains('repmode') && !document.body.classList.contains('colmode')) window.rgBoot(); } catch (e) {}
})();
