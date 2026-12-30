// ===== 💰 «الحسابات» في داش بورد الدعم (30/12/2026): العملاء والخدمات والدفعات وفواتير الشهر =====
// السيرفر: Accounts.gs (كل الحسبة والمنع هناك). الشاشة دي بتعرض وتبعت بس. الزرار بيظهر للي ليه صلاحية.
let acc = null, accV = { tab: 'cli', cid: '', sub: 'mov', q: '', month: '' }, accBusy = false;
const ACC_MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const accMon = m => m ? ACC_MON[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4) : '';
const accDay = d => d ? (+d.slice(8, 10)) + '/' + (+d.slice(5, 7)) + '/' + d.slice(0, 4) : '';
const accM = v => Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const accP = v => '<span class="acnum">' + (v < 0 ? '−' : '') + accM(Math.abs(v)) + '</span>';
const accCli = id => acc.clients.find(c => c.id === id);
const accBrn = id => acc.branches.find(b => b.id === id);
const accOpt = (l, s) => l.map(x => { const v = Array.isArray(x) ? x[0] : x, t = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (v === s ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('');
const accRid = () => { const a = new Uint8Array(8); crypto.getRandomValues(a); return Array.from(a, x => ('0' + x.toString(16)).slice(-2)).join(''); };

document.head.insertAdjacentHTML('beforeend', '<style id="accCss">' +
  '.acnum{direction:ltr;unicode-bidi:isolate;font-variant-numeric:tabular-nums;white-space:nowrap}' +
  '#pageAcc h2{margin:0;color:var(--navy);font-size:21px}.acbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:14px}.acbar .sp{flex:1}' +
  '.actabs{display:flex;gap:4px;border-bottom:2px solid var(--line);margin-bottom:14px;overflow-x:auto}.actabs button{background:none;border-radius:0;color:var(--muted);padding:9px 14px;white-space:nowrap;border-bottom:3px solid transparent;margin-bottom:-2px}.actabs button.on{color:var(--blue-2);border-color:var(--blue)}' +
  '.accards{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:16px}.accards div{border-radius:16px;padding:12px 16px;color:#fff;background:var(--navy)}.accards div:nth-child(2){background:#1A8A3E}.accards div:nth-child(3){background:var(--blue)}.accards div:nth-child(4){background:#7A5A00}.accards small{display:block;font-weight:600;opacity:.95}.accards b{font-size:24px;line-height:1.5}' +
  '.acrow{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1.3fr) minmax(110px,1fr) auto;gap:10px;align-items:center;padding:12px 6px;border-bottom:1px solid var(--line)}.acrow.go{cursor:pointer}.acrow.go:hover{background:var(--sky)}.acrow b{color:var(--navy)}.acrow small{color:var(--muted);display:block}.acrow .r{font-weight:800;font-size:17px}' +
  '.acdue{color:#B3261E}.acok{color:#1A7A38}.acchip{display:inline-block;border-radius:999px;padding:1px 10px;font-size:12px;font-weight:700;background:var(--sky);color:var(--blue-2)}.acchip.off{background:#ECEFF3;color:#56616E}.acchip.inv{background:#E3F4E8;color:#1A7A38}.acchip.arr{background:#FFF0D6;color:#7A4B00}' +
  '.acwrap{overflow-x:auto}.actbl{width:100%;border-collapse:collapse;font-size:14px}.actbl th{text-align:start;color:var(--muted);font-size:12.5px;padding:7px 8px;border-bottom:2px solid var(--line);white-space:nowrap}.actbl td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top}.actbl tr.x td{color:#8A95A1;text-decoration:line-through}.actbl tr.x td:last-child{text-decoration:none}.actbl small{color:var(--muted);display:block}.actbl button,.acsm{padding:4px 11px!important;font-size:13px!important}' +
  '.acwarn{background:#FFF6E0;color:#6B4600;border-radius:12px;padding:9px 13px;margin-bottom:10px;font-weight:600;font-size:14px}.acbig{font-size:26px;font-weight:800}' +
  '.acf label{display:block;font-size:13px;font-weight:700;color:var(--navy);margin:10px 0 3px}.acf .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.acf textarea{width:100%;border:1.5px solid var(--line);border-radius:12px;padding:9px 11px;font:inherit}.acf label.ln{display:flex;gap:8px;align-items:center;font-size:15px}.acf input[type=checkbox],.acf input[type=radio]{width:19px;height:19px;flex:none}.acf .end{display:flex;gap:8px;margin-top:16px}.acf .hint{color:var(--muted);font-size:13px;margin-top:4px}.acx{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) auto;gap:6px;margin-top:6px}.acprc{display:grid;grid-template-columns:minmax(0,1fr) 170px;gap:10px;align-items:center;padding:8px 6px;border-bottom:1px solid var(--line);max-width:560px;font-weight:700;color:var(--navy)}.acpk{position:relative}.acpkl{position:absolute;top:calc(100% + 4px);inset-inline:0;max-height:260px;overflow-y:auto;background:#fff;border:1.5px solid var(--blue);border-radius:12px;box-shadow:0 12px 30px rgba(11,61,110,.22);z-index:5;padding:4px}.acpkl div{padding:9px 12px;border-radius:8px;cursor:pointer}.acpkl div:hover{background:var(--bg)}.acpkl div.on{background:var(--sky);color:var(--blue-2);font-weight:700}.acpkl p{margin:0;padding:10px 12px;color:var(--muted)}.acpick{max-height:210px;overflow:auto;border:1.5px solid var(--line);border-radius:12px;padding:4px 10px}' +
  '#dlg .box:has(.acinvdlg){width:min(880px,100%);max-height:94vh}.acpaper{border:1px solid var(--line);overflow-x:auto;margin:10px 0;background:#fff}' +
  '@media(max-width:700px){.accards{grid-template-columns:1fr 1fr}.accards b{font-size:20px}.acrow.go>span{display:none}.acrow{grid-template-columns:minmax(0,1fr) auto}.acrow .c2{grid-column:1}.acrow .c4{grid-column:1/-1}#pageAcc .pane{padding:12px}}' +
  /* ورقة الفاتورة: عرض ثابت 794 = A4 */
  '.aiv{width:794px;background:#fff;color:#17212E;font-family:Cairo,"Segoe UI",Tahoma,sans-serif;font-size:14.5px;line-height:1.6;direction:rtl;text-align:right}.aiv .ib{padding:0 44px 16px;background:#fff}.aiv .top{display:flex;justify-content:space-between;align-items:center;padding-top:30px;padding-bottom:18px;border-bottom:4px solid #1479D3;margin-bottom:18px}.aiv .top img{width:215px;display:block}.aiv .top .t{text-align:left}.aiv .top .t b{display:block;font-size:27px;color:#0B3D6E;line-height:1.3}.aiv .to{display:flex;justify-content:space-between;align-items:flex-end}.aiv .to b{font-size:21px;color:#0B3D6E;display:block;line-height:1.4}.aiv .to span{color:#56616E}' +
  '.aiv table{width:100%;border-collapse:collapse}.aiv th{background:#0B3D6E;color:#fff;font-size:13px;padding:7px 11px;text-align:right}.aiv td{padding:7px 11px;border-bottom:1px solid #DFE7F1;vertical-align:top}.aiv td.n,.aiv th.n{text-align:left;white-space:nowrap;width:120px}.aiv td small{color:#56616E;display:block;line-height:1.45}.aiv .q{width:44px;text-align:center;padding-left:4px;padding-right:4px}.aiv td.q{color:#56616E}.aiv tr.s td{font-weight:700;background:#F1F6FC}.aiv .due{display:flex;justify-content:space-between;align-items:center;background:#1479D3;color:#fff;padding:12px 20px;font-size:19px;font-weight:700}.aiv .due b{font-size:29px;line-height:1.3}.aiv h4{margin:0;font-size:18px;color:#0B3D6E}.aiv .note{color:#3B4754;font-size:13.5px;white-space:pre-line}.aiv.an td{padding:4px 11px;font-size:13.5px}' +
  '</style>');

// ---------- التشغيل ----------
(function () {
  const nav = document.querySelector('.nav'), after = $('pageRnw'), page0 = window.page;
  if (!nav || !after || typeof page0 !== 'function') return;
  let asked = '';
  const st = document.createElement('div'); st.id = 'pageAcc'; st.className = 'main hidden'; after.after(st);
  async function check() {
    if (!token || asked === token) return;
    asked = token;
    try {
      const r = await api('accMe', { token });
      if (r.lv > 0 && !$('navAcc')) { const b = document.createElement('button'); b.id = 'navAcc'; b.innerHTML = '<i>💰</i><span>الحسابات</span>'; b.onclick = () => window.page('acc'); nav.append(b); }
    } catch (e) { if (/النت|fetch|network/i.test(msg(e))) setTimeout(() => { asked = ''; }, 30000); }
  }
  window.page = function (p) {
    page0(p);
    st.classList.toggle('hidden', p !== 'acc');
    if ($('navAcc')) $('navAcc').classList.toggle('on', p === 'acc');
    if (p === 'acc') accLoad();
  };
  check(); setInterval(check, 3000);
})();
async function accLoad() {
  const box = $('pageAcc');
  if (!acc) box.innerHTML = '<div class="pane"><div class="empty"><span class="spin"></span></div></div>';
  try { acc = await api('accGet', { token, month: accV.month }, true); accRender(); }
  catch (e) { if (acc) toast(msg(e)); else box.innerHTML = '<div class="pane"><div class="empty">' + esc(msg(e)) + ' <button class="btn soft" onclick="accLoad()">حاول تاني</button></div></div>'; }
}
// يبعت عملية: الزراير بتقف لحد الرد، ولو فيه غلط النافذة بتفضل مفتوحة باللي اتكتب
async function accSend(op, data, done, keep) {
  if (accBusy) return null;
  accBusy = true;
  const bs = [...document.querySelectorAll('#dlg .box button')]; bs.forEach(b => { b.disabled = true; });
  try {
    acc = await api('accDo', Object.assign({ token, op, month: accV.month }, data), true);
    if (!keep) closeDlg();
    accRender(); if (done) toast(done); return acc;
  } catch (e) { toast(msg(e)); return null; }
  finally { accBusy = false; bs.forEach(b => { b.disabled = false; }); }
}

// ---------- الشاشة ----------
function accRender() {
  const boss = acc.lv === 3;
  if (accV.cid && accCli(accV.cid)) return accRenderCli();
  accV.cid = '';
  if (accV.tab === 'set' && !boss) accV.tab = 'cli';
  const s = acc.sum, tab = (k, t) => '<button class="' + (accV.tab === k ? 'on' : '') + '" onclick="accV.tab=\'' + k + '\';accRender()">' + t + '</button>';
  let h = '<div class="pane"><div class="acbar"><h2>الحسابات</h2><span class="sp"></span>' + (acc.lv > 1 && acc.clients.length ? '<button class="btn" onclick="accMovDlg(\'خدمة\')">＋ خدمة</button><button class="btn green" onclick="accMovDlg(\'دفعة\')">＋ دفعة</button>' : '') + '<button class="btn soft" onclick="accLoad()" title="تحديث">⟳</button></div>' +
    '<div class="accards"><div><small>المطلوب تحصيله</small><b>' + accP(s.due) + '</b>' + (s.pend ? '<small>منهم ' + accP(s.pend) + ' اشتراكات لسه ما اتعتمدتش</small>' : '') + '</div><div><small>اتحصّل في ' + accMon(acc.cur) + '</small><b>' + accP(s.paid) + '</b></div><div><small>إيراد ' + accMon(acc.cur) + '</small><b>' + accP(s.income) + '</b>' + (s.subs ? '<small>اشتراكات ' + accP(s.subs) + ' + خدمات ' + accP(accR(s.income - s.subs)) + '</small>' : '') + '</div><div><small>دفعناه عن العملاء (مش إيراد)</small><b>' + accP(s.pass) + '</b></div></div>' +
    '<div class="actabs">' + tab('cli', 'العملاء') + tab('inv', 'فواتير الشهر') + (boss ? tab('set', 'الإعدادات') : '') + '</div>';
  h += accV.tab === 'inv' ? accInvTab() : accV.tab === 'set' ? accSetTab() : accCliTab();
  $('pageAcc').innerHTML = h + '</div>';
  if (accV.tab === 'cli') accCliList();
}
function accCliTab() {
  if (!acc.clients.length) return '<div class="empty">لسه مفيش عملاء.' + (acc.lv === 3 ? '<br><br><button class="btn" onclick="accCliDlg()">＋ ضيف أول عميل</button>' : '') + '</div>';
  return '<div class="acbar"><input id="accQ" style="flex:1;min-width:160px;width:auto" placeholder="🔍 اسم العميل أو الفرع" value="' + esc(accV.q) + '" oninput="accV.q=this.value;accCliList()">' + (acc.lv === 3 ? '<button class="btn ghost" onclick="accCliDlg()">＋ عميل</button>' : '') + '</div><div id="accList"></div>';
}
const accNorm = s => String(s || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim();
const accBal = v => v > 0 ? '<span class="acdue">' + accP(v) + '</span>' : v < 0 ? '<span class="acok">' + accP(-v) + ' ليه</span>' : '<span class="acok">خالص</span>';
function accCliList() {
  const q = accNorm(accV.q), l = acc.clients.filter(c => !q || accNorm(c.name).includes(q) || acc.branches.some(b => b.cid === c.id && accNorm(b.name).includes(q))).sort((a, b) => (a.active === 'لا') - (b.active === 'لا') || b.tot - a.tot);
  $('accList').innerHTML = l.map(c => {
    const bs = acc.branches.filter(b => b.cid === c.id), on = bs.filter(b => b.on).length;
    return '<div class="acrow go" role="button" tabindex="0" onkeydown="if(event.key===\'Enter\')this.click()" onclick="accOpen(\'' + c.id + '\')"><div><b>' + esc(c.name) + '</b><small>' + (c.group === 'نعم' ? on + ' فرع شغال' + (bs.length - on ? ' • ' + (bs.length - on) + ' متوقف' : '') : on ? 'محل واحد' : 'متوقف') + '</small></div><div class="c2"><span class="acchip' + (c.timing === 'مؤخر' ? ' arr' : '') + '">' + esc(c.timing) + '</span></div><div class="r">' + accBal(c.tot) + (c.pend ? '<small>منهم اشتراك ' + accMon(c.pendM) + ' ' + accP(c.pend) + '</small>' : '') + '</div><span aria-hidden="true">‹</span></div>';
  }).join('') || '<div class="empty">مفيش نتيجة</div>';
}
function accOpen(id) { accV.cid = id; accV.sub = 'mov'; accRender(); window.scrollTo(0, 0); }

function accRenderCli() {
  const c = accCli(accV.cid), boss = acc.lv === 3, id = c.id, tab = (k, t) => '<button class="' + (accV.sub === k ? 'on' : '') + '" onclick="accV.sub=\'' + k + '\';accRender()">' + t + '</button>';
  const add = (t, cls, l) => '<button class="btn ' + cls + '" onclick="accMovDlg(\'' + t + '\',\'' + id + '\')">' + l + '</button>';
  $('pageAcc').innerHTML = '<div class="pane"><div class="acbar"><button class="btn soft" onclick="accV.cid=\'\';accRender()">→ كل العملاء</button><h2>' + esc(c.name) + '</h2><span class="acchip' + (c.timing === 'مؤخر' ? ' arr' : '') + '">دفع ' + esc(c.timing) + '</span><span class="sp"></span>' + (boss ? '<button class="btn ghost" onclick="accCliDlg(\'' + id + '\')">✏️ بيانات العميل</button>' : '') + '</div>' +
    '<div class="acbar"><div><small style="color:var(--muted);font-weight:700">' + (c.tot < 0 ? 'رصيد ليه عندنا' : 'المتبقي عليه') + '</small><div class="acbig">' + accBal(c.tot) + '</div>' + (c.pend ? '<small style="color:var(--muted)">متسجل في الكشف ' + accP(c.bal) + ' + اشتراك ' + accMon(c.pendM) + ' ' + accP(c.pend) + ' (ينزل في الكشف لما تعتمد الفاتورة)</small>' : '') + '</div><span class="sp"></span>' + (acc.lv > 1 ? add('خدمة', '', '＋ خدمة') + add('دفعة', 'green', '＋ دفعة') + add('مصروف', 'soft', '＋ مصروف دفعناه عنه') + add('خصم', 'soft', '＋ خصم') : '') + '</div>' +
    '<div class="actabs">' + tab('mov', 'كشف الحساب') + tab('brn', c.group === 'نعم' ? 'الفروع' : 'الاشتراك') + tab('prc', 'الأسعار') + tab('inv', 'الفواتير') + '</div>' + (accV.sub === 'brn' ? accBrnTab(c) : accV.sub === 'prc' ? accPrcTab(c) : accV.sub === 'inv' ? accCliInv(c) : accMovTab(c)) + '</div>';
}
function accMovTab(c) {
  const rows = acc.moves.filter(m => m.cid === c.id).map(m => ({ d: m.day, k: m.at, m }));
  acc.invoices.filter(v => v.cid === c.id).forEach(v => { if (v.subs) rows.push({ d: v.at.slice(0, 10), k: v.at, v }); });
  rows.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : a.k < b.k ? 1 : -1);
  if (!rows.length && !c.open) return '<div class="empty">لسه مفيش حركات</div>';
  return '<div class="acwrap"><table class="actbl"><thead><tr><th>التاريخ</th><th>البيان</th><th>عليه</th><th>له</th><th></th></tr></thead><tbody>' + rows.map(r => {
    if (r.v) return '<tr><td>' + accDay(r.d) + '</td><td><b>اشتراك ' + accMon(r.v.period) + '</b></td><td>' + accP(r.v.subs) + '</td><td></td><td><span class="acchip inv">فاتورة ' + esc(r.v.no) + '</span></td></tr>';
    const m = r.m, b = m.bid && accBrn(m.bid), minus = m.type === 'خصم' || m.type === 'دفعة';
    return '<tr class="' + (m.cancel ? 'x' : '') + '"><td>' + accDay(m.day) + '</td><td><b>' + esc(m.name) + '</b>' + (m.type === 'مصروف' ? ' <span class="acchip off">دفعناه عنه</span>' : m.type === 'خصم' ? ' <span class="acchip off">خصم</span>' : '') + (b && c.group === 'نعم' ? ' • ' + esc(b.name) : '') + '<small>' + [m.pay, m.note, m.by].filter(Boolean).map(esc).join(' • ') + '</small></td><td>' + (minus ? '' : accP(m.amount)) + '</td><td>' + (minus ? '<span class="acok">' + accP(m.amount) + '</span>' : '') + '</td><td>' + (m.cancel ? 'ملغية' : m.inv ? '<span class="acchip inv">فاتورة ' + esc(m.inv) + '</span>' : acc.lv === 3 ? '<button class="btn soft" onclick="accCancelDlg(\'' + m.id + '\')">إلغاء</button>' : '') + '</td></tr>';
  }).join('') + (c.open ? '<tr><td></td><td><b>رصيد قديم قبل البرنامج</b></td><td>' + (c.open > 0 ? accP(c.open) : '') + '</td><td>' + (c.open < 0 ? accP(-c.open) : '') + '</td><td></td></tr>' : '') + '</tbody></table></div>';
}
function accBrnTab(c) {
  const boss = acc.lv === 3, bs = acc.branches.filter(b => b.cid === c.id), fx = acc.fixed.filter(f => f.cid === c.id);
  let h = '<div class="acbar"><b>' + (c.price ? 'سعر الاشتراك: ' + accM(c.price) + ' جنيه' + (c.group === 'نعم' ? ' لكل فرع' : '') : '<span class="acdue">سعر الاشتراك لسه ما اتكتبش</span>') + '</b><span class="sp"></span>' + (boss ? '<button class="btn ghost" onclick="accBrnAddDlg(\'' + c.id + '\')">＋ فروع</button>' : '') + '</div>';
  h += '<div class="acwrap"><table class="actbl"><thead><tr><th>الفرع</th><th>الخدمة</th><th>السعر</th><th>الحالة</th><th></th></tr></thead><tbody>' + bs.slice().sort((a, b) => b.on - a.on).map(b => {
    const l = b.st[b.st.length - 1] || {};
    return '<tr><td><b>' + esc(b.name) + '</b>' + (b.notes ? '<small>' + esc(b.notes) + '</small>' : '') + '</td><td>' + esc(b.svc || c.svc || '-') + '</td><td>' + (b.price !== '' ? accP(+b.price) + '<small>سعر خاص</small>' : accP(c.price)) + '</td><td>' + (b.on ? '<span class="acchip inv">شغال</span><small>من ' + accDay(l.s) + '</small>' : '<span class="acchip off">متوقف</span>' + (l.e ? '<small>آخر يوم ' + accDay(l.e) + '</small>' : '')) + '</td><td>' + (boss ? '<button class="btn soft" onclick="accBrnDlg(\'' + b.id + '\')">تعديل</button> <button class="btn soft" onclick="accOnOffDlg(\'' + b.id + '\')">' + (b.on ? 'إيقاف' : 'تشغيل') + '</button>' : '') + '</td></tr>';
  }).join('') + '</tbody></table></div>' + (bs.length ? '' : '<div class="empty">لسه مفيش فروع' + (boss ? ' - دوس «＋ فروع»' : '') + '</div>');
  h += '<div class="acbar" style="margin-top:22px"><b>مبالغ شهرية على العميل كله (زي الدعم الفني)</b><span class="sp"></span>' + (boss ? '<button class="btn ghost" onclick="accFixDlg(\'\',\'' + c.id + '\')">＋ مبلغ شهري</button>' : '') + '</div>';
  return h + (fx.length ? '<div class="acwrap"><table class="actbl"><tbody>' + fx.map(f => '<tr><td><b>' + esc(f.name) + '</b>' + (f.active === 'لا' ? ' <span class="acchip off">متوقف</span>' : '') + '</td><td>' + accP(+f.amount) + '</td><td>' + (boss ? '<button class="btn soft" onclick="accFixDlg(\'' + f.id + '\')">تعديل</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="hint" style="color:var(--muted)">مفيش</div>');
}
// أسعار العميل: الخدمات اللي بالمرة + السهر + أي بند متسجل ليه سعر
const accPrc = (cid, name) => { const n = accNorm(name), p = acc.prices.find(x => x.cid === cid && accNorm(x.name) === n); if (p) return p.price; const s = acc.services.find(x => accNorm(x.name) === n); return s && s.price !== '' ? +s.price : ''; };
function accPrcTab(c) {
  const boss = acc.lv === 3, names = accSvcList('بالمرة'), has = n => names.some(x => accNorm(x) === accNorm(n));
  if (!has('سهر')) names.push('سهر');
  acc.prices.filter(p => p.cid === c.id && !has(p.name)).forEach(p => names.push(p.name));
  const row = (n, i) => { const p = acc.prices.find(x => x.cid === c.id && accNorm(x.name) === accNorm(n)), s = acc.services.find(x => accNorm(x.name) === accNorm(n)); return '<div class="acprc"><label for="acPr' + i + '">' + esc(n) + '</label><input id="acPr' + i + '" data-n="' + esc(n) + '" inputmode="decimal" value="' + (p ? p.price : '') + '" placeholder="' + (s && s.price !== '' ? 'المعتاد ' + accM(s.price) : 'من غير سعر') + '"' + (boss ? '' : ' disabled') + '></div>'; };
  return '<div class="acbar"><b>أسعار ' + esc(c.name) + '</b><span class="sp"></span>' + (boss ? '<button class="btn ghost" onclick="accPrcMore()">＋ بند</button>' : '') + '</div><div style="color:var(--muted);margin-bottom:8px">السعر بينزل لوحده لما تسجل خدمة على أي فرع، وتقدر تغيّره ساعتها. التعديل هنا بيمشي على الجديد بس.</div>' +
    '<div class="acprc"><b>الاشتراك الشهري للفرع</b><span>' + accP(c.price) + (boss ? ' <button class="btn soft acsm" onclick="accCliDlg(\'' + c.id + '\')">تعديل</button>' : '') + '</span></div><div id="acPrs">' + names.map(row).join('') + '</div>' + (boss ? '<button class="btn" style="margin-top:14px" onclick="accPrcSave()">💾 احفظ الأسعار</button>' : '');
}
function accPrcMore() { $('acPrs').insertAdjacentHTML('beforeend', '<div class="acprc"><input aria-label="اسم البند" placeholder="اسم البند"><input aria-label="السعر" data-n="" inputmode="decimal" placeholder="السعر"></div>'); $('acPrs').lastChild.firstChild.focus(); }
function accPrcSave() { accSend('prcSave', { cid: accV.cid, list: [...document.querySelectorAll('#acPrs .acprc')].map(x => { const p = x.lastChild; return { name: p.dataset.n || x.firstChild.value, price: p.value }; }) }, '✅ اتحفظت الأسعار'); }
function accCliInv(c) {
  const l = acc.invoices.filter(v => v.cid === c.id).slice().reverse(), d = acc.drafts.find(x => x.cid === c.id);
  return (d ? '<div class="acrow"><div><b>فاتورة ' + accMon(d.month) + '</b><small>مسودة، لسه ما اتعتمدتش</small></div><div class="c2"></div><div class="r">' + accP(d.due) + '</div><button class="btn c4" onclick="accInvDlg(\'d\',\'' + c.id + '\')">راجعها</button></div>' : '') + l.map(accInvRow).join('') + (d || l.length ? '' : '<div class="empty">لسه مفيش فواتير</div>');
}
const accInvRow = v => '<div class="acrow"><div><b>' + esc(v.client) + '</b><small>فاتورة ' + esc(v.no) + ' • ' + accMon(v.month) + '</small></div><div class="c2"><span class="acchip inv">معتمدة ' + accDay(v.at.slice(0, 10)) + '</span></div><div class="r">' + accP(v.due) + '</div><button class="btn soft c4" onclick="accInvDlg(\'i\',\'' + v.id + '\')">افتح / ابعت</button></div>';
function accInvTab() {
  const M = acc.month, ms = []; let y = +acc.cur.slice(0, 4), n = +acc.cur.slice(5);
  for (let i = 0; i < 12; i++) { ms.push([y + '-' + ('0' + n).slice(-2), ACC_MON[n - 1] + ' ' + y]); if (!--n) { n = 12; y--; } }
  const ds = acc.drafts, ok = ds.filter(d => !d.warn.length && !d.empty), iv = acc.invoices.filter(v => v.month === M).slice().reverse();
  return '<div class="acbar"><b>فواتير شهر</b><select id="accMonth" style="width:auto" onchange="accV.month=this.value;accLoad()">' + accOpt(ms, M) + '</select><span class="sp"></span>' + (acc.lv === 3 && ok.length > 1 ? '<button class="btn green" onclick="accAllDlg()">✅ اعتمد الجاهز كله (' + ok.length + ')</button>' : '') + '</div>' +
    (ds.length ? ds.map(d => '<div class="acrow"><div><b>' + esc(d.client) + '</b><small>اشتراك ' + accMon(d.period) + ' • ' + accM(d.subs) + (d.extra ? ' + خدمات ' + accM(d.extra) : '') + (d.prev ? ' + سابق ' + accM(d.prev) : '') + (d.paid ? ' − مدفوع ' + accM(d.paid) : '') + '</small>' + (d.warn.length ? '<small class="acdue">⚠️ ' + d.warn.map(esc).join('، ') + '</small>' : '') + '</div><div class="c2"><span class="acchip arr">مسودة</span></div><div class="r">' + accP(d.due) + '</div><button class="btn c4" onclick="accInvDlg(\'d\',\'' + d.cid + '\')">راجع</button></div>').join('') : '<div class="empty" style="padding:20px">مفيش مسودات مستنية في الشهر ده</div>') +
    (iv.length ? '<h3 style="color:var(--navy);margin:22px 0 4px">المعتمدة</h3>' + iv.map(accInvRow).join('') : '');
}
function accSetTab() {
  const lv = ['مخفي', 'يشوف بس', 'يشوف ويسجّل'];
  return '<div class="acbar"><b>الخدمات</b><span class="sp"></span><button class="btn ghost" onclick="accSvcDlg()">＋ خدمة جديدة</button></div><div class="acwrap"><table class="actbl"><tbody>' +
    acc.services.map(s => '<tr><td><b>' + esc(s.name) + '</b>' + (s.active === 'لا' ? ' <span class="acchip off">موقوفة</span>' : '') + '</td><td>' + esc(s.kind) + '</td><td>' + (s.price !== '' ? accP(+s.price) : '-') + '</td><td><button class="btn soft" onclick="accSvcDlg(\'' + s.id + '\')">تعديل</button></td></tr>').join('') + '</tbody></table></div>' +
    '<div class="acbar" style="margin:24px 0 6px"><b>مين يشوف الحسابات معاك</b></div>' + (acc.team || []).map((t, i) => '<div class="acrow" style="grid-template-columns:minmax(0,1fr) 170px"><b>' + esc(t.name) + '</b>' + (t.v === 3 ? '<span class="acchip inv">صاحب الحسابات</span>' : '<select id="accPm' + i + '" aria-label="صلاحية" onchange="accSend(\'permSave\',{email:acc.team[' + i + '].email,v:+this.value},\'✅ اتحفظت الصلاحية\').then(r=>r||accRender())">' + accOpt(lv.map((x, k) => [String(k), x]), String(t.v)) + '</select>') + '</div>').join('') +
    '<div class="acf" style="margin-top:24px"><label for="accNote">بيانات الدفع اللي تظهر تحت في الفاتورة</label><textarea id="accNote" rows="3" placeholder="مثلًا: إنستاباي على رقم ...">' + esc(acc.payNote) + '</textarea><div class="end"><button class="btn" onclick="accSend(\'noteSave\',{note:$(\'accNote\').value},\'✅ اتحفظ\')">💾 احفظ</button></div></div>';
}

// ---------- النوافذ ----------
const accEnd = (fn, t, cls) => '<div class="end"><button class="btn ' + (cls || '') + '" onclick="' + fn + '">' + t + '</button><button class="btn ghost" onclick="closeDlg()">رجوع</button></div></div>';
const accSvcList = kind => acc.services.filter(s => s.active !== 'لا' && (!kind || s.kind === kind)).map(s => s.name);
function accCliDlg(id) {
  const c = id ? accCli(id) : { name: '', timing: 'مقدم', price: '', svc: accSvcList('شهري')[0] || '', wa: '', open: '', notes: '', active: 'نعم' }, sv = accSvcList('شهري'), lock = id && acc.invoices.some(v => v.cid === id);
  if (c.svc && !sv.includes(c.svc)) sv.push(c.svc);
  dlg('<div class="acf"><h3>' + (id ? 'بيانات العميل' : 'عميل جديد') + '</h3><label for="acN">اسم العميل</label><input id="acN" value="' + esc(c.name) + '">' +
    (id ? '' : '<label class="ln"><input type="checkbox" id="acG" onchange="$(\'acSt\').classList.toggle(\'hidden\',this.checked)"> مجموعة ليها كذا فرع (بتضيف الفروع بعد الحفظ)</label><div id="acSt"><label for="acS">بدأ معانا يوم</label><input id="acS" type="date" value="' + acc.today.slice(0, 7) + '-01"></div>') +
    '<div class="two"><div><label for="acT">الدفع</label><select id="acT">' + accOpt([['مقدم', 'مقدم (الشهر الجاي)'], ['مؤخر', 'مؤخر (الشهر اللي فات)']], c.timing) + '</select></div><div><label for="acP">الاشتراك الشهري للفرع</label><input id="acP" inputmode="decimal" value="' + (c.price || '') + '"></div></div>' +
    '<div class="two"><div><label for="acV">الخدمة الأساسية</label><select id="acV">' + accOpt(sv, c.svc) + '</select></div><div><label for="acW">واتساب</label><input id="acW" inputmode="tel" dir="ltr" value="' + esc(c.wa) + '" placeholder="01xxxxxxxxx"></div></div>' +
    '<label for="acO">متبقي قديم عليه قبل البرنامج</label><input id="acO" inputmode="decimal" value="' + (c.open || '') + '"' + (lock ? ' disabled' : '') + '>' + (lock ? '<div class="hint">اتقفل بعد أول فاتورة</div>' : '') +
    '<label for="acNt">ملاحظات</label><input id="acNt" value="' + esc(c.notes) + '">' + (id ? '<label class="ln"><input type="checkbox" id="acA"' + (c.active !== 'لا' ? ' checked' : '') + '> العميل شغال معانا</label>' : '') + accEnd('accCliSave(\'' + (id || '') + '\')', '💾 احفظ'));
}
async function accCliSave(id) {
  const item = { id, name: $('acN').value, timing: $('acT').value, price: $('acP').value, svc: $('acV').value, wa: $('acW').value, open: $('acO').value, notes: $('acNt').value };
  if (id) item.active = $('acA').checked; else { item.group = $('acG').checked; item.start = $('acS').value || acc.today.slice(0, 7) + '-01'; }
  const r = await accSend('cliSave', { item }, '✅ اتحفظ');
  if (r && !id) { accV.cid = r.id; accV.sub = 'brn'; accRender(); if (item.group) accBrnAddDlg(r.id); }
}
function accBrnAddDlg(cid) {
  const used = new Set(acc.branches.map(b => accNorm(b.name))), l = (typeof stores !== 'undefined' ? stores : []).map(s => typeof s === 'string' ? s : s.name).filter(n => n && !used.has(accNorm(n)));
  dlg('<div class="acf"><h3>ضيف فروع لـ ' + esc(accCli(cid).name) + '</h3>' + (l.length ? '<label for="acQ">من محلات الداش بورد</label><input id="acQ" placeholder="🔍 دوّر" oninput="const q=accNorm(this.value);document.querySelectorAll(\'.acpick label\').forEach(x=>x.classList.toggle(\'hidden\',!accNorm(x.textContent).includes(q)))"><label class="ln"><input type="checkbox" onchange="document.querySelectorAll(\'.acpick label:not(.hidden) input\').forEach(x=>x.checked=this.checked)"> علّم على كل اللي ظاهر</label><div class="acpick">' + l.map(n => '<label class="ln"><input type="checkbox" value="' + esc(n) + '"> ' + esc(n) + '</label>').join('') + '</div>' : '') +
    '<label for="acNs">أو اكتب الأسماء (كل فرع في سطر)</label><textarea id="acNs" rows="4"></textarea><label for="acS">بدأوا معانا يوم</label><input id="acS" type="date" value="' + acc.today.slice(0, 7) + '-01"><div class="hint">اللي يبدأ بعد يوم 1 ما يتحسبش عليه الشهر ده</div>' + accEnd('accBrnAdd(\'' + cid + '\')', '＋ ضيف'));
}
function accBrnAdd(cid) { accSend('brnAdd', { cid, start: $('acS').value, names: [...document.querySelectorAll('.acpick input:checked')].map(x => x.value).concat($('acNs').value.split('\n')) }, '✅ اتضافوا'); }
function accBrnDlg(id) {
  const b = accBrn(id), c = accCli(b.cid), sv = accSvcList('شهري'); if (b.svc && !sv.includes(b.svc)) sv.push(b.svc);
  dlg('<div class="acf"><h3>تعديل فرع</h3><label for="acN">اسم الفرع</label><input id="acN" value="' + esc(b.name) + '"><label for="acV">الخدمة الأساسية</label><select id="acV">' + accOpt([['', 'زي العميل (' + (c.svc || '-') + ')']].concat(sv), b.svc) + '</select><label for="acP">سعر خاص بالفرع ده</label><input id="acP" inputmode="decimal" value="' + esc(b.price) + '" placeholder="فاضي = سعر العميل (' + accM(c.price) + ')"><label for="acNt">ملاحظات</label><input id="acNt" value="' + esc(b.notes) + '">' + accEnd('accSend(\'brnSave\',{item:{id:\'' + id + '\',name:$(\'acN\').value,svc:$(\'acV\').value,price:$(\'acP\').value,notes:$(\'acNt\').value}},\'✅ اتحفظ\')', '💾 احفظ'));
}
function accOnOffDlg(id) {
  const b = accBrn(id), c = accCli(b.cid);
  dlg('<div class="acf"><h3>' + (b.on ? 'إيقاف ' : 'تشغيل ') + esc(b.name) + '</h3><label for="acS">' + (b.on ? 'آخر يوم شغل' : 'رجع اشتغل يوم') + '</label><input id="acS" type="date" value="' + acc.today + '"' + (b.on ? ' max="' + acc.today + '"' : '') + '><div class="hint">' + (b.on ? (c.timing === 'مؤخر' ? 'هيتحسب عليه الأيام اللي اشتغلناها من الشهر بس. لو كان واقف من قبل الشهر، اختار أي يوم من الشهر اللي قبله ومش هيتحسب عليه حاجة.' : 'الشهر المدفوع ما بيرجعش، والاشتراك يقف من الشهر اللي بعده.') : 'لو رجع بعد يوم 1، يبدأ حسابه من الشهر اللي بعده.') + '</div>' + accEnd('accSend(\'' + (b.on ? 'brnStop' : 'brnStart') + '\',{id:\'' + id + '\',day:$(\'acS\').value},\'✅ تم\')', b.on ? 'أوقفه' : 'شغّله', b.on ? 'red' : 'green'));
}
function accFixDlg(id, cid) {
  const f = id ? acc.fixed.find(x => x.id === id) : { name: '', amount: '', active: 'نعم', cid };
  dlg('<div class="acf"><h3>مبلغ شهري على العميل كله</h3><label for="acN">البند</label><input id="acN" value="' + esc(f.name) + '" placeholder="مثلًا: دعم فني"><label for="acP">المبلغ في الشهر</label><input id="acP" inputmode="decimal" value="' + esc(f.amount) + '"><label class="ln"><input type="checkbox" id="acA"' + (f.active !== 'لا' ? ' checked' : '') + '> شغال</label>' + accEnd('accSend(\'fixSave\',{item:{id:\'' + (id || '') + '\',cid:\'' + f.cid + '\',name:$(\'acN\').value,amount:$(\'acP\').value,active:$(\'acA\').checked}},\'✅ اتحفظ\')', '💾 احفظ'));
}
function accSvcDlg(id) {
  const s = id ? acc.services.find(x => x.id === id) : { name: '', kind: 'بالمرة', price: '', active: 'نعم' };
  dlg('<div class="acf"><h3>' + (id ? 'تعديل خدمة' : 'خدمة جديدة') + '</h3><label for="acN">اسم الخدمة</label><input id="acN" value="' + esc(s.name) + '"><div class="two"><div><label for="acV">النوع</label><select id="acV">' + accOpt([['شهري', 'اشتراك شهري'], ['بالمرة', 'بالمرة (زي الجرد)']], s.kind) + '</select></div><div><label for="acP">السعر المعتاد</label><input id="acP" inputmode="decimal" value="' + esc(s.price) + '" placeholder="اختياري"></div></div><label class="ln"><input type="checkbox" id="acA"' + (s.active !== 'لا' ? ' checked' : '') + '> شغالة</label>' + accEnd('accSend(\'svcSave\',{item:{id:\'' + (id || '') + '\',name:$(\'acN\').value,kind:$(\'acV\').value,price:$(\'acP\').value,active:$(\'acA\').checked}},\'✅ اتحفظت\')', '💾 احفظ'));
}
// خانة اختيار بالبحث: اكتب أي حروف من الاسم. القيمة في input مخفي بنفس الـ id، و data-ok = اتختار من القايمة فعلًا
const accPk = {};
function accPick(id, list, val, hint, done) {
  const cur = val == null ? null : list.find(o => o[0] === val);
  accPk[id] = { list, done, at: -1, seen: [] };
  return '<div class="acpk"><input type="hidden" id="' + id + '" value="' + esc(cur ? cur[0] : '') + '"' + (cur ? ' data-ok="1"' : '') + '><input id="' + id + 'q" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="' + id + 'l" placeholder="' + esc(hint) + '" value="' + esc(cur ? cur[1] : '') + '" onfocus="this.select();accPkShow(\'' + id + '\',true)" onclick="accPkShow(\'' + id + '\',true)" oninput="accPkType(\'' + id + '\')" onkeydown="accPkKey(event,\'' + id + '\')" onblur="accPkOut(\'' + id + '\')"><div id="' + id + 'l" class="acpkl hidden" role="listbox" onmousedown="event.preventDefault()"></div></div>';
}
const accPkNorm = t => accNorm(t).replace(/[ًٌٍَُِّْـ]/g, '').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g, ' ');
// all: لسه ما كتبش حاجة ← القايمة كلها. اللي بيبدأ بالحروف الأول، وبعده اللي فيه الحروف في أي حتة
function accPkFind(id, all) {
  const l = accPk[id].list, q = all ? '' : accPkNorm($(id + 'q').value); if (!q) return l;
  const ws = q.split(' '), rank = n => n.startsWith(q) ? 0 : n.split(' ').some(w => w.startsWith(ws[0])) ? 1 : 2;
  return l.map((o, i) => ({ o, i, n: accPkNorm(o[1]) })).filter(x => ws.every(w => x.n.includes(w))).sort((a, b) => rank(a.n) - rank(b.n) || a.i - b.i).map(x => x.o);
}
function accPkShow(id, all) {
  const k = accPk[id], b = $(id + 'l'); k.seen = accPkFind(id, all); k.at = all ? k.seen.findIndex(o => $(id).dataset.ok && o[0] === $(id).value) : k.seen.length ? 0 : -1;
  b.innerHTML = k.seen.map((o, i) => '<div role="option" id="' + id + 'o' + i + '" onclick="accPkSet(\'' + id + '\',' + i + ')">' + esc(o[1]) + '</div>').join('') || '<p>مفيش اسم فيه الحروف دي</p>';
  b.classList.remove('hidden'); $(id + 'q').setAttribute('aria-expanded', 'true'); accPkMark(id);
}
function accPkMark(id) {
  const k = accPk[id], b = $(id + 'l'); [...b.children].forEach((x, i) => { x.classList.toggle('on', i === k.at); });
  const x = $(id + 'o' + k.at), q = $(id + 'q'); if (x) { q.setAttribute('aria-activedescendant', x.id); b.scrollTop = Math.max(0, x.offsetTop - 90); } else { q.removeAttribute('aria-activedescendant'); b.scrollTop = 0; }
}
function accPkHide(id) { $(id + 'l').classList.add('hidden'); $(id + 'q').setAttribute('aria-expanded', 'false'); }
function accPkType(id) { const h = $(id), had = h.value; h.value = ''; delete h.dataset.ok; accPkShow(id); if (had && accPk[id].done) accPk[id].done(); }
function accPkSet(id, i) {
  const k = accPk[id], o = k.seen[i], h = $(id); if (!o) return;
  const ch = !h.dataset.ok || h.value !== o[0]; h.value = o[0]; h.dataset.ok = '1'; $(id + 'q').value = o[1]; accPkHide(id); if (ch && k.done) k.done();
}
function accPkKey(e, id) {
  const k = accPk[id], open = !$(id + 'l').classList.contains('hidden');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!open) return accPkShow(id, true); k.at = Math.max(0, Math.min(k.seen.length - 1, k.at + (e.key === 'ArrowDown' ? 1 : -1))); accPkMark(id); }
  else if (e.key === 'Enter' && open) { e.preventDefault(); accPkSet(id, k.at); }
  else if (e.key === 'Escape' && open) { e.stopPropagation(); accPkHide(id); }
}
// خرج من الخانة من غير ما يختار: لو اللي كتبه بيطلّع اسم واحد بس ناخده، غير كده تفضل من غير اختيار والتسجيل يقف
function accPkOut(id) { if (!$(id)) return; if (!$(id).dataset.ok && $(id + 'q').value.trim() && accPk[id].seen.length === 1) accPkSet(id, 0); accPkHide(id); }
// خدمة / دفعة / مصروف / خصم
let accForm = null;
function accMovDlg(type, cid) {
  accForm = { type, rid: accRid() };
  const T = { 'خدمة': 'خدمة على عميل', 'دفعة': 'دفعة من عميل', 'مصروف': 'مصروف دفعناه عن العميل', 'خصم': 'خصم لعميل' }[type], sv = acc.services.filter(s => s.active !== 'لا').sort((a, b) => (a.kind === 'شهري') - (b.kind === 'شهري')).map(s => s.name);
  dlg('<div class="acf"><h3>' + T + '</h3><label for="acCq">العميل</label>' + accPick('acC', acc.clients.filter(c => c.active !== 'لا' || c.id === cid || c.bal).map(c => [c.id, c.name]), cid || null, '🔍 اكتب اسم العميل', accMovCli) + '<div id="acBx"></div>' +
    (type === 'خدمة' ? '<label for="acV">الخدمة</label><select id="acV" onchange="accMovSvc()">' + accOpt(sv.concat([['*', 'حاجة تانية...']])) + '</select><input id="acN" class="hidden" style="margin-top:6px" placeholder="اكتب الخدمة">' : type === 'دفعة' ? '' : '<label for="acN">البيان</label><input id="acN" placeholder="' + (type === 'مصروف' ? 'مثلًا: سيرفر' : 'سبب الخصم') + '">') +
    '<div class="two"><div><label for="acP">المبلغ</label><input id="acP" inputmode="decimal"></div><div><label for="acS">التاريخ</label><input id="acS" type="date" value="' + acc.today + '" max="' + acc.today + '"></div></div>' +
    (type === 'خدمة' ? '<div id="acXs"></div><button class="btn soft acsm" style="margin-top:8px" onclick="accMovX()">＋ إضافة على الخدمة (زي السهر)</button>' : '') +
    (type === 'دفعة' ? '<label for="acPay">طريقة الدفع</label><select id="acPay">' + accOpt(acc.pays) + '</select>' : type === 'خصم' ? '' : '<label for="acPay">الحساب</label><select id="acPay">' + accOpt([['', 'على الحساب (لسه ما دفعش)']].concat(acc.pays.map(p => [p, 'دفعها: ' + p]))) + '</select>') +
    '<label for="acNt">ملاحظة</label><input id="acNt" placeholder="اختياري">' + accEnd('accMovSave()', '💾 سجّل', type === 'دفعة' ? 'green' : ''));
  accMovCli(); if (type === 'خدمة') accMovSvc();
}
function accMovCli() {
  accMovAuto();
  const c = accCli($('acC').value), bs = c ? acc.branches.filter(b => b.cid === c.id) : [];
  $('acBx').innerHTML = !c ? '' : accForm.type === 'دفعة' ? '<div class="hint">المتبقي عليه: ' + accBal(c.tot) + '</div>' : c.group === 'نعم' ? '<label for="acBq">الفرع</label>' + accPick('acB', [['', 'على المجموعة كلها']].concat(bs.map(b => [b.id, b.name + (b.on ? '' : ' (متوقف)')])), accForm.type === 'خدمة' && bs.length ? null : '', '🔍 اكتب حرفين من اسم الفرع') : '<input type="hidden" id="acB" data-ok="1" value="' + (bs[0] ? bs[0].id : '') + '">';
}
function accMovSvc() {
  $('acN').classList.toggle('hidden', $('acV').value !== '*');
  accMovAuto();
}
// السعر الجاهز للعميل ده. لو الموظف كتب رقم بإيده ما بنلمسوش
function accFill(p, v) { if (!p.value || p.value === p.dataset.auto) p.value = p.dataset.auto = v === '' ? '' : String(v); }
function accMovAuto() {
  if (!$('acV') || !$('acP')) return;
  accFill($('acP'), $('acV').value === '*' ? '' : accPrc($('acC').value, $('acV').value));
  document.querySelectorAll('.acx').forEach(x => accFill(x.children[1], accPrc($('acC').value, x.children[0].value)));
}
function accMovX() { $('acXs').insertAdjacentHTML('beforeend', '<div class="acx"><input aria-label="اسم الإضافة" value="' + ($('acXs').children.length ? '' : 'سهر') + '" oninput="accMovAuto()"><input aria-label="مبلغ الإضافة" inputmode="decimal" placeholder="المبلغ"><button class="btn soft acsm" aria-label="شيل الإضافة" onclick="this.parentNode.remove()">✕</button></div>'); accMovAuto(); }
function accMovSave() {
  const f = accForm, v = $('acV') ? $('acV').value : '';
  if (!$('acC').value) return toast('اختار العميل من القايمة');
  if ($('acB') && !$('acB').dataset.ok) return toast('اختار الفرع من القايمة');
  accSend('movAdd', { rid: f.rid, type: f.type, cid: $('acC').value, bid: $('acB') ? $('acB').value : '', name: v && v !== '*' ? v : $('acN') ? $('acN').value : '', amount: $('acP').value, day: $('acS').value, pay: $('acPay') ? $('acPay').value : '', note: $('acNt').value, extras: [...document.querySelectorAll('.acx')].map(x => ({ name: x.children[0].value, amount: x.children[1].value })) }, '✅ اتسجلت');
}
function accCancelDlg(id) {
  const m = acc.moves.find(x => x.id === id), kids = m.parent ? [] : acc.moves.filter(x => x.parent === id && !x.cancel);
  dlg('<div class="acf"><h3>تلغي الحركة دي؟</h3><p><b>' + esc(m.name) + '</b> • ' + accP(m.amount) + (kids.length ? '<br>وهيتلغي معاها: ' + kids.map(k => esc(k.name) + ' ' + accP(k.amount)).join('، ') : '') + '</p><div class="hint">بتفضل ظاهرة في الكشف مشطوب عليها.</div>' + accEnd('accSend(\'movCancel\',{id:\'' + id + '\'},\'✅ اتلغت\')', 'الغيها', 'red'));
}
function accAllDlg() {
  const l = acc.drafts.filter(d => !d.warn.length && !d.empty), t = l.reduce((s, d) => s + d.due, 0), sk = acc.drafts.length - l.length;
  dlg('<div class="acf"><h3>اعتماد ' + l.length + ' فاتورة</h3><p>الإجمالي ' + accP(t) + ' جنيه عن شهر ' + accMon(acc.month) + '.' + (sk ? '<br>' + sk + ' فاتورة عليها تنبيه مش هتتعتمد.' : '') + '</p><div class="hint">بعد الاعتماد الفاتورة ما بتتمسحش، والتصحيح بيبقى بخصم أو خدمة.</div>' + accEnd('accSend(\'invApprove\',{month:acc.month,list:acc.drafts.filter(d=>!d.warn.length&&!d.empty).map(d=>({cid:d.cid,due:d.due}))},\'✅ اتعتمدت\')', '✅ اعتمد', 'green'));
}

// ---------- الفاتورة ----------
const accN = (n, one, two, few) => n === 1 ? one : n === 2 ? two : n + ' ' + (n <= 10 ? few : one);
// سطور الملخص: الفروع اللي ليها نفس الخدمة والسعر بتتجمع، والتفصيل في كشف الفروع
function accLines(v) {
  const out = [], g = {}, per = ' - ' + accMon(v.period), put = (k, o) => { if (g[k]) { g[k].a += o.a; g[k].c++; g[k].same = g[k].same && g[k].u === o.a; } else out.push(g[k] = Object.assign({ c: 1, u: o.a, same: true }, o)); };
  v.sub.forEach(l => { if (!l.b) put('f' + l.s, { t: l.s + per, a: l.a }); else if (l.d) put('d' + l.b, { t: l.s + per, m: (v.group ? l.n + ': ' : '') + accN(l.d, 'يوم', 'يومين', 'أيام') + ' من الشهر', a: l.a }); else put('s' + l.s + l.p, { t: l.s + per, br: v.group, a: l.a }); });
  v.mov.filter(m => m.t !== 'خصم' && m.t !== 'دفعة').forEach(m => put('m' + (m.t === 'مصروف') + m.s, { t: m.s + (m.t === 'مصروف' ? ' (مدفوع عنكم)' : ''), one: [m.n && v.group ? m.n : '', accDay(m.d), m.o].filter(Boolean).join(' • '), a: m.a, x: 1 }));
  return out.map(o => ({ t: o.t, a: o.a, m: o.m || (o.br ? (o.c > 1 ? accN(o.c, 'فرع', 'فرعين', 'فروع') + ' × ' + accM(o.u) : 'فرع واحد') : o.x ? (o.c === 1 ? o.one : (o.c === 2 ? 'مرتين' : o.c + ' مرات') + (o.same ? ' × ' + accM(o.u) : '')) : '') }));
}
// الدفعات والخصومات بعد الإجمالي
const accMinus = v => v.mov.filter(m => m.t === 'خصم' || m.t === 'دفعة').map(m => ({ t: m.t === 'خصم' ? 'خصم: ' + m.s : 'مدفوع: ' + (m.s === 'دفعة' ? m.w : m.s.replace(/^دفعة /, '') + ' (' + m.w + ')'), m: [m.n && v.group ? m.n : '', accDay(m.d)].filter(Boolean).join(' • '), a: -m.a }));
// كشف الفروع: كل فرع باشتراكه (s) وخدماته (x) وإجماليه (a)
function accBrnRows(v) {
  const by = {}, ord = [], at = (id, n) => by[id] || (ord.push(id), by[id] = { n: n, s: 0, x: [], a: 0 });
  v.sub.filter(l => l.b).forEach(l => { const o = at(l.b, l.n); o.s += l.a; o.a += l.a; if (l.d) o.x.push('اشتراك ' + accN(l.d, 'يوم', 'يومين', 'أيام')); });
  v.mov.filter(m => m.b && m.t !== 'خصم' && m.t !== 'دفعة').forEach(m => { const o = at(m.b, m.n); o.a += m.a; o.x.push(m.s + ' ' + accM(m.a) + (m.p ? '' : ' (' + accDay(m.d).replace(/\/\d+$/, '') + ')')); });
  return ord.map(i => by[i]);
}
const accName = v => (v.no ? 'فاتورة ' + v.no : 'مسودة فاتورة') + ' - ' + v.client.replace(/[\\/:*?"<>|]/g, ' ') + ' - ' + accMon(v.month);
function accInvHtml(v) {
  const logo = window.ACC_LOGO || 'logo_wide.png', tr = (t, m, a, c) => '<tr class="' + (c || '') + '"><td>' + esc(t) + (m ? '<small>' + esc(m) + '</small>' : '') + '</td><td class="n">' + accP(a) + '</td></tr>';
  const now = accR(v.subs + v.extra);
  let h = '<div class="aiv" dir="rtl"><div class="ib"><div class="top"><img src="' + logo + '" alt="مدقق"><div class="t"><b>فاتورة ' + accMon(v.month) + '</b>' + (v.no ? 'رقم ' + esc(v.no) + ' • ' + accDay(v.at.slice(0, 10)) : 'مسودة للمراجعة') + '</div></div><div class="to"><div><span>السادة</span><b>' + esc(v.client) + '</b></div><span>المبالغ بالجنيه المصري</span></div></div>' +
    '<div class="ib"><table><thead><tr><th>البند</th><th class="n">القيمة</th></tr></thead><tbody>' + accLines(v).map(l => tr(l.t, l.m, l.a)).join('') + tr('إجمالي الفاتورة', '', now, 's') +
    (v.prev ? tr(v.prev > 0 ? 'متبقي سابق' : 'رصيد سابق لكم', '', v.prev) : '') + accMinus(v).map(m => tr(m.t, m.m, m.a)).join('') + '</tbody></table></div>' +
    '<div class="ib"><div class="due"><span>' + (v.due < 0 ? 'رصيد لكم' : 'المطلوب سداده') + '</span><b>' + accP(Math.abs(v.due)) + ' جنيه</b></div></div>' + (acc.payNote ? '<div class="ib"><div class="note">' + esc(acc.payNote) + '</div></div>' : '');
  h += '</div>';
  if (!v.group) return h;
  const rows = accBrnRows(v);
  if (!rows.length) return h;
  const head = '<thead><tr><th class="q">م</th><th>الفرع</th><th class="n">الاشتراك</th><th>خدمات إضافية</th><th class="n">الإجمالي</th></tr></thead>', tot = accR(rows.reduce((t, r) => t + r.a, 0));
  h += '<div class="aiv an" dir="rtl"><div class="ib brk" style="padding-top:26px"><h4>كشف الفروع - ' + esc(v.client) + ' - ' + accMon(v.month) + '</h4></div>';
  for (let i = 0; i < rows.length; i += 4) h += '<div class="ib" style="padding-bottom:0"><table>' + (i ? '' : head) + '<tbody>' + rows.slice(i, i + 4).map((r, k) => '<tr><td class="q">' + (i + k + 1) + '</td><td style="width:200px">' + esc(r.n) + '</td><td class="n">' + (r.s ? accP(r.s) : '-') + '</td><td>' + esc(r.x.join(' • ')) + '</td><td class="n">' + accP(r.a) + '</td></tr>').join('') + '</tbody></table></div>';
  const rest = accR(now - tot);
  h += '<div class="ib"><table><tbody><tr class="s"><td>إجمالي الفروع</td><td class="n">' + accP(tot) + '</td></tr>' + (rest ? '<tr><td>بنود على المجموعة كلها</td><td class="n">' + accP(rest) + '</td></tr><tr class="s"><td>إجمالي الفاتورة</td><td class="n">' + accP(now) + '</td></tr>' : '') + '</tbody></table></div>' +
    (v.skip.length ? '<div class="ib"><div class="note">فروع من غير اشتراك في الفاتورة دي: ' + v.skip.map(s => esc(s.n) + ' (' + esc(s.w) + ')').join('، ') + '</div></div>' : '');
  return h + '</div>';
}
const accR = n => Math.round(n * 100) / 100;
let accInvCur = null;
function accInvDlg(k, id) {
  const v = k === 'i' ? acc.invoices.find(x => x.id === id) : acc.drafts.find(x => x.cid === id); if (!v) return;
  accInvCur = v;
  dlg('<div class="acinvdlg"><div class="acbar" style="margin:0"><h3 style="margin:0">' + (v.no ? 'فاتورة ' + esc(v.no) : 'راجع المسودة') + '</h3><span class="sp"></span>' +
    '<button class="btn soft" onclick="accPdf(this)">⬇️ PDF</button><button class="btn soft" onclick="accXlsx(this)">📊 إكسل</button><button class="btn soft" onclick="accPrint()">🖨️ طباعة</button><button class="btn' + (v.no ? ' green' : ' soft') + '" onclick="accWa()">💬 واتساب</button>' + (v.no ? '' : acc.lv === 3 && !v.warn.length ? '<button class="btn green" onclick="accApprove()">✅ اعتمد</button>' : '') + '<button class="btn ghost" onclick="closeDlg()">رجوع</button></div>' +
    (v.no ? '' : '<div class="hint" style="color:var(--muted);margin-top:8px">لسه مسودة: أي ملف أو ورقة من هنا بيبقى مكتوب عليها «مسودة للمراجعة». لو هتبعتها للعميل نهائي، اعتمدها الأول.</div>') + (v.warn || []).map(w => '<div class="acwarn" style="margin-top:10px">⚠️ ' + esc(w) + '</div>').join('') + (v.later ? '<div class="acwarn" style="margin-top:10px">فيه ' + v.later + ' حركة بتاريخ بعد ' + accMon(v.month) + '، هتنزل في الفاتورة الجاية.</div>' : '') + '<div class="acpaper" id="accPaper">' + accInvHtml(v) + '</div></div>');
}
async function accApprove() {
  const v = accInvCur, r = await accSend('invApprove', { month: v.month, list: [{ cid: v.cid, due: v.due }] }, '✅ اتعتمدت');
  if (r) accInvDlg('i', r.id);
}
// مشاركة واتساب: الملف بيتجهّز أول ما النافذة تفتح، علشان المتصفح ما بيسمحش بالمشاركة غير بعد الضغطة على طول
let accWaF = null;
function accWa() {
  const v = accInvCur, c = accCli(v.cid), back = 'accInvDlg(\'' + (v.no ? 'i' : 'd') + '\',\'' + (v.no ? v.id : v.cid) + '\')';
  const t = 'السلام عليكم،\n' + (v.no ? 'فاتورة مدقق رقم ' + v.no : 'مسودة فاتورة مدقق للمراجعة') + ' عن شهر ' + accMon(v.month) + '.\n' + (v.due > 0 ? 'المطلوب سداده: ' + accM(v.due) + ' جنيه.' : v.due < 0 ? 'رصيد لكم: ' + accM(-v.due) + ' جنيه.' : 'الحساب خالص، شكرًا لكم.');
  let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] }); } catch (e) { can = false; }
  accWaF = null;
  dlg('<div class="acf" id="acWaBox"><h3>مشاركة ' + (v.no ? 'الفاتورة' : 'المسودة') + ' على واتساب</h3><label for="acWaT">الرسالة</label><textarea id="acWaT" rows="4">' + esc(t) + '</textarea>' + (v.no ? '' : '<div class="acwarn" style="margin-top:8px">دي لسه مسودة، والملف مكتوب عليه «مسودة للمراجعة».</div>') +
    (can ? '<button class="btn green" id="acWaS" style="width:100%;margin-top:12px" disabled onclick="accWaShare()">⏳ بجهّز ملف الفاتورة...</button><div class="hint">بيفتح قايمة المشاركة ومعاها ملف PDF، اختار منها واتساب.</div>' : '') +
    '<button class="btn ' + (can ? 'ghost' : 'green') + '" id="acWaC" style="width:100%;margin-top:12px" disabled onclick="accWaChat()">⏳ بجهّز ملف الفاتورة...</button><div class="hint">' + (c && c.wa ? 'بيفتح شات ' + esc(v.client) : 'مفيش رقم واتساب متسجل للعميل، هتختار الشات بنفسك. بيفتح واتساب') + ' بالرسالة وينزّل الملف عندك، وإنت ترفقه في الشات.</div><div class="end"><button class="btn ghost" onclick="' + back + '">رجوع للفاتورة</button></div></div>');
  const box = $('acWaBox');
  accPdfFile(v).then(f => { if (!box.isConnected) return; accWaF = f; if ($('acWaS')) { $('acWaS').disabled = false; $('acWaS').textContent = '📤 شارك ملف الفاتورة'; } $('acWaC').disabled = false; $('acWaC').textContent = '💬 افتح الشات ونزّل الملف'; })
    .catch(e => { console.error(e); if (!box.isConnected) return; toast('مقدرتش أجهّز الملف - اتأكد من النت وجرّب تاني'); [$('acWaS'), $('acWaC')].forEach(b => { if (b) b.textContent = 'الملف ما اتجهزش'; }); });
}
async function accWaShare() {
  try { await navigator.share({ files: [accWaF], text: $('acWaT').value }); } catch (e) { if (e.name !== 'AbortError') toast('المشاركة مش شغالة على الجهاز ده - استعمل «افتح الشات»'); }
}
function accWaChat() {
  const c = accCli(accInvCur.cid), a = document.createElement('a'); a.target = '_blank'; a.rel = 'noopener'; a.href = 'https://wa.me/' + (c ? c.wa : '') + '?text=' + encodeURIComponent($('acWaT').value);
  accSaveFile(accWaF); document.body.appendChild(a); a.click(); a.remove();
}
const accLoad1 = src => new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(new Error('مقدرتش أجهّز الملف - اتأكد من النت وجرّب تاني')); document.head.appendChild(s); });
// ملف PDF: كل حتة بتتصور لوحدها علشان الجدول ما يتقطعش في نص سطر
async function accPdfFile(v) {
  if (!window.html2canvas) await accLoad1('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js');
  if (!window.jspdf) await accLoad1('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;top:0;left:-9999px;width:794px'; box.innerHTML = accInvHtml(v); document.body.appendChild(box);
  try {
    await Promise.all([...box.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }), PH = 287; let y = 0;
    for (const b of box.querySelectorAll('.ib')) {
      const cv = await window.html2canvas(b, { scale: 2, backgroundColor: '#ffffff', logging: false }), h = cv.height * 210 / cv.width;
      if (y && (b.classList.contains('brk') || y + h > PH)) { pdf.addPage(); y = b.classList.contains('brk') ? 0 : 10; }
      pdf.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', 0, y, 210, h); y += h;
    }
    return new File([pdf.output('blob')], accName(v) + '.pdf', { type: 'application/pdf' });
  } finally { box.remove(); }
}
async function accSaveFile(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
// إكسل: ورقة الفاتورة وورقة كشف الفروع، والإجماليات معادلات
async function accXlsxFile(v) {
  if (!window.ExcelJS) await accLoad1('https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js');
  const wb = new window.ExcelJS.Workbook(); wb.creator = 'مدقق';
  const nf = n => Number.isInteger(n) ? '#,##0;[Red]-#,##0' : '#,##0.00;[Red]-#,##0.00', fill = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: c } }), line = { bottom: { style: 'thin', color: { argb: 'FFDFE7F1' } } };
  const sheet = (name, widths) => { const w = wb.addWorksheet(name, { views: [{ rightToLeft: true, showGridLines: false }], pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, horizontalCentered: true, margins: { left: .4, right: .4, top: .5, bottom: .5, header: .2, footer: .2 } } }); w.columns = widths.map(x => ({ width: x })); return w; };
  const head = (w, r, vals) => { vals.forEach((t, i) => { const c = w.getCell(r, i + 1); c.value = t; c.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 }; c.fill = fill('FF0B3D6E'); c.alignment = { horizontal: 'center', vertical: 'middle' }; }); w.getRow(r).height = 22; };
  const put = (w, r, c, val, o) => { const x = w.getCell(r, c); x.value = val; x.border = line; x.font = { size: 12, bold: !!(o && o.b) }; x.alignment = { horizontal: typeof val === 'string' ? 'right' : 'center', vertical: 'middle', wrapText: true }; const n = val && typeof val === 'object' ? val.result : val; if (typeof n === 'number') x.numFmt = nf(n); if (o && o.f) x.fill = fill(o.f); return x; };
  const w = sheet('الفاتورة', [38, 40, 18]);
  try { const a = new Uint8Array(await (await fetch(window.ACC_LOGO || 'logo_wide.png')).arrayBuffer()); w.addImage(wb.addImage({ buffer: a, extension: 'png' }), { tl: { col: 0.05, row: 0.15 }, ext: { width: 190, height: 63 } }); } catch (e) { w.getCell('A1').value = 'مدقق'; w.getCell('A1').font = { bold: true, size: 20 }; }
  [24, 20, 20].forEach((h, i) => { w.getRow(i + 1).height = h; });
  w.mergeCells('B1:C1'); w.mergeCells('B2:C2');
  w.getCell('B1').value = 'فاتورة ' + accMon(v.month); w.getCell('B1').font = { bold: true, size: 18, color: { argb: 'FF0B3D6E' } }; w.getCell('B1').alignment = { horizontal: 'left' };
  w.getCell('B2').value = v.no ? 'رقم ' + v.no + ' • ' + accDay(v.at.slice(0, 10)) : 'مسودة للمراجعة'; w.getCell('B2').alignment = { horizontal: 'left' };
  w.getCell('A5').value = 'السادة: ' + v.client; w.getCell('A5').font = { bold: true, size: 15, color: { argb: 'FF0B3D6E' } }; w.getCell('C5').value = 'بالجنيه المصري'; w.getCell('C5').alignment = { horizontal: 'left' };
  head(w, 6, ['البند', 'التفاصيل', 'القيمة']);
  let r = 7; const L = accLines(v), first = r, now = accR(v.subs + v.extra);
  L.forEach(l => { put(w, r, 1, l.t); put(w, r, 2, l.m || ''); put(w, r, 3, l.a); r++; });
  const totR = r; put(w, r, 1, 'إجمالي الفاتورة', { b: 1, f: 'FFF1F6FC' }); put(w, r, 2, '', { f: 'FFF1F6FC' }); put(w, r, 3, L.length ? { formula: 'SUM(C' + first + ':C' + (r - 1) + ')', result: now } : 0, { b: 1, f: 'FFF1F6FC' }); r++;
  (v.prev ? [{ t: v.prev > 0 ? 'متبقي سابق' : 'رصيد سابق لكم', m: '', a: v.prev }] : []).concat(accMinus(v)).forEach(l => { put(w, r, 1, l.t); put(w, r, 2, l.m || ''); put(w, r, 3, l.a); r++; });
  put(w, r, 1, v.due < 0 ? 'رصيد لكم' : 'المطلوب سداده'); put(w, r, 2, ''); put(w, r, 3, { formula: (v.due < 0 ? '-' : '') + 'SUM(C' + totR + ':C' + (r - 1) + ')', result: Math.abs(v.due) });
  [1, 2, 3].forEach(c => { const x = w.getCell(r, c); x.fill = fill('FF1479D3'); x.font = { bold: true, size: 15, color: { argb: 'FFFFFFFF' } }; }); w.getRow(r).height = 30;
  if (acc.payNote) { r += 2; w.mergeCells(r, 1, r, 3); w.getCell(r, 1).value = acc.payNote; w.getCell(r, 1).alignment = { wrapText: true, horizontal: 'right', vertical: 'top' }; w.getRow(r).height = 18 * Math.max(1, acc.payNote.split('\n').length, Math.ceil(acc.payNote.length / 85)); }
  const rows = v.group ? accBrnRows(v) : [];
  if (rows.length) {
    const b = sheet('كشف الفروع', [7, 30, 14, 42, 15, 15]); b.mergeCells('A1:F1');
    b.getCell('A1').value = 'كشف الفروع - ' + v.client + ' - ' + accMon(v.month) + (v.no ? ' - فاتورة ' + v.no : ' - مسودة'); b.getCell('A1').font = { bold: true, size: 15, color: { argb: 'FF0B3D6E' } }; b.getCell('A1').alignment = { horizontal: 'right' }; b.getRow(1).height = 28;
    head(b, 2, ['م', 'الفرع', 'الاشتراك', 'خدمات إضافية', 'قيمة الخدمات', 'الإجمالي']); b.views = [{ rightToLeft: true, showGridLines: false, state: 'frozen', ySplit: 2 }]; b.pageSetup.printTitlesRow = '1:2';
    rows.forEach((x, i) => { const k = i + 3; put(b, k, 1, i + 1); put(b, k, 2, x.n); put(b, k, 3, accR(x.s)); put(b, k, 4, x.x.join(' • ')); put(b, k, 5, accR(x.a - x.s)); put(b, k, 6, { formula: 'C' + k + '+E' + k, result: accR(x.a) }); if (x.x.join(' • ').length > 46) b.getRow(k).height = 16 * Math.ceil(x.x.join(' • ').length / 46); });
    const e = rows.length + 2, t = e + 1, sum = (c, f) => ({ formula: 'SUM(' + c + '3:' + c + e + ')', result: accR(rows.reduce((s, x) => s + f(x), 0)) }), o = { b: 1, f: 'FFF1F6FC' };
    put(b, t, 1, '', o); put(b, t, 2, 'إجمالي الفروع', o); put(b, t, 3, sum('C', x => x.s), o); put(b, t, 4, '', o); put(b, t, 5, sum('E', x => x.a - x.s), o); put(b, t, 6, sum('F', x => x.a), o);
    if (v.skip.length) { b.mergeCells(t + 2, 1, t + 2, 6); const c = b.getCell(t + 2, 1); c.value = 'فروع من غير اشتراك في الفاتورة دي: ' + v.skip.map(s => s.n + ' (' + s.w + ')').join('، '); c.alignment = { wrapText: true, horizontal: 'right', vertical: 'top' }; b.getRow(t + 2).height = 16 * Math.ceil(c.value.length / 100); }
  }
  wb.eachSheet(x => x.eachRow(q => q.eachCell(c => { if (typeof c.value === 'string') c.alignment = Object.assign({}, c.alignment, { readingOrder: 'rtl' }); }))); // «37 فرع × 1,800» ما تتقلبش
  return new File([await wb.xlsx.writeBuffer()], accName(v) + '.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
async function accMake(btn, make) {
  const t = btn.textContent; btn.disabled = true; btn.textContent = '⏳ بجهّز...';
  try { await accSaveFile(await make(accInvCur)); toast('✅ الملف جاهز'); } catch (e) { console.error(e); toast(/[\u0600-\u06FF]/.test(msg(e)) ? msg(e) : 'مقدرتش أجهّز الملف - جرّب تاني'); }
  btn.disabled = false; btn.textContent = t;
}
const accPdf = btn => accMake(btn, accPdfFile), accXlsx = btn => accMake(btn, accXlsxFile);
// طباعة: الفاتورة لوحدها في إطار مخفي علشان شاشة الداش بورد ما تتطبعش معاها
async function accPrint() {
  const old = $('accFrame'); if (old) old.remove();
  const f = document.createElement('iframe'); f.id = 'accFrame'; f.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;height:1123px;border:0'; document.body.appendChild(f);
  const d = f.contentDocument; d.open();
  d.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(accName(accInvCur)) + '</title><base href="' + esc(document.baseURI) + '"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap">' + $('accCss').outerHTML +
    '<style>@page{size:A4;margin:10mm 0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body{margin:0;background:#fff}.aiv{width:100%}.aiv .top{padding-top:4px}.ib{break-inside:avoid}.brk{break-before:page;break-after:avoid;padding-top:0!important}</style></head><body>' + accInvHtml(accInvCur) + '</body></html>'); d.close();
  try {
    await Promise.race([Promise.all([...d.images].map(i => i.decode().catch(() => {})).concat(new Promise(ok => { const l = d.querySelector('link'); if (l.sheet) ok(); l.onload = l.onerror = ok; }).then(() => d.fonts && d.fonts.ready))), new Promise(ok => setTimeout(ok, 4000))]);
    f.contentWindow.focus(); f.contentWindow.print();
  } catch (e) { toast('الطباعة مش متاحة هنا - نزّل PDF واطبعه'); }
}
