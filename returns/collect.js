// ===== 💰 زرار «تحصيل» (24/12/2026): إيصال استلام من عميل (سند قبض) في المخزن الرئيسي =====
// المحصّل: كاش بس. المدير ومدير المخزن: كاش / إنستاباي / تحويل. السيرفر: CollectReceipt.gs (crList / crSave / crCheck / crCancel / crConf / crConfSet).
// 🔒 كل تحصيل الكاشير بيأكده بكلمة المرور، إلا اليوزر اللي عليه «تأكيد تلقائي» من ⚙️.
// بيستخدم حاجات index.html: api / toast / esc / money / sn / msg / isCol / colDebts / colDraw / closeModal / doPrint / token
let CR = null, crBusy = false, crForm = null, crShow = null, crDay = '', crLoadN = 0;
const crWaiting = o => o.st === 'مش مؤكد' || o.st === 'جاري التسجيل';
const crPub = v => money(v) + ' ج';
function crTime(o) { return new Date(o.at).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }); }
function crOpen(s) { return !!(CR && CR.open && CR.open[s]); }

function crAll() { return colStores.concat((CR && CR.extra) || []); } // extra: فروع مفتوح عليها الزرار ومش ظاهرة في التحصيل اليومي
async function crLoad(day) {
  const box = document.getElementById('crBox'); if (!box) return;
  const n = ++crLoadN;
  if (day) crDay = day;
  if (!CR) crLogBtn();
  try {
    const k = crRngKey(), rk = k ? k.split('|') : [];
    crAsk = k;
    const j = await api('crList', { from: crDay, to: crDay, rf: rk[0], rt: rk[1] });
    if (n !== crLoadN) return;
    CR = j; CR.rk = k; crDay = j.from; crDraw();
    if (colRng && colDaysSel.length) colDraw();
  } catch (e) {
    if (n !== crLoadN) return;
    if (/لسه مش شغالة/.test(msg(e))) { box.innerHTML = ''; crLogBtn('off'); return; } // السيرفر من غير الزرار
    box.innerHTML = '<div class="cldebt bad"><span>⚠️ التحصيلات ما اتحمّلتش: ' + esc(msg(e)) + '</span><button class="btn soft" onclick="crLoad()">حاول تاني</button></div>';
    crLogBtn('err');
  }
}
// ---------- 📌 «سجل التحصيلات» (الداش بورد بس): القايمة في شباك بيتفتح من زرار جوه مربع النتيجة. المحصّل القايمة عنده في مكانها ----------
function crLogBtn(st) {
  const b = document.getElementById('crLogBtn'); if (!b) return;
  if (isCol() || st === 'off') { b.style.display = 'none'; return; }
  b.style.display = '';
  let sub = '', al = [];
  if (st === 'err') al.push('⚠️ ما اتحمّلتش — دوس وحاول تاني');
  else if (!CR) sub = '⏳ بيحمّل…';
  else {
    const t = crSum(), w = (CR.list || []).filter(crWaiting).length, cash = (CR.hands || []).reduce((a, x) => a + (x.n ? x.amount : 0), 0);
    sub = crDayName() + ': ' + (t.n ? t.n + ' إيصال · ' + crPub(t.cash + t.bank) : 'لسه مفيش');
    if (cash) al.push('🔴 كاش مستني يتسلّم ' + crPub(cash));
    if (w) al.push('⚠️ ' + w + ' عملية مش مؤكدة');
  }
  b.classList.toggle('al', !!al.length);
  b.innerHTML = '<span>💰 سجل التحصيلات</span>' + (sub ? '<small>' + sub + '</small>' : '') + al.map(x => '<small class="al">' + x + '</small>').join('');
}
function crLogOpen() { document.getElementById('crLog').classList.add('open'); crLoad(); }
function crLogClose() {
  document.getElementById('crLog').classList.remove('open');
  if (CR && crDay !== CR.today) crLoad(CR.today); // لو كان بيتفرج على يوم قديم: الزرار يرجع للنهارده
}
document.addEventListener('keydown', e => {
  const l = document.getElementById('crLog');
  if (e.key === 'Escape' && l && l.classList.contains('open') && document.getElementById('modal').classList.contains('hidden')) crLogClose();
});
// ---------- «الباقي» = المفروض عن الأيام المعروضة − اللي اتحصّل في الأيام اللي بعدها بيوم (مبيعات امبارح بتتحصّل النهارده) ----------
let crAsk = '';
function crNextDay(v) { const d = new Date(v + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); }
function crRngKey() { return typeof colRng !== 'undefined' && colRng && colRng.from ? crNextDay(colRng.from) + '|' + crNextDay(colRng.to || colRng.from) : ''; }
function crPaid(s) { // null = لسه بيحمّل
  const k = crRngKey(); if (!k || !CR || !CR.paid) return null;
  if (CR.rk !== k) { if (crAsk !== k) { crAsk = k; setTimeout(() => crLoad(), 0); } return null; }
  return CR.paid[s] || 0;
}
// «بتاعته بس»: اللي بيتعرض هو اللي حصّله هو، و«الباقي» محسوب على كل اللي اتحصّل من الفرع
function crPaidSeen(s) { const p = crPaid(s); return p === null || !CR.onlyMine ? p : (CR.paidMine || {})[s] || 0; }
function crPaidLbl() { return CR.onlyMine ? 'حصّلت إنت ' : 'اتحصّل '; }
function crLeft(s, exp) { const p = crPaid(s); return p === null ? null : Math.round((exp - p) * 100) / 100; }
// ok خلص / mid جزء / bad لسه / '' مفيش مفروض أو لسه بيحمّل
function crState(s, t) {
  const l = t ? crLeft(s, t.exp) : null;
  return l === null ? '' : l < 1 ? (t.exp >= 1 || crPaid(s) ? 'ok' : '') : crPaid(s) ? 'mid' : 'bad';
}
function crLeftTxt(l) { return l === null ? '…' : l < -1 ? '✅ خلص (زيادة ' + money(-l) + ')' : l < 1 ? '✅ خلص' : money(l); }
function crPayDays() { const a = crRngKey().split('|'), f = v => Number(v.slice(8)) + '/' + Number(v.slice(5, 7)); return a[0] === a[1] ? (CR && a[0] === CR.today ? 'النهارده' : 'يوم ' + f(a[0])) : f(a[0]) + ' ← ' + f(a[1]); }
function crTot(list) { // إجمالي الباقي وعدد اللي خلص واللي لسه
  const r = { left: 0, ok: 0, mid: 0, bad: 0, wait: false };
  list.forEach(s => { const t = colSum(s); if (!t) return; const l = crLeft(s, t.exp), st = crState(s, t); if (l === null) r.wait = true; else if (l >= 1) r.left += l; if (st) r[st]++; });
  return r;
}
// اللي اتحصّل من الفرع في اليوم المعروض
function crSum(s) {
  const t = { cash: 0, bank: 0, n: 0 };
  ((CR && CR.list) || []).forEach(o => { if (o.st !== 'تم' || o.day !== crDay || (s && o.store !== s)) return; o.method === 'كاش' ? t.cash += o.amount : t.bank += o.amount; t.n++; });
  return t;
}
function crDayName() { return CR && crDay === CR.today ? 'النهارده' : 'يوم ' + Number(crDay.slice(8)) + '/' + Number(crDay.slice(5, 7)); }
function crSumTxt(t) { return [t.cash ? 'كاش ' + money(t.cash) : '', t.bank ? 'إنستاباي/تحويل ' + money(t.bank) : ''].filter(Boolean).join(' + '); }
// جوه كارت الفرع (المحصّل) وخانة الجدول (الداش بورد)
function crCell(s, card, x) {
  if (card === 'cls') return CR ? crState(s, x) : '';
  if (card === 'tot' || card === 'totc') {
    if (!CR || !CR.paid) return '';
    const r = crTot(x), n = '<span style="color:#1F7A35">✅ خلص ' + r.ok + '</span> · <span style="color:#C25E00">جزء ' + r.mid + '</span> · <span style="color:var(--red)">لسه ' + r.bad + '</span>';
    return card === 'tot' ? '<div>الباقي: <b class="num">' + (r.wait ? '…' : money(r.left)) + '</b></div><div style="font-size:12.5px">' + n + '</div>'
      : '<div class="rw df"><span>الباقي</span><b class="num">' + (r.wait ? '…' : money(r.left)) + '</b></div><div class="crm" style="font-weight:700">' + n + '</div>';
  }
  if (!CR) return '';
  const t = crSum(s), i = crAll().indexOf(s);
  const btn = crOpen(s) ? '<button class="btn green sm" onclick="crStart(' + i + ')">💰 تحصيل</button>' : '';
  const sum = t.n ? '<div class="crsum">✅ ' + crDayName() + ': ' + crSumTxt(t) + '</div>' : '';
  if (card === 'btn') return btn; // جنب اسم الفرع فوق في الكارت
  if (x && CR.paid) { // فيه «المفروض»
    const l = crLeft(s, x.exp), p = crPaidSeen(s), st = crState(s, x), col = st === 'ok' ? '#1F7A35' : st === 'mid' ? '#C25E00' : 'var(--red)';
    if (card) return '<div class="rw"><span>' + crPaidLbl() + crPayDays() + '</span><b class="num">' + (p === null ? '…' : money(p)) + '</b></div>' +
      '<div class="rw df"><span>الباقي</span><b class="num" style="color:' + col + ';font-size:17px">' + crLeftTxt(l) + '</b></div>';
    return (p ? '<div class="crsum">' + crPaidLbl() + crPayDays() + ': ' + money(p) + '</div>' : '') + '<div style="font-size:13px;margin-bottom:5px">الباقي: <b class="num" style="color:' + col + '">' + crLeftTxt(l) + '</b></div>' + btn;
  }
  return card ? sum : (sum + btn) || '<span style="color:var(--muted)">—</span>';
}

function crDraw() {
  const l = CR.list || [], t = crSum(), wait = l.filter(crWaiting);
  let h = '<div class="crp"><div class="crh"><b>💰 ' + (CR.onlyMine ? 'تحصيلاتك ' : 'التحصيلات ') + crDayName() + '</b><span class="crt">' + (t.n ? t.n + ' إيصال · ' + crSumTxt(t) : 'لسه مفيش') + '</span>' +
    '<span style="flex:1"></span><input type="date" value="' + esc(crDay) + '" max="' + esc(CR.today) + '" onchange="if (this.value) crLoad(this.value)">' +
    '<button class="btn soft sm" onclick="crLoad()">🔄 تحديث</button>' + (CR.admin ? '<button class="btn ghost sm" onclick="crConf()">⚙️ مين يأكد</button>' : '') + '</div>';
  if (wait.length) h += '<div class="crw">⚠️ فيه ' + wait.length + ' عملية لسه مش مؤكدة — دوس «اتأكد» قبل ما تسجّل تاني لنفس الفرع</div>';
  h += crHandsHtml();
  (CR.extra || []).forEach(s => { h += '<div class="crr"><div class="rw" style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>' + esc(sn(s)) + '</b><button class="btn green sm" onclick="crStart(' + crAll().indexOf(s) + ')">💰 تحصيل</button></div><div class="crm">المديونية: ' + crDebtTxt(crDebtOf(s)) + '</div></div>'; });
  h += l.map(o => {
    const i = l.indexOf(o), bad = o.st === 'ما اتسجلش' || o.st === 'اتلغى';
    return '<div class="crr' + (bad ? ' off' : crWaiting(o) ? ' wait' : '') + '"><div><b>' + esc(sn(o.store)) + '</b> <span class="num">' + crPub(o.amount) + '</span></div>' +
      '<div class="crm">' + esc(o.method) + (o.ref ? ' #' + esc(o.ref) : '') + ' · ' + esc(o.by) + ' · ' + (o.day === crDay ? '' : esc(o.day) + ' ') + crTime(o) +
      ' · إيصال ' + crNo(o) + (o.hand ? ' · 📥 اتسلّم للمخزن' : '') + (o.conf ? ' · ' + (o.auto ? '⚡ تأكيد تلقائي' : '🔒 أكدها ' + esc(o.conf)) : '') + (o.note ? ' · ' + esc(o.note) : '') + '</div>' +
      (o.st !== 'تم' ? '<div class="crs">' + esc(o.st) + (o.err ? ': ' + esc(o.err) : '') + '</div>' : o.err ? '<div class="crs">⚠️ ' + esc(o.err) + '</div>' : '') +
      '<div class="crb">' + (o.st === 'تم' ? '<button class="btn soft sm" onclick="crView(' + i + ')">🧾 الإيصال</button>' : '') +
      (crWaiting(o) && (CR.methods || []).length ? '<button class="btn sm" onclick="crCheck(' + i + ')">🔎 اتأكد</button>' : '') +
      '</div></div>'; // زرار «إلغاء» اتشال من الشاشة بقرار المستخدم 24/12 (أكشن crCancel لسه على السيرفر للمدير)
  }).join('') + '</div>';
  document.getElementById('crBox').innerHTML = h;
  crLogBtn();
}

// ---------- 📥 تسليم الكاش: المحصّل بيشوف اللي معاه، والمخزن يعدّ ويدوس «استلمت» ----------
let crHf = null;
function crHandsHtml() {
  const hs = CR.hands || [], st = CR.settled || [];
  let h = hs.map((x, i) => '<div class="crr crhn"><div class="crcu"><div>👛 ' + (x.me ? '<b>معاك دلوقتي</b>' : 'مع <b>' + esc(x.name) + '</b>') + ' <b class="num">' + crPub(x.amount) + '</b> كاش <span class="crm">(' + x.n + ' إيصال)</span>' +
    (x.wait ? '<div class="crs">⚠️ ومعاهم ' + x.wait + ' عملية لسه مش مؤكدة</div>' : '') + (x.me && !CR.canRecv ? '<div class="crm">سلّمها للخزنة، وبتاع الخزنة يدوس «استلمت الفلوس» من عنده</div>' : '') + '</div>' +
    (CR.canRecv && x.n ? '<button class="btn sm" onclick="crHandOpen(' + i + ')">📥 ' + (x.me ? 'حطيتها في الخزنة' : 'استلمت الفلوس') + '</button>' : '') + '</div></div>').join('');
  h += st.map(x => '<div class="crr' + (x.off ? ' off' : '') + '"><div>📥 ' + (x.me ? 'سلّمت' : 'المخزن استلم') + ' <b class="num">' + crPub(x.got) + '</b>' + (x.me ? '' : ' من <b>' + esc(x.name) + '</b>') + '</div><div class="crm">' + (x.self ? '<b style="color:#B45309">⚠️ ' + esc(x.by) + ' استلمها من نفسه</b>' : 'استلمها ' + esc(x.by)) + ' · ' + crTime(x) + ' · تسليم ' + x.no + ' · ' + x.n + ' إيصال</div>' +
    (x.off ? '<div class="crs">اتلغى</div>' : x.diff ? '<div class="crs">' + crDiffTxt(x.diff) + (x.note ? ' — ' + esc(x.note) : '') + '</div>' : x.note ? '<div class="crm">' + esc(x.note) + '</div>' : '') +
    (CR.canUndo && !x.off && !x.me ? '<div class="crb"><button class="btn ghost sm" onclick="crHandUndo(' + x.no + ')">إلغاء التسليم</button></div>' : '') + '</div>').join('');
  return h;
}
function crDiffTxt(v) { return v < 0 ? '⚠️ ناقص ' + crPub(-v) : '⚠️ زيادة ' + crPub(v); }
function crHandOpen(i) {
  const x = CR.hands[i]; if (!x || crBusy) return;
  crHf = { x: x, cid: crUid() };
  crBox((x.me ? '<h3>📥 تسليم اللي معاك للخزنة</h3><div class="crw">الفلوس دي إنت اللي محصّلها، فهتتسجل «استلمها من نفسه».</div><div class="crc">المفروض معاك</div>' : '<h3>📥 استلام كاش من ' + esc(x.name) + '</h3><div class="crc">المفروض معاه</div>') + '<div class="crbigv num">' + crPub(x.amount) + '</div>' +
    '<details class="crhd"><summary>' + x.n + ' إيصال</summary>' + x.items.map(o => '<div class="rw"><span>' + esc(sn(o.store)) + ' · ' + clDayHead(o.day) + ' · إيصال ' + o.sn + '</span><b class="num">' + money(o.amount) + '</b></div>').join('') + '</details>' +
    '<label>عدّ الفلوس واكتب اللي استلمته<input id="crG" type="text" inputmode="decimal" autocomplete="off" placeholder="0" oninput="crHandDiff()"></label>' +
    '<label>ملاحظة <span id="crGn">(لو حابب)</span><input id="crGt" type="text" maxlength="120" autocomplete="off"></label>' +
    '<div id="crE" class="crerr"></div><div class="crb2"><button class="btn green" onclick="crHandGo()">✅ استلمت</button><button class="btn ghost" onclick="closeModal()">رجوع</button></div>');
}
function crHandDiff() {
  const v = crNum(document.getElementById('crG').value), d = Math.round((v - crHf.x.amount) * 100) / 100;
  document.getElementById('crE').textContent = isNaN(v) || !d ? '' : crDiffTxt(d) + ' — اكتب السبب في الملاحظة';
  document.getElementById('crGn').textContent = isNaN(v) || !d ? '(لو حابب)' : '(لازم: سبب الفرق)';
}
async function crHandGo() {
  if (crBusy) return;
  const v = crNum(document.getElementById('crG').value), note = document.getElementById('crGt').value.trim(), e = t => { const x = document.getElementById('crE'); if (x) x.textContent = t; };
  if (isNaN(v)) return e('اكتب المبلغ اللي استلمته');
  if (Math.abs(v - crHf.x.amount) > 0.004 && !note) return e(crDiffTxt(Math.round((v - crHf.x.amount) * 100) / 100) + ' — اكتب السبب في الملاحظة');
  crBusy = true; e('بيتسجل…');
  try {
    const j = await api('crHand', { email: crHf.x.email, total: crHf.x.amount, got: v, note: note, clientId: crHf.cid });
    closeModal(); toast('اتسجل: استلمت ' + crPub(j.got) + ' من ' + j.name + ' ✓'); crLoad(CR.today);
  } catch (x) { e(msg(x)); }
  crBusy = false;
}
async function crHandUndo(no) {
  if (crBusy || !confirm('تلغي التسليم رقم ' + no + '؟\nالفلوس هترجع تظهر مع المحصّل لحد ما تتسلّم تاني.')) return;
  crBusy = true;
  try { await api('crHandUndo', { no: no }); toast('اتلغى ✓'); } catch (e) { toast(msg(e)); }
  crBusy = false; crLoad();
}

// ---------- التسجيل ----------
function crUid() { return 'c' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6); }
function crNum(v) {
  const s = String(v || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[,٬\s]/g, '');
  return /^\d+(\.\d{1,2})?$/.test(s) ? Number(s) : NaN;
}
function crBox(h) { document.getElementById('mbox').innerHTML = '<div class="crf">' + h + '</div>'; document.getElementById('modal').classList.remove('hidden'); }
function crStart(i) {
  if (crBusy) return toast('استنى التحصيل اللي بيتسجل دلوقتي يخلص');
  const s = crAll()[i]; if (!crOpen(s)) return;
  crForm = { s, cid: crUid(), method: CR.methods[0], amount: '', ref: '', note: '' };
  crFormDraw();
}
function crDebtOf(s) {
  if (colDebts && typeof colDebts[s] === 'number') return colDebts[s];
  const x = (CR && CR.extraDebts) || {}; return typeof x[s] === 'number' ? x[s] : null;
}
function crDebtTxt(v) { return v === null ? '—' : money(Math.abs(v)) + (v < 0 ? ' (ليه رصيد)' : ''); }
function crDebtRow(l, v) { return '<div class="rw"><span>' + l + '</span><b class="num">' + (v === null ? '—' : money(Math.abs(v)) + (v < 0 ? ' (ليه رصيد)' : '')) + '</b></div>'; }
function crFormDraw() {
  const f = crForm;
  crBox('<h3>💰 تحصيل من ' + esc(sn(f.s)) + '</h3>' + crDebtRow('المديونية دلوقتي', crDebtOf(f.s)) +
    (CR.methods.length > 1 ? '<div class="crmt">' + CR.methods.map((m, k) => '<button class="btn ' + (m === f.method ? 'green' : 'ghost') + '" onclick="crKeep();crForm.method=CR.methods[' + k + '];crFormDraw()">' + esc(m) + '</button>').join('') + '</div>' : '') +
    '<label>المبلغ' + (f.method === 'كاش' ? ' (كاش)' : '') + '<input id="crA" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="' + esc(f.amount) + '"></label>' +
    (f.method === 'كاش' ? '' : '<label>رقم العملية<input id="crR" type="text" autocomplete="off" value="' + esc(f.ref) + '"></label>') +
    '<label>ملاحظة (لو حابب)<input id="crN" type="text" maxlength="100" autocomplete="off" value="' + esc(f.note) + '"></label>' +
    '<div id="crE" class="crerr"></div><div class="crb2"><button class="btn green" onclick="crNext()">كمّل</button><button class="btn ghost" onclick="closeModal()">رجوع</button></div>');
  setTimeout(() => { const a = document.getElementById('crA'); if (a) a.focus(); }, 50);
}
function crKeep() { const g = id => { const e = document.getElementById(id); return e ? e.value.trim() : null; }; crForm.amount = g('crA') || ''; if (g('crR') !== null) crForm.ref = g('crR'); crForm.note = g('crN') || ''; }
function crNext() {
  crKeep();
  const f = crForm, v = crNum(f.amount), er = t => { document.getElementById('crE').textContent = t; };
  if (!(v > 0)) return er('اكتب المبلغ صح');
  if (f.method !== 'كاش' && !f.ref) return er('اكتب رقم العملية');
  f.v = v; f.sure = false; crStep('');
}
function crStep(warn, bad) { return CR.auto ? crConfirm(warn) : crCashier(warn, bad); }
// تأكيد تلقائي (اليوزر ده متظبط كده من الإعداد)
function crConfirm(warn) {
  const f = crForm, d = crDebtOf(f.s);
  crBox('<h3>راجع قبل التسجيل</h3>' + (warn ? '<div class="crw">' + esc(warn) + '</div>' : '') +
    '<div class="crbigv num">' + crPub(f.v) + '</div><div class="crc">' + esc(f.method) + (f.ref && f.method !== 'كاش' ? ' #' + esc(f.ref) : '') + ' من <b>' + esc(sn(f.s)) + '</b></div>' +
    crDebtRow('المديونية قبل', d) + crDebtRow('المديونية بعد', d === null ? null : d - f.v) +
    '<div class="crc" style="font-size:12.5px;color:var(--muted)">⚡ هيتأكد تلقائي بأكونت الفرع، ومش هيتعدّل بعد التسجيل</div>' +
    '<div class="crb2"><button class="btn green" onclick="crSend()">✅ سجّل التحصيل</button><button class="btn ghost" onclick="crFormDraw()">تعديل</button></div>');
}
// 🔒 شاشة الكاشير: يشوف المبلغ ويكتب اسمه وكلمة المرور بنفسه. الأسامي بس بتتحفظ على الجهاز، وكلمة المرور لأ.
function crNames(s) { try { return (JSON.parse(localStorage.getItem('cr_names') || '{}')[s] || []); } catch (e) { return []; } }
function crNameAdd(s, n) {
  try { const m = JSON.parse(localStorage.getItem('cr_names') || '{}'); m[s] = [n].concat((m[s] || []).filter(x => x !== n)).slice(0, 8); localStorage.setItem('cr_names', JSON.stringify(m)); } catch (e) {}
}
function crCashier(warn, bad) {
  const f = crForm, ns = crNames(f.s);
  crBox('<h3>🔒 تأكيد الكاشير — ' + esc(sn(f.s)) + '</h3>' + (warn ? '<div class="crw">' + esc(warn) + '</div>' : '') +
    '<div class="crc">هيتحصّل منك</div><div class="crbigv num">' + crPub(f.v) + '</div><div class="crc">' + esc(f.method) + (f.ref && f.method !== 'كاش' ? ' #' + esc(f.ref) : '') + ' · بيستلمها <b>' + esc(me) + '</b></div>' +
    (ns.length ? '<div class="crnm">' + ns.map((n, i) => '<button type="button" class="btn ghost sm" onclick="crPickName(' + i + ')">' + esc(n) + '</button>').join('') + '</div>' : '') +
    '<label>اسم المستخدم بتاعك<input id="crU" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(f.cUser || '') + '"></label>' +
    '<label>كلمة المرور<input id="crP" type="password" autocomplete="off" onkeydown="if (event.key === \'Enter\') crCashierGo()"></label>' +
    '<div id="crE" class="crerr">' + esc(bad || '') + '</div>' +
    '<div class="crb2"><button class="btn green" onclick="crCashierGo()">✅ أأكد وأسجّل</button><button class="btn ghost" onclick="crFormDraw()">تعديل المبلغ</button></div>');
  setTimeout(() => { const e = document.getElementById(f.cUser ? 'crP' : 'crU'); if (e) e.focus(); }, 50);
}
function crPickName(i) { document.getElementById('crU').value = crNames(crForm.s)[i] || ''; document.getElementById('crP').focus(); }
function crCashierGo() {
  const n = document.getElementById('crU').value.trim(), p = document.getElementById('crP').value;
  if (!n || !p) { document.getElementById('crE').textContent = 'اكتب اسم المستخدم وكلمة المرور'; return; }
  crForm.cUser = n; crSend(p);
}
// 💸 شاشة الانتظار: الفلوس بتطير من الفرع للمخزن (شكل بس - بتقف لوحدها أول ما الشاشة تتغيّر)
const CR_STEPS = ['بيتأكد من بيانات الفرع…', 'الفلوس في السكة للمخزن…', 'بيسجّل الإيصال في المخزن الرئيسي…', 'ثواني ونخلص…'];
let crStepT = null;
function crWait(f) {
  const note = d => '<g class="crfly" style="animation-delay:' + d + 's"><rect x="-17" y="-10" width="34" height="20" rx="3" fill="#39B54A" stroke="#1A8A3E" stroke-width="1.5"/><circle r="6" fill="#E8F8EC"/></g>';
  crBox('<div class="crwt"><svg viewBox="0 0 400 172" width="100%" aria-hidden="true"><ellipse cx="200" cy="140" rx="190" ry="10" fill="#EEF2F7"/>' +
    '<path class="crdot" d="M300 92 Q200 -30 98 92" fill="none" stroke="#B7E4C2" stroke-width="3" stroke-dasharray="4 8"/>' +
    '<rect x="292" y="74" width="86" height="64" fill="#FFF1EA" stroke="#D9480F" stroke-width="2"/><rect x="302" y="96" width="30" height="24" fill="#BFE3FF" stroke="#D9480F"/><rect x="342" y="94" width="24" height="44" fill="#D9480F"/><circle cx="361" cy="117" r="2" fill="#fff"/>' +
    '<path d="M286 74 L292 56 H378 L384 74 Z" fill="#FB7A1E"/><path d="M302 74 L306 56 H320 L318 74 Z M334 74 L335 56 H349 L350 74 Z M366 74 L363 56 H376 L382 74 Z" fill="#fff"/>' +
    '<g class="crpop"><path d="M14 78 L64 46 L114 78 V138 H14 Z" fill="#DCE9FB" stroke="#0B3D6E" stroke-width="2"/><path d="M8 80 L64 43 L120 80" fill="none" stroke="#0B3D6E" stroke-width="6" stroke-linejoin="round"/><rect x="34" y="92" width="60" height="46" fill="#0B3D6E"/><path d="M34 101 H94 M34 110 H94" stroke="#5F8FC4" stroke-width="2"/><rect x="42" y="116" width="20" height="22" fill="#F0B35A" stroke="#A86A15"/><rect x="66" y="116" width="20" height="22" fill="#F0B35A" stroke="#A86A15"/></g>' +
    note(0) + note(-0.8) + '<g class="crfly" style="animation-delay:-1.6s"><circle r="10" fill="#FFC93C" stroke="#C98A00" stroke-width="1.5"/><circle r="5" fill="none" stroke="#C98A00"/></g>' +
    '<text x="330" y="165" text-anchor="middle">' + esc(sn(f.s)) + '</text><text x="64" y="165" text-anchor="middle">المخزن الرئيسي</text></svg>' +
    '<div class="crbigv num">' + crPub(f.v) + '</div><div id="crStepTxt" class="crc">' + CR_STEPS[0] + '</div><div class="crc" style="font-size:12.5px;color:var(--muted)">ما تقفلش الصفحة</div></div>');
  clearInterval(crStepT);
  let i = 0;
  crStepT = setInterval(() => {
    const e = document.getElementById('crStepTxt');
    if (!e || i >= CR_STEPS.length - 1) return clearInterval(crStepT);
    e.textContent = CR_STEPS[++i];
  }, 2600);
}
async function crSend(pass) {
  if (crBusy) return;
  crBusy = true;
  const f = crForm, body = { store: f.s, amount: f.v, method: f.method, ref: f.method === 'كاش' ? '' : f.ref, note: f.note, clientId: f.cid, sure: !!f.sure };
  if (!CR.auto) { body.cUser = f.cUser || ''; body.cPass = pass || ''; }
  crWait(f);
  let j = null, err = '';
  // نفس الكود بيتبعت تاني لو النت فصل: السيرفر بيرجّع نفس العملية وما بيسجّلش مرتين
  for (let k = 0; k < 2 && !j; k++) {
    try { j = await api('crSave', body); }
    catch (e) { err = msg(e); if (!/النت فصل/.test(err)) break; if (!k) await new Promise(r => setTimeout(r, 4000)); }
  }
  body.cPass = pass = '';
  crBusy = false;
  if (!j) {
    const net = /النت فصل/.test(err);
    crBox('<h3>' + (net ? '⚠️ النت فصل' : '✗ ما اتسجلش') + '</h3><div class="crw">' + esc(net ? 'مش عارفين الإيصال اتسجل ولا لأ. لما النت يرجع دوس «حاول تاني» من هنا — مش هيتسجل مرتين.' : err) + '</div>' +
      '<div class="crb2">' + (net ? '<button class="btn green" onclick="crSend()">حاول تاني</button>' : '<button class="btn" onclick="crForm.cid=crUid();crFormDraw()">رجوع للتعديل</button>') + '<button class="btn ghost" onclick="closeModal();crLoad()">قفل</button></div>');
    return;
  }
  if (j.need) { CR.auto = false; return crCashier('الكاشير لازم يأكد بكلمة المرور علشان الإيصال يتسجل'); } // ما اتسجلش لسه
  if (j.bad) return crCashier('', '✗ ' + j.bad);
  if (j.twin) { f.sure = true; return crStep('فيه ' + crPub(j.twin.amount) + ' اتسجلت من نفس الفرع الساعة ' + crTime(j.twin) + ' (' + j.twin.by + '). لو ده تحصيل تاني غيرها كمّل، ولو هي نفسها اقفل.'); }
  if (!CR.auto && f.cUser) crNameAdd(f.s, f.cUser);
  crGot(j.rec);
}
// رد السيرفر: نحدّث المديونية والقايمة ونعرض الإيصال
function crGot(o) {
  if (o.st === 'تم' && o.after !== null && colDebts) { colDebts[o.store] = o.after; }
  crLoad(CR ? CR.today : '');
  if (o.st === 'تم') return crViewObj(o, true);
  crBox('<h3>' + (crWaiting(o) ? '⚠️ لسه مش مؤكد' : '✗ ما اتسجلش') + '</h3><div class="crw">' + (crWaiting(o) ? 'المخزن ما ردّش بتأكيد. ما تسجّلهوش تاني: استنى دقيقتين ودوس «اتأكد» من قايمة التحصيلات.' : esc(o.err || 'حاول تاني')) + '</div><div class="crb2"><button class="btn" onclick="closeModal()">تمام</button></div>');
}
function crView(i) { const o = CR.list[i]; if (o) crViewObj(o); }
function crNo(o) { return String(o.sn || o.no || o.id); }
function crLines(o) {
  return [['الفرع', sn(o.store)], ['المبلغ', crPub(o.amount)], ['الطريقة', o.method + (o.ref ? ' #' + o.ref : '')], ['التاريخ', o.day + ' ' + crTime(o)], ['سجّلها', o.by], ['أكدها', o.conf ? o.conf + (o.auto ? ' (تلقائي)' : '') : ''],
    ['رقم الإيصال', crNo(o)], [o.after < 0 ? 'رصيد الفرع عند المخزن' : 'المديونية بعد التحصيل', o.after === null ? '' : money(Math.abs(o.after)) + ' ج'], ['ملاحظة', o.note]].filter(x => x[1]);
}
function crViewObj(o, fresh) {
  crShow = o;
  crBox('<h3>' + (fresh ? '✅ التحصيل اتسجل' : '🧾 إيصال تحصيل') + '</h3>' + (o.err ? '<div class="crw">⚠️ ' + esc(o.err) + '</div>' : '') +
    crLines(o).map(x => '<div class="rw"><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>').join('') +
    '<div class="crb2"><button class="btn green" onclick="crWa()">واتساب</button><button class="btn soft" onclick="crPrint()">🖨️ اطبع</button><button class="btn ghost" onclick="closeModal()">تمام</button></div>');
}
// من غير فاصلة الآلاف: الواتساب بيقلب ترتيب الرقم اللي فيه فاصلة جوه الكلام العربي
function crWa() { window.open('https://wa.me/?text=' + encodeURIComponent('إيصال استلام\n' + crLines(crShow).map(x => x[0] + ': ' + String(x[1]).replace(/(\d),(?=\d{3})/g, '$1')).join('\n')), '_blank'); }
function crPrint() { doPrint('<table><tbody>' + crLines(crShow).map(x => '<tr><td>' + x[0] + '</td><td><b>' + esc(x[1]) + '</b></td></tr>').join('') + '</tbody></table>', 'إيصال استلام من عميل'); }

async function crCheck(i) {
  const o = CR.list[i]; if (!o || crBusy) return;
  crBusy = true; toast('بيدوّر على الإيصال في المخزن الرئيسي…');
  try { const j = await api('crCheck', { id: o.id }); toast(j.rec.st === 'تم' ? 'الإيصال متسجل ✓' : 'الإيصال ما اتسجلش - تقدر تسجّله من جديد'); if (j.rec.st === 'تم' && j.rec.after !== null && colDebts) colDebts[o.store] = j.rec.after; }
  catch (e) { toast(msg(e)); }
  crBusy = false; crLoad();
}
// ---------- ⚙️ مين لازم الكاشير يأكد معاه، ومين تأكيده تلقائي ----------
let crUsers = [];
async function crConf() {
  crBox('<div class="crc" style="padding:26px 0">بيحمّل…</div>');
  try { crUsers = (await api('crConf')).users || []; crConfDraw(); }
  catch (e) { crBox('<h3>⚙️ تأكيد التحصيل</h3><div class="crw">' + esc(msg(e)) + '</div><div class="crb2"><button class="btn" onclick="closeModal()">تمام</button></div>'); }
}
function crConfDraw() {
  crBox('<h3>⚙️ تأكيد التحصيل</h3><div class="crm" style="line-height:1.8">🔒 الكاشير: لازم يكتب اسمه وكلمة المرور مع كل تحصيل.<br>⚡ تلقائي: بيتأكد بأكونت الفرع اللي في «ربط برامج البيع»، من غير ما الفرع يوافق بنفسه.</div>' +
    crUsers.map((x, i) => '<div class="crr"><div class="crcu"><div><b>' + esc(x.name) + '</b> <span class="crm">' + esc(x.role) + (x.me ? ' · إنت' : '') + '</span>' +
      (x.auto && x.by ? '<div class="crm">فتحه ' + esc(x.by) + '</div>' : '') + (x.lock ? '<div class="crm">المدير بس اللي يغيّره</div>' : '') + (typeof cmBioRow === 'function' ? cmBioRow(x) : '') + '</div>' +
      '<div class="crsw"><button class="btn sm ' + (x.auto ? 'ghost' : 'green') + '"' + (x.lock ? ' disabled' : '') + ' onclick="crConfSet(' + i + ',false)">🔒 الكاشير</button><button class="btn sm ' + (x.auto ? '' : 'ghost') + '"' + (x.lock ? ' disabled' : '') + ' onclick="crConfSet(' + i + ',true)">⚡ تلقائي</button></div></div></div>').join('') +
    '<div class="crb2"><button class="btn ghost" onclick="closeModal()">قفل</button></div>');
}
async function crConfSet(i, on) {
  const x = crUsers[i]; if (!x || x.auto === on || crBusy) return;
  if (on && !confirm('«' + x.name + '» هيقدر يسجّل تحصيل من غير ما الكاشير يكتب كلمة المرور.\nتأكيد؟')) return;
  crBusy = true;
  try { crUsers = (await api('crConfSet', { email: x.email, on })).users || []; toast('اتحفظ ✓'); crConfDraw(); crLoad(); } catch (e) { toast(msg(e)); }
  crBusy = false;
}
if (typeof colReady !== 'undefined' && colReady) crLoad();
