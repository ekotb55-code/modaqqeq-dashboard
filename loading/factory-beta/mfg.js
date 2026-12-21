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
    made: {}, back: {}, ans: {}, // مدخلات المراحل (ans: إجابة سؤال الوسيط — spread | more)
    role: '',           // admin | chef | keeper
    staff: '',          // اسم الشيف / أمين المخزن لما يدخل من «دخول الشيف / أمين المخزن»
    got: {}, note: {},  // استلام الشيف وملاحظة أمين المخزن
  };
  const SK = 'mdq-mfg-staff';
  const ROLE_TXT = { admin: 'الإدارة', chef: 'الشيف', keeper: 'أمين المخزن' };
  const RECV_FROM = { raw: 'مخزن الخامات', inter: 'مخزن المنتجات الوسيطة', fin: 'مخزن المنتجات النهائية' };
  Object.assign(BK_MSG, { mLoad: 'بيجيب الأرصدة من السيستم', mSave: 'بيحفظ الخطة', mStep: 'بيسجّل في السيستم', mCfg: 'بيجرّب الدخول على السيستم', mRecv: 'بيسجّل الاستلام', mDecide: 'بيسجّل القرار في السيستم', mStaff: 'بيحفظ الأرقام' });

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
  .tw.qtw{display:block;max-width:640px}
  table.qt td.nm,table.qt th.nm{min-width:0;position:static}
  table.qt td.q,table.qt th.q{width:150px;text-align:start;font-weight:800}
  table.mini{width:auto;min-width:min(100%,360px);margin-top:6px;border:1px solid var(--line);border-radius:10px;overflow:hidden}
  table.mini th{position:static;background:var(--sunk);color:var(--ink);font-size:.8rem;padding:4px 8px}
  table.mini td{font-size:.85rem;padding:4px 8px}
  table.mini td.nm{position:static;min-width:0;font-weight:500}
  table.mini td.q{text-align:start;font-weight:800;white-space:nowrap}
  table.mini em{font-style:normal;color:var(--blue);font-size:.78rem}
  .tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,430px),1fr));gap:12px;align-items:start}
  .tfin{border:2px solid var(--blue);border-radius:14px;padding:10px 14px;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact;break-inside:avoid}
  .tfin>.th{display:flex;justify-content:space-between;gap:10px;font-weight:800;color:#0C447C;font-size:1.08rem;margin-bottom:6px}
  .trw{display:flex;justify-content:space-between;gap:10px;padding:6px 2px;border-bottom:1px solid var(--line)}
  .trw.ti{border-bottom:0;font-weight:700}
  .trw b{white-space:nowrap}
  .tbox{border:1.5px dashed #0F6E56;background:#E8F7F0;border-radius:10px;padding:2px 12px;margin:0 18px 8px 0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .tbox>.trw{border-color:#B6E3CF;color:#085041}
  .tbox>.trw:last-child,.tfin>.trw:last-child{border-bottom:0}
  .ttag{font-size:.72rem;padding:1px 8px;border-radius:8px;background:#E1F5EE;color:#085041;margin-inline-start:6px;font-weight:600}
  .ttag.r{background:#FAEEDA;color:#633806}
  .dist{display:block;color:var(--muted);font-size:.78rem;font-weight:500;line-height:1.7}
  .rcard{border:2px solid var(--line);border-radius:16px;padding:12px 14px;margin:0 0 12px;background:#fff}
  .rcard.wait{border-color:var(--blue);box-shadow:0 0 0 4px rgba(23,102,227,.10)}
  .rcard h3{margin:0 0 4px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:1.08rem}
  .rcard .tw{max-width:720px}
  .rcard textarea{width:100%;max-width:720px;border:2px solid var(--line);border-radius:12px;padding:8px 10px;font:inherit;min-height:60px;margin-top:8px}
  .rlist{display:flex;flex-direction:column;gap:6px}
  .rline{display:flex;gap:8px;align-items:center;flex-wrap:wrap;border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:#fff}
  .xbox{border:2px solid #F0B429;background:#FFFBEB;border-radius:14px;padding:10px 12px;margin:10px 0}
  .xbox h4{margin:0 0 6px}
  .qbox{border:2px solid var(--red);background:#FFF5F5;border-radius:14px;padding:10px 12px;margin:10px 0}
  .qbox p{margin:0 0 8px;font-weight:700;line-height:1.8}
  .qbox .btn.on{background:var(--dark);border-color:var(--dark);color:#fff}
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
  async function run(msg, fn, desc) {
    if (M.busy) return false;
    M.busy = true; busyOn(msg, desc ? { desc } : null);
    try { await fn(); return true; }
    catch (e) {
      if (/الرقم السري غلط/.test(e.message)) {
        if (M.staff) staffOut(); else { M.pin = ''; try { localStorage.removeItem(PK); } catch (_) { } M.phase = 'pin'; }
      }
      toast(e.message); return false;
    }
    finally { M.busy = false; busyOff(); render(); }
  }
  const me = () => M.staff || (ST && ST.me && ST.me.name) || '';
  // دخول الشيف / أمين المخزن (من غير حساب المصنع)
  function staffIn(name, pin) {
    M.staff = name; M.pin = pin; M.role = ''; M.phase = 'idle'; M.st = null; M.sel = null;
    try { localStorage.setItem(SK, JSON.stringify({ name, pin })); } catch (e) { }
  }
  function staffOut() {
    try { localStorage.removeItem(SK); } catch (e) { }
    M.staff = ''; M.role = ''; M.st = null; M.sel = null; M.phase = 'idle';
    M.pin = (() => { try { return localStorage.getItem(PK) || ''; } catch (e) { return ''; } })();
  }

  async function enter() {
    if (M.phase === 'ready' || M.busy) return;
    await run('mLoad', async () => {
      if (!M.pin) { M.phase = (await mpost('mfg_hasPin')) ? 'pin' : 'newpin'; return; }
      M.role = await mpost('mfg_whoami');
      if (M.role !== 'admin') { M.st = await mpost('mfg_state'); M.phase = 'ready'; return; }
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
  const f3 = v => { v = q3(v); return '\u200E' + v.toLocaleString('en-US', { maximumFractionDigits: 3 }); };
  /* ---------- الكميات بالوزن: الكيلو يتكتب جرامات ---------- */
  const nE = (v, d) => (+v || 0).toLocaleString('en-US', { maximumFractionDigits: d == null ? 3 : d });
  const KG_U = /^(كيلو|كجم|كيلوجرام|كيلو جرام|كغ|ك|kg)$/i, G_U = /^(جرام|جم|غ|g)$/i;
  // كام كيلو في الوحدة الواحدة: الكيلو = 1، والصنف اللي وحدته «قطعة» واسمه فيه وزن (زي «سكر 1 كيلو») = وزنه
  function wPer(id) {
    const it = item(id), u = N(it.u), n = enD(N(it.n));
    if (KG_U.test(u)) return 1;
    if (G_U.test(u)) return 0.001;
    let m = n.match(/(\d+(?:[.,]\d+)?)\s*(?:كيلو|كجم|كغ)/);
    if (m) return +m[1].replace(',', '.');
    m = n.match(/(\d+(?:[.,]\d+)?)\s*(?:جرام|جم)(?![ا-ي])/);
    if (m) return +m[1].replace(',', '.') / 1000;
    return null;
  }
  // 0.2 كيلو ← 200 جم • 8.33 كيلو ← 8 كيلو 330 جم
  function wtxt(kg) {
    kg = Math.round((+kg || 0) * 1e7) / 1e7;
    if (kg < 0) return '\u200E-' + wtxt(-kg);
    if (kg < 1 - 1e-9) return `${nE(kg * 1000, 2)} جم`;
    const K = Math.floor(kg + 1e-9), g = Math.round((kg - K) * 1000 * 10) / 10;
    return g >= 0.05 ? `${nE(K)} كيلو ${nE(g, 1)} جم` : `${nE(K)} كيلو`;
  }
  const qtx = (id, q) => { const w = wPer(id); return w ? wtxt(q * w) : `${f3(q)} ${N(item(id).u)}`.trim(); };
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
    rows.forEach(r => { const ok = mShow(r.dataset.mrow, r.dataset.mid); r.hidden = !ok; r.classList.toggle('alt', ok && shown % 2 === 1); if (ok) shown++; });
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
    if (M.role === 'chef') return chefView();
    if (M.role === 'keeper') return keeperView();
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
      <div class="acts"><button class="btn primary big" data-act="mCfg">حفظ وتجربة</button>${cfgOk() ? '<button class="btn" data-act="mDone">رجوع</button>' : ''}</div></section>
      ${cfgOk() ? `<section style="max-width:900px;margin:0 auto"><h2>👨‍🍳 أرقام الشيف وأمين المخزن</h2>
      <p class="sub">الشيف وأمين المخزن بيدخلوا من «دخول الشيف / أمين المخزن» في صفحة الدخول، باسمهم والرقم ده. كل رقم 4 أرقام أو أكتر، ومختلف عن رقم الإدارة.</p>
      <div class="mform"><label>رقم الشيف${c.hasChef ? ' (متسجل — سيبه فاضي لو مش هتغيّره)' : ''}<input id="mChefPin" type="password" inputmode="numeric" autocomplete="new-password"></label>
      <label>رقم أمين المخزن${c.hasKeeper ? ' (متسجل — سيبه فاضي لو مش هتغيّره)' : ''}<input id="mKeeperPin" type="password" inputmode="numeric" autocomplete="new-password"></label></div>
      <div class="acts"><button class="btn primary" data-act="mStaff">حفظ الأرقام</button></div></section>` : ''}`;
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
        <span>📅 ${esc(p.date)}</span><span class="muted">${fmt((p.lines || []).length)} منتج • ${esc(stepName(p))}</span>${recvBadge(p)}</div>`).join('')}</div>` : '<div class="empty">لسه مفيش خطط</div>'}</section>`;
  }
  function stockView() {
    const rows = M.st.items.slice().sort((a, b) => a.n.localeCompare(b.n, 'ar'));
    return `<section><h2>📦 الأرصدة في السيستم</h2><div class="tw"><table><thead><tr><th class="nm">الصنف</th><th>الخامات</th><th>الصالة</th><th>الوسيطة</th><th>النهائية</th></tr></thead><tbody>
      ${rows.map(i => `<tr><td class="nm">${esc(i.n)}<small>${esc(i.u)}</small></td>${['raw', 'hall', 'inter', 'fin'].map(w => `<td>${stk(i.id, w) ? esc(qtx(i.id, stk(i.id, w))) : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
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
      <div class="tw" style="max-height:none;margin-top:10px"><table><thead><tr><th class="nm">المنتج النهائي</th><th>طلبات المناديب</th><th>الجاهز في المخزن</th><th>المطلوب إنتاجه</th></tr></thead><tbody class="jz">
      <tr id="mNone"${fs.some(f => mShow(f.n, f.id)) ? ' hidden' : ''}><td colspan="4" class="empty">مفيش منتج بالاسم ده</td></tr>
      ${(() => { let z = 0; return fs.map(f => { const sh = mShow(f.n, f.id), alt = sh && (z++ % 2 === 1); return `<tr data-mrow="${esc(f.n)}" data-mid="${esc(f.id)}" class="${alt ? 'alt' : ''}${hasQty(f.id) ? ' rhas' : ''}"${sh ? '' : ' hidden'}><td class="nm">${esc(f.n)}</td><td>${fmt(dem[N(f.n)] || 0)}</td><td>${f3(stk(f.id, 'fin'))}</td><td><input class="mq" data-mq="${esc(f.id)}" data-col="mq" data-k="mq-${esc(f.id)}" inputmode="decimal" value="${esc(d.qty[f.id] || '')}" placeholder="0"></td></tr>`; }).join(''); })()}
      </tbody></table></div></section>
      <section><h2>🌳 سكريبت الشيف</h2><p class="sub">كل منتج بيتكوّن من إيه بالكمية — والوجبة الوسيطة مكوّناتها في الصندوق اللي تحتها</p>${treeView(c.finals)}</section>
      ${calcView(c, s1, s4, rdy)}
      <section><div class="acts" style="margin:0">${shortN ? `<span class="pill bad">⚠ ${fmt(shortN)} خامة مش كفاية في المخزن</span>` : ''}${rdyN ? `<span class="pill bad">⚠ ${fmt(rdyN)} منتج جاهز مش كفاية — لازم يتنتج في خطة قبلها</span>` : ''}<span class="sp"></span>
      ${d.id ? '<button class="btn danger" data-act="mDel">مسح المسودة</button>' : ''}<button class="btn" data-act="mBack">رجوع</button><button class="btn" data-act="mSaveDraft">💾 حفظ مسودة</button>
      <button class="btn lime big" data-act="mApprove">${ARM === 'mApprove' ? 'متأكد؟ الحسبة هتتثبت' : '✓ اعتماد الخطة'}</button></div></section>`;
  }

  function calcView(c, s1, s4, rdy) {
    const it = id => item(id);
    const tl = (rows, cols) => `<div class="tw" style="max-height:none"><table><thead><tr>${cols}</tr></thead><tbody>${rows || '<tr><td colspan="9" class="empty">مفيش</td></tr>'}</tbody></table></div>`;
    const inter = c.inter.slice().sort((a, b) => (a.lvl || 1) - (b.lvl || 1)), D = distOf(c.finals);
    return `<section><h2>🥣 المنتجات الوسيطة</h2><p class="sub">الوسيط بيتصنع بدفعات كاملة («الناتج في المرة» في تعريف التصنيع)، والزيادة بتفضل في مخزن الوسيطة للمرة الجاية. «الدور» = ترتيب الشغل: الدور 1 الأول لأن الدور 2 محتاجه.</p>
      ${tl(inter.map(x => `<tr><td class="nm">${esc(it(x.itemId).n)}<small>${esc(it(x.itemId).u)}</small>${distTxt(D, x.itemId) ? `<span class="dist">رايح لـ: ${esc(distTxt(D, x.itemId))}</span>` : ''}</td><td><span class="lvl l${Math.min(x.lvl || 1, 4)}">الدور ${fmt(x.lvl || 1)}</span></td><td>${esc(qtx(x.itemId, x.need))}</td><td>${x.fromStock ? esc(qtx(x.itemId, x.fromStock)) : '—'}</td><td>${x.runs ? `<b>${fmt(x.runs)}</b> دفعة × ${esc(qtx(x.itemId, x.yield))} = <b>${esc(qtx(x.itemId, x.produce))}</b>` : '—'}</td><td>${x.left ? esc(qtx(x.itemId, x.left)) : '—'}</td></tr>`).join(''),
      '<th class="nm">المنتج الوسيط</th><th>الدور</th><th>المحتاج</th><th>من الرصيد</th><th>هيتصنع (دفعات)</th><th>هيفضل في المخزن</th>')}</section>
      ${rdy.length ? `<section><h2>🥛 منتجات نهائية جاهزة بتدخل في التصنيع</h2><p class="sub">دي <b>مش هتتصنع</b> في الخطة دي — بتتصرف جاهزة من مخزن المنتجات النهائية. لازم تكون موجودة قبل ما الخطة تبدأ، ولو ناقصة لازم تتنتج في خطة قبلها.</p>
      ${tl(rdy.map(x => `<tr class="${x.short > 0 ? 'rbad' : 'rok'}"><td class="nm">${esc(it(x.itemId).n)}<small>منتج نهائي — مش هيتصنع</small></td><td>${x.for.map(f => esc(it(f).n)).join('<br>')}</td><td>${x.stage === 1 ? 'الصرف الأول' : 'الصرف التاني'}</td><td><b>${esc(qtx(x.itemId, x.qty))}</b></td><td>${esc(qtx(x.itemId, x.have))}</td><td>${x.short > 0 ? `<span class="short">ناقص ${esc(qtx(x.itemId, x.short))}</span><br><small class="short">لازم يتنتج في خطة قبلها</small>` : '<span class="pill ok">كفاية</span>'}</td></tr>`).join(''),
      '<th class="nm">المنتج</th><th>بيدخل في</th><th>بيتصرف في</th><th>المحتاج</th><th>في مخزن النهائية</th><th>الناقص</th>')}</section>` : ''}
      <section><h2>🧺 خامات المنتجات الوسيطة (المرحلة الأولى)</h2>${rawTable(s1)}</section>
      <section><h2>📦 خامات مباشرة للمنتج النهائي (علب وأغطية وغيرها)</h2>${rawTable(s4)}</section>`;
  }
  function rawTable(rows) {
    return `<div class="tw" style="max-height:none"><table><thead><tr><th class="nm">الخامة</th><th>المطلوب</th><th>في مخزن الخامات</th><th>الناقص</th></tr></thead><tbody>
      ${rows.length ? rows.map(x => `<tr class="${x.short > 0 ? 'rbad' : 'rok'}"><td class="nm">${esc(item(x.itemId).n)}<small>${esc(item(x.itemId).u)}</small></td><td><b>${esc(qtx(x.itemId, x.qty))}</b></td><td>${esc(qtx(x.itemId, x.have))}</td><td>${x.short > 0 ? `<span class="short">${esc(qtx(x.itemId, x.short))}</span>` : '<span class="pill ok">كفاية</span>'}</td></tr>`).join('') : '<tr><td colspan="4" class="empty">مفيش</td></tr>'}</tbody></table></div>`;
  }

  const STEPS = [
    ['issue1', '🧺 صرف خامات المنتجات الوسيطة', 'من مخزن الخامات، والوسيط الموجود من مخزن الوسيطة، والمنتجات الجاهزة (زي الزبادي) من مخزن النهائية — لصالة الإنتاج'],
    ['make1', '🥣 تأكيد إنتاج المنتجات الوسيطة', 'بيتعمل أمر تصنيع في السيستم لكل وجبة: الخامات بتتخصم من صالة الإنتاج والمنتج الوسيط بيدخلها'],
    ['issue2', '📦 صرف خامات المنتج النهائي', 'العلب والأغطية والخامات المباشرة لصالة الإنتاج'],
    ['make2', '🍮 تأكيد إنتاج المنتج النهائي', 'اكتب اللي اتنتج فعلًا، ويدخل مخزن المنتجات النهائية. لو الكمية زادت بيتعمل ملحق صرف بالفرق'],
    ['close', '🔒 قفل الصالة', 'الوسيط الباقي يروح مخزن الوسيطة، والخامات الباقية ترجع بعد العد'],
  ];
  function stepName(p) {
    if (p.status === 'مسودة') return 'لسه ما اتعتمدتش';
    if (p.status === 'مقفولة') return 'خلصت';
    const s = STEPS.find(x => !(p.steps && p.steps[x[0]] && p.steps[x[0]].done));
    return s ? 'المرحلة الجاية: ' + s[1].replace(/^\S+\s/, '') : '';
  }

  /* ---------- استلام الشيف وموافقة أمين المخزن ---------- */
  const RST = { 'مستني الشيف': 'warn', 'مستني أمين المخزن': 'bad', 'اتقفل': 'ok' };
  const recvOf = p => Object.values(p.recv || {}).sort((a, b) => String(a.at).localeCompare(String(b.at)));
  function recvAll(st) { const o = []; (M.st.plans || []).forEach(p => recvOf(p).forEach(r => { if (!st || st.includes(r.status)) o.push({ p, r }); })); return o.sort((a, b) => String(b.r.at).localeCompare(String(a.r.at))); }
  const diffs = r => (r.lines || []).filter(l => r.got && Math.abs((r.got[l.itemId] || 0) - l.sent) > 1e-6);
  const dTxt = (id, d) => d < 0 ? `ناقص ${qtx(id, -d)}` : `زيادة ${qtx(id, d)}`;
  function recvBadge(p) {
    const L = recvOf(p), w = L.filter(r => r.status === 'مستني الشيف').length, k = L.filter(r => r.status === 'مستني أمين المخزن').length;
    return (w ? `<span class="pill warn">📥 ${fmt(w)} مستني الشيف</span>` : '') + (k ? `<span class="pill bad">⚖️ ${fmt(k)} فرق مستني أمين المخزن</span>` : '');
  }
  function recvLine(p, r) {
    const D = diffs(r);
    return `<div class="rline"><b>${esc(r.label)}</b><span class="muted">تحويل ${esc(r.no)} • من ${esc(RECV_FROM[r.from] || '')}</span><span class="pill ${RST[r.status] || ''}">${esc(r.status)}</span>
      ${r.chefBy ? `<small class="muted">الشيف: ${esc(r.chefBy)} ${fmtDT(r.chefAt)}</small>` : ''}${r.keeperBy && r.status === 'اتقفل' ? `<small class="muted">أمين المخزن: ${esc(r.keeperBy)}</small>` : ''}
      ${D.length ? `<small class="short">${D.map(l => esc(item(l.itemId).n) + ': ' + esc(dTxt(l.itemId, r.got[l.itemId] - l.sent))).join(' • ')}</small>` : ''}
      ${[r.outNo, r.inNo].filter(x => x && x !== 'تم').length ? `<small class="muted">تحويل الفرق ${[r.outNo, r.inNo].filter(x => x && x !== 'تم').map(esc).join(' • ')}</small>` : ''}</div>`;
  }
  const rk = (p, r) => p.id + '|' + r.key;
  function chefCard(p, r) {
    const g = M.got[rk(p, r)] || {}, last = (r.hist || []).slice(-1)[0];
    return `<div class="rcard wait"><h3>📥 ${esc(r.label)} <span class="pill blue">خطة ${esc(p.id)} • ${esc(fmtD(p.date))}</span></h3>
      <p class="sub">تحويل ${esc(r.no)} من ${esc(RECV_FROM[r.from] || '')} لصالة الإنتاج. عدّ اللي وصلك واكتبه قدام كل صنف — لو زي المتحوّل سيبه زي ما هو.</p>
      ${last ? `<div class="warnbox">↩ أمين المخزن ${esc(last.by || '')} رجّع العدّ: ${esc(last.note || 'عدّ تاني')}</div>` : ''}
      <div class="tw" style="max-height:none"><table><thead><tr><th class="nm">الصنف</th><th>اتحوّل</th><th>استلمت</th></tr></thead><tbody>
      ${r.lines.map(l => { const v = g[l.itemId] != null ? g[l.itemId] : q3(l.sent), dif = Math.abs((Number(enD(v)) || 0) - l.sent) > 1e-6; return `<tr class="${dif ? 'rbad' : ''}"><td class="nm">${esc(item(l.itemId).n)}<small>الوحدة: ${esc(item(l.itemId).u)}</small></td><td>${esc(qtx(l.itemId, l.sent))}</td><td><input class="mq" data-mgot="${esc(rk(p, r))}" data-item="${esc(l.itemId)}" data-sent="${l.sent}" data-col="g-${esc(r.key)}" data-k="g-${esc(rk(p, r))}-${esc(l.itemId)}" inputmode="decimal" value="${esc(v)}"></td></tr>`; }).join('')}</tbody></table></div>
      <div class="acts"><span class="sp"></span><button class="btn primary big" data-act="mRecv" data-id="${esc(p.id)}" data-k="${esc(r.key)}">${ARM === 'mRecv:' + rk(p, r) ? 'متأكد؟ دوس تاني' : '✓ تأكيد الاستلام'}</button></div></div>`;
  }
  function keeperCard(p, r) {
    const D = diffs(r);
    return `<div class="rcard wait"><h3>⚖️ ${esc(r.label)} <span class="pill blue">خطة ${esc(p.id)} • ${esc(fmtD(p.date))}</span></h3>
      <p class="sub">تحويل ${esc(r.no)} من ${esc(RECV_FROM[r.from] || '')}. الشيف ${esc(r.chefBy || '')} عدّ ${fmtDT(r.chefAt)} ولقى فرق في ${fmt(D.length)} صنف.</p>
      <div class="tw" style="max-height:none"><table><thead><tr><th class="nm">الصنف</th><th>اتحوّل</th><th>الشيف استلم</th><th>الفرق</th></tr></thead><tbody>
      ${r.lines.map(l => { const d = (r.got[l.itemId] || 0) - l.sent, dif = Math.abs(d) > 1e-6; return `<tr class="${dif ? 'rbad' : 'rok'}"><td class="nm">${esc(item(l.itemId).n)}</td><td>${esc(qtx(l.itemId, l.sent))}</td><td><b>${esc(qtx(l.itemId, r.got[l.itemId] || 0))}</b></td><td>${dif ? `<span class="short">${esc(dTxt(l.itemId, d))}</span>` : '—'}</td></tr>`; }).join('')}</tbody></table></div>
      <p class="sub" style="margin:8px 0 0">لو وافقت: الناقص بيرجع في السيستم من الصالة لـ${esc(RECV_FROM[r.from] || 'المخزن')}، والزيادة بتتحوّل منه للصالة.</p>
      <textarea placeholder="ملاحظة (اختياري) — مثلاً: اتعدّ تاني قدامي" data-mnote="${esc(rk(p, r))}">${esc(M.note[rk(p, r)] || '')}</textarea>
      <div class="acts"><button class="btn" data-act="mDecide" data-id="${esc(p.id)}" data-k="${esc(r.key)}" data-v="0">↩ رجّعه للشيف يعدّ تاني</button><span class="sp"></span>
      <button class="btn lime big" data-act="mDecide" data-id="${esc(p.id)}" data-k="${esc(r.key)}" data-v="1">${ARM === 'mDecide:' + rk(p, r) ? 'متأكد؟ دوس تاني' : '✓ موافق — سجّل الفرق'}</button></div></div>`;
  }
  function chefView() {
    const W = recvAll(['مستني الشيف']), K = recvAll(['مستني أمين المخزن']), D = recvAll(['اتقفل']).slice(0, 8);
    return `<section><h2>📥 الاستلام <span class="cnt">${fmt(W.length)}</span></h2>
      <p class="sub">كل اللي اتحوّل لصالة الإنتاج بيظهر هنا. عدّه وأكّد، ولو فيه فرق بيروح لأمين المخزن يوافق عليه.</p>
      ${W.length ? W.map(x => chefCard(x.p, x.r)).join('') : '<div class="empty">مفيش تحويلات مستنياك دلوقتي ✓</div>'}</section>
      ${K.length ? `<section><h2>⚖️ مستني موافقة أمين المخزن</h2><div class="rlist">${K.map(x => recvLine(x.p, x.r)).join('')}</div></section>` : ''}
      ${D.length ? `<section><h2>✓ اتقفل</h2><div class="rlist">${D.map(x => recvLine(x.p, x.r)).join('')}</div></section>` : ''}`;
  }
  function keeperView() {
    const K = recvAll(['مستني أمين المخزن']), W = recvAll(['مستني الشيف']), D = recvAll(['اتقفل']).filter(x => diffs(x.r).length).slice(0, 10);
    return `<section><h2>⚖️ فروق الاستلام <span class="cnt">${fmt(K.length)}</span></h2>
      <p class="sub">الشيف عدّ اللي وصله ولقى فرق عن المتحوّل. راجع ووافق علشان الفرق يتسجل في السيستم، أو رجّعه يعدّ تاني.</p>
      ${K.length ? K.map(x => keeperCard(x.p, x.r)).join('') : '<div class="empty">مفيش فروق مستنياك دلوقتي ✓</div>'}</section>
      ${W.length ? `<section><h2>📥 لسه الشيف ما استلمش</h2><div class="rlist">${W.map(x => recvLine(x.p, x.r)).join('')}</div></section>` : ''}
      ${D.length ? `<section><h2>✓ فروق اتسجلت</h2><div class="rlist">${D.map(x => recvLine(x.p, x.r)).join('')}</div></section>` : ''}`;
  }

  function planView(p) {
    const c = p.calc, steps = p.steps || {};
    const nowIdx = STEPS.findIndex(x => !(steps[x[0]] && steps[x[0]].done));
    const tbl = (rows, head) => `<div class="tw" style="max-height:none"><table><thead><tr>${head}</tr></thead><tbody>${rows || '<tr><td colspan="6" class="empty">مفيش</td></tr>'}</tbody></table></div>`;
    function body(k) {
      if (k === 'issue1' || k === 'issue2') {
        const r = k === 'issue1' ? c.rdy1 : c.rdy2;
        const warn = (r || []).length && !(steps[k] && steps[k].done) ? `<div class="warnbox">⚠ المنتجات الجاهزة (${r.map(x => esc(item(x.itemId).n)).join('، ')}) لسه بتتحوّل في السيستم <b>يدوي</b>: حوّلها من مخزن المنتجات النهائية لصالة الإنتاج قبل تأكيد الإنتاج</div>` : '';
        return warn + qtTable(issueGroups(c, k));
      }
      if (k === 'make1') return interCards(c);
      if (k === 'make2') {
        const s = steps.make2 || {}, done = s.done;
        const t = tbl(c.finals.map(x => `<tr><td class="nm">${esc(item(x.itemId).n)}${ingLine(x)}</td><td>${f3(x.qty)}</td><td>${done ? `<b>${f3((s.made || {})[x.itemId])}</b>` : `<input class="mq" data-mmade="${esc(x.itemId)}" data-col="mm" data-k="mm-${esc(x.itemId)}" inputmode="decimal" value="${esc(M.made[x.itemId] != null ? M.made[x.itemId] : q3(x.qty))}">`}</td></tr>`).join(''), '<th class="nm">المنتج</th><th>المخطط</th><th>اتنتج فعلًا</th>');
        if (done) return t + (s.extra && extraHas(s.extra) ? `<div class="xbox"><h4>📎 ملحق صرف ${[s.xStkNo, s.xRawNo, s.xFinNo].filter(x => x && x !== 'تم').map(x => 'تحويل ' + esc(x)).join(' • ')}</h4>${extraTable(s.extra)}</div>` : '');
        return t + (p.status !== 'مقفولة' ? varView(p) : '');
      }
      if (k === 'close') {
        if (steps.close && steps.close.done) {
          const sh = steps.close.short || [];
          return sh.length ? `<p class="short">عجز في الصالة:</p>` + tbl(sh.map(x => `<tr><td class="nm">${esc(item(x.itemId).n)}</td><td class="short">${esc(qtx(x.itemId, x.qty))}</td></tr>`).join(''), '<th class="nm">الصنف</th><th>العجز</th>') : '<p><span class="pill ok">الصالة اتقفلت من غير عجز</span></p>';
        }
        const hall = hallRows();
        if (!hall.length) return '<p class="muted">مفيش أرصدة في الصالة.</p>';
        return '<p class="sub">الرصيد ده من السيستم دلوقتي. اكتب اللي موجود فعلًا بعد العد (الفرق هيتسجل عجز).</p>' + tbl(hall.map(x => `<tr><td class="nm">${esc(item(x.itemId).n)}<small>${x.kind === 'inter' ? 'يروح مخزن الوسيطة' : 'يرجع مخزن الخامات'} • الوحدة: ${esc(item(x.itemId).u)}</small></td><td>${esc(qtx(x.itemId, x.system))}</td><td><input class="mq" data-mback="${esc(x.itemId)}" data-col="mb" data-k="mb-${esc(x.itemId)}" inputmode="decimal" value="${esc(M.back[x.itemId] != null ? M.back[x.itemId] : q3(x.system))}"></td></tr>`).join(''), '<th class="nm">الصنف</th><th>رصيد الصالة</th><th>الموجود فعلًا</th>');
      }
      return '';
    }
    const info = s => {
      if (!s || !s.done) return '';
      const nos = [s.rawNo, s.interNo].filter(Boolean).map(x => 'تحويل ' + esc(x)).concat([s.xStkNo, s.xRawNo, s.xFinNo].filter(Boolean).map(x => 'ملحق ' + esc(x))).concat((s.xOrders || []).concat(s.orders || []).filter(Boolean).map(x => 'أمر ' + esc(x)));
      return `<span class="pill ok">✓ ${esc(s.by || '')} • ${fmtDT(s.at)}</span>${nos.length ? `<small class="muted">${nos.join(' • ')}</small>` : ''}`;
    };
    return `<section><h2>🏭 خطة ${esc(p.id)} <span class="pill ${p.status === 'مقفولة' ? 'ok' : 'blue'}">${esc(p.status)}</span></h2>
      <p class="sub">📅 ${esc(p.date)} • اعتمدها ${esc(p.approvedBy || '')}${p.note ? ' • ' + esc(p.note) : ''}</p>
      <div class="acts" style="margin-top:0"><button class="btn" data-act="mBack">رجوع للخطط</button><button class="btn" data-act="mPrintChef">🖨️ اطبع سكريبت الشيف</button><button class="btn" data-act="mPrintPlan">🖨️ اطبع ورقة التشغيل</button></div>
      ${orderStrip(p)}</section>
      <section><h2>🌳 سكريبت الشيف</h2><p class="sub">كل منتج بيتكوّن من إيه بالكمية — والوجبة الوسيطة مكوّناتها في الصندوق اللي تحتها</p>${treeView(c.finals)}</section>
      ${Object.keys(p.recv || {}).length ? `<section><h2>📥 استلام الشيف</h2><p class="sub">كل تحويل لصالة الإنتاج بيستنى الشيف يعدّه، ولو فيه فرق بيستنى موافقة أمين المخزن</p><div class="rlist">${recvOf(p).map(r => recvLine(p, r)).join('')}</div></section>` : ''}
      <section><div class="steps">${STEPS.map(([k, t, sub], i) => {
        const s = steps[k], cls = s && s.done ? 'done' : i === nowIdx ? 'now' : 'later';
        const btn = i === nowIdx && p.status !== 'مقفولة' ? `<button class="btn ${k.startsWith('make') || k === 'close' ? 'lime' : 'primary'} big" data-act="mStep" data-k="${k}">${ARM === 'mStep:' + k ? 'متأكد؟ دوس تاني' : t.replace(/^\S+\s/, '')}</button>` : '';
        const pr = k.startsWith('issue') ? `<button class="btn sm" data-act="mPrint" data-k="${k}">🖨️ إذن الصرف</button>` : k === 'make2' && s && s.done && s.extra && extraHas(s.extra) ? '<button class="btn sm" data-act="mPrint" data-k="extra">🖨️ إذن ملحق الصرف</button>' : '';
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
  // المكونات كجدول صغير: الخامة وكميتها جنبها
  const ingTbl = L => L.length ? `<table class="mini"><thead><tr><th>الخامة</th><th>الكمية</th></tr></thead><tbody>${L.map(i => `<tr><td class="nm">${esc(item(i.itemId).n)}${i.kind !== 'raw' ? ` <em>(${KIND_TXT[i.kind]})</em>` : ''}</td><td class="q">${esc(qtx(i.itemId, i.qty))}</td></tr>`).join('')}</tbody></table>` : '';
  const ingTxt = L => L.map(i => `${esc(item(i.itemId).n)} <b>${esc(qtx(i.itemId, i.qty))}</b>${i.kind !== 'raw' ? ` <em>(${KIND_TXT[i.kind]})</em>` : ''}`).join(' • ');
  const finIng = x => ingOf(x, d => (1 + d.w / 100) / d.y * x.qty);
  const ingLine = x => ingTbl(finIng(x));
  // جدول صرف: الصنف والكمية جنب بعض، متقسم حسب المخزن
  function qtTable(g) {
    if (!g.length) return '<p class="muted">مفيش</p>';
    return `<div class="tw qtw" style="max-height:none"><table class="qt"><thead><tr><th class="nm">الصنف</th><th class="q">الكمية</th></tr></thead><tbody>${g.map(([src, rows]) => `<tr class="grp"><td colspan="2">${src}</td></tr>` + rows.map(x => `<tr><td class="nm">${esc(item(x.itemId).n)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</td><td class="q">${esc(qtx(x.itemId, x.qty))}</td></tr>`).join('')).join('')}</tbody></table></div>`;
  }

  /* ---------- سكريبت الشيف: كل منتج بيتكوّن من إيه، والوسيط مكوّناته في صندوق تحته ---------- */
  function treeOf(id, qty, depth) {
    const d = defOf(id); if (!d || depth > 6) return [];
    const FS = finSet(), k = (1 + d.w / 100) / d.y * qty;
    return d.c.map(([c, q]) => { const kind = FS.has(c) ? 'fin' : defOf(c) ? 'inter' : 'raw', v = q * k; return { itemId: c, qty: v, kind, kids: kind === 'inter' ? treeOf(c, v, depth + 1) : [] }; });
  }
  const finTree = x => finIng(x).map(i => ({ itemId: i.itemId, qty: i.qty, kind: i.kind, kids: i.kind === 'inter' ? treeOf(i.itemId, i.qty, 1) : [] }));
  const treeRows = L => L.map((n, i) => `<div class="trw${n.kids.length ? ' ti' : ''}"><span>${i + 1}. ${esc(item(n.itemId).n)}${n.kind === 'inter' ? '<span class="ttag">وسيط</span>' : n.kind === 'fin' ? '<span class="ttag r">جاهز</span>' : ''}</span><b>${esc(qtx(n.itemId, n.qty))}</b></div>` + (n.kids.length ? `<div class="tbox">${treeRows(n.kids)}</div>` : '')).join('');
  function treeView(finals) {
    const L = (finals || []).filter(x => x.qty > 0);
    if (!L.length) return '<p class="muted">اكتب كمية لمنتج علشان يظهر سكريبته.</p>';
    return `<div class="tgrid">${L.map((x, i) => `<div class="tfin"><div class="th"><span>${i + 1}) ${esc(item(x.itemId).n)}</span><span>${esc(qtx(x.itemId, x.qty))}</span></div>${treeRows(finTree(x))}</div>`).join('')}</div>`;
  }
  // الوسيط رايح لمين: كمية كل وسيط لكل منتج نهائي (حتى لو داخل جوه وسيط تاني)
  function distOf(finals) {
    const D = {};
    const walk = (L, f) => L.forEach(n => { if (n.kind !== 'inter') return; const o = D[n.itemId] || (D[n.itemId] = {}); o[f] = (o[f] || 0) + n.qty; walk(n.kids, f); });
    (finals || []).filter(x => x.qty > 0).forEach(x => walk(finTree(x), x.itemId));
    return D;
  }
  const distTxt = (D, id) => Object.keys(D[id] || {}).map(f => `${qtx(id, D[id][f])} لـ«${item(f).n}»`).join(' • ');

  /* ---------- فرق الإنتاج النهائي ---------- */
  const R6 = v => Math.round(v * 1e6) / 1e6;
  const extraHas = e => !!e && ((e.raw || []).length + (e.fin || []).length + (e.stk || []).length + (e.inter || []).length) > 0;
  const extraGroups = e => [['🥣 من مخزن المنتجات الوسيطة (متصنّع قبل كده)', (e && e.stk) || []], ['🧺 من مخزن الخامات', (e && e.raw) || []], ['🥛 من مخزن المنتجات النهائية (جاهز)', (e && e.fin) || []]].filter(g => g[1].length);
  function extraTable(e) {
    const it = (e.inter || []).length ? `<p class="sub" style="margin:8px 0 0">🥣 وسيط زيادة هيتصنع: ${e.inter.map(x => `<b>${esc(item(x.itemId).n)}</b> ${fmt(x.runs)} دفعة = ${esc(qtx(x.itemId, x.produce))}`).join(' • ')}</p>` : '';
    return qtTable(extraGroups(e)) + it;
  }
  /** بيقارن اللي اتنتج فعلًا بالمخطط:
   *  - الخامات المباشرة (علب، استيكر، جاهز) بتزيد دايمًا بفرق العدد
   *  - الوسيط: لو الموجود في الصالة مش مكفّي العدد الجديد بيتسأل: الشيف وزّع ولا زوّد؟ ولو زوّد بيتصرف خامات وسيط زيادة */
  function varCalc(p, madeIn) {
    const c = p.calc, xr = {}, xf = {}, need = {}, users = {}, made = {};
    const add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
    let bad = false;
    c.finals.forEach(x => {
      const v = Number(enD(madeIn[x.itemId] != null ? madeIn[x.itemId] : x.qty));
      if (!(v >= 0) || String(madeIn[x.itemId] == null ? 'x' : madeIn[x.itemId]).trim() === '') { bad = true; return; }
      made[x.itemId] = v;
      const P = x.qty, up = v - P;
      finIng(x).forEach(i => {
        const pu = P > 0 ? i.qty / P : 0;
        if (i.kind === 'inter') { add(need, i.itemId, pu * v); (users[i.itemId] = users[i.itemId] || []).push({ fin: x.itemId, pu, made: v }); }
        else if (up > 1e-9) add(i.kind === 'fin' ? xf : xr, i.itemId, pu * up);
      });
    });
    const qs = [], xi = [], used = {}, xs = {}, usedS = {};
    Object.keys(need).forEach(id => {
      const have = Math.max(0, stk(id, 'hall')), short = R6(need[id] - have);
      if (short <= 1e-6) { used[id] = need[id]; return; }
      const ans = M.ans[id] || '';
      qs.push({ itemId: id, need: need[id], have, short, users: users[id], ans, inStk: Math.max(0, stk(id, 'inter')) });
      used[id] = have;
      if (ans === 'more') getInter(id, short, xr, xf, xi, used, xs, usedS);
    });
    const list = o => Object.keys(o).map(id => ({ itemId: id, qty: R6(o[id]) })).filter(x => x.qty > 1e-9).sort((a, b) => item(a.itemId).n.localeCompare(item(b.itemId).n, 'ar'));
    return { made, bad, raw: list(xr), fin: list(xf), stk: list(xs), inter: xi, qs };
  }
  // وسيط زيادة: الأول من مخزن المنتجات الوسيطة (متصنّع قبل كده)، واللي يفضل ناقص بس يتصنع بدفعات كاملة
  function getInter(id, short, xr, xf, xi, used, xs, usedS) {
    const left = Math.max(0, stk(id, 'inter') - (usedS[id] || 0)), take = Math.min(short, left);
    if (take > 1e-9) { xs[id] = (xs[id] || 0) + take; usedS[id] = (usedS[id] || 0) + take; }
    const rest = R6(short - take);
    if (rest > 1e-6) moreInter(id, rest, xr, xf, xi, used, xs, usedS);
  }
  // وسيط زيادة بدفعات كاملة، والوسيط اللي جواه (دور 2) بياخد من الصالة الأول
  function moreInter(id, short, xr, xf, xi, used, xs, usedS) {
    const d = defOf(id); if (!d) return;
    const runs = Math.ceil(short / d.y - 1e-9), k = (1 + d.w / 100) * runs, FS = finSet();
    d.c.forEach(([c, q]) => {
      const v = q * k;
      if (FS.has(c)) xf[c] = (xf[c] || 0) + v;
      else if (defOf(c)) {
        const left = Math.max(0, stk(c, 'hall') - (used[c] || 0)), sh = R6(v - left);
        used[c] = (used[c] || 0) + Math.min(v, left);
        if (sh > 1e-6) getInter(c, sh, xr, xf, xi, used, xs, usedS);
      } else xr[c] = (xr[c] || 0) + v;
    });
    xi.push({ itemId: id, defId: d.id, runs, produce: R6(runs * d.y) });
  }
  function varView(p) {
    const v = varCalc(p, M.made);
    if (v.bad) return '';
    let h = '';
    v.qs.forEach(q => {
      const nm = esc(item(q.itemId).n), u = q.users.length === 1 ? q.users[0] : null;
      const can = u && u.pu > 0 ? Math.floor(q.have / u.pu + 1e-9) : null;
      const txt = u ? `الموجود في الصالة من «${nm}»: <b>${esc(qtx(q.itemId, q.have))}</b> — ده يكفي <b>${fmt(can)}</b> بس من «${esc(item(u.fin).n)}» حسب الريسبي، وانت كتبت <b>${fmt(u.made)}</b>.`
        : `المطلوب من «${nm}» للكميات اللي كتبتها <b>${esc(qtx(q.itemId, q.need))}</b>، والموجود في الصالة <b>${esc(qtx(q.itemId, q.have))}</b> بس.`;
      const stkTxt = q.inStk > 1e-9 ? `في مخزن المنتجات الوسيطة <b>${esc(qtx(q.itemId, q.inStk))}</b> متصنّعين قبل كده — لو زوّد هيتجاب منهم الأول${q.inStk + 1e-9 < q.short ? '، والباقي يتصنع' : ''}.` : 'مخزن المنتجات الوسيطة مفيهوش من الوسيط ده — لو زوّد هيتصنعله دفعة جديدة.';
      h += `<div class="qbox"><p>⚠ ${txt}<br><span style="font-weight:600">${stkTxt}</span><br>الشيف <b>وزّع</b> الكمية الموجودة على العدد ده، ولا <b>زوّد</b> وسيط؟</p>
        <div class="acts" style="margin:0"><button class="btn${q.ans === 'spread' ? ' on' : ''}" data-act="mAns" data-id="${esc(q.itemId)}" data-v="spread">وزّع الموجود</button><button class="btn${q.ans === 'more' ? ' on' : ''}" data-act="mAns" data-id="${esc(q.itemId)}" data-v="more">زوّد وسيط</button></div>
        ${q.ans === 'spread' ? `<div class="warnbox" style="margin:10px 0 0">أمر التصنيع في سيستم نيش بيخصم الوسيط بكمية الريسبي بالظبط، ولسه مفيهوش خانة نكتب فيها كمية أقل — فالعدد ده هيطلب ${esc(qtx(q.itemId, q.need))} والموجود ${esc(qtx(q.itemId, q.have))} والسيستم هيرفض. لحد ما الإضافة دي تتعمل في السيستم: اكتب ${can != null ? '<b>' + fmt(can) + '</b>' : 'العدد اللي الوسيط يكفيه'} وسجّل الباقي بعد كده.</div>` : ''}</div>`;
    });
    if (extraHas(v)) h += `<div class="xbox"><h4>📎 ملحق صرف هيتعمل مع التأكيد</h4><p class="sub" style="margin:0 0 6px">الفرق بين اللي اتنتج واللي اتصرف له — بيتحوّل لصالة الإنتاج قبل أمر التصنيع</p>${extraTable(v)}</div>`;
    return h;
  }
  // أدوار إنتاج الوسيط
  function interLevels(c) {
    const FS = finSet(), memo = {}, lv = {};
    c.inter.filter(x => x.runs > 0).forEach(x => { const l = x.lvl || lvlOf(x.itemId, FS, memo); (lv[l] = lv[l] || []).push(x); });
    return Object.keys(lv).map(Number).sort((a, b) => a - b).map(l => [l, lv[l]]);
  }
  function interCards(c) {
    const L = interLevels(c), D = distOf(c.finals);
    if (!L.length) return '<p class="muted">مفيش منتجات وسيطة هتتصنع في الخطة دي.</p>';
    return L.map(([l, xs], i) => `<div class="lvbox"><div class="lvh"><span class="lvl l${Math.min(l, 4)}">الدور ${fmt(l)}</span> ${i === 0 ? 'ابدأ بدول — محتاجين خامات بس' : 'بعد ما الدور ' + fmt(L[i - 1][0]) + ' يخلص — محتاجين منه'}</div>
      ${xs.map(x => `<div class="icard"><b>${esc(item(x.itemId).n)}</b> <span>${fmt(x.runs)} دفعة × ${esc(qtx(x.itemId, x.yield))} = <b>${esc(qtx(x.itemId, x.produce))}</b></span>
        ${distTxt(D, x.itemId) ? `<span class="dist">رايح لـ: ${esc(distTxt(D, x.itemId))}</span>` : ''}
        ${ingTbl(ingOf(x, d => (1 + d.w / 100) * x.runs))}</div>`).join('')}</div>`).join('');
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
  // إذن الصرف على ريسيت 8 سم
  function voucher(p, k) {
    const c = p.calc, s = (p.steps || {}).make2 || {};
    const g = k === 'extra' ? extraGroups(s.extra) : issueGroups(c, k);
    const title = k === 'issue1' ? 'إذن صرف خامات المنتجات الوسيطة' : k === 'issue2' ? 'إذن صرف خامات المنتج النهائي' : 'ملحق صرف — فرق الإنتاج';
    const now = new Date(); let n = 0;
    const nos = k === 'extra' ? [s.xStkNo, s.xRawNo, s.xFinNo] : [((p.steps || {})[k] || {}).rawNo, ((p.steps || {})[k] || {}).interNo];
    return `<div class="ps rc"><div class="ph"><img src="${LOGO}" alt="مدقق"><h2>${title}</h2></div>
      <div class="meta"><div>المصنع<b>${esc(FX().shop || '')}</b></div><div>خطة الإنتاج<b>${esc(p.id)}</b></div><div>تاريخ الإنتاج<b>${esc(fmtD(p.date))}</b></div>
      ${nos.filter(x => x && x !== 'تم').length ? `<div>رقم التحويل<b>${nos.filter(x => x && x !== 'تم').map(esc).join(' • ')}</b></div>` : ''}
      <div>إلى<b>صالة الإنتاج</b></div><div>الطباعة<b>${fmtD(now.toLocaleDateString('en-CA'))} ${fmtT(now.toTimeString())}</b></div><div>طبعه<b>${esc(me())}</b></div></div>
      <table><thead><tr><th>#</th><th class="nm">الصنف</th><th>الكمية</th><th>✓</th></tr></thead><tbody>
      ${g.map(([src, L]) => `<tr><td colspan="4" class="grp">${src.replace(/^\S+\s/, '')}</td></tr>` + L.map(x => `<tr><td>${++n}</td><td class="nm">${esc(item(x.itemId).n)}${x.note ? `<br><small>${esc(x.note)}</small>` : ''}</td><td class="q">${esc(qtx(x.itemId, x.qty))}</td><td><span class="box"></span></td></tr>`).join('')).join('')}</tbody></table>
      ${k === 'extra' && (s.extra.inter || []).length ? `<p style="margin:6px 0 0;font-size:11px">وسيط زيادة اتصنع: ${s.extra.inter.map(x => esc(item(x.itemId).n) + ' ' + esc(qtx(x.itemId, x.produce))).join('، ')}</p>` : ''}
      <div class="sig"><div>أمين المخزن</div><div>الشيف (استلم)</div></div><p class="foot">مدقق • التصنيع</p></div>`;
  }
  // ورقة التشغيل: الخطة كلها بالترتيب — الصرف، أدوار الوسيط، الصرف التاني، النهائي
  // سكريبت الشيف على ريسيت 8 سم
  function chefSheet(p) {
    const now = new Date();
    return `<div class="ps rc"><div class="ph"><img src="${LOGO}" alt="مدقق"><h2>سكريبت الشيف</h2></div>
      <div class="meta"><div>خطة الإنتاج<b>${esc(p.id)}</b></div><div>تاريخ الإنتاج<b>${esc(fmtD(p.date))}</b></div><div>الطباعة<b>${fmtD(now.toLocaleDateString('en-CA'))} ${fmtT(now.toTimeString())}</b></div></div>
      <p class="sub2">الوجبة الوسيطة مكوّناتها في الصندوق اللي تحتها</p>
      ${treeView(p.calc.finals)}
      <div class="sig"><div>الشيف</div></div><p class="foot">مدقق • التصنيع • ن11</p></div>`;
  }
  function planSheet(p) {
    const c = p.calc, it = id => item(id);
    const issueTbl = k => { const g = issueGroups(c, k); return g.length ? `<table><thead><tr><th>الصنف</th><th>الكمية</th><th>✓</th></tr></thead><tbody>${g.map(([src, L]) => `<tr><td colspan="3" class="grp">${src.replace(/^\S+\s/, '')}</td></tr>` + L.map(x => `<tr><td class="nm">${esc(it(x.itemId).n)}${x.note ? ` <small>(${esc(x.note)})</small>` : ''}</td><td><b>${esc(qtx(x.itemId, x.qty))}</b></td><td><span class="box"></span></td></tr>`).join('')).join('')}</tbody></table>` : '<p>مفيش</p>'; };
    const L = interLevels(c);
    return `<div class="ps"><div class="ph"><h2>ورقة تشغيل — خطة ${esc(p.id)} — ${esc(p.date)}</h2><img src="${LOGO}" alt="مدقق"></div>
      <h3>① الصرف الأول — خامات المنتجات الوسيطة</h3>${issueTbl('issue1')}
      <h3>② إنتاج المنتجات الوسيطة بالترتيب</h3>${L.length ? L.map(([l, xs], i) => `<h4>الدور ${fmt(l)} — ${i === 0 ? 'ابدأ بدول' : 'بعد الدور ' + fmt(L[i - 1][0])}</h4><table><thead><tr><th>المنتج الوسيط</th><th>الدفعات</th><th>الناتج</th><th>المكونات</th><th>✓</th></tr></thead><tbody>${xs.map(x => `<tr><td class="nm"><b>${esc(it(x.itemId).n)}</b></td><td>${fmt(x.runs)}</td><td><b>${esc(qtx(x.itemId, x.produce))}</b></td><td class="nm"><small>${ingTxt(ingOf(x, d => (1 + d.w / 100) * x.runs))}</small></td><td><span class="box"></span></td></tr>`).join('')}</tbody></table>`).join('') : '<p>مفيش</p>'}
      <h3>③ الصرف التاني — خامات المنتج النهائي</h3>${issueTbl('issue2')}
      <h3>④ إنتاج المنتجات النهائية</h3><table><thead><tr><th>المنتج</th><th>المطلوب</th><th>المكونات</th><th>اتنتج فعلًا</th></tr></thead><tbody>${c.finals.map(x => `<tr><td class="nm"><b>${esc(it(x.itemId).n)}</b></td><td><b>${f3(x.qty)}</b></td><td class="nm"><small>${ingTxt(finIng(x))}</small></td><td></td></tr>`).join('')}</tbody></table>
      <h3>⑤ قفل الصالة</h3><p>الوسيط الباقي يروح مخزن الوسيطة، والخامات الباقية ترجع مخزن الخامات بعد العد.</p>
      <div class="sig"><div>مدير الإنتاج</div><div>الشيف</div><div>أمين المخزن</div></div><p class="foot">مدقق • التصنيع</p></div>`;
  }
  async function printHTML(h, receipt) {
    $('#print').innerHTML = h;
    let pg = null;
    try { await Promise.all([...$('#print').querySelectorAll('img')].map(im => im.decode().catch(() => { }))); } catch (e) { }
    if (receipt) {
      // كروم مش بيقبل «طول أوتوماتيك» للورقة، فبنقيس طول الريسيت ونديله مقاس بالظبط (80 مم × الطول)
      const pr = $('#print'), st = pr.getAttribute('style') || '';
      pr.setAttribute('style', 'display:block;position:absolute;top:0;left:-9999px;visibility:hidden;width:302px;--u:3.024px');
      const hmm = Math.ceil((pr.scrollHeight || pr.offsetHeight) * 25.4 / 96) + 8;
      pr.setAttribute('style', st);
      pg = document.createElement('style');
      // الموبايل بيحشر الصفحة كلها في ورقة الطابعة (80 مم × حوالي 26 سم) فبيصغّرها — فعلى الموبايل بنسيب مقاس ورقة الطابعة والكلام يتقسم على كذا ورقة بعرضها كله
      const mob = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
      pg.textContent = mob ? '@media print{@page{size:auto;margin:0}.ps.rc{margin-top:2mm}.ps.rc .tfin{break-inside:avoid}}'
        : `@media print{@page{size:80mm ${Math.max(60, hmm)}mm;margin:0}.ps.rc{margin-top:2mm}}`;
      document.head.appendChild(pg);
    }
    window.print();
    if (pg) setTimeout(() => pg.remove(), 500);
  }

  /* ---------- وصف الحركة اللي بتحصل وقت التسجيل ---------- */
  function lineList(L) {
    const t = L.map(x => `${item(x.itemId).n} ${qtx(x.itemId, x.qty)}`);
    return t.length > 5 ? t.slice(0, 5).join('، ') + ` و${fmt(t.length - 5)} صنف كمان` : t.join('، ');
  }
  function stepDesc(p, k, data) {
    const c = p.calc, out = [];
    if (k === 'issue1' || k === 'issue2') {
      issueGroups(c, k).forEach(([src, L]) => {
        if (/النهائية/.test(src)) out.push(`المنتجات الجاهزة (${fmt(L.length)} صنف) بتتحوّل يدوي — مش هتتسجل دلوقتي`);
        else out.push(`تحويل ${src.replace(/^\S+\s/, '')} ← صالة الإنتاج: ${lineList(L)}`);
      });
    } else if (k === 'make1') {
      (c.make || []).forEach(m => out.push(`أمر تصنيع: ${qtx(m.itemId, m.produce)} «${item(m.itemId).n}» (${fmt(m.runs)} دفعة) — الخامات بتتخصم من صالة الإنتاج والوسيط بيدخلها`));
    } else if (k === 'make2') {
      const e = data.extra || {};
      if ((e.stk || []).length) out.push(`ملحق صرف من مخزن المنتجات الوسيطة ← صالة الإنتاج: ${lineList(e.stk)}`);
      if ((e.raw || []).length) out.push(`ملحق صرف من مخزن الخامات ← صالة الإنتاج: ${lineList(e.raw)}`);
      if ((e.fin || []).length) out.push(`ملحق صرف من مخزن المنتجات النهائية ← صالة الإنتاج: ${lineList(e.fin)}`);
      (e.inter || []).forEach(x => out.push(`أمر تصنيع وسيط زيادة: ${qtx(x.itemId, x.produce)} «${item(x.itemId).n}»`));
      c.finals.forEach(x => { const q = (data.made || {})[x.itemId]; if (q > 0) out.push(`أمر تصنيع: ${fmt(q)} «${item(x.itemId).n}» — المكونات بتتخصم من الصالة والمنتج يدخل مخزن المنتجات النهائية`); });
    } else if (k === 'close') {
      const b = data.back || [], i = b.filter(x => x.kind === 'inter' && x.qty > 0), r = b.filter(x => x.kind === 'raw' && x.qty > 0);
      if (i.length) out.push(`تحويل الوسيط الباقي ← مخزن المنتجات الوسيطة: ${lineList(i)}`);
      if (r.length) out.push(`تحويل الخامات الباقية ← مخزن الخامات: ${lineList(r)}`);
      const sh = b.filter(x => x.system - x.qty > 1e-9).length;
      if (sh) out.push(`${fmt(sh)} صنف فيه عجز هيتسجل`);
    }
    return out.length ? out : null;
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
    mOpen: b => { const p = plan(b.dataset.id); if (!p) return; M.sel = p.id; M.made = {}; M.back = {}; M.ans = {}; M.q = ''; M.onlyQty = false; if (p.status === 'مسودة') newDraft(p); render(); window.scrollTo(0, 0); },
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
    mAns: b => { M.ans[b.dataset.id] = b.dataset.v; render(); },
    mStaff: async () => {
      const a = enD(($('#mChefPin') || {}).value || '').trim(), b = enD(($('#mKeeperPin') || {}).value || '').trim();
      if (!a && !b) { toast('اكتب رقم الشيف أو رقم أمين المخزن'); return; }
      await run('mStaff', async () => { await mpost('mfg_staffPins', a, b); M.cfg = await mpost('mfg_config'); toast('الأرقام اتحفظت ✅'); });
    },
    mRecv: async b => {
      const p = plan(b.dataset.id), r = p && (p.recv || {})[b.dataset.k]; if (!r) return;
      const g = M.got[rk(p, r)] || {}, got = {};
      for (const l of r.lines) { const v = Number(enD(g[l.itemId] != null ? g[l.itemId] : l.sent)); if (!(v >= 0)) { toast('اكتب اللي استلمته صح قدام كل صنف'); return; } got[l.itemId] = v; }
      if (!arm('mRecv:' + rk(p, r))) return;
      const nd = r.lines.filter(l => Math.abs(got[l.itemId] - l.sent) > 1e-6).length;
      await run('mRecv', async () => {
        try { await mpost('mfg_recv', p.id, r.key, got, me()); } finally { M.st = await mpost('mfg_state'); }
        delete M.got[rk(p, r)];
        toast(nd ? `اتسجل — فيه فرق في ${fmt(nd)} صنف وراح لأمين المخزن` : 'الاستلام اتسجل ✅');
      }, [nd ? `${fmt(nd)} صنف فيهم فرق — هيروحوا لأمين المخزن يوافق` : 'كل الأصناف زي المتحوّل بالظبط']);
    },
    mDecide: async b => {
      const p = plan(b.dataset.id), r = p && (p.recv || {})[b.dataset.k]; if (!r) return;
      const ok = b.dataset.v === '1', note = M.note[rk(p, r)] || '';
      if (ok && !arm('mDecide:' + rk(p, r))) return;
      const L = r.lines.map(l => ({ itemId: l.itemId, d: (r.got[l.itemId] || 0) - l.sent })).filter(x => Math.abs(x.d) > 1e-6);
      const less = L.filter(x => x.d < 0).map(x => ({ itemId: x.itemId, qty: -x.d })), more = L.filter(x => x.d > 0).map(x => ({ itemId: x.itemId, qty: x.d }));
      const desc = ok ? [less.length ? `تحويل الناقص من صالة الإنتاج ← ${RECV_FROM[r.from]}: ${lineList(less)}` : '', more.length ? `تحويل الزيادة من ${RECV_FROM[r.from]} ← صالة الإنتاج: ${lineList(more)}` : ''].filter(Boolean) : ['بيرجع للشيف يعدّ تاني'];
      await run('mDecide', async () => {
        try { await mpost('mfg_recvDecide', p.id, r.key, ok, note, me()); } finally { M.st = await mpost('mfg_state'); }
        delete M.note[rk(p, r)];
        toast(ok ? 'الفرق اتسجل في السيستم ✅' : 'رجع للشيف يعدّ تاني');
      }, desc);
    },
    mStep: async b => {
      const k = b.dataset.k, p = plan(M.sel); if (!p) return;
      const data = {};
      let v = null;
      if (k === 'make2') {
        v = varCalc(p, M.made);
        if (v.bad) { toast('اكتب الكمية اللي اتنتجت فعلًا صح لكل المنتجات'); return; }
        const un = v.qs.find(q => !q.ans);
        if (un) { toast(`جاوب الأول: الشيف وزّع «${item(un.itemId).n}» الموجود ولا زوّد وسيط؟`); return; }
        const sp = v.qs.find(q => q.ans === 'spread');
        if (sp) { toast(`السيستم مش هيقبل العدد ده بالوسيط الموجود من «${item(sp.itemId).n}» — اقرا الملاحظة تحت السؤال`); return; }
        data.made = v.made;
        data.extra = { raw: v.raw, fin: v.fin, stk: v.stk, inter: v.inter };
      }
      if (k === 'close') {
        data.back = [];
        for (const r of hallRows()) { const x = Number(enD(M.back[r.itemId] != null ? M.back[r.itemId] : r.system)); if (!(x >= 0)) { toast('اكتب الموجود فعلًا صح'); return; } data.back.push({ itemId: r.itemId, qty: x, system: r.system, kind: r.kind }); }
      }
      if (!arm('mStep:' + k)) return;
      await run('mStep', async () => {
        try { await mpost('mfg_step', p.id, k, data, p.ver, me()); }
        finally { M.st = await mpost('mfg_state'); }
        M.ans = {};
        toast('اتسجل ✅');
      }, stepDesc(p, k, data));
    },
    mPrint: b => { const p = plan(M.sel); if (p) printHTML(voucher(p, b.dataset.k), true); },
    mPrintPlan: () => { const p = plan(M.sel); if (p) printHTML(planSheet(p)); },
    mPrintChef: () => { const p = plan(M.sel); if (p) printHTML(chefSheet(p), true); },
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
    if (t.dataset.mq != null) { M.draft.qty[t.dataset.mq] = t.value; const tr = t.closest('tr'); if (tr) tr.classList.toggle('rhas', hasQty(t.dataset.mq)); clearTimeout(M.rt); M.rt = setTimeout(() => { readDraft(); const a = document.activeElement, k = (a && a.dataset && a.dataset.k) || t.dataset.k; render(); const el = document.querySelector(`[data-k="${CSS.escape(k)}"]`); if (el) { el.focus(); const v = el.value; el.value = ''; el.value = v; } }, 400); }
    if (t.dataset.mmade != null) { M.made[t.dataset.mmade] = t.value; clearTimeout(M.rt); M.rt = setTimeout(() => { const a = document.activeElement, k = (a && a.dataset && a.dataset.k) || t.dataset.k; render(); const el = document.querySelector(`[data-k="${CSS.escape(k)}"]`); if (el) { el.focus(); const v = el.value; el.value = ''; el.value = v; } }, 500); }
    if (t.dataset.mback != null) M.back[t.dataset.mback] = t.value;
    if (t.dataset.mgot != null) { const o = M.got[t.dataset.mgot] = M.got[t.dataset.mgot] || {}; o[t.dataset.item] = t.value; const tr = t.closest('tr'); if (tr) tr.classList.toggle('rbad', Math.abs((Number(enD(t.value)) || 0) - Number(t.dataset.sent)) > 1e-6); }
    if (t.dataset.mnote != null) M.note[t.dataset.mnote] = t.value;
  });

  // في خانة البحث: Enter يروح لأول منتج ظاهر، و Esc يمسح البحث
  document.addEventListener('keydown', e => {
    if (e.target.id !== 'mSearch') return;
    if (e.key === 'Enter') { e.preventDefault(); const f = [...document.querySelectorAll('input[data-mq]')].find(x => x.offsetParent !== null); if (f) { f.focus(); f.select(); } }
    if (e.key === 'Escape') { e.preventDefault(); A.mSClear(); }
  });

  window.MFG = { view, after, enter, reload, M, staffIn, staffOut, _compute: compute };
  // لو الشيف / أمين المخزن داخل على الجهاز ده قبل كده
  try { const sv = JSON.parse(localStorage.getItem(SK) || 'null'); if (sv && sv.pin && !CRED) { staffIn(sv.name, sv.pin); render(); } } catch (e) { }
})();
