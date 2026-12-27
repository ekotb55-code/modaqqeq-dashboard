// ===== 📊 «بداية 90%» (27/12/2026) — تاب «التحصيل اليومي» في الداش بورد (مش عند المحصّل) =====
// كل فرع من يوم بدايته هو: صافي المبيعات لحد اليوم اللي قبل اليوم المختار، والمفروض (نسبة الفرع)، واللي اتحصّل فعلي لحد اليوم المختار، والباقي.
// السيرفر: Collect90.gs (c90Get / c90Set). بيستخدم حاجات index.html: api / toast / esc / money / num / sn / msg / colPct / colShown / clDayHead / clWrapInit / clFit / logoBuf / dl / doPrint
let C90 = null, c90On = false, c90Busy = false, c90N = 0;
function c90Off() { c90On = false; c90N++; c90Busy = false; c90Btn(); }
function c90Btn() { const b = document.getElementById('c90Btn'); if (b) { b.classList.toggle('on', c90On); b.disabled = c90Busy; } }
async function c90Load(fresh) {
  if (!colReady) return colInit();
  if (colBusy) return toast('استنى لما السحب اللي شغال يخلص');
  if (c90Busy) return;
  const dd = clTo || clFrom || clToday, n = ++c90N; // من غير اختيار = النهارده. لو مختار فترة = آخر يوم فيها
  c90On = true; c90Busy = true; c90Btn();
  $('clStats').innerHTML = '';
  $('clList').innerHTML = '<div class="empty">⏳ بيحسب كل فرع من يوم بدايته، وبيجيب اللي اتحصّل من المخزن الرئيسي… (ممكن ياخد نص دقيقة)</div>';
  try {
    const j = await api('c90Get', { day: dd, fresh: fresh === true });
    if (n !== c90N) return;
    C90 = j; c90Busy = false; c90Btn(); c90Draw();
  } catch (e) {
    if (n !== c90N) return;
    C90 = null; c90Busy = false; c90Btn();
    $('clList').innerHTML = '<div class="empty">⚠️ ' + esc(/لسه مش شغالة|action/.test(msg(e)) ? '«بداية 90%» لسه مش مفعّلة على السيرفر' : msg(e)) + '<br><br><button class="btn soft" onclick="c90Load()">حاول تاني</button></div>';
  }
}
// صفوف الفروع الظاهرة (البحث) بترتيب الشاشة: اللي بدأ الأول، وبعده اللي لسه
function c90Rows() {
  const by = {}; C90.rows.forEach(r => { by[r.store] = r; });
  const a = colShown().filter(s => by[s]).map(s => {
    const r = by[s], on = typeof r.net === 'number', pct = colPct(s), exp = on ? Math.round(r.net * pct) / 100 : 0;
    return { s, on, from: r.from, net: r.net, days: r.days, miss: r.miss || [], pct, exp, paid: on ? r.paid : null, oth: r.oth || 0, err: r.err || '', left: on && r.paid !== null ? Math.round((exp - r.paid) * 100) / 100 : null };
  });
  return a.filter(x => x.on).concat(a.filter(x => !x.on));
}
function c90Tot(list) {
  const t = { net: 0, exp: 0, paid: 0, left: 0, n: 0, bad: 0 };
  list.forEach(x => { if (!x.on) return; t.n++; t.net += x.net; t.exp += x.exp; if (x.paid === null) t.bad++; else { t.paid += x.paid; t.left += x.left; } });
  return t;
}
function c90Per(x) { return clDayHead(x.from) + ' ← ' + clDayHead(C90.to); }
function c90LeftTxt(v) { return v === null ? '—' : v < -1 ? 'زيادة ' + money(-v) : v < 1 ? 'خلص' : money(v); }
function c90LeftHtml(v) { return '<b class="num" style="color:' + (v === null ? 'var(--muted)' : v < 1 ? 'var(--green)' : 'var(--red)') + '">' + (v !== null && v < 1 ? '✅ ' : '') + c90LeftTxt(v) + '</b>'; }
function c90Wait(x) { return x.from ? 'لسه ما بدأش — أول يوم مبيعات ' + clDayHead(x.from) : 'مالوش تاريخ بداية'; }
function c90Title() { return 'بداية 90% — المبيعات لحد ' + C90.to + '، والتحصيل لحد ' + C90.day; }
function c90Draw() {
  if (!C90) return;
  colFilterInfo();
  const list = c90Rows(), T = c90Tot(list), ed = myRole === 'مدير' || !myPerm || myPerm.col > 1, w = new Date(C90.at), hh = w.getHours();
  const ow = document.querySelector('#clList .cltw'), keep = ow ? [ow.scrollLeft, ow.scrollTop] : null;
  let h = '<div class="c90h"><div><b>📊 بداية 90%</b> — كل فرع من يوم بدايته: المبيعات لحد <b>' + clDayHead(C90.to) + '</b>، والتحصيل لحد <b>' + clDayHead(C90.day) + '</b>' +
    '<small>«اتحصّل فعلي» من كشف حساب الفرع في المخزن الرئيسي (الخصومات والإشعارات مش محسوبة) · لحد الساعة ' + (hh % 12 || 12) + ':' + String(w.getMinutes()).padStart(2, '0') + (hh < 12 ? ' ص' : ' م') + '</small></div>' +
    '<button class="btn soft sm" onclick="c90Load(true)">🔄 حدّث</button><button class="btn ghost sm" onclick="c90Close()">✕ رجوع</button></div>' +
    '<div class="cltw"><table class="tbl cltbl"><thead><tr><th>الفرع</th><th>بداية 90%</th><th>صافي المبيعات</th><th>المفروض (90%)</th><th>اتحصّل فعلي</th><th>الباقي</th></tr></thead><tbody>';
  list.forEach(x => {
    const i = colStores.indexOf(x.s), dt = ed ? '<input type="date" class="c90d" value="' + esc(x.from) + '" onchange="c90SetDate(' + i + ', this)">' : (x.from ? '<span class="num">' + esc(x.from) + '</span>' : '—');
    h += '<tr' + (x.on ? '' : ' class="c90w"') + '><td><b>' + esc(sn(x.s)) + '</b></td><td>' + dt + (x.on ? '<div class="c90s">من ' + clDayHead(x.from) + ' · ' + x.days + ' يوم</div>' : '') + '</td>';
    if (!x.on) { h += '<td colspan="4" style="color:var(--muted)">⏳ ' + c90Wait(x) + '</td></tr>'; return; }
    h += '<td class="num"><b>' + money(x.net) + '</b>' + (x.miss.length ? '<div class="c90s" style="color:var(--red)">⚠️ ناقص مبيعات ' + x.miss.map(clDayHead).join('، ') + '</div>' : '') + '</td>' +
      '<td class="num"><b>' + money(x.exp) + '</b>' + (x.pct !== 90 ? '<div class="c90s">نسبته ' + num(x.pct) + '%</div>' : '') + '</td>' +
      '<td class="num">' + (x.paid === null ? '<span style="color:var(--red)">✗ ' + esc(x.err) + '</span>' : '<b>' + money(x.paid) + '</b>') + '</td><td>' + c90LeftHtml(x.left) + '</td></tr>';
  });
  if (T.n) h += '<tr class="cltot"><td><b>الإجمالي (' + T.n + ' فرع)</b></td><td></td><td class="num"><b>' + money(T.net) + '</b></td><td class="num"><b>' + money(T.exp) + '</b></td><td class="num"><b>' + money(T.paid) + '</b>' + (T.bad ? '<div class="c90s" style="color:var(--red)">ناقص ' + T.bad + ' فرع</div>' : '') + '</td><td class="num"><b>' + money(T.left) + '</b></td></tr>';
  if (!list.length) h += '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:18px">🔍 مفيش فرع بالاسم ده</td></tr>';
  $('clList').innerHTML = h + '</tbody></table></div>';
  const nw = document.querySelector('#clList .cltw'); clWrapInit(nw);
  if (keep) { nw.scrollLeft = keep[0]; nw.scrollTop = keep[1]; }
  clFit();
  $('clStats').innerHTML = [['صافي المبيعات', money(T.net) + ' ج'], ['المفروض (90%)', money(T.exp) + ' ج'], ['اتحصّل فعلي', money(T.paid) + ' ج'], ['الباقي', money(T.left) + ' ج']]
    .map(x => '<div class="stat"><div class="l">' + x[0] + '</div><div class="v num" style="font-size:' + (x[1].length > 13 ? '20px' : '24px') + '">' + esc(x[1]) + '</div></div>').join('');
}
function c90Close() {
  c90Off();
  if (colRng && colDaysSel.length) return colDraw();
  $('clStats').innerHTML = '';
  $('clList').innerHTML = '<div class="empty">📅 اختار يوم من النتيجة (أو يوم البداية وبعده يوم النهاية) ودوس «عرض»</div>';
}
async function c90SetDate(i, el) {
  const s = colStores[i], old = ((C90.rows.find(r => r.store === s) || {}).from) || '', v = el.value;
  if (v === old) return;
  if (v && !/^20\d\d-/.test(v)) return; // لسه بيكتب السنة
  if (!confirm(v ? 'تخلّي بداية 90% لفرع ' + sn(s) + ' يوم ' + v + '؟' : 'تمسح تاريخ بداية ' + sn(s) + '؟')) { el.value = old; return; }
  el.disabled = true;
  try { await api('c90Set', { store: s, from: v }); toast('اتحفظ تاريخ ' + sn(s) + ' ✓'); if (c90On) c90Load(); }
  catch (e) { el.disabled = false; el.value = old; toast(msg(e)); }
}
const C90_HEAD = ['الفرع', 'بداية 90%', 'الفترة', 'صافي المبيعات', 'النسبة %', 'المفروض', 'اتحصّل فعلي', 'الباقي', 'ملاحظة'];
function c90Note(x) { return !x.on ? c90Wait(x) : [x.miss.length ? 'ناقص مبيعات ' + x.miss.map(clDayHead).join('، ') : '', x.err].filter(Boolean).join(' · '); }
async function c90Xlsx() {
  if (typeof ExcelJS === 'undefined') return toast('مكتبة الإكسل لسه بتتحمّل - استنى ثواني');
  if (!C90 || c90Busy) return toast('استنى لما التقرير يخلص');
  const list = c90Rows(), T = c90Tot(list), wb = new ExcelJS.Workbook(), buf = await logoBuf(), ws = wb.addWorksheet('بداية 90%'), F = (o) => Object.assign({ name: 'Arial', size: 10 }, o);
  ws.views = [{ rightToLeft: true, state: 'frozen', ySplit: 4 }];
  if (buf) { try { ws.addImage(wb.addImage({ buffer: buf.slice(0), extension: 'png' }), { tl: { col: 0, row: 0 }, ext: { width: 168, height: 56 } }); } catch (e) {} }
  ws.getRow(1).height = 44;
  ws.mergeCells('A2:I2'); ws.getCell('A2').value = 'تقرير بداية 90%' + colQTag(); ws.getCell('A2').font = F({ size: 14, bold: true, color: { argb: 'FF1E7BC8' } });
  ws.mergeCells('A3:I3'); ws.getCell('A3').value = 'المبيعات لحد ' + C90.to + ' — التحصيل لحد ' + C90.day; ws.getCell('A3').font = F({});
  ['A2', 'A3'].forEach(c => { ws.getCell(c).alignment = { horizontal: 'center' }; });
  const hr = ws.getRow(4); hr.height = 28;
  C90_HEAD.forEach((c, i) => { const x = hr.getCell(i + 1); x.value = c; x.font = F({ size: 11, bold: true, color: { argb: 'FFFFFFFF' } }); x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E7BC8' } }; x.alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getColumn(i + 1).width = [24, 14, 16, 17, 10, 17, 17, 17, 34][i]; });
  const add = (line, bold) => ws.addRow(line).eachCell((c, n) => { c.font = F({ bold: !!bold }); c.alignment = { horizontal: n === 1 || n === 9 ? 'right' : 'center' }; if (typeof c.value === 'number') c.numFmt = n === 5 ? '0.##' : '#,##0.00'; });
  const r2 = v => Number(v.toFixed(2)), nn = v => v === null ? '' : r2(v);
  list.forEach(x => add(x.on ? [sn(x.s), x.from, c90Per(x), r2(x.net), x.pct, r2(x.exp), nn(x.paid), nn(x.left), c90Note(x)] : [sn(x.s), x.from, '', '', '', '', '', '', c90Note(x)]));
  add(['الإجمالي (' + T.n + ' فرع)', '', '', r2(T.net), '', r2(T.exp), r2(T.paid), r2(T.left), T.bad ? 'ناقص تحصيل ' + T.bad + ' فرع' : ''], true);
  try { dl(new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'بداية 90 - لحد ' + C90.day + '.xlsx'); }
  catch (e) { toast(msg(e)); }
}
function c90Print() {
  if (!C90 || c90Busy) return toast('استنى لما التقرير يخلص');
  const list = c90Rows(), T = c90Tot(list), td = a => '<tr>' + a.map(v => '<td>' + v + '</td>').join('') + '</tr>', b = v => '<b>' + v + '</b>';
  doPrint('<div>المبيعات لحد ' + esc(C90.to) + ' — التحصيل لحد ' + esc(C90.day) + esc(colQTag()) + '</div><br><table><thead><tr><th>الفرع</th><th>بداية 90%</th><th>صافي المبيعات</th><th>المفروض (90%)</th><th>اتحصّل فعلي</th><th>الباقي</th></tr></thead><tbody>' +
    list.map(x => x.on ? td([esc(sn(x.s)), esc(x.from) + (x.pct !== 90 ? ' (' + num(x.pct) + '%)' : ''), money(x.net) + (x.miss.length ? '<br><small>' + esc(c90Note(x)) + '</small>' : ''), money(x.exp), x.paid === null ? esc(x.err) : money(x.paid), c90LeftTxt(x.left)])
      : '<tr><td>' + esc(sn(x.s)) + '</td><td>' + esc(x.from || '—') + '</td><td colspan="4">' + c90Wait(x) + '</td></tr>').join('') +
    td(['الإجمالي (' + T.n + ' فرع)', '', money(T.net), money(T.exp), money(T.paid) + (T.bad ? ' (ناقص ' + T.bad + ' فرع)' : ''), money(T.left)].map(b)) + '</tbody></table>', 'تقرير بداية 90% - أبو سمرة');
}
