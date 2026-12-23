// ===== 💰 زرار «تحصيل» (24/12/2026): إيصال استلام من عميل (سند قبض) في المخزن الرئيسي =====
// المحصّل: كاش بس. المدير: كاش / إنستاباي / تحويل. السيرفر: CollectReceipt.gs (crList / crSave / crCheck / crCancel).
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
  try {
    const j = await api('crList', { from: crDay, to: crDay });
    if (n !== crLoadN) return;
    CR = j; crDay = j.from; crDraw();
    if (colRng && colDaysSel.length) colDraw();
  } catch (e) {
    if (n !== crLoadN) return;
    if (/لسه مش شغالة/.test(msg(e))) { box.innerHTML = ''; return; } // السيرفر من غير الزرار
    box.innerHTML = '<div class="cldebt bad"><span>⚠️ التحصيلات ما اتحمّلتش: ' + esc(msg(e)) + '</span><button class="btn soft" onclick="crLoad()">حاول تاني</button></div>';
  }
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
function crCell(s, card) {
  if (!CR) return '';
  const t = crSum(s), i = crAll().indexOf(s);
  const btn = crOpen(s) ? '<button class="btn green' + (card ? ' crbig' : ' sm') + '" onclick="crStart(' + i + ')">💰 تحصيل</button>' : '';
  const sum = t.n ? '<div class="crsum">✅ ' + crDayName() + ': ' + crSumTxt(t) + '</div>' : '';
  return card ? sum + btn : (sum + btn) || '<span style="color:var(--muted)">—</span>';
}

function crDraw() {
  const l = CR.list || [], t = crSum(), wait = l.filter(crWaiting);
  let h = '<div class="crp"><div class="crh"><b>💰 التحصيلات ' + crDayName() + '</b><span class="crt">' + (t.n ? t.n + ' إيصال · ' + crSumTxt(t) : 'لسه مفيش') + '</span>' +
    '<span style="flex:1"></span><input type="date" value="' + esc(crDay) + '" max="' + esc(CR.today) + '" onchange="if (this.value) crLoad(this.value)">' +
    '<button class="btn soft sm" onclick="crLoad()">🔄 تحديث</button></div>';
  if (wait.length) h += '<div class="crw">⚠️ فيه ' + wait.length + ' عملية لسه مش مؤكدة — دوس «اتأكد» قبل ما تسجّل تاني لنفس الفرع</div>';
  (CR.extra || []).forEach(s => { h += '<div class="crr"><div class="rw" style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>' + esc(sn(s)) + '</b><button class="btn green sm" onclick="crStart(' + crAll().indexOf(s) + ')">💰 تحصيل</button></div><div class="crm">المديونية: ' + crDebtTxt(crDebtOf(s)) + '</div></div>'; });
  h += l.map(o => {
    const i = l.indexOf(o), bad = o.st === 'ما اتسجلش' || o.st === 'اتلغى';
    return '<div class="crr' + (bad ? ' off' : crWaiting(o) ? ' wait' : '') + '"><div><b>' + esc(sn(o.store)) + '</b> <span class="num">' + crPub(o.amount) + '</span></div>' +
      '<div class="crm">' + esc(o.method) + (o.ref ? ' #' + esc(o.ref) : '') + ' · ' + esc(o.by) + ' · ' + (o.day === crDay ? '' : esc(o.day) + ' ') + crTime(o) +
      (o.no ? ' · إيصال ' + esc(o.no) : '') + (o.note ? ' · ' + esc(o.note) : '') + '</div>' +
      (o.st !== 'تم' ? '<div class="crs">' + esc(o.st) + (o.err ? ': ' + esc(o.err) : '') + '</div>' : o.err ? '<div class="crs">⚠️ ' + esc(o.err) + '</div>' : '') +
      '<div class="crb">' + (o.st === 'تم' ? '<button class="btn soft sm" onclick="crView(' + i + ')">🧾 الإيصال</button>' : '') +
      (crWaiting(o) && (CR.methods || []).length ? '<button class="btn sm" onclick="crCheck(' + i + ')">🔎 اتأكد</button>' : '') +
      (o.st === 'تم' && CR.admin ? '<button class="btn ghost sm" onclick="crCancel(' + i + ')">إلغاء</button>' : '') + '</div></div>';
  }).join('') + '</div>';
  document.getElementById('crBox').innerHTML = h;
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
  f.v = v; crConfirm('');
}
function crConfirm(warn) {
  const f = crForm, d = crDebtOf(f.s);
  crBox('<h3>راجع قبل التسجيل</h3>' + (warn ? '<div class="crw">' + esc(warn) + '</div>' : '') +
    '<div class="crbigv num">' + crPub(f.v) + '</div><div class="crc">' + esc(f.method) + (f.ref && f.method !== 'كاش' ? ' #' + esc(f.ref) : '') + ' من <b>' + esc(sn(f.s)) + '</b></div>' +
    crDebtRow('المديونية قبل', d) + crDebtRow('المديونية بعد', d === null ? null : d - f.v) +
    '<div class="crc" style="font-size:12.5px;color:var(--muted)">هيتعمل إيصال استلام من عميل في المخزن الرئيسي، ومش هيتعدّل بعد التسجيل</div>' +
    '<div class="crb2"><button class="btn green" onclick="crSend(' + (warn ? 'true' : 'false') + ')">✅ سجّل التحصيل</button><button class="btn ghost" onclick="crFormDraw()">تعديل</button></div>');
}
async function crSend(sure) {
  if (crBusy) return;
  crBusy = true;
  const f = crForm, body = { store: f.s, amount: f.v, method: f.method, ref: f.method === 'كاش' ? '' : f.ref, note: f.note, clientId: f.cid, sure: !!sure };
  crBox('<div class="crc" style="padding:26px 0">⏳ بيسجّل الإيصال في المخزن الرئيسي…<br><small>ما تقفلش الصفحة</small></div>');
  let j = null, err = '';
  // نفس الكود بيتبعت تاني لو النت فصل: السيرفر بيرجّع نفس العملية وما بيسجّلش مرتين
  for (let k = 0; k < 2 && !j; k++) {
    try { j = await api('crSave', body); }
    catch (e) { err = msg(e); if (!/النت فصل/.test(err)) break; if (!k) await new Promise(r => setTimeout(r, 4000)); }
  }
  crBusy = false;
  if (!j) {
    const net = /النت فصل/.test(err);
    crBox('<h3>' + (net ? '⚠️ النت فصل' : '✗ ما اتسجلش') + '</h3><div class="crw">' + esc(net ? 'مش عارفين الإيصال اتسجل ولا لأ. لما النت يرجع دوس «حاول تاني» من هنا — مش هيتسجل مرتين.' : err) + '</div>' +
      '<div class="crb2">' + (net ? '<button class="btn green" onclick="crSend(' + !!sure + ')">حاول تاني</button>' : '<button class="btn" onclick="crForm.cid=crUid();crFormDraw()">رجوع للتعديل</button>') + '<button class="btn ghost" onclick="closeModal();crLoad()">قفل</button></div>');
    return;
  }
  if (j.twin) return crConfirm('فيه ' + crPub(j.twin.amount) + ' اتسجلت من نفس الفرع الساعة ' + crTime(j.twin) + ' (' + j.twin.by + '). لو ده تحصيل تاني غيرها دوس «سجّل».');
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
function crLines(o) {
  return [['الفرع', sn(o.store)], ['المبلغ', crPub(o.amount)], ['الطريقة', o.method + (o.ref ? ' #' + o.ref : '')], ['التاريخ', o.day + ' ' + crTime(o)], ['استلمها', o.by],
    ['رقم الإيصال', o.no || o.id], ['المديونية بعد التحصيل', o.after === null ? '' : money(Math.abs(o.after)) + (o.after < 0 ? ' (ليه رصيد)' : '')], ['ملاحظة', o.note]].filter(x => x[1]);
}
function crViewObj(o, fresh) {
  crShow = o;
  crBox('<h3>' + (fresh ? '✅ التحصيل اتسجل' : '🧾 إيصال تحصيل') + '</h3>' + (o.err ? '<div class="crw">⚠️ ' + esc(o.err) + '</div>' : '') +
    crLines(o).map(x => '<div class="rw"><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>').join('') +
    '<div class="crb2"><button class="btn green" onclick="crWa()">واتساب</button><button class="btn soft" onclick="crPrint()">🖨️ اطبع</button><button class="btn ghost" onclick="closeModal()">تمام</button></div>');
}
function crWa() { window.open('https://wa.me/?text=' + encodeURIComponent('إيصال استلام\n' + crLines(crShow).map(x => x[0] + ': ' + x[1]).join('\n')), '_blank'); }
function crPrint() { doPrint('<table><tbody>' + crLines(crShow).map(x => '<tr><td>' + x[0] + '</td><td><b>' + esc(x[1]) + '</b></td></tr>').join('') + '</tbody></table>', 'إيصال استلام من عميل'); }

async function crCheck(i) {
  const o = CR.list[i]; if (!o || crBusy) return;
  crBusy = true; toast('بيدوّر على الإيصال في المخزن الرئيسي…');
  try { const j = await api('crCheck', { id: o.id }); toast(j.rec.st === 'تم' ? 'الإيصال متسجل ✓' : 'الإيصال ما اتسجلش - تقدر تسجّله من جديد'); if (j.rec.st === 'تم' && j.rec.after !== null && colDebts) colDebts[o.store] = j.rec.after; }
  catch (e) { toast(msg(e)); }
  crBusy = false; crLoad();
}
async function crCancel(i) {
  const o = CR.list[i]; if (!o || crBusy) return;
  if (!confirm('امسح السند ' + (o.no ? 'رقم ' + o.no : '') + ' من المخزن الرئيسي الأول.\nمسحته خلاص؟')) return;
  crBusy = true;
  try { await api('crCancel', { id: o.id }); toast('اتلغى ✓'); colDebtLoad(true); } catch (e) { toast(msg(e)); }
  crBusy = false; crLoad();
}
if (typeof colReady !== 'undefined' && colReady) crLoad();
