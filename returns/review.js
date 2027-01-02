// ===== 🔍 مراجعة المرتجع + 🕐 ميعاد المرتجع (2/1/2027) =====
// للفروع اللي على النظام الجديد بس (r.rv = 1 من السيرفر). السيرفر: RetReview.gs
// بيستخدم من index.html: api / esc / sn / dt / num / money / toast / msg / $ / all / cur / curLines / arCan / render / load
(function () {
  const css = document.createElement('style');
  css.textContent = `
  .rvbox label { display: block; font-weight: 700; margin-top: 12px; color: var(--navy); } .rvbox .p { display: flex; gap: 8px; margin-top: 4px; } .rvbox select, .rvbox input { flex: 1; min-width: 0; padding: 10px; border-radius: 12px; border: 1.5px solid var(--line); font: inherit; background: #fff; }
  .rvl { border: 1.5px solid var(--line); border-radius: 14px; padding: 10px 12px; margin-bottom: 8px; display: flex; gap: 8px 12px; align-items: center; flex-wrap: wrap; }
  .rvl.ch { border-color: #F0883E; background: #FFF8EF; } .rvl.del { border-color: var(--red); background: #FFF1F1; } .rvl.del .n b { text-decoration: line-through; } .rvl.bad { border-color: var(--red); }
  .rvl .n { flex: 1; min-width: 190px; } .rvl .n small { display: block; color: var(--muted); font-weight: 600; } .rvl .n .w { color: var(--red); font-weight: 800; font-size: 13px; }
  .rvl .q { display: flex; gap: 6px; align-items: center; } .rvl .q input { width: 84px; text-align: center; font: inherit; font-weight: 800; font-size: 17px; padding: 8px 4px; border-radius: 10px; border: 1.5px solid var(--line); }
  .rvl .nt { flex-basis: 100%; } .rvl .nt input { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1.5px solid #F0883E; font: inherit; } .rvl .nt input.miss { border-color: var(--red); background: #FFF1F1; }
  .rvch { background: #FFF8EF; border-radius: 12px; padding: 8px 12px; margin: 6px 0; line-height: 1.9; }
`;
  document.head.appendChild(css);
  const DAYS = [[6, 'السبت'], [0, 'الأحد'], [1, 'الاثنين'], [2, 'الثلاثاء'], [3, 'الأربعاء'], [4, 'الخميس'], [5, 'الجمعة']];
  let W = null, ed = null; // W = الميعاد · ed = { id, sig, lines, q: {n: كمية}, t: {n: ملاحظة}, miss }

  // ---------- 🕐 الميعاد ----------
  // لو الرد ضاع بنعيد المحاولة مرتين، وبعدها يظهر «جرّب تاني» بدل ما الميعاد يختفي
  let wErr = false, wSeq = 0, wAt = 0;
  async function winLoad() {
    const my = ++wSeq; wAt = Date.now();
    for (const wait of [0, 2000, 5000]) {
      if (wait) await new Promise(ok => setTimeout(ok, wait));
      if (my !== wSeq) return; // طلب أحدث أو حفظ جديد
      try { const j = await api('rvwWinGet'); if (my !== wSeq) return; W = j; wErr = false; winDraw(); return; }
      catch (e) { if (/انتهت الجلسة/.test(msg(e))) return; }
    }
    if (my === wSeq) { wErr = true; winDraw(); }
  }
  // رجع للصفحة بعد ما كان سايبها: نجيب الميعاد تاني (مرة كل 5 دقايق بالكتير علشان طلبات جوجل)
  document.addEventListener('visibilitychange', () => { if (!document.hidden && wAt && token && Date.now() - wAt > 300000) winLoad(); });
  // 🗓️ نوع المرتجع من الجدول: لون لكل حالة
  const TY = { 'تالف': ['🗑️ تالف', '#D22B26', '#fff'], 'سليم': ['✅ سليم', '#1F9E3E', '#fff'], 'الاتنين': ['↔️ تالف وسليم', '#FFD23F', '#4A3600'], 'مقفول': ['🔒 مقفول', '#5B6478', '#fff'] };
  const pill = m => { const t = TY[m] || [esc(m), '#5B6478', '#fff']; return '<b style="background:' + t[1] + ';color:' + t[2] + '">' + t[0] + '</b>'; };
  function tile() {
    const on = W && (W.all || (W.stores || []).length), ty = W && W.type;
    return '<div class="h"><span>' + (W && !on ? '🗓️ نوع المرتجع' : '🕐 ميعاد المرتجع') + '</span>' + (on && W.canEdit ? '<button onclick="rvWinEdit()">✏️ ' + (W.win ? 'غيّر' : 'حدّد') + '</button>' : !W && wErr ? '<button onclick="rvWinLoad()">جرّب تاني</button>' : '') + '</div>' +
      (W ? '' : '<div class="s">' + (wErr ? '⚠️ الميعاد ما اتحمّلش' : '⏳ بيحمّل الميعاد…') + '</div>') +
      (ty ? '<div class="ty">' + (ty.coming ? 'المرتجع الجاي:' : on ? 'نوع المرتجع:' : 'الأسبوع ده:') + ' ' + pill(ty.mode) + '</div>' +
        (ty.ex.length ? '<div class="s">استثناء: ' + ty.ex.map(x => esc(sn(x.store)) + ' (' + esc((TY[x.mode] || [x.mode])[0]) + ')').join('، ') + '</div>' : '') : '') +
      (!on ? '' : '<div class="w">' + esc(W.win ? W.text.replace(/\s*\([^()]*\)\s*$/, '') : 'الميعاد مش متحدد').replace(' لحد ', '<br>لحد ') + '</div>' +
        '<div class="s">' + (W.win ? (W.open ? '🟢 مفتوح دلوقتي' : '🔴 مقفول · الفوارغ بس') : 'الفروع تقدر تعمل مرتجع في أي وقت') + (W.all ? '' : ' · ' + W.stores.map(s => esc(sn(s))).join('، ')) + '</div>') +
      (on && W.flow ? (W.note ? '<div class="s">📌 ' + esc(W.note) + '</div>' : '') + ((W.none || []).length ? '<div class="s">🚫 مفيش مرتجع: ' + W.none.map(x => esc(sn(x.store)) + ' (' + esc(x.by) + ')').join('، ') + '</div>' : '') +
        (W.canEdit ? '<button class="sc" onclick="rvNote()">📝 ملاحظة للفروع</button>' : '') : '') +
      (W && wErr ? '<div class="s">⚠️ ما اتحدّثش - دوس «عرض»</div>' : '') +
      (dpCan('sch') ? '<button class="sc" onclick="rvSch()">🗓️ جدول المرتجعات</button>' : '');
  }
  // 🗓️ الجدول بقى نافذة من هنا بدل التاب: نفس #schSec بيتنقل جوه النافذة ويرجع مكانه
  window.rvSch = function () {
    const sec = $('schSec'), home = sec.parentNode, next = sec.nextSibling;
    if (sec.closest('.rvsch')) return;
    const b = document.createElement('div'); b.className = 'rvsch';
    b.style.cssText = 'position:fixed;inset:0;background:rgba(11,30,50,.45);display:flex;align-items:center;justify-content:center;padding:12px;z-index:25';
    b.innerHTML = '<div class="mbox" style="background:#F4F6FB"><div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><h3 style="margin:0;color:var(--navy);flex:1">🗓️ جدول المرتجعات</h3><button class="btn ghost" data-x>✕ قفل</button></div></div>';
    b.firstChild.appendChild(sec); sec.classList.remove('hidden'); document.body.appendChild(b);
    const key = e => { if (e.key === 'Escape') close(); };
    const close = () => { document.removeEventListener('keydown', key); sec.classList.add('hidden'); home.insertBefore(sec, next); b.remove(); };
    b.onclick = e => { if (e.target === b || e.target.closest('[data-x]')) close(); };
    document.addEventListener('keydown', key);
    schLoad();
  };
  window.rvWinTile = tile;
  function winDraw() { const e = $('rvWinRet'); if (e) e.innerHTML = tile(); }
  const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  function box(html) {
    const b = document.createElement('div');
    b.style.cssText = 'position:fixed;inset:0;background:rgba(11,30,50,.45);display:flex;align-items:center;justify-content:center;padding:16px;z-index:40';
    b.innerHTML = '<div class="mbox rvbox" style="max-width:460px">' + html + '</div>'; document.body.appendChild(b);
    b.onclick = e => { if (e.target === b || e.target.closest('[data-x]')) b.remove(); };
    return b;
  }
  // 📝 بتظهر مع إشعار «المرتجعات الجديدة اتفتحت» وفي شاشة الفرع، وبتتمسح لوحدها مع القفل
  window.rvNote = function () {
    const b = box('<h3 style="margin:0;color:var(--navy)">📝 ملاحظة للفروع</h3><div style="color:var(--muted);font-size:13px;line-height:1.8">بتظهر مع إشعار فتح المرتجعات وفي شاشة الفرع، وبتتمسح لوحدها بعد القفل.</div><textarea id="rvNt" maxlength="300" rows="4" style="width:100%;margin-top:10px;padding:10px;border-radius:12px;border:1.5px solid var(--line);font:inherit" placeholder="مثال: ابعتوا كل الفوارغ المرة دي">' + esc(W.note || '') + '</textarea><div id="rvNe" style="color:var(--red);font-weight:700;min-height:22px;margin-top:6px"></div><div style="display:flex;gap:8px"><button class="btn green" id="rvNs">حفظ</button><button class="btn ghost" data-x>رجوع</button></div>');
    b.querySelector('#rvNs').onclick = async e => { const t = e.target; t.disabled = true; try { W = await api('rflNoteSet', { text: b.querySelector('#rvNt').value }); wSeq++; wErr = false; b.remove(); winDraw(); toast(W.note ? 'الملاحظة اتحفظت ✓' : 'الملاحظة اتمسحت ✓'); } catch (x) { b.querySelector('#rvNe').textContent = msg(x); t.disabled = false; } };
  };
  window.rvWinEdit = function () {
    const w = W.win || { fd: 4, fm: 0, td: 1, tm: 60 }, sel = (id, v) => '<select id="' + id + '">' + DAYS.map(d => '<option value="' + d[0] + '"' + (d[0] === v ? ' selected' : '') + '>' + d[1] + '</option>').join('') + '</select>';
    const b = box('<h3 style="margin:0;color:var(--navy)">🕐 ميعاد المرتجع</h3><div style="color:var(--muted);font-size:13px;line-height:1.8">بيتكرر كل أسبوع لحد ما حد يغيّره. بعد القفل الفرع يقدر يعدّل الفوارغ بس.' + (W.flow ? '<br>الفرع اللي مرتجعه القديم اترفع بيتفتحله الجديد بعدها بساعتين، والباقي في ميعاد البداية.' : '') + '</div>' +
      '<label>يبدأ من<span class="p">' + sel('rvFd', w.fd) + '<input type="time" id="rvFm" value="' + hm(w.fm) + '"></span></label>' +
      '<label>لحد<span class="p">' + sel('rvTd', w.td) + '<input type="time" id="rvTm" value="' + hm(w.tm) + '"></span></label>' +
      '<div style="color:var(--muted);font-size:13px;margin-top:10px">آخر وردية الأحد الساعة 1 بالليل = الاثنين 1:00 صباحًا.</div><div id="rvWe" style="color:var(--red);font-weight:700;min-height:22px;margin-top:8px"></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn green" id="rvWs">حفظ</button>' + (W.win ? '<button class="btn ghost" id="rvWc" style="color:var(--red)">شيل الميعاد</button>' : '') + '<button class="btn ghost" data-x>رجوع</button></div>');
    const q = i => b.querySelector('#' + i), mins = v => { const m = /^(\d{1,2}):(\d{2})/.exec(v || ''); return m ? +m[1] * 60 + +m[2] : ''; };
    const send = async (btn, d) => { btn.disabled = true; q('rvWe').textContent = ''; try { W = await api('rvwWinSet', d); wSeq++; wErr = false; b.remove(); winDraw(); toast('اتحفظ ✓ ' + W.text); } catch (e) { q('rvWe').textContent = msg(e); btn.disabled = false; } };
    q('rvWs').onclick = e => send(e.target, { fd: q('rvFd').value, fm: mins(q('rvFm').value), td: q('rvTd').value, tm: mins(q('rvTm').value) });
    if (q('rvWc')) q('rvWc').onclick = e => { if (confirm('تشيل الميعاد؟ الفروع هتقدر تعمل مرتجع في أي وقت.')) send(e.target, { clear: true }); };
  };

  // ---------- 🔍 المراجعة ----------
  const need = r => r.rv && r.wh !== 'المخزن أكد' && !r.rep && !r.rvAt && !r.arch;
  const ready = r => r.rv && r.wh !== 'المخزن أكد' && !r.rep && !!r.rvAt && !r.arch;
  window.rvNeed = need; window.rvReady = ready;
  window.rvChip = r => need(r) ? '<span class="chip c-wait">🔍 مستني المراجعة</span>' : '<span class="chip c-warn" title="راجعه ' + esc(r.rvBy) + ' · ' + dt(r.rvAt) + '">✓ اتراجع · مستني المندوب</span>' + (r.rvEmp ? '<div style="margin-top:4px"><span class="chip c-bad" title="' + esc(r.rvEmp) + '">🛢️ الفوارغ اتعدّلت</span></div>' : '');
  window.rvBtn = r => !arCan('ret') ? '' : need(r) ? '<button class="btn green" onclick="openRet(\'' + esc(r.id) + '\')">🔍 مراجعة</button> ' : '';
  const chText = c => '<b>' + esc(c.name) + '</b>: ' + (c.to === 0 ? 'اتحذف (كان ' + num(c.from) + ')' : num(c.from) + ' ← ' + num(c.to)) + ' — ' + esc(c.note);
  window.rvInfo = r => !r.rv ? '' : (r.rvAt ? '<div class="sch-note">🔍 راجعه <b>' + esc(r.rvBy) + '</b> · ' + dt(r.rvAt) + '</div>' : '') +
    ((r.rvCh || []).length ? '<div class="rvch">✏️ تعديلات المراجع:<br>' + r.rvCh.map(chText).join('<br>') + '</div>' : '') +
    (r.rvEmp ? '<div class="rvch">🛢️ الفوارغ اتعدّلت بعد المراجعة: ' + esc(r.rvEmp) + '</div>' : '') +
    (r.rvSign ? '<div class="rvch">🔒 الأصناف المرفوضة أكدها من الفرع: <b>' + esc(r.rvSign) + '</b></div>' : '');

  window.rvOpen = async function (id) {
    const j = await api('rvwOpen', { id });
    cur = j.ret; curLines = j.lines;
    ed = need(j.ret) && arCan('ret') ? { id, sig: j.sig, lines: j.lines, q: {}, t: {}, miss: false } : null;
    drawModal();
  };
  const qOf = l => l.n in ed.q ? ed.q[l.n] : l.qty, ch = l => qOf(l) !== l.qty;
  window.rvEditing = r => !!ed && ed.id === r.id && need(r);
  function line(l) {
    const q = qOf(l), c = ch(l), miss = ed.miss && c && !(ed.t[l.n] || '').trim();
    return '<div class="rvl' + (l.bad ? ' bad' : '') + (c ? q === 0 ? ' del' : ' ch' : '') + '" data-n="' + l.n + '"><div class="n"><b>' + esc(l.name) + '</b><small>' + esc(String(l.barcode).split(/[,،]/)[0]) + ' · ' + money(l.price) + ' ج' + (l.empty ? ' · 🛢️ فارغ' : '') + (c ? ' · الفرع كاتب ' + num(l.qty) : '') + '</small>' +
      (l.bad ? '<span class="w">⛔ ' + esc(l.bad) + (l.maybe ? ' (أو لسه متكوّد جديد - بيتأكد وقت الحفظ)' : ' - احذفه') + '</span>' : '') + '</div>' +
      '<div class="q">' + (q === 0 ? '<button class="btn soft sm" data-a="back">↩️ رجّعه</button>' : '<input type="text" inputmode="numeric" autocomplete="off" aria-label="الكمية" value="' + q + '"><button class="btn ghost sm" style="color:var(--red)" data-a="del">🗑️ حذف</button>') + '</div>' +
      (c ? '<div class="nt"><input class="' + (miss ? 'miss' : '') + '" data-t maxlength="200" autocomplete="off" placeholder="الملاحظة (لازم) - السبب اللي هيوصل للفرع" value="' + esc(ed.t[l.n] || '') + '"></div>' : '') + '</div>';
  }
  window.rvBody = function () {
    setTimeout(wire, 0);
    return '<div class="sch-note">عدّل الكمية أو احذف الصنف، واكتب ملاحظة على كل تغيير. بعد التأكيد الفرع بيوصله التعديل، والمندوب بيشوف الأصناف المؤكدة بس.</div><div id="rvLs">' + ed.lines.map(line).join('') + '</div><div id="rvSum" style="font-weight:800;margin:10px 2px"></div>';
  };
  function sum() {
    const ls = ed.lines.filter(l => qOf(l) > 0), n = ed.lines.filter(ch).length, e = $('rvSum'); if (!e) return;
    e.textContent = ls.length + ' صنف · ' + num(ls.reduce((a, l) => a + qOf(l), 0)) + ' قطعة' + (n ? ' · ' + n + ' تعديل' : ' · من غير تعديل');
    const b = $('rvOk'); if (b) b.textContent = ls.length ? '✓ تأكيد المرتجع' : '🚫 إلغاء المرتجع كله';
  }
  function redo(l, focus) {
    const o = document.querySelector('.rvl[data-n="' + l.n + '"]'); if (!o) return;
    o.outerHTML = line(l); sum();
    if (focus) { const t = document.querySelector('.rvl[data-n="' + l.n + '"] [data-t]'); if (t) t.focus(); }
  }
  function wire() {
    const box = $('rvLs'); if (!box || !ed) return; sum();
    const at = e => { const x = e.target.closest('.rvl'); return x && ed.lines.find(l => l.n === +x.dataset.n); };
    box.onclick = e => { const a = e.target.closest('[data-a]'), l = a && at(e); if (!l) return; if (a.dataset.a === 'del') ed.q[l.n] = 0; else { delete ed.q[l.n]; delete ed.t[l.n]; } redo(l, a.dataset.a === 'del'); };
    box.oninput = e => { const l = at(e); if (l && e.target.hasAttribute('data-t')) { ed.t[l.n] = e.target.value; e.target.classList.remove('miss'); } };
    box.onchange = e => {
      const l = at(e); if (!l || e.target.hasAttribute('data-t')) return;
      const v = String(e.target.value).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
      if (!/^\d{1,6}$/.test(v)) { toast('الكمية لازم رقم صحيح'); return redo(l); }
      if (+v === l.qty) { delete ed.q[l.n]; } else ed.q[l.n] = +v;
      redo(l, +v !== l.qty);
    };
  }
  // الرد ضاع (النت قطع أو جوجل رجّعت صفحة بدل الرد): ممكن يكون اتحفظ. نسأل السيرفر ← {ret, empty} لو اتحفظ، أو null لو لأ
  const lost = e => e instanceof SyntaxError || /النت فصل|Failed to fetch|NetworkError|Load failed/i.test(msg(e));
  async function checkSaved(id, waits) {
    let seen = false;
    for (const wait of waits || [1500, 4000, 7000]) { // الطلب ممكن يكون لسه شغال على السيرفر
      await new Promise(z => setTimeout(z, wait));
      try {
        const r = (await api('rvwOpen', { id })).ret; seen = true;
        if (r.rvAt) return { ret: r, empty: r.wh !== 'مستني المخزن' && r.wh !== 'المخزن أكد' };
      } catch (e) { if (!lost(e)) throw e; }
    }
    if (ed) ed.unsure = !seen;
    if (!seen) throw new Error('النت فاصل ومش قادرين نتأكد اتحفظ ولا لأ. سيب الشاشة مفتوحة، ولما النت يرجع دوس «تأكيد» تاني (مش هيتسجل مرتين)');
    return null;
  }
  window.rvSave = async function () {
    if (!ed || ed.busy) return;
    const c = ed.lines.filter(ch), miss = c.filter(l => !(ed.t[l.n] || '').trim());
    if (miss.length) { ed.miss = true; miss.forEach(l => redo(l)); const t = document.querySelector('.rvl [data-t].miss'); if (t) t.focus(); return toast('اكتب ملاحظة على: ' + miss.map(l => l.name).join(' • ')); }
    const gone = ed.lines.every(l => qOf(l) === 0);
    if (!confirm(gone ? 'كل الأصناف محذوفة - المرتجع كله هيتلغى والفرع هيتبلّغ. تمام؟' : 'تأكيد المرتجع رقم ' + cur.no + ' (' + sn(cur.store) + ')' + (c.length ? '\n' + c.length + ' تعديل هيوصلوا للفرع بملاحظاتهم.' : ' من غير تعديل.') + '\nبعدها هيظهر للمندوب.')) return;
    const id = ed.id, b = $('rvOk'); ed.busy = true; if (b) { b.disabled = true; b.textContent = 'بيحفظ…'; }
    try {
      let j = ed.unsure ? await checkSaved(id, [0]) : null; // المرة اللي فاتت ما عرفناش اتحفظ ولا لأ
      if (!j) try { j = await api('rvwDone', { id, sig: ed.sig, items: c.map(l => ({ n: l.n, qty: qOf(l), note: ed.t[l.n].trim() })) }); }
      catch (e) {
        if (!lost(e)) throw e;
        if (b) b.textContent = 'بنتأكد إنه اتحفظ…';
        j = await checkSaved(id);
        if (!j) throw new Error('ما اتحفظش - الرد ضاع. تعديلاتك زي ما هي، دوس «تأكيد» تاني');
      }
      ed = null; toast(j.empty ? 'المرتجع اتلغى والفرع اتبلّغ' : 'اتراجع ✓ ووصل للمندوب');
      if (j.empty) { all = all.filter(x => x.id !== id); closeModal(); render(); } else repUpd(id, j.ret);
    } catch (e) {
      if (ed) ed.busy = false; if (b) { b.disabled = false; sum(); }
      alert('❌ ' + msg(e));
      if (/الفرع عدّل|بدأ يستلم|راجعه|اتسلم|اتلغى/.test(msg(e))) { closeModal(); load(); }
    }
  };
  window.rvWinLoad = winLoad;
  if (window.rvFileOk) window.rvFileOk();
})();
