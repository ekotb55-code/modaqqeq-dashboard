'use strict';
/* =====================================================================
 * شاشة المصنع — تاب «التصنيع»
 * بيكلّم سيستم نيش مدقق من خلال Apps Script التصنيع (هو اللي بيدخل السيستم).
 * المراحل: صرف خامات الوسيط ← استلام الشيف ← إنتاج الوسيط ← صرف خامات النهائي ← استلام ← إنتاج النهائي ← قفل الصالة
 * ===================================================================== */
(function () {
  const MAPI = 'https://script.google.com/macros/s/AKfycbzZR8QUmFH1jz_VllDccPBN9zrzXqhe2eZqQOLExwSSDSTW8bx2pZYCAh32yLeVI0y-/exec';
  const PK = 'mdq-mfg-pin';
  const M = {
    pin: (() => { try { return localStorage.getItem(PK) || ''; } catch (e) { return ''; } })(),
    phase: 'idle',      // idle | pin | newpin | setup | ready | error
    cfg: null, st: null, err: '', busy: false,
    sel: null,          // رقم الخطة المفتوحة، أو 'new'
    draft: null,        // {id, ver, date, note, qty:{itemId:'..'}}
    made: {}, back: {}, // مدخلات المراحل
  };
  Object.assign(BK_MSG, { mLoad: 'بيجيب الأرصدة من السيستم', mSave: 'بيحفظ الخطة', mStep: 'بيسجّل في السيستم', mCfg: 'بيجرّب الدخول على السيستم' });

  const css = document.createElement('style');
  css.textContent = `
  .mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
  .pcard{border:2px solid var(--line);border-radius:16px;padding:12px 14px;cursor:pointer;background:#fff;display:flex;flex-direction:column;gap:6px}
  .pcard:hover{border-color:var(--blue)}
  .pcard b{font-size:1.1rem}
  .mq{width:90px;border:2px solid #B9C9EA;background:#F3F7FF;border-radius:9px;padding:5px 6px;text-align:center;font-weight:700}
  .mq:focus{outline:none;border-color:var(--blue)}
  .steps{display:flex;flex-direction:column;gap:12px}
  .step{border:2px solid var(--line);border-radius:16px;padding:12px 14px}
  .step.done{border-color:#9AD66B;background:#F7FDF1}
  .step.now{border-color:var(--blue);box-shadow:0 0 0 4px rgba(23,102,227,.12)}
  .step.later{opacity:.55}
  .step h3{margin:0 0 6px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:1.08rem}
  .step h3 .no{width:28px;height:28px;border-radius:50%;background:var(--dark);color:#fff;display:grid;place-items:center;font-size:.9rem}
  .step.done h3 .no{background:var(--green)}
  .short{color:var(--red);font-weight:800}
  .mform{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin:10px 0}
  .mform label{display:flex;flex-direction:column;gap:4px;font-weight:600;font-size:.9rem;color:var(--muted)}
  .lvl{display:inline-block;border-radius:999px;padding:2px 10px;font-size:.8rem;font-weight:800;white-space:nowrap}
  .lvl.l1{background:#E3F6D5;color:#2F6B12}.lvl.l2{background:#FFF1CC;color:#8A5A00}.lvl.l3{background:#FFE0D6;color:#A3341A}.lvl.l4{background:#EDE3FF;color:#5B2DB0}
  .lvbox{border:2px dashed var(--line);border-radius:14px;padding:10px 12px;margin:8px 0}
  .lvh{font-weight:700;margin-bottom:6px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .icard{border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:6px 0;background:#fff;display:flex;flex-direction:column;gap:3px}
  small.ing{display:block;color:var(--muted);font-size:.8rem;line-height:1.7;margin-top:2px}
  small.ing em{font-style:normal;color:var(--blue)}
  tr.grp td{background:#F1F5FD!important;font-weight:800;text-align:start}
  .ostrip{margin:12px 0 0;padding:0 22px 0 0;display:flex;flex-direction:column;gap:4px;font-weight:600}
  .ostrip li.done{color:var(--green);text-decoration:line-through}
  .ps h3{margin:14px 0 6px}.ps h4{margin:10px 0 4px}.ps td.grp{background:#F1F5FD!important;font-weight:800;text-align:start}
  .msrch{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}
  .msrch input{flex:1 1 260px;max-width:420px;border:2px solid var(--line);border-radius:12px;padding:9px 12px;font:inherit;color:var(--ink)}
  .msrch input:focus{outline:none;border-color:var(--blue)}
  .mform input,.mform select{border:2px solid var(--line);border-radius:10px;padding:8px 10px;font:inherit;color:var(--ink)}
  `;
  document.head.appendChild(css);

  /* ---------- الاتصال ---------- */
  async function mpost(fn, ...args) {
    let r, j;
    try { r = await fetch(MAPI, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, args: [M.pin, ...args] }) }); }
    catch (e) { throw new Error(navigator.onLine ? 'السيرفر مش بيرد، جرّب تاني' : 'مفيش نت'); }
    try { j = await r.json(); } catch (e) { throw new Error('السيرفر مش بيرد صح، جرّب تاني'); }
    if (!j || !j.ok) { const m = String((j && j.error) || ''); throw new Error(/[؀-ۿ]/.test(m) ? m : 'حصلت مشكلة، جرّب تاني'); }
    return j.data;
  }
  async function run(msg, fn) {
    if (M.busy) return false;
    M.busy = true; busyOn(msg);
    try { await fn(); return true; }
    catch (e) {
      if (/الرقم السري غلط/.test(e.message)) { M.pin = ''; try { localStorage.removeItem(PK); } catch (_) { } M.phase = 'pin'; }
      toast(e.message); return false;
    }
    finally { M.busy = false; busyOff(); render(); }
  }
  const me = () => (ST && ST.me && ST.me.name) || '';

  async function enter() {
    if (M.phase === 'ready' || M.busy) return;
    await run('mLoad', async () => {
      if (!M.pin) { M.phase = (await mpost('mfg_hasPin')) ? 'pin' : 'newpin'; return; }
      M.cfg = await mpost('mfg_config');
      if (!cfgOk()) { M.phase = 'setup'; return; }
      M.st = await mpost('mfg_state'); M.phase = 'ready';
    });
  }
  const cfgOk = () => M.cfg && M.cfg.user && M.cfg.hasPass && !M.cfg.error && ['raw', 'hall', 'inter', 'fin'].every(k => M.cfg.wh[k]);
  async function reload() { await run('mLoad', async () => { M.st = await mpost('mfg_state'); M.phase = 'ready'; }); }

  /* ---------- البيانات ---------- */
  const N = s => String(s || '').replace(/\s+/g, ' ').trim();
  const item = id => (M.st.items.find(i => i.id === id) || { id, n: 'صنف مش موجود', u: '' });
  const defOf = id => M.st.defs.find(d => d.p === id);
  const stk = (id, w) => ((M.st.stock[id] || {})[w]) || 0;
  const q3 = v => Math.round((+v || 0) * 1000) / 1000;
  const f3 = v => { v = q3(v); return v.toLocaleString('ar-EG', { maximumFractionDigits: 3 }); };
  function compSet() { const s = new Set(); M.st.defs.forEach(d => d.c.forEach(c => s.add(c[0]))); return s; }
  // المنتج النهائي: مش داخل في تعريف تاني، أو اسمه بيبدأ بـ «نيش» (زي الزبادي الصغير اللي بيدخل في كريم التشيز)
  function finSet() {
    const cs = compSet();
    return new Set(M.st.defs.filter(d => !cs.has(d.p) || /^نيش(\s|$)/.test(N(item(d.p).n))).map(d => d.p));
  }
  function finals() {
    return [...finSet()].map(item).sort((a, b) => a.n.localeCompare(b.n, 'ar'));
  }
  // الدور بتاع الوسيط: 1 = من خامات بس، 2 = محتاج وسيط من الدور 1 … وهكذا
  function lvlOf(id, FS, memo) {
    memo = memo || {}; FS = FS || finSet();
    if (memo[id] != null) return memo[id];
    memo[id] = 1; const d = defOf(id); let m = 0;
    if (d) d.c.forEach(([c]) => { if (defOf(c) && !FS.has(c)) m = Math.max(m, lvlOf(c, FS, memo)); });
    return (memo[id] = m + 1);
  }
  const KIND_TXT = { inter: 'وسيط', fin: 'جاهز من مخزن النهائية' };
  function plan(id) { return (M.st.plans || []).find(p => p.id === id); }

  /* ---------- البحث في خطة الإنتاج ---------- */
  // بيوحّد الحروف علشان «ام علي» تلاقي «أم علي» و«فراوله» تلاقي «فراولة»
  const AN = s => N(enD(s)).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  const hasQty = id => Number(enD((M.draft && M.draft.qty[id]) || '')) > 0;
  function mShow(name, id) {
    if (M.onlyQty && !hasQty(id)) return false;
    const n = AN(name);
    return AN(M.q || '').split(' ').filter(Boolean).every(w => n.includes(w));
  }
  function cntText(shown, all) { return shown === all ? `${fmt(all)} منتج` : `ظاهر ${fmt(shown)} من ${fmt(all)} منتج`; }
  // بيفلتر الصفوف على طول من غير ما يعيد رسم الشاشة (علشان الكتابة متتقطعش)
  function applyFilter() {
    const rows = [...document.querySelectorAll('tr[data-mrow]')]; let shown = 0;
    rows.forEach(r => { const ok = mShow(r.dataset.mrow, r.dataset.mid); r.hidden = !ok; if (ok) shown++; });
    const c = $('#mCnt'), none = $('#mNone');
    if (c) c.textContent = cntText(shown, rows.length);
    if (none) none.hidden = shown > 0;
    const b = document.querySelector('[data-act="mOnlyQty"]'); if (b) b.classList.toggle('primary', !!M.onlyQty);
  }

  /** فك الخطة: المنتجات الوسيطة بدفعات كاملة بعد خصم رصيدها، وخامات كل مرحلة.
   *  المنتج النهائي اللي بيدخل في تصنيع حاجة تانية (زي الزبادي الصغير) مش بيتفك لخامات —
   *  بيتصرف جاهز من مخزن المنتجات النهائية (rdy1 مع الصرف الأول، rdy2 مع الصرف التاني). */
  function compute(lines) {
    const FS = finSet(), inNeed = {}, s1 = {}, s4 = {}, r1 = {}, r2 = {}, fin = [];
    const add = (o, k, v, by) => { const x = o[k] || (o[k] = { q: 0, by: new Set() }); x.q += v; if (by) x.by.add(by); };
    const kind = c => FS.has(c) ? 'fin' : defOf(c) ? 'inter' : 'raw';
    const put = (c, v, raw, rdy, by) => { const t = kind(c); add(t === 'fin' ? rdy : t === 'inter' ? inNeed : raw, c, v, by); };
    const R6 = v => Math.round(v * 1e6) / 1e6;
    lines.forEach(l => {
      const d = defOf(l.itemId); if (!d || !(l.qty > 0)) return;
      const k = (1 + d.w / 100) / d.y * l.qty;
      d.c.forEach(([c, q]) => put(c, q * k, s4, r2, l.itemId));
      fin.push({ itemId: l.itemId, qty: l.qty, defId: d.id, yield: d.y, ing: d.c.map(([c, q]) => ({ itemId: c, qty: R6(q * k), kind: kind(c) })) });
    });
    // ترتيب: الأب قبل الابن
    const order = [], seen = new Set();
    const visit = id => { if (seen.has(id)) return; seen.add(id); const d = defOf(id); if (d) d.c.forEach(([c]) => { if (kind(c) === 'inter') visit(c); }); order.push(id); };
    Object.keys(inNeed).forEach(visit);
    order.reverse();
    const inter = [], memo = {};
    order.forEach(id => {
      const need = (inNeed[id] || {}).q || 0; if (need <= 1e-9) return;
      const d = defOf(id), fromStock = Math.min(need, stk(id, 'inter')), net = need - fromStock;
      const runs = net > 1e-9 ? Math.ceil(net / d.y - 1e-9) : 0, produce = runs * d.y;
      const k = (1 + d.w / 100) * runs;
      d.c.forEach(([c, q]) => put(c, q * k, s1, r1, id));
      inter.push({ itemId: id, need: q3(need), fromStock: q3(fromStock), runs, yield: d.y, produce: q3(produce), left: q3(produce - net), defId: d.id, lvl: lvlOf(id, FS, memo),
        ing: runs ? d.c.map(([c, q]) => ({ itemId: c, qty: R6(q * k), kind: kind(c) })) : [] });
    });
    const byName = (a, b) => item(a.itemId).n.localeCompare(item(b.itemId).n, 'ar');
    const list = o => Object.keys(o).map(id => ({ itemId: id, qty: R6(o[id].q) })).filter(x => x.qty > 0).sort(byName);
    const rlist = o => Object.keys(o).map(id => ({ itemId: id, qty: R6(o[id].q), for: [...o[id].by] })).filter(x => x.qty > 0).sort(byName);
    // أوامر التصنيع بالترتيب: الدور 1 الأول
    const make = inter.filter(x => x.runs > 0).sort((a, b) => a.lvl - b.lvl || byName(a, b)).map(x => ({ itemId: x.itemId, defId: x.defId, runs: x.runs, produce: x.produce }));
    return { finals: fin, inter, make, s1: list(s1), s4: list(s4), rdy1: rlist(r1), rdy2: rlist(r2) };
  }
  // المنتجات النهائية الجاهزة: بتتقارن برصيد مخزن المنتجات النهائية وقت الخطة
  function rdyShort(c) {
    const used = {};
    return [[c.rdy1 || [], 1], [c.rdy2 || [], 2]].flatMap(([L, st]) => L.map(l => {
      const have = stk(l.itemId, 'fin') - (used[l.itemId] || 0); used[l.itemId] = (used[l.itemId] || 0) + l.qty;
      return Object.assign({}, l, { stage: st, have: q3(have), short: q3(Math.max(0, l.qty - have)) });
    }));
  }
  function shortOf(lines, used) {
    return lines.map(l => { const have = stk(l.itemId, 'raw') - ((used && used[l.itemId]) || 0); return Object.assign({}, l, { have: q3(have), short: q3(Math.max(0, l.qty - have)) }); });
  }

  /* ---------- الرسم ---------- */
  function view() {
    if (M.phase === 'idle') { setTimeout(enter, 0); return '<div class="empty" style="padding-top:10vh">بيحمّل…</div>'; }
    if (M.phase === 'newpin' || M.phase === 'pin') return pinView();
    if (M.phase === 'setup') return setupView();
    if (!M.st) return `<section><div class="empty">${esc(M.err || 'مفيش بيانات')}<br><br><button class="btn primary" data-act="mReload">جرّب تاني</button></div></section>`;
    if (M.sel === 'new' || (M.sel && plan(M.sel) && plan(M.sel).status === 'مسودة')) return editView();
    if (M.sel && plan(M.sel)) return planView(plan(M.sel));
    return listView();
  }
  function after() { const f = document.querySelector('[data-autofocus]'); if (f) f.focus(); }

  function pinView() {
    const first = M.phase === 'newpin';
    return `<section style="max-width:460px;margin:0 auto"><h2>🔐 ${first ? 'رقم سري للتصنيع' : 'ادخل الرقم السري للتصنيع'}</h2>
      <p class="sub">${first ? 'أول مرة: اختار رقم سري (4 أرقام أو أكتر) يحمي ربط الشاشة بالسيستم. اكتبه في مكان أمين.' : 'الرقم ده بيتطلب مرة واحدة على الجهاز.'}</p>
      <div class="mform" style="grid-template-columns:1fr"><label>الرقم السري<input type="password" inputmode="numeric" id="mPin" data-autofocus></label>
      ${first ? '<label>اكتبه تاني<input type="password" inputmode="numeric" id="mPin2"></label>' : ''}</div>
      <div class="acts"><button class="btn primary big" data-act="mPin">${first ? 'حفظ' : 'دخول'}</button></div></section>`;
  }

  function setupView() {
    const c = M.cfg || { wh: {}, warehouses: [] };
    const sel = (k, label) => `<label>${label}<select id="mWh-${k}"><option value="">— اختار —</option>${(c.warehouses || []).map(w => `<option value="${esc(w.id)}" ${c.wh[k] === w.id ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select></label>`;
    return `<section style="max-width:900px;margin:0 auto"><h2>⚙️ ربط التصنيع بسيستم نيش مدقق</h2>
      <p class="sub">الشاشة بتدخل السيستم بمستخدم مخصوص اسمه «شاشة المصنع» (صلاحيات: عرض الأصناف والمخازن، التحويل بين المخازن، عرض التصنيع وتنفيذ أوامره). اكتب بياناته مرة واحدة.</p>
      ${c.error ? `<div class="warnbox">${esc(c.error)}</div>` : ''}
      <div class="mform"><label>اسم المستخدم في السيستم<input id="mUser" value="${esc(c.user || '')}" autocomplete="off"></label>
      <label>كلمة السر${c.hasPass ? ' (متسجلة — سيبها فاضية لو مش هتغيّرها)' : ''}<input id="mPass" type="password" autocomplete="new-password"></label></div>
      ${(c.warehouses || []).length ? `<h3 style="margin:14px 0 4px">المخازن</h3><div class="mform">${sel('raw', 'مخزن الخامات')}${sel('hall', 'صالة الإنتاج (عهدة الشيف)')}${sel('inter', 'مخزن المنتجات الوسيطة')}${sel('fin', 'مخزن المنتجات النهائية')}</div>` : '<p class="muted">المخازن هتظهر هنا أول ما الدخول على السيستم ينجح.</p>'}
      <div class="acts"><button class="btn primary big" data-act="mCfg">حفظ وتجربة</button>${cfgOk() ? '<button class="btn" data-act="mDone">رجوع</button>' : ''}</div></section>`;
  }

  function listView() {
    const ps = M.st.plans || [];
    const pill = s => ({ 'مسودة': 'warn', 'معتمدة': 'blue', 'شغالة': 'blue', 'مقفولة': 'ok' }[s] || '');
    return `<section><h2>🏭 خطط الإنتاج <span class="cnt">${fmt(ps.length)}</span></h2>
      <p class="sub">اكتب المطلوب من كل منتج نهائي، والشاشة تحسب المنتجات الوسيطة بدفعات كاملة بعد خصم الموجود، والخامات المطلوبة لكل مرحلة.</p>
      <div class="acts" style="margin-top:0"><button class="btn primary big" data-act="mNew">＋ خطة إنتاج جديدة</button><span class="sp"></span>
      <button class="btn" data-act="mStock">📦 الأرصدة</button><button class="btn" data-act="mSetup">⚙️ إعدادات الربط</button></div></section>
      ${M.showStock ? stockView() : ''}
      <section>${ps.length ? `<div class="mgrid">${ps.map(p => `<div class="pcard" data-act="mOpen" data-id="${esc(p.id)}"><div><b>${esc(p.id)}</b> <span class="pill ${pill(p.status)}">${esc(p.status)}</span></div>
        <span>📅 ${esc(p.date)}</span><span class="muted">${fmt((p.lines || []).length)} منتج • ${esc(stepName(p))}</span></div>`).join('')}</div>` : '<div class="empty">لسه مفيش خطط</div>'}</section>`;
  }
  function stockView() {
    const rows = M.st.items.slice().sort((a, b) => a.n.localeCompare(b.n, 'ar'));
    return `<section><h2>📦 الأرصدة في السيستم</h2><div class="tw"><table><thead><tr><th class="nm">الصنف</th><th>الخامات</th><th>الصالة</th><th>الوسيطة</th><th>النهائية</th></tr></thead><tbody>
      ${rows.map(i => `<tr><td class="nm">${esc(i.n)}<small>${esc(i.u)}</small></td><td>${f3(stk(i.id, 'raw'))}</td><td>${f3(stk(i.id, 'hall'))}</td><td>${f3(stk(i.id, 'inter'))}</td><td>${f3(stk(i.id, 'fin'))}</td></tr>`).join('')}</tbody></table></div></section>`;
  }

  // طلبات المناديب المفتوحة لكل منتج (بالاسم)
  function repDemand() {
    const tot = {};
    (ords() || []).filter(o => ['طلب', 'بيتوزع'].includes(o.status)).forEach(o => (o.lines || []).forEach(l => { tot[N(l.n)] = (tot[N(l.n)] || 0) + (+l.req || 0); }));
    return tot;
  }

  function editView() {
    const d = M.draft;
    const fs = finals(), dem = repDemand();
    const lines = fs.map(f => ({ itemId: f.id, qty: Number(enD(d.qty[f.id] || '')) || 0 }));
    const c = compute(lines);
    const s1 = shortOf(c.s1), used = {}; c.s1.forEach(l => used[l.itemId] = l.qty);
    const s4 = shortOf(c.s4, used);
    const rdy = rdyShort(c);
    const shortN = s1.concat(s4).filter(x => x.short > 0).length, rdyN = rdy.filter(x => x.short > 0).length;
    return `<section><h2>📝 ${d.id ? 'خطة ' + esc(d.id) + ' (مسودة)' : 'خطة إنتاج جديدة'}</h2>
      <div class="mform"><label>تاريخ الإنتاج<input type="date" id="mDate" value="${esc(d.date)}"></label><label>ملاحظات<input id="mNote" value="${esc(d.note || '')}"></label></div>
      <div class="acts" style="margin-top:0"><button class="btn" data-act="mFillOrders">املا = طلبات المناديب − الجاهز</button><button class="btn" data-act="mClear">امسح الكل</button></div>
      <div class="msrch"><input id="mSearch" data-k="mSearch" type="search" autocomplete="off" placeholder="🔍 ابحث عن منتج…" value="${esc(M.q || '')}" aria-label="ابحث عن منتج">
        <button class="btn" data-act="mSClear" title="امسح البحث">✕</button>
        <button class="btn${M.onlyQty ? ' primary' : ''}" data-act="mOnlyQty">اللي ليها مطلوب بس</button>
        <span id="mCnt" class="muted">${cntText(fs.filter(f => mShow(f.n, f.id)).length, fs.length)}</span></div>
      <div class="tw" style="max-height:none;margin-top:10px"><table><thead><tr><th class="nm">المنتج النهائي</th><th>طلبات المناديب</th><th>الجاهز في المخزن</th><th>المطلوب إنتاجه</th></tr></thead><tbody>
      <tr id="mNone"${fs.some(f => mShow(f.n, f.id)) ? ' hidden' : ''}><td colspan="4" class="empty">مفيش منتج بالاسم ده</td></tr>
      ${fs.map(f => `<tr data-mrow="${esc(f.n)}" data-mid="${esc(f.id)}"${mShow(f.n, f.id) ? '' : ' hidden'}><td class="nm">${esc(f.n)}</td><td>${fmt(dem[N(f.n)] || 0)}</td><td>${f3(stk(f.id, 'fin'))}</td><td><input class="mq" data-mq="${esc(f.id)}" data-col="mq" data-k="mq-${esc(f.id)}" inputmode="decimal" value="${esc(d.qty[f.id] || '')}" placeholder="0"></td></tr>`).join('')}
      </tbody></table></div></section>
      ${calcView(c, s1, s4, rdy)}
      <section><div class="acts" style="margin:0">${shortN ? `<span class="pill bad">⚠ ${fmt(shortN)} خامة مش كفاية في المخزن</span>` : ''}${rdyN ? `<span class="pill bad">⚠ ${fmt(rdyN)} منتج جاهز مش كفاية — لازم يتنتج في خطة قبلها</span>` : ''}<span class="sp"></span>
      ${d.id ? '<button class="btn danger" data-act="mDel">مسح المسودة</button>' : ''}<button class="btn" data-act="mBack">رجوع</button><button class="btn" data-act="mSaveDraft">💾 حفظ مسودة</button>
      <button class="btn lime big" data-act="mApprove">${ARM === 'mApprove' ? 'متأكد؟ الحسبة هتتثبت' : '✓ اعتماد الخطة'}</button></div></section>`;
  }

  function calcView(c, s1, s4, rdy) {
    const it = id => item(id);
    const tl = (rows, cols) => `<div class="tw" style="max-height:none"><table><thead><tr>${cols}</tr></thead><tbody>${rows || '<tr><td colspan="9" class="empty">مفيش</td></tr>'}</tbody></table></div>`;
    const inter = c.inter.slice().sort((a, b) => (a.lvl || 1) - (b.lvl || 1));
    return `<section><h2>🥣 المنتجات الوسيطة</h2><p class="sub">الوسيط بيتصنع بدفعات كاملة («الناتج في المرة» في تعريف التصنيع)، والزيادة بتفضل في مخزن الوسيطة للمرة الجاية. «الدور» = ترتيب الشغل: الدور 1 الأول لأن الدور 2 محتاجه.</p>
      ${tl(inter.map(x => `<tr><td class="nm">${esc(it(x.itemId).n)}<small>${esc(it(x.itemId).u)}</small></td><td><span class="lvl l${Math.min(x.lvl || 1, 4)}">الدور ${fmt(x.lvl || 1)}</span></td><td>${f3(x.need)}</td><td>${f3(x.fromStock)}</td><td>${x.runs ? `<b>${fmt(x.runs)}</b> × ${f3(x.yield)} = <b>${f3(x.produce)}</b>` : '—'}</td><td>${x.left ? f3(x.left) : '—'}</td></tr>`).join(''),
      '<th class="nm">المنتج الوسيط</th><th>الدور</th><th>المحتاج</th><th>من الرصيد</th><th>هيتصنع (دفعات)</th><th>هيفضل في المخزن</th>')}</section>
      ${rdy.length ? `<section><h2>🥛 منتجات نهائية جاهزة بتدخل في التصنيع</h2><p class="sub">دي <b>مش هتتصنع</b> في الخطة دي — بتتصرف جاهزة من مخزن المنتجات النهائية. لازم تكون موجودة قبل ما الخطة تبدأ، ولو ناقصة لازم تتنتج في خطة قبلها.</p>
      ${tl(rdy.map(x => `<tr><td class="nm">${esc(it(x.itemId).n)}<small>منتج نهائي — مش هيتصنع</small></td><td>${x.for.map(f => esc(it(f).n)).join('<br>')}</td><td>${x.stage === 1 ? 'الصرف الأول' : 'الصرف التاني'}</td><td><b>${f3(x.qty)}</b></td><td>${f3(x.have)}</td><td>${x.short > 0 ? `<span class="short">ناقص ${f3(x.short)}</span><br><small class="short">لازم يتنتج في خطة قبلها</small>` : '<span class="pill ok">كفاية</span>'}</td></tr>`).join(''),
      '<th class="nm">المنتج</th><th>بيدخل في</th><th>بيتصرف في</th><th>المحتاج</th><th>في مخزن النهائية</th><th>الناقص</th>')}</section>` : ''}
      <section><h2>🧺 خامات المنتجات الوسيطة (المرحلة الأولى)</h2>${rawTable(s1)}</section>
      <section><h2>📦 خامات مباشرة للمنتج النهائي (علب وأغطية وغيرها)</h2>${rawTable(s4)}</section>`;
  }
  function rawTable(rows) {
    return `<div class="tw" style="max-height:none"><table><thead><tr><th class="nm">الخامة</th><th>المطلوب</th><th>في مخزن الخامات</th><th>الناقص</th></tr></thead><tbody>
      ${rows.length ? rows.map(x => `<tr><td class="nm">${esc(item(x.itemId).n)}<small>${esc(item(x.itemId).u)}</small></td><td><b>${f3(x.qty)}</b></td><td>${f3(x.have)}</td><td>${x.short > 0 ? `<span class="short">${f3(x.short)}</span>` : '<span class="pill ok">كفاية</span>'}</td></tr>`).join('') : '<tr><td colspan="4" class="empty">مفيش</td></tr>'}</tbody></table></div>`;
  }

  const STEPS = [
    ['issue1', '🧺 صرف خامات المنتجات الوسيطة', 'من مخزن الخامات، والوسيط الموجود من مخزن الوسيطة، والمنتجات الجاهزة (زي الزبادي) من مخزن النهائية — لصالة الإنتاج'],
    ['recv1', '👨‍🍳 الشيف استلم خامات الوسيط', 'الشيف يراجع اللي وصله ويأكد'],
    ['make1', '🥣 تأكيد إنتاج المنتجات الوسيطة', 'بيتعمل أمر تصنيع في السيستم لكل وجبة'],
    ['issue2', '📦 صرف خامات المنتج النهائي', 'العلب والأغطية والخامات المباشرة لصالة الإنتاج'],
    ['recv2', '👨‍🍳 الشيف استلم خامات النهائي', 'الشيف يراجع ويأكد'],
    ['make2', '🍮 تأكيد إنتاج المنتج النهائي', 'اكتب اللي اتنتج فعلًا، ويدخل مخزن المنتجات النهائية'],
    ['close', '🔒 قفل الصالة', 'الوسيط الباقي يروح مخزن الوسيطة، والخامات الباقية ترجع بعد العد'],
  ];
  function stepName(p) {
    if (p.status === 'مسودة') return 'لسه ما اتعتمدتش';
    if (p.status === 'مقفولة') return 'خلصت';
    const s = STEPS.find(x => !(p.steps && p.steps[x[0]] && p.steps[x[0]].done));
    return s ? 'المرحلة الجاية: ' + s[1].replace(/^\S+\s/, '') : '';
  }

  function planView(p) {
    const c = p.calc, steps = p.steps || {};
    const nowIdx = STEPS.findIndex(x => !(steps[x[0]] && steps[x[0]].done));
    const tbl = (rows, head) => `<div class="tw" style="max-height:none"><table><thead><tr>${head}</tr></thead><tbody>${rows || '<tr><td colspan="6" class="empty">مفيش</td></tr>'}</tbody></table></div>`;
    // الصرف متقسم حسب المخزن اللي بيتصرف منه، علشان أمين المخزن يعرف يجيب منين
    const issueRows = k => {
      const g = issueGroups(c, k);
      return g.map(([src, rows]) => `<tr class="grp"><td colspan="2">${src}</td></tr>` + rows.map(x => `<tr><td class="nm">${esc(item(x.itemId).n)}<small>${esc(item(x.itemId).u)}${x.note ? ' — ' + x.note : ''}</small></td><td><b>${f3(x.qty)}</b></td></tr>`).join('')).join('');
    };
    function body(k) {
      if (k === 'issue1' || k === 'issue2') {
        const r = k === 'issue1' ? c.rdy1 : c.rdy2;
        const warn = (r || []).length && !(steps[k] && steps[k].done) ? `<div class="warnbox">⚠ المنتجات الجاهزة (${r.map(x => esc(item(x.itemId).n)).join('، ')}) لسه بتتحوّل في السيستم <b>يدوي</b>: حوّلها من مخزن المنتجات النهائية لصالة الإنتاج قبل تأكيد الإنتاج</div>` : '';
        return warn + tbl(issueRows(k), '<th class="nm">الصنف</th><th>الكمية</th>');
      }
      if (k === 'make1') return interCards(c);
      if (k === 'make2') {
        const done = steps.make2 && steps.make2.done;
        return tbl(c.finals.map(x => `<tr><td class="nm">${esc(item(x.itemId).n)}${ingLine(x)}</td><td>${f3(x.qty)}</td><td>${done ? `<b>${f3((steps.make2.made || {})[x.itemId])}</b>` : `<input class="mq" data-mmade="${esc(x.itemId)}" data-col="mm" data-k="mm-${esc(x.itemId)}" inputmode="decimal" value="${esc(M.made[x.itemId] != null ? M.made[x.itemId] : q3(x.qty))}">`}</td></tr>`).join(''), '<th class="nm">المنتج</th><th>المخطط</th><th>اتنتج فعلًا</th>');
      }
      if (k === 'close') {
        if (steps.close && steps.close.done) {
          const sh = steps.close.short || [];
          return sh.length ? `<p class="short">عجز في الصالة:</p>` + tbl(sh.map(x => `<tr><td class="nm">${esc(item(x.itemId).n)}</td><td class="short">${f3(x.qty)}</td></tr>`).join(''), '<th class="nm">الصنف</th><th>العجز</th>') : '<p><span class="pill ok">الصالة اتقفلت من غير عجز</span></p>';
        }
        const hall = hallRows();
        if (!hall.length) return '<p class="muted">مفيش أرصدة في الصالة.</p>';
        return '<p class="sub">الرصيد ده من السيستم دلوقتي. اكتب اللي موجود فعلًا بعد العد (الفرق هيتسجل عجز).</p>' + tbl(hall.map(x => `<tr><td class="nm">${esc(item(x.itemId).n)}<small>${x.kind === 'inter' ? 'يروح مخزن الوسيطة' : 'يرجع مخزن الخامات'}</small></td><td>${f3(x.system)}</td><td><input class="mq" data-mback="${esc(x.itemId)}" data-col="mb" data-k="mb-${esc(x.itemId)}" inputmode="decimal" value="${esc(M.back[x.itemId] != null ? M.back[x.itemId] : q3(x.system))}"></td></tr>`).join(''), '<th class="nm">الصنف</th><th>رصيد الصالة</th><th>الموجود فعلًا</th>');
      }
      return '';
    }
    const info = s => {
      if (!s || !s.done) return '';
      const nos = [s.rawNo, s.interNo].filter(Boolean).map(x => 'تحويل ' + esc(x)).concat((s.orders || []).filter(Boolean).map(x => 'أمر ' + esc(x)));
      return `<span class="pill ok">✓ ${esc(s.by || '')} • ${fmtDT(s.at)}</span>${nos.length ? `<small class="muted">${nos.join(' • ')}</small>` : ''}`;
    };
    return `<section><h2>🏭 خطة ${esc(p.id)} <span class="pill ${p.status === 'مقفولة' ? 'ok' : 'blue'}">${esc(p.status)}</span></h2>
      <p class="sub">📅 ${esc(p.date)} • اعتمدها ${esc(p.approvedBy || '')}${p.note ? ' • ' + esc(p.note) : ''}</p>
      <div class="acts" style="margin-top:0"><button class="btn" data-act="mBack">رجوع للخطط</button><button class="btn" data-act="mPrintPlan">🖨️ اطبع ورقة التشغيل</button></div>
      ${orderStrip(p)}</section>
      <section><div class="steps">${STEPS.map(([k, t, sub], i) => {
        const s = steps[k], cls = s && s.done ? 'done' : i === nowIdx ? 'now' : 'later';
        const btn = i === nowIdx && p.status !== 'مقفولة' ? `<button class="btn ${k.startsWith('make') || k === 'close' ? 'lime' : 'primary'} big" data-act="mStep" data-k="${k}">${ARM === 'mStep:' + k ? 'متأكد؟ دوس تاني' : t.replace(/^\S+\s/, '')}</button>` : '';
        const pr = k.startsWith('issue') ? `<button class="btn sm" data-act="mPrint" data-k="${k}">🖨️ إذن الصرف</button>` : '';
        const showBody = cls !== 'later' || k.startsWith('issue');
        return `<div class="step ${cls}"><h3><span class="no">${fmt(i + 1)}</span>${t} ${info(s)}</h3><p class="sub">${sub}</p>${showBody ? body(k) : ''}<div class="acts">${pr}<span class="sp"></span>${btn}</div></div>`;
      }).join('')}</div></section>`;
  }
  function hallRows() {
    const inter = new Set(M.st.defs.map(d => d.p));
    return M.st.items.filter(i => stk(i.id, 'hall') > 1e-9).map(i => ({ itemId: i.id, system: q3(stk(i.id, 'hall')), kind: inter.has(i.id) ? 'inter' : 'raw' }));
  }

  /* ---------- ترتيب الشغل ---------- */
  // مجموعات الصرف: [اسم المخزن، الأصناف]
  function issueGroups(c, k) {
    const g = [];
    if (k === 'issue1') {
      if (c.s1.length) g.push(['🧺 من مخزن الخامات', c.s1]);
      const old = c.inter.filter(x => x.fromStock > 0).map(x => ({ itemId: x.itemId, qty: x.fromStock, note: 'وسيط موجود من قبل' }));
      if (old.length) g.push(['🥣 من مخزن المنتجات الوسيطة', old]);
      if ((c.rdy1 || []).length) g.push(['🥛 من مخزن المنتجات النهائية (جاهز — مش هيتصنع)', c.rdy1.map(x => Object.assign({ note: 'لـ ' + x.for.map(f => item(f).n).join('، ') }, x))]);
    } else {
      if (c.s4.length) g.push(['📦 من مخزن الخامات', c.s4]);
      if ((c.rdy2 || []).length) g.push(['🥛 من مخزن المنتجات النهائية (جاهز — مش هيتصنع)', c.rdy2.map(x => Object.assign({ note: 'لـ ' + x.for.map(f => item(f).n).join('، ') }, x))]);
    }
    return g;
  }
  // مكونات الصنف (من الخطة لو متسجلة فيها، وإلا من التعريف الحالي)
  function ingOf(x, factor) {
    if (x.ing && x.ing.length) return x.ing;
    const d = defOf(x.itemId); if (!d) return [];
    const FS = finSet();
    return d.c.map(([c, q]) => ({ itemId: c, qty: q * factor(d), kind: FS.has(c) ? 'fin' : defOf(c) ? 'inter' : 'raw' }));
  }
  const ingTxt = L => L.map(i => `${esc(item(i.itemId).n)} <b>${f3(i.qty)}</b>${i.kind !== 'raw' ? ` <em>(${KIND_TXT[i.kind]})</em>` : ''}`).join(' • ');
  const ingLine = x => { const L = ingOf(x, d => (1 + d.w / 100) / d.y * x.qty); return L.length ? `<small class="ing">${ingTxt(L)}</small>` : ''; };
  // أدوار إنتاج الوسيط
  function interLevels(c) {
    const FS = finSet(), memo = {}, lv = {};
    c.inter.filter(x => x.runs > 0).forEach(x => { const l = x.lvl || lvlOf(x.itemId, FS, memo); (lv[l] = lv[l] || []).push(x); });
    return Object.keys(lv).map(Number).sort((a, b) => a - b).map(l => [l, lv[l]]);
  }
  function interCards(c) {
    const L = interLevels(c);
    if (!L.length) return '<p class="muted">مفيش منتجات وسيطة هتتصنع في الخطة دي.</p>';
    return L.map(([l, xs], i) => `<div class="lvbox"><div class="lvh"><span class="lvl l${Math.min(l, 4)}">الدور ${fmt(l)}</span> ${i === 0 ? 'ابدأ بدول — محتاجين خامات بس' : 'بعد ما الدور ' + fmt(L[i - 1][0]) + ' يخلص — محتاجين منه'}</div>
      ${xs.map(x => `<div class="icard"><b>${esc(item(x.itemId).n)}</b> <span>${fmt(x.runs)} دفعة × ${f3(x.yield)} = <b>${f3(x.produce)}</b> ${esc(item(x.itemId).u)}</span>
        <small class="ing">${ingTxt(ingOf(x, d => (1 + d.w / 100) * x.runs))}</small></div>`).join('')}</div>`).join('');
  }
  // شريط ترتيب الشغل في أول الخطة
  function orderStrip(p) {
    const c = p.calc, L = interLevels(c), steps = p.steps || {};
    const n1 = c.s1.length + c.inter.filter(x => x.fromStock > 0).length + (c.rdy1 || []).length, n2 = c.s4.length + (c.rdy2 || []).length;
    const items = [
      ['issue1', `الصرف الأول: ${fmt(n1)} صنف لخامات الوسيط${(c.rdy1 || []).length ? ' (منهم ' + fmt(c.rdy1.length) + ' منتج جاهز من مخزن النهائية)' : ''}`],
      ['make1', L.length ? 'إنتاج الوسيط: ' + L.map(([l, xs]) => `الدور ${fmt(l)} (${fmt(xs.length)})`).join(' ← ') : 'مفيش وسيط يتصنع'],
      ['issue2', `الصرف التاني: ${fmt(n2)} صنف (علب وأغطية وخامات مباشرة)`],
      ['make2', `إنتاج النهائي: ${fmt(c.finals.length)} منتج`],
      ['close', 'قفل الصالة وعد الباقي'],
    ];
    return `<ol class="ostrip">${items.map(([k, t]) => `<li class="${steps[k] && steps[k].done ? 'done' : ''}">${t}</li>`).join('')}</ol>`;
  }

  /* ---------- الطباعة (بلوجو مدقق) ---------- */
  function voucher(p, k) {
    const c = p.calc;
    const rows = issueGroups(c, k).flatMap(([src, L]) => L.map(x => Object.assign({ src: src.replace(/^\S+\s/, '').replace(/^من /, '') }, x)));
    const now = new Date();
    return `<div class="ps"><div class="ph"><h2>إذن صرف ${k === 'issue1' ? 'خامات المنتجات الوسيطة' : 'خامات المنتج النهائي'}</h2><img src="${LOGO}" alt="مدقق"></div>
      <div class="meta"><div>المصنع<b>${esc(FX().shop)}</b></div><div>خطة الإنتاج<b>${esc(p.id)}</b></div><div>تاريخ الإنتاج<b>${esc(p.date)}</b></div>
      <div>إلى<b>صالة الإنتاج</b></div><div>تاريخ الطباعة<b>${now.toLocaleDateString('ar-EG')} ${now.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' })}</b></div><div>طبعه<b>${esc(me())}</b></div></div>
      <table><thead><tr><th>#</th><th>الصنف</th><th>الوحدة</th><th>من</th><th>الكمية</th><th>✓</th></tr></thead><tbody>
      ${rows.map((x, i) => `<tr><td>${fmt(i + 1)}</td><td class="nm">${esc(item(x.itemId).n)}${x.note ? `<br><small>${esc(x.note)}</small>` : ''}</td><td>${esc(item(x.itemId).u)}</td><td>${esc(x.src)}</td><td><b>${f3(x.qty)}</b></td><td><span class="box"></span></td></tr>`).join('')}</tbody></table>
      <div class="sig"><div>أمين المخزن</div><div>الشيف (استلم)</div></div><p class="foot">مدقق • التصنيع</p></div>`;
  }
  // ورقة التشغيل: الخطة كلها بالترتيب — الصرف، أدوار الوسيط، الصرف التاني، النهائي
  function planSheet(p) {
    const c = p.calc, it = id => item(id);
    const issueTbl = k => { const g = issueGroups(c, k); return g.length ? `<table><thead><tr><th>الصنف</th><th>الكمية</th><th>✓</th></tr></thead><tbody>${g.map(([src, L]) => `<tr><td colspan="3" class="grp">${src.replace(/^\S+\s/, '')}</td></tr>` + L.map(x => `<tr><td class="nm">${esc(it(x.itemId).n)}${x.note ? ` <small>(${esc(x.note)})</small>` : ''}</td><td><b>${f3(x.qty)}</b> ${esc(it(x.itemId).u)}</td><td><span class="box"></span></td></tr>`).join('')).join('')}</tbody></table>` : '<p>مفيش</p>'; };
    const L = interLevels(c);
    return `<div class="ps"><div class="ph"><h2>ورقة تشغيل — خطة ${esc(p.id)} — ${esc(p.date)}</h2><img src="${LOGO}" alt="مدقق"></div>
      <h3>① الصرف الأول — خامات المنتجات الوسيطة</h3>${issueTbl('issue1')}
      <h3>② إنتاج المنتجات الوسيطة بالترتيب</h3>${L.length ? L.map(([l, xs], i) => `<h4>الدور ${fmt(l)} — ${i === 0 ? 'ابدأ بدول' : 'بعد الدور ' + fmt(L[i - 1][0])}</h4><table><thead><tr><th>المنتج الوسيط</th><th>الدفعات</th><th>الناتج</th><th>المكونات</th><th>✓</th></tr></thead><tbody>${xs.map(x => `<tr><td class="nm"><b>${esc(it(x.itemId).n)}</b></td><td>${fmt(x.runs)}</td><td><b>${f3(x.produce)}</b> ${esc(it(x.itemId).u)}</td><td class="nm"><small>${ingTxt(ingOf(x, d => (1 + d.w / 100) * x.runs))}</small></td><td><span class="box"></span></td></tr>`).join('')}</tbody></table>`).join('') : '<p>مفيش</p>'}
      <h3>③ الصرف التاني — خامات المنتج النهائي</h3>${issueTbl('issue2')}
      <h3>④ إنتاج المنتجات النهائية</h3><table><thead><tr><th>المنتج</th><th>المطلوب</th><th>المكونات</th><th>اتنتج فعلًا</th></tr></thead><tbody>${c.finals.map(x => `<tr><td class="nm"><b>${esc(it(x.itemId).n)}</b></td><td><b>${f3(x.qty)}</b></td><td class="nm"><small>${ingTxt(ingOf(x, d => (1 + d.w / 100) / d.y * x.qty))}</small></td><td></td></tr>`).join('')}</tbody></table>
      <h3>⑤ قفل الصالة</h3><p>الوسيط الباقي يروح مخزن الوسيطة، والخامات الباقية ترجع مخزن الخامات بعد العد.</p>
      <div class="sig"><div>مدير الإنتاج</div><div>الشيف</div><div>أمين المخزن</div></div><p class="foot">مدقق • التصنيع</p></div>`;
  }
  async function printHTML(h) {
    $('#print').innerHTML = h;
    try { await Promise.all([...$('#print').querySelectorAll('img')].map(im => im.decode().catch(() => { }))); } catch (e) { }
    window.print();
  }

  /* ---------- الأوامر ---------- */
  function newDraft(p) {
    const t = new Date(); t.setDate(t.getDate() + 1);
    const qty = {}; (p && p.lines || []).forEach(l => qty[l.itemId] = String(l.qty));
    M.draft = { id: p ? p.id : '', ver: p ? p.ver : '', date: p ? p.date : t.toLocaleDateString('en-CA'), note: p ? p.note : '', qty };
  }
  function draftLines() { return Object.keys(M.draft.qty).map(id => ({ itemId: id, qty: Number(enD(M.draft.qty[id])) || 0 })).filter(l => l.qty > 0); }
  function readDraft() { const d = $('#mDate'), n = $('#mNote'); if (d) M.draft.date = d.value; if (n) M.draft.note = n.value; }
  async function savePlan(approve) {
    readDraft();
    const lines = draftLines();
    if (lines.some(l => !(l.qty > 0))) { toast('في كمية مش مكتوبة صح'); return; }
    const body = { id: M.draft.id, ver: M.draft.ver, date: M.draft.date, note: M.draft.note, lines };
    if (approve) {
      const c = compute(lines);
      body.calc = c;
    }
    await run('mSave', async () => {
      const p = await mpost('mfg_savePlan', body, !!approve, me());
      M.st = await mpost('mfg_state');
      M.sel = p.id; newDraft(p);
      toast(approve ? 'الخطة اتعتمدت ✅' : 'المسودة اتحفظت');
    });
  }

  Object.assign(A, {
    mReload: () => { M.phase = 'idle'; render(); },
    mPin: async () => {
      const a = enD(($('#mPin') || {}).value || '').trim(), b = $('#mPin2') ? enD($('#mPin2').value).trim() : null;
      if (a.length < 4) { toast('الرقم السري 4 أرقام أو أكتر'); return; }
      if (M.phase === 'newpin') {
        if (a !== b) { toast('الرقمين مش زي بعض'); return; }
        if (!await run('mCfg', async () => { await mpost('mfg_setPin', a); })) return;
      }
      M.pin = a; try { localStorage.setItem(PK, a); } catch (e) { }
      M.phase = 'idle'; render(); enter();
    },
    mSetup: () => { M.phase = 'setup'; render(); },
    mDone: () => { M.phase = 'idle'; render(); enter(); },
    mCfg: async () => {
      const c = { user: ($('#mUser') || {}).value || '', pass: ($('#mPass') || {}).value || '', wh: {} };
      ['raw', 'hall', 'inter', 'fin'].forEach(k => { const s = $('#mWh-' + k); if (s) c.wh[k] = s.value; });
      const ids = Object.values(c.wh).filter(Boolean);
      if (new Set(ids).size !== ids.length) { toast('كل مخزن لازم يبقى مختلف عن التاني'); return; }
      await run('mCfg', async () => {
        M.cfg = await mpost('mfg_saveConfig', c);
        if (M.cfg.error) throw new Error(M.cfg.error);
        if (cfgOk()) { M.st = await mpost('mfg_state'); M.phase = 'ready'; toast('الربط اشتغل ✅'); }
        else toast(M.cfg.warehouses.length ? 'الدخول نجح — اختار المخازن الأربعة واحفظ' : 'اتحفظ');
      });
    },
    mStock: () => { M.showStock = !M.showStock; render(); },
    mNew: () => { newDraft(null); M.q = ''; M.onlyQty = false; M.sel = 'new'; render(); },
    mOpen: b => { const p = plan(b.dataset.id); if (!p) return; M.sel = p.id; M.made = {}; M.back = {}; M.q = ''; M.onlyQty = false; if (p.status === 'مسودة') newDraft(p); render(); window.scrollTo(0, 0); },
    mBack: () => { M.sel = null; render(); },
    mSClear: () => { M.q = ''; const i = $('#mSearch'); if (i) { i.value = ''; i.focus(); } applyFilter(); },
    mOnlyQty: () => { M.onlyQty = !M.onlyQty; applyFilter(); },
    mClear: () => { M.draft.qty = {}; render(); },
    mFillOrders: () => {
      const dem = repDemand(); let n = 0;
      finals().forEach(f => { const v = Math.max(0, (dem[N(f.n)] || 0) - Math.floor(stk(f.id, 'fin'))); if (v > 0) n++; M.draft.qty[f.id] = v ? String(v) : ''; });
      readDraft(); render(); toast(n ? `اتملا ${fmt(n)} منتج من طلبات المناديب` : 'مفيش طلبات مفتوحة محتاجة إنتاج');
    },
    mSaveDraft: () => savePlan(false),
    mApprove: () => {
      if (!draftLines().length) { toast('اكتب كمية لمنتج واحد على الأقل'); return; }
      if (!arm('mApprove')) return; savePlan(true);
    },
    mDel: async () => {
      if (!arm('mDel')) return;
      await run('mSave', async () => { await mpost('mfg_deletePlan', M.draft.id, me()); M.st = await mpost('mfg_state'); M.sel = null; toast('المسودة اتمسحت'); });
    },
    mStep: async b => {
      const k = b.dataset.k, p = plan(M.sel); if (!p) return;
      const data = {};
      if (k === 'make2') {
        data.made = {};
        for (const x of p.calc.finals) { const v = Number(enD(M.made[x.itemId] != null ? M.made[x.itemId] : x.qty)); if (!(v >= 0)) { toast('اكتب الكمية اللي اتنتجت صح'); return; } data.made[x.itemId] = v; }
      }
      if (k === 'close') {
        data.back = [];
        for (const r of hallRows()) { const v = Number(enD(M.back[r.itemId] != null ? M.back[r.itemId] : r.system)); if (!(v >= 0)) { toast('اكتب الموجود فعلًا صح'); return; } data.back.push({ itemId: r.itemId, qty: v, system: r.system, kind: r.kind }); }
      }
      if (!arm('mStep:' + k)) return;
      await run('mStep', async () => {
        try { await mpost('mfg_step', p.id, k, data, p.ver, me()); }
        finally { M.st = await mpost('mfg_state'); }
        toast('اتسجل ✅');
      });
    },
    mPrint: b => { const p = plan(M.sel); if (p) printHTML(voucher(p, b.dataset.k)); },
    mPrintPlan: () => { const p = plan(M.sel); if (p) printHTML(planSheet(p)); },
    // لوحة التوزيع: «المتاح» من مخزن المنتجات النهائية في السيستم
    availPos: async () => {
      if (M.phase !== 'ready' || !M.st) {
        if (!M.pin) { toast('ادخل تاب «التصنيع» مرة الأول علشان تربط الشاشة بالسيستم'); return; }
        const ok = await run('mLoad', async () => { M.cfg = await mpost('mfg_config'); M.st = await mpost('mfg_state'); M.phase = 'ready'; });
        if (!ok) return;
      }
      const byName = {}; M.st.items.forEach(i => byName[N(i.n)] = i);
      let n = 0, miss = [];
      boardItems().forEach(nm => { const it = byName[N(nm)]; if (!it) { miss.push(nm); return; } AV[nm] = String(Math.max(0, Math.floor(stk(it.id, 'fin')))); n++; });
      DIRTY = true; render();
      toast(`اتملا المتاح لـ ${fmt(n)} صنف من السيستم` + (miss.length ? ` • ${fmt(miss.length)} صنف مالوش تعريف تصنيع: ${miss.slice(0, 2).join('، ')}` : ''));
    },
  });

  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'mSearch') { M.q = t.value; applyFilter(); return; }
    if (t.dataset.mq != null) { M.draft.qty[t.dataset.mq] = t.value; clearTimeout(M.rt); M.rt = setTimeout(() => { readDraft(); const a = document.activeElement, k = (a && a.dataset && a.dataset.k) || t.dataset.k; render(); const el = document.querySelector(`[data-k="${CSS.escape(k)}"]`); if (el) { el.focus(); const v = el.value; el.value = ''; el.value = v; } }, 400); }
    if (t.dataset.mmade != null) M.made[t.dataset.mmade] = t.value;
    if (t.dataset.mback != null) M.back[t.dataset.mback] = t.value;
  });

  // في خانة البحث: Enter يروح لأول منتج ظاهر، و Esc يمسح البحث
  document.addEventListener('keydown', e => {
    if (e.target.id !== 'mSearch') return;
    if (e.key === 'Enter') { e.preventDefault(); const f = [...document.querySelectorAll('input[data-mq]')].find(x => x.offsetParent !== null); if (f) { f.focus(); f.select(); } }
    if (e.key === 'Escape') { e.preventDefault(); A.mSClear(); }
  });

  window.MFG = { view, after, enter, reload, M, _compute: compute };
})();
