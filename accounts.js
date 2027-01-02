// ===== 💰 «الحسابات» في داش بورد الدعم (30/12/2026): العملاء والخدمات والدفعات وفواتير الشهر =====
// السيرفر: Accounts.gs (كل الحسبة والمنع هناك). الشاشة دي بتعرض وتبعت بس. الزرار بيظهر للي ليه صلاحية.
let acc = null, acs = null, acb = null, aco = null, accMeR = { lv: 0, pay: 0, off: 0 }, accV = { tab: 'home', cid: '', sub: 'mov', q: '', month: '' }, accBusy = false;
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
  '.accards{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:16px}.accards button{border-radius:16px;padding:12px 16px;color:#fff;background:var(--navy);text-align:start;display:flex;flex-direction:column;align-items:flex-start;transition:transform .12s}.accards button:hover{transform:translateY(-2px)}.accards em{font-style:normal;font-size:12.5px;margin-top:auto;padding-top:6px;text-decoration:underline;text-underline-offset:3px}.accards button:nth-child(2){background:#1A8A3E}.accards button:nth-child(3){background:var(--blue)}.accards button:nth-child(4){background:#7A5A00}.accards small{display:block;font-weight:600;opacity:.95}.accards b{font-size:24px;line-height:1.5}' +
  '.achubs{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}.achub{background:#fff;border:1.5px solid var(--line);border-radius:18px;padding:16px;text-align:start;display:flex;flex-direction:column;align-items:flex-start;gap:3px;color:var(--text)}.achub:hover{border-color:var(--blue);background:var(--sky)}.achub i{font-style:normal;font-size:28px;line-height:1.3}.achub b{font-size:17px;color:var(--navy)}.achub small{color:var(--muted);font-weight:600}.ach3{color:var(--navy);margin:20px 0 6px;font-size:17px}.acdet{border:1.5px solid var(--line);border-radius:14px;padding:10px 14px;margin-bottom:10px}.acdet summary{display:flex;justify-content:space-between;gap:10px;cursor:pointer;font-size:17px;color:var(--navy)}.acdet summary::before{content:"▾";margin-inline-end:2px}.acdet summary b{flex:1}.actbl tr.go{cursor:pointer}.actbl tr.go:hover td{background:var(--sky)}.actbl tfoot td{font-weight:800;color:var(--navy);background:#F1F6FC}.acflt input,.acflt select{width:auto;flex:1;min-width:140px}.acchip.bad{background:#FDE7E5;color:#A3211A}button.acchip{font-family:inherit;border:0;cursor:pointer;margin-top:5px;padding:3px 10px;text-align:start;line-height:1.6}button.acchip:hover{text-decoration:underline}.acsndq{border:2px solid #1A7A38;background:#F0FAF3;border-radius:14px;padding:12px 14px;margin:10px 0}.acsndq b{font-size:17px;color:var(--navy)}.acsndq .acseg{margin:10px 0 0}.acsndq.ok{font-weight:700;color:#1A7A38}.acrem{border:2px solid #E3A33B;background:#FFFBF2;border-radius:18px;padding:12px 16px;margin-bottom:16px}.acrem h3{margin:0;font-size:18px;color:var(--navy)}.acrem .acbar{margin:0}.acrem .acrow:last-child{border-bottom:0}.acrem details{margin-top:6px}.acrem summary{cursor:pointer;font-weight:700;color:var(--blue-2);padding:4px 0}.acrem .r{text-align:start}.acrem .ok{color:#1A7A38;font-weight:700;padding:6px 0}.acpm{display:flex;flex-direction:column;font-size:12.5px;color:var(--muted);font-weight:700}.acrow.acpr{grid-template-columns:minmax(0,1fr) 150px 150px 150px}' +
  '.acposb{width:100%;display:flex;align-items:center;gap:14px;text-align:start;background:linear-gradient(120deg,#0B3D6E,#1479D3);color:#fff;border-radius:18px;padding:14px 18px;margin-bottom:12px}.acposb i{font-style:normal;font-size:30px;line-height:1}.acposb span{flex:1}.acposb b{display:block;font-size:20px}.acposb small{font-weight:600;opacity:.95}.acposb em{font-style:normal;font-size:24px}.acposr{display:flex;justify-content:space-between;align-items:center;gap:10px;border-radius:16px;padding:14px 18px;font-weight:800;font-size:18px;margin-bottom:10px}.acposr .acnum{font-size:26px}.acwals{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:10px 0 14px}.acwals div{border:1.5px solid var(--line);border-radius:14px;padding:10px 14px}.acwals small{display:block;color:var(--muted);font-weight:700}.acwals b{font-size:20px;color:var(--navy)}' +
  '.acwp{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:7px}.acwp button{background:#fff;border:2px solid var(--line);border-radius:13px;padding:9px 5px;color:var(--navy);font-size:14px;display:flex;flex-direction:column;align-items:center;gap:1px;line-height:1.45}.acwp button i{font-style:normal;font-size:20px}.acwp button small{font-size:12px;color:var(--muted)}.acwp button.on{border-color:var(--blue);background:var(--sky);box-shadow:0 0 0 2px var(--blue)}.acwp.need button{border-color:#E08A84}.acw1{color:#A3211A;font-size:13px;font-weight:700;margin-top:5px;min-height:1px}' +
  /* 🎨 الصفحة الرئيسية */
  '.achome{display:grid;gap:16px}.achome button{font-family:inherit}.achome svg{fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
  '.achr{position:relative;overflow:hidden;cursor:pointer;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.75fr);gap:22px;align-items:center;border-radius:28px;padding:26px 30px;color:#fff;background:radial-gradient(90% 160% at 100% 0,#1F6FE5 0,transparent 60%),radial-gradient(70% 150% at 0 100%,#0C8F7A 0,transparent 62%),#0A2A52;box-shadow:0 18px 40px -12px rgba(10,42,82,.55)}.achr1 small{display:block;font-size:15px;font-weight:700;color:#CFE2FF}.achr1 b{display:block;font-size:52px;font-weight:800;line-height:1.25;letter-spacing:-.5px}.achr1 .achr0{font-size:23px;margin:6px 0 10px}.achrl{display:inline-block;margin-top:8px;font-weight:700;font-size:14px;background:rgba(255,255,255,.16);border-radius:999px;padding:5px 15px;transition:background .15s}.achr:hover .achrl{background:rgba(255,255,255,.28)}' +
  '.achr2{display:grid;grid-template-columns:auto 1fr auto 1fr auto 1.15fr;align-items:center;gap:10px}.achr2>div{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:20px;padding:15px 16px;min-width:0}.achr2>div.t{background:#fff;color:#0A2A52;border-color:#fff}.achr2 small{display:block;font-weight:700;font-size:13.5px;color:#D6E5FB}.achr2 .t small{color:#41566F}.achr2 b{display:block;font-size:27px;font-weight:800;line-height:1.45}.achr2 span:not(.acnum){font-size:12.5px;color:#C3D6F2;font-weight:600}.achr2 .t span:not(.acnum){color:#5A6B7F}.achr2 b.g{color:#7FF0BE}.achr2 b.r{color:#FFB9A8}.achr2 .t b.r{color:#B3261E}.achr2>i{font-style:normal;font-size:26px;font-weight:700;color:#A9C4EA}.achw{height:34px;width:70%;border-radius:10px;background:rgba(255,255,255,.18);animation:achp 1.1s ease-in-out infinite alternate}.achr1 .achw{height:56px;width:60%}.t .achw{background:#E1E9F3}@keyframes achp{to{opacity:.45}}' +
  '.acmid{display:grid;grid-template-columns:1.7fr 1fr 1fr;gap:16px}.acm{border-radius:24px;padding:18px 20px;text-align:start;border:0;position:relative}.acm1{display:flex;align-items:center;gap:20px;background:#fff;box-shadow:inset 0 0 0 1.5px #E1E9F3}.acring{width:128px;height:128px;flex:none}.acring circle{stroke:#FFE3D3;stroke-width:13}.acring circle.v{stroke:#12A05C;transform:rotate(-90deg);transform-origin:50% 50%}.acring text{fill:#0A2A52;stroke:none;font-size:27px;font-weight:800;text-anchor:middle;font-family:inherit;direction:ltr}.acring text.s{font-size:13px;font-weight:700;fill:#56657A}.acm1b{flex:1;min-width:0;display:grid;gap:4px}.acm1b button{background:none;border-radius:14px;padding:7px 12px;text-align:start;display:block;width:100%}.acm1b button:hover{background:#F2F6FB}.acm small{display:block;font-size:14px;font-weight:700;color:#41566F}.acm b{display:block;font-size:29px;font-weight:800;line-height:1.35}.acm1b span:not(.acnum){font-size:12.5px;color:#56657A;font-weight:600}' +
  '.acm2,.acm3{display:flex;flex-direction:column;align-items:flex-start;transition:transform .15s}.acm2:hover,.acm3:hover{transform:translateY(-3px)}.acm2{background:#DDE9FF;color:#123E9C}.acm3{background:#ECE4FF;color:#4B2A9B}.acm2 small,.acm3 small{color:inherit}.acm2>i,.acm3>i{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#fff;background:#2459D6;margin-bottom:8px}.acm3>i{background:#6B45C9}.acm i svg{width:25px;height:25px}.acm2>span,.acm3>span{font-size:13px;font-weight:600;line-height:1.7}.acbr{width:100%;height:8px;border-radius:9px;background:#A9C3FA;overflow:hidden;margin:6px 0 5px}.acbr u{display:block;height:100%;background:#2459D6;border-radius:9px}' +
  '.acgs{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:16px}.acg{border-radius:24px;padding:8px;background:var(--b)}.gi{--c:#0B7A45;--b:#DDF5E7}.go{--c:#C0392B;--b:#FFE5DF}.gt{--c:#0B6A8A;--b:#DBF1F7}.acgh{padding:9px 14px 11px;display:flex;align-items:baseline;gap:9px}.acg h3{margin:0;font-size:20px;font-weight:800;color:var(--c)}.acgh small{color:var(--c);font-weight:600}.acg button{width:100%;display:flex;align-items:center;gap:13px;background:#fff;border-radius:18px;padding:12px 13px;text-align:start;margin-top:6px;transition:transform .15s,box-shadow .15s}.acgh+button{margin-top:0}.acg button:hover{transform:translateX(-4px);box-shadow:0 6px 16px rgba(10,42,82,.13)}.acg button i{flex:none;width:48px;height:48px;border-radius:15px;display:grid;place-items:center;background:var(--c);color:#fff}.acg i svg{width:27px;height:27px}.acg button span{flex:1;min-width:0}.acg button>span b{display:block;font-size:17px;font-weight:700;color:#0A2A52;line-height:1.4}.acg button>span small{color:#4C5B6E;font-size:13.5px;font-weight:600}.acg button>span .acnum{display:inline}.acg small u{text-decoration:none;color:var(--c);font-weight:800}.acg em{font-style:normal;font-size:21px;color:var(--c)}' +
  '@media(max-width:1000px){.achr{grid-template-columns:1fr;gap:14px}.acmid{grid-template-columns:1fr 1fr}.acm1{grid-column:1/-1}}@media(max-width:700px){.achome{gap:12px}.achr{padding:20px 16px;border-radius:24px}.achr1 b{font-size:42px}.achr2{grid-template-columns:1fr auto 1fr;gap:8px}.achr2>div{padding:11px 12px}.achr2>i.p,.achr2>i:nth-of-type(3){display:none}.achr2>div.t{grid-column:1/-1}.achr2 b{font-size:22px}.achr2 .t b{font-size:28px}.acm1{gap:8px;padding:14px 12px}.acring{width:96px;height:96px}.acm b{font-size:23px}.acm1b button{padding:5px 8px}.acmid{gap:10px}.acm2,.acm3{padding:14px}.acgs{grid-template-columns:1fr}}@media(prefers-reduced-motion:reduce){.achome *{transition:none!important;animation:none!important}}' +
  '.acrow{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1.3fr) minmax(110px,1fr) auto;gap:10px;align-items:center;padding:12px 6px;border-bottom:1px solid var(--line)}.acrow.go{cursor:pointer}.acrow.go:hover{background:var(--sky)}.acrow b{color:var(--navy)}.acrow small{color:var(--muted);display:block}.acrow .r{font-weight:800;font-size:17px}' +
  '.acdue{color:#B3261E}.acok{color:#1A7A38}.acchip{display:inline-block;border-radius:999px;padding:1px 10px;font-size:12px;font-weight:700;background:var(--sky);color:var(--blue-2)}.acchip.off{background:#ECEFF3;color:#56616E}.acchip.inv{background:#E3F4E8;color:#1A7A38}.acchip.arr{background:#FFF0D6;color:#7A4B00}' +
  '.acwrap{overflow-x:auto}.actbl{width:100%;border-collapse:collapse;font-size:14px}.actbl th{text-align:start;color:var(--muted);font-size:12.5px;padding:7px 8px;border-bottom:2px solid var(--line);white-space:nowrap}.actbl td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top}.actbl tr.x td{color:#8A95A1;text-decoration:line-through}.actbl tr.x td:last-child{text-decoration:none}.actbl small{color:var(--muted);display:block}.actbl button,.acsm{padding:4px 11px!important;font-size:13px!important}' +
  '.acwarn{background:#FFF6E0;color:#6B4600;border-radius:12px;padding:9px 13px;margin-bottom:10px;font-weight:600;font-size:14px}.acbig{font-size:26px;font-weight:800}' +
  '.acf label{display:block;font-size:13px;font-weight:700;color:var(--navy);margin:10px 0 3px}.acf .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.acf textarea{width:100%;border:1.5px solid var(--line);border-radius:12px;padding:9px 11px;font:inherit}.acf label.ln{display:flex;gap:8px;align-items:center;font-size:15px}.acf input[type=checkbox],.acf input[type=radio]{width:19px;height:19px;flex:none}.acf .end{display:flex;gap:8px;margin-top:16px}.acf .hint{color:var(--muted);font-size:13px;margin-top:4px}.acx{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) auto;gap:6px;margin-top:6px}.acprc{display:grid;grid-template-columns:minmax(0,1fr) 170px;gap:10px;align-items:center;padding:8px 6px;border-bottom:1px solid var(--line);max-width:560px;font-weight:700;color:var(--navy)}.acpk{position:relative}.acpkl{position:absolute;top:calc(100% + 4px);inset-inline:0;max-height:260px;overflow-y:auto;background:#fff;border:1.5px solid var(--blue);border-radius:12px;box-shadow:0 12px 30px rgba(11,61,110,.22);z-index:5;padding:4px}.acpkl div{padding:9px 12px;border-radius:8px;cursor:pointer}.acpkl div:hover{background:var(--bg)}.acpkl div.on{background:var(--sky);color:var(--blue-2);font-weight:700}.acpkl p{margin:0;padding:10px 12px;color:var(--muted)}.acpick{max-height:210px;overflow:auto;border:1.5px solid var(--line);border-radius:12px;padding:4px 10px}' +
  '#dlg .box:has(.acinvdlg){width:min(880px,100%);max-height:94vh}.acpaper{border:1px solid var(--line);overflow-x:auto;margin:10px 0;background:#fff}' +
  '@media(max-width:700px){.accards{grid-template-columns:1fr 1fr}.achubs{grid-template-columns:1fr 1fr}.achub{padding:12px}.achub b{font-size:15px}.acrow.acpr{grid-template-columns:1fr 1fr}.acrow.acpr>b{grid-column:1/-1}.accards b{font-size:20px}.acrow.go>span{display:none}.acrow{grid-template-columns:minmax(0,1fr) auto}.acrow .c2{grid-column:1}.acrow .c4{grid-column:1/-1}#pageAcc .pane{padding:12px}}' +
  /* ورقة الفاتورة: عرض ثابت 794 = A4 */
  '.acseg{display:flex;gap:8px;margin:4px 0 12px}.acseg button{flex:1;background:#fff;border:1.5px solid var(--line);color:var(--text)}.acseg button.on{background:var(--sky);border-color:var(--blue);color:var(--blue-2)}' +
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
      accMeR = { lv: r.lv || 0, pay: r.pay || 0, off: r.off || 0 };
      if ((r.lv > 0 || r.pay > 0 || r.off > 0) && !$('navAcc')) { const b = document.createElement('button'); b.id = 'navAcc'; b.innerHTML = '<i>💰</i><span>الحسابات</span><span class="nbadge hidden" id="accBadge"></span>'; b.onclick = () => window.page('acc'); nav.append(b); }
      if (r.lv > 0) accRemGet();
    } catch (e) { if (/النت|fetch|network/i.test(msg(e))) setTimeout(() => { asked = ''; }, 30000); }
  }
  window.page = function (p) {
    page0(p);
    st.classList.toggle('hidden', p !== 'acc');
    if ($('navAcc')) $('navAcc').classList.toggle('on', p === 'acc');
    if (p === 'acc') accJob = accLoad();
  };
  check(); setInterval(check, 3000);
  setInterval(() => { if (!document.hidden && token && accMeR.lv && st.classList.contains('hidden')) accRemGet(); }, 20 * 60000);
})();
// ---------- 🔔 تاسك إرسال الفاتورة: السيرفر بيحسبها (accRem_)، وبتبان للي ليه صلاحية الحسابات بس ----------
let accJob = null, accRemX = { d: 3, list: [] };
const accRemDue = () => accRemX.list.filter(x => x.now);
function accRemSet(x) {
  if (!x) return;
  accRemX = x; const n = accRemDue().length, b = $('accBadge');
  if (b) { b.textContent = n || ''; b.classList.toggle('hidden', !n); }
  if (typeof hmNewPane === 'function') hmNewPane();
  if (typeof hmHome === 'function') hmHome();
}
async function accRemGet() { const t = token; try { const r = await api('accRem', { token }); if (t === token) accRemSet(r); } catch (e) { /* السيرفر لسه قديم أو النت فصل: المرة الجاية */ } }
// من «الجديد علينا» أو من الحسابات: يفتح إرسال الفاتورة على طول
async function accRemGo(iid) {
  if ($('pageAcc').classList.contains('hidden')) { window.page('acc'); await accJob; }
  const v = acc && acc.invoices.find(x => x.id === iid); if (!v) return toast('مقدرتش أفتح الفاتورة - اعمل تحديث وجرّب تاني');
  accInvCur = v; accWa();
}
const accRemWhen = x => x.n ? 'اتبعتت ' + accTimes(x.n) + ' • آخر مرة ' + accTm(x.last) : 'لسه ما اتبعتتش خالص';
const accRemRow = x => '<div class="acrow"><div><b>ابعت فاتورة ' + esc(x.client) + '</b><small>فاتورة ' + esc(x.no) + ' • ' + accMon(x.month) + ' • ' + accRemWhen(x) + '</small></div><div class="c2">' + (x.now ? '<span class="acchip arr">' + (x.n ? 'ميعاد التذكير جه' : 'أول إرسال') + '</span>' : '<span class="acchip off">' + (x.days ? 'الجاي ' + accDay(x.due) : 'التكرار واقف') + '</span>') + '</div><div class="r">باقي ' + accP(x.owe) + '</div><div class="c4" style="display:flex;gap:6px">' +
  (acc.lv === 3 ? '<button class="btn soft" title="ميعاد التكرار" aria-label="ميعاد تكرار ' + esc(x.client) + '" onclick="accRemDlg(\'' + x.cid + '\')">⏱️</button>' : '') + '<button class="btn ' + (x.now ? 'green' : 'soft') + '" style="flex:1" onclick="accRemGo(\'' + x.iid + '\')">💬 ابعت</button></div></div>';
function accRemBox() {
  const R = acc.rem; if (!R || !R.list.length) return '';
  const now = R.list.filter(x => x.now), next = R.list.filter(x => !x.now);
  return '<section class="acrem"><div class="acbar"><h3>🔔 فواتير محتاجة تتبعت' + (now.length ? ' (' + now.length + ')' : '') + '</h3><span class="sp"></span>' + (acc.lv === 3 ? '<button class="btn soft" onclick="accRemDlg(\'\')">⏱️ كل ' + accDays(R.d) + '</button>' : '<small>كل ' + accDays(R.d) + '</small>') + '</div>' +
    (now.length ? now.map(accRemRow).join('') : '<div class="ok">✅ كله اتبعت، ومفيش تذكير مستني النهارده</div>') +
    (next.length ? '<details><summary>اللي جاي والواقف (' + next.length + ')</summary>' + next.map(accRemRow).join('') + '</details>' : '') + '</section>';
}
const accDays = n => n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? n + ' أيام' : n + ' يوم';
function accRemDlg(cid) {
  const x = cid && acc.rem.list.find(y => y.cid === cid), c = cid && accCli(cid); if (cid && !x) return;
  dlg('<div class="acf"><h3>ميعاد تكرار الإرسال</h3><p>' + (c ? esc(c.name) : 'لكل العملاء') + '</p>' + (c ? '<label for="arK">التكرار</label><select id="arK" onchange="$(\'arB\').classList.toggle(\'hidden\',this.value!==\'own\')">' + accOpt([['', 'زي الكل (كل ' + accDays(acc.rem.d) + ')'], ['own', 'ميعاد خاص بالعميل ده'], ['off', 'واقف: ما تفكرنيش بيه']], !x.own ? '' : x.days ? 'own' : 'off') + '</select>' : '') +
    '<div id="arB"' + (c && !(x.own && x.days) ? ' class="hidden"' : '') + '><label for="arD">يتكرر كل كام يوم؟</label><input id="arD" type="number" min="1" max="60" inputmode="numeric" value="' + (c && x.days ? x.days : acc.rem.d) + '"></div><div class="hint">العدّ من آخر مرة اتبعتت. والتاسك بيقفل لوحده أول ما الحساب يتدفع كله.</div>' +
    '<div class="end"><button class="btn" onclick="accRemSave(\'' + cid + '\')">💾 احفظ</button><button class="btn ghost" onclick="closeDlg()">رجوع</button></div></div>');
}
function accRemSave(cid) {
  const k = $('arK') ? $('arK').value : 'own', n = $('arD').value.trim();
  if (k === 'own' && !(Number(n) >= 1 && Number(n) <= 60)) return toast('اكتب عدد أيام من 1 لـ 60');
  accSend('remSave', { cid, days: k === 'own' ? n : k === 'off' ? 0 : '' }, '✅ اتحفظ');
}
async function accLoad() {
  const box = $('pageAcc');
  if (!acc) box.innerHTML = '<div class="pane"><div class="empty"><span class="spin"></span></div></div>';
  try {
    if (!accMeR.lv && !accMeR.pay && !accMeR.off) { const r = await api('accMe', { token }); accMeR = { lv: r.lv || 0, pay: r.pay || 0, off: r.off || 0 }; }
    if (accMeR.lv) acc = await api('accGet', { token, month: accV.month }, true);
    else acc = { lv: 0, pay: accMeR.pay, off: accMeR.off, cur: '', clients: [], branches: [], moves: [], invoices: [], drafts: [], services: [] }; // ليه المرتبات بس
    accRender(); if (acc.pay) acsLoad(); if ((['box', 'pos'].includes(accV.tab) || (accV.tab === 'home' && acc.lv === 3)) && !accV.cid) acbLoad(); if (accV.tab === 'off') acoLoad();
  }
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

// ---------- الشاشة: كروت الأرقام + كروت الأقسام، وكل واحد بيفتح شاشته ----------
const ACC_SEC = { cli: 'العملاء', inv: 'الفواتير', svc: 'الخدمات اللي قدمناها', mon: 'حساب الشهور', pay: 'المرتبات', exp: 'مصاريف المكتب', box: 'الخزنة', off: 'خزنة المكتب', pos: 'الموقف المالي', set: 'الإعدادات', due: 'المطلوب تحصيله', paid: 'اللي اتحصّل', inc: 'الإيراد', pass: 'دفعناه عن العملاء' };
function accGo(tab, m) { accV.tab = tab; accV.cid = ''; if (m) accV.m = m; accRender(); window.scrollTo(0, 0); if (tab === 'pay' || tab === 'mon') acsLoad(); if (tab === 'box' || tab === 'pos' || (tab === 'home' && acc.lv === 3)) acbLoad(); if (tab === 'off') acoLoad(); }
const accSum = (l, f) => accR(l.reduce((t, x) => t + f(x), 0));
const accLiveM = m => acc.moves.filter(x => !x.cancel && x.day.slice(0, 7) === m);
// كل أرقام شهر: الاشتراكات من فواتيره (ولو لسه ما اتعتمدتش: من المسودة) + الحركات بتاريخه
function accMonthly(m) {
  const subs = []; acc.invoices.filter(v => v.month === m).forEach(v => v.sub.forEach(l => subs.push(Object.assign({ cid: v.cid, per: v.period }, l))));
  if (acc.bill === m) acc.clients.forEach(c => c.pendL.forEach(l => subs.push(Object.assign({ cid: c.id, per: c.pendM, pend: 1 }, l))));
  const mv = accLiveM(m), of = (...t) => mv.filter(x => t.includes(x.type)), a = l => accSum(l, x => x.amount), r = { m, subs, svc: of('خدمة', 'إضافة'), disc: of('خصم'), paid: of('دفعة'), pass: of('مصروف') };
  r.subT = accSum(subs, l => l.a); r.svcT = a(r.svc); r.discT = a(r.disc); r.paidT = a(r.paid); r.passT = a(r.pass); r.inc = accR(r.subT + r.svcT - r.discT);
  return r;
}
function accMonths() {
  const l = acc.moves.map(x => x.day.slice(0, 7)).concat(acc.invoices.map(v => v.month), (acc.exps || []).map(x => x.month), acc.cur).sort(), out = []; let y = +acc.cur.slice(0, 4), n = +acc.cur.slice(5);
  for (let i = 0; i < 36; i++) { const m = y + '-' + ('0' + n).slice(-2); if (m < l[0]) break; out.push(m); if (!--n) { n = 12; y--; } }
  return out;
}
const accMSel = (fn, val, all) => `<select id="acMS" style="width:auto" aria-label="الشهر" onchange="${fn}">${accOpt((all ? [['', 'كل الشهور']] : []).concat(accMonths().map(m => [m, accMon(m)])), val)}</select>`;
const accGroup = (l, key, val) => { const g = {}; l.forEach(x => { const k = key(x); (g[k] = g[k] || { k, n: 0, a: 0, l: [] }).n++; g[k].a = accR(g[k].a + val(x)); g[k].l.push(x); }); return Object.values(g).sort((a, b) => b.a - a.a); };
const accTbl = (heads, rows, foot) => rows.length ? `<div class="acwrap"><table class="actbl"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr${r.go ? ` class="go" onclick="${r.go}"` : ''}>${(r.c || r).map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody>${foot ? `<tfoot><tr>${foot.map(x => `<td>${x}</td>`).join('')}</tr></tfoot>` : ''}</table></div>` : '<div class="empty" style="padding:26px">مفيش حاجة هنا</div>';
const accCName = id => { const c = accCli(id); return c ? c.name : ''; };
const accBName = m => { const b = m.bid && accBrn(m.bid), c = accCli(m.cid); return b && c && c.group === 'نعم' ? b.name : ''; };

function accRender() {
  accRemSet(acc.rem);
  if (accV.cid && acc.lv && accCli(accV.cid)) return accRenderCli();
  accV.cid = '';
  const boss = acc.lv === 3; let t = accV.tab;
  if (!acc.lv) t = acc.pay && !(t === 'off' && acc.off) ? 'pay' : 'off';
  if (!ACC_SEC[t] || (['set', 'exp', 'box', 'pos'].includes(t) && !boss) || (t === 'pay' && !acc.pay) || (t === 'off' && !acc.off)) t = 'home';
  accV.tab = t; if (!accV.m || !acc.lv) accV.m = acc.cur;
  const act = acc.lv > 1 && acc.clients.length ? '<button class="btn" onclick="accMovDlg(\'خدمة\')">＋ خدمة</button><button class="btn green" onclick="accMovDlg(\'دفعة\')">＋ دفعة</button>' : '';
  const head = t === 'home' ? '<h2>الحسابات</h2><span class="sp"></span>' + act : (acc.lv ? '<button class="btn soft" onclick="accGo(\'home\')">→ الحسابات</button>' : acc.pay && acc.off ? '<button class="btn soft" onclick="accGo(\'' + (t === 'off' ? 'pay' : 'off') + '\')">' + (t === 'off' ? '💵 المرتبات' : '🧰 خزنة المكتب') + '</button>' : '') + '<h2>' + ACC_SEC[t] + '</h2><span class="sp"></span>' + (t === 'cli' || t === 'svc' ? act : '');
  const body = { home: accHome, cli: accCliTab, inv: accInvTab, svc: accSvcView, mon: accMonView, pay: acsView, exp: accExpView, box: acbView, off: acoView, pos: acbPos, set: accSetTab, due: accDueView, paid: accPaidView, inc: accIncView, pass: accPassView }[t]();
  $('pageAcc').innerHTML = '<div class="pane"><div class="acbar">' + head + '<button class="btn soft" onclick="accLoad()" title="تحديث" aria-label="تحديث">⟳</button></div>' + body + '</div>';
  if (t === 'cli' && acc.clients.length) accCliList();
  if (t === 'inv') accInvList();
  if (t === 'svc') accSvcList2();
}
// أيقونات الصفحة الرئيسية (خطوط بيضا أو ملونة حسب المكان)
const ACC_IC = {
  cli: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.5-3.6 2.9-5.4 6-5.4s5.500 1.800 6 5.400"/><path d="M15.500 5.200a3 3 0 0 1 0 5.700M17.500 14c2 .7 3.200 2.400 3.500 5"/>',
  inv: '<path d="M6 3h12v18l-2.400-1.600L13.200 21 12 20l-1.200 1-2.400-1.600L6 21z"/><path d="M9.200 8h5.600M9.200 12h5.600"/>',
  svc: '<path d="M14.500 6.300a4 4 0 0 1 5-1l-2.700 2.700.4 1.800 1.800.4 2.300-2.300a4.200 4.200 0 0 1-5.700 4.800L8 20.300a2 2 0 0 1-2.900-2.900l7.600-7.600a4 4 0 0 1 1.800-3.500z"/>',
  pay: '<rect x="3" y="6" width="18" height="12" rx="2.500"/><circle cx="12" cy="12" r="2.700"/><path d="M6.300 9.500v5M17.700 9.500v5"/>',
  exp: '<path d="M4 11.200 12 4.500l8 6.700"/><path d="M6 10v9.500h12V10"/><path d="M10 19.500v-5h4v5"/>',
  off: '<rect x="3.500" y="8" width="17" height="11.500" rx="2.500"/><path d="M9 8V6.500A1.500 1.500 0 0 1 10.500 5h3A1.500 1.500 0 0 1 15 6.500V8M3.500 13h17M12 11.800v2.400"/>',
  box: '<rect x="3.500" y="4" width="17" height="15" rx="2.500"/><circle cx="12" cy="11.500" r="3.500"/><path d="M12 8v1.500M12 13.500V15M8.500 11.500H10M14 11.500h1.500M6.500 19v1.500M17.500 19v1.500"/>',
  mon: '<path d="M4 20h16"/><rect x="5.500" y="11.500" width="3" height="6" rx="1"/><rect x="10.500" y="7.500" width="3" height="10" rx="1"/><rect x="15.500" y="4" width="3" height="13.500" rx="1"/>',
  set: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h7M15 17h5"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="13" cy="17" r="2"/>',
  inc: '<path d="M4 16.500 9.500 11l3.500 3.500L20 7"/><path d="M15 7h5v5"/>', pass: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>'
};
const accIc = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ACC_IC[k]}</svg>`;
function accHome() {
  const s = acc.sum, M = accMonthly(acc.cur), on = acc.clients.filter(c => c.active !== 'لا').length, dr = acc.drafts.filter(d => !d.empty).length, boss = acc.lv === 3;
  const all = accR(s.paid + s.due), pc = all > 0 ? Math.round(s.paid / all * 100) : 0, sp = accR(s.income - s.subs), ip = s.income > 0 ? Math.max(0, Math.min(100, Math.round(s.subs / s.income * 100))) : 0;
  // فوق: الموقف المالي بأرقامه
  const D = acb && acb.due, sal = D ? accSum(D.sal, x => x.a) : 0, ex = D ? accSum(D.exp, x => x.a) : 0, out = accR(sal + ex), left = D ? accR(acb.total + s.due - out) : 0, n = (v, c) => D ? `<b class="${c || ''}">${accP(v)}</b>` : '<b class="achw"></b>';
  const hero = !boss ? '' : `<div class="achr" role="button" tabindex="0" onclick="accGo('pos')" onkeydown="if(event.key==='Enter')this.click()"><div class="achr1"><small>معانا دلوقتي</small>${D && !acb.open ? '<b class="achr0">لسه ما بدأتش الخزنة</b><button class="btn" onclick="event.stopPropagation();accGo(\'box\')">ابدأها</button>' : n(D ? acb.total : 0)}<span class="achrl">الموقف المالي بالتفصيل ‹</span></div>` +
    `<div class="achr2"><i class="p">＋</i><div><small>داخل لنا</small>${n(s.due, 'g')}<span>من العملاء</span></div><i>−</i><div><small>خارج مننا</small>${n(out, 'r')}<span>مرتبات ومصاريف</span></div><i>=</i><div class="t"><small>${left < 0 ? 'هيبقى ناقص' : 'هيتبقى معانا'}</small>${n(Math.abs(left), left < 0 ? 'r' : '')}<span>بعد كل ده</span></div></div></div>`;
  // في النص: التحصيل، الإيراد، اللي دفعناه
  const mid = `<div class="acmid"><div class="acm acm1"><svg class="acring" viewBox="0 0 120 120" role="img" aria-label="اتحصّل ${pc}%"><circle cx="60" cy="60" r="50"/><circle class="v" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${pc} 100"/><text x="60" y="58">${pc}%</text><text x="60" y="78" class="s">اتحصّل</text></svg><div class="acm1b"><button onclick="accGo('due')"><small>لسه مطلوب من العملاء</small><b style="color:#C2410C">${accP(s.due)}</b>${s.pend ? `<span>فيه اشتراكات ${accP(s.pend)} لسه ما اتعتمدتش</span>` : ''}</button><button onclick="accGo('paid','${acc.cur}')"><small>اتحصّل في ${accMon(acc.cur)}</small><b style="color:#0B7A45">${accP(s.paid)}</b></button></div></div>` +
    `<button class="acm acm2" onclick="accGo('inc','${acc.cur}')"><i>${accIc('inc')}</i><small>إيراد ${accMon(acc.cur)}</small><b>${accP(s.income)}</b><div class="acbr"><u style="width:${ip}%"></u></div><span>اشتراكات ${accP(s.subs)}<br>خدمات ${accP(sp)}</span></button>` +
    `<button class="acm acm3" onclick="accGo('pass','${acc.cur}')"><i>${accIc('pass')}</i><small>دفعناه عن العملاء</small><b>${accP(s.pass)}</b><span>بيرجع لنا منهم، مش إيراد</span></button></div>`;
  // تحت: الأقسام متجمعة بمعناها، واللون بيقول الفلوس رايحة فين
  const row = (k, x) => `<button onclick="accGo('${k}')"><i>${accIc(k)}</i><span><b>${ACC_SEC[k]}</b><small>${x}</small></span><em aria-hidden="true">‹</em></button>`;
  const grp = (c, t, h, l) => (l = l.filter(Boolean)).length ? `<section class="acg ${c}"><div class="acgh"><h3>${t}</h3><small>${h}</small></div>${l.join('')}</section>` : '';
  const inn = grp('gi', 'فلوس داخلة', 'العملاء واللي عليهم', [row('cli', on ? on + ' عميل • ' + acc.branches.filter(b => b.on).length + ' فرع شغال' : 'ضيف أول عميل'), row('inv', dr ? `<u>${dr}</u> مستنية اعتماد • ${acc.invoices.length} معتمدة` : acc.invoices.length + ' معتمدة'), row('svc', M.svc.length + ' خدمة في ' + accMon(acc.cur))]);
  const ou = grp('go', 'فلوس خارجة', 'اللي بنصرفه', [acc.pay && row('pay', acs ? acs.emps.filter(e => !e.end).length + ' موظف' + (acs.canClose && !acs.closed && acs.slips.length ? ' • <u>' + accMon(acs.month) + '</u> مستني' : acs.owe > 0 ? ' • باقي صرف ' + accM(acs.owe) : '') : 'موظفين وخصومات وسلف'), boss && row('exp', accExpT(acc.cur) ? accP(accExpT(acc.cur)) + ' في ' + accMon(acc.cur) : 'إيجار وإنترنت وكهرباء'), acc.off && row('off', aco && aco.open ? 'فيها ' + accP(aco.bal) + (aco.low && aco.bal < aco.low ? ' • <u>محتاجة فلوس</u>' : '') : acb && acb.open ? 'فيها ' + accP(acb.wal[acb.off]) + (acb.low && acb.wal[acb.off] < acb.low ? ' • <u>محتاجة فلوس</u>' : '') : 'عهدة المكتب ومصاريفها')]);
  const tr = grp('gt', 'المتابعة', 'الرصيد والنتيجة', [boss && row('box', acb && acb.open ? 'معانا ' + accP(acb.total) : 'اللي داخل واللي خارج والرصيد'), row('mon', 'إيراد وتحصيل وصافي كل شهر'), boss && row('set', 'الخدمات والصلاحيات وبيانات الدفع')]);
  return `<div class="achome">${hero}${accRemBox()}${mid}<div class="acgs">${inn}${ou}${tr}</div></div>`;
}
// اللي على العميل اتكوّن من إيه: سابق (اتفوتر قبل كده) + الجديد - المدفوع
function accParts(c) {
  const un = acc.moves.filter(m => m.cid === c.id && !m.cancel && !m.inv), of = t => un.filter(m => m.type === t), out = [], add = (t, a, x) => { if (a) out.push({ t, a: accR(a), x: x || '' }); };
  add('سابق (فواتير قبل كده)', accR(c.bal - accSum(un, m => (m.type === 'خصم' || m.type === 'دفعة' ? -1 : 1) * m.amount)));
  accGroup(c.pendL.filter(l => l.r && !l.x), l => l.s, l => l.a).forEach(g => add(g.k + ' - ' + accMon(c.pendM), g.a, g.l.map(accRepT).join(' • ')));
  accGroup(c.pendL.filter(l => !l.r && !l.x), l => l.s + '|' + l.p, l => l.a).forEach(g => add(g.l[0].s + ' - ' + accMon(c.pendM), g.a, g.l[0].b && c.group === 'نعم' ? (g.n > 1 ? accN(g.n, 'فرع', 'فرعين', 'فروع') + ' × ' + accM(g.l[0].p) : g.l[0].n) : ''));
  c.pendL.filter(l => l.x).forEach(l => add(l.s, l.a, [l.n, l.y].filter(Boolean).join(' • ')));
  accGroup(of('خدمة').concat(of('إضافة')), m => m.name, m => m.amount).forEach(g => add(g.k, g.a, g.n > 1 ? g.n + ' مرات' : [accBName(g.l[0]), accDay(g.l[0].day)].filter(Boolean).join(' • ')));
  of('مصروف').forEach(m => add(m.name + ' (دفعناه عنه)', m.amount, accDay(m.day)));
  of('خصم').forEach(m => add('خصم: ' + m.name, -m.amount, accDay(m.day)));
  of('دفعة').forEach(m => add('مدفوع ' + m.pay, -m.amount, [accBName(m), accDay(m.day)].filter(Boolean).join(' • ')));
  return out;
}
function accDueView() {
  const l = acc.clients.filter(c => c.tot > 0).sort((a, b) => b.tot - a.tot), cr = acc.clients.filter(c => c.tot < 0);
  return `<div class="acbig acdue" style="margin-bottom:10px">${accP(accSum(l, c => c.tot))}</div>` + (l.length ? l.map(c => `<details class="acdet"${l.length < 4 ? ' open' : ''}><summary><b>${esc(c.name)}</b><span class="acdue">${accP(c.tot)}</span></summary>${accTbl(['من إيه', '', 'القيمة'], accParts(c).map(p => [esc(p.t), `<small>${esc(p.x)}</small>`, p.a < 0 ? `<span class="acok">${accP(p.a)}</span>` : accP(p.a)]), ['المطلوب', '', accP(c.tot)])}<div class="acbar" style="margin:8px 0 0"><button class="btn soft acsm" onclick="accOpen('${c.id}')">افتح حساب العميل</button>${acc.lv > 1 ? `<button class="btn green acsm" onclick="accMovDlg('دفعة','${c.id}')">＋ دفعة</button>` : ''}</div></details>`).join('') : '<div class="empty">مفيش حاجة مطلوبة من حد 👌</div>') +
    (cr.length ? `<h3 class="ach3">عملاء ليهم رصيد عندنا</h3>${accTbl(['العميل', 'ليه'], cr.map(c => ({ go: `accOpen('${c.id}')`, c: [esc(c.name), accP(-c.tot)] })))}` : '');
}
const accMBar = x => `<div class="acbar"><b>شهر</b>${accMSel('accV.m=this.value;accRender()', accV.m)}<span class="sp"></span>${x || ''}</div>`;
function accPaidView() {
  const r = accMonthly(accV.m), l = r.paid.slice().sort((a, b) => a.day < b.day ? 1 : -1);
  return accMBar() + `<div class="acbig acok">${accP(r.paidT)}</div><div class="acbar">${accGroup(l, m => m.pay, m => m.amount).map(g => `<span class="acchip">${esc(g.k)}: ${accP(g.a)}</span>`).join('')}</div>` + accTbl(['التاريخ', 'العميل', 'الطريقة', 'المبلغ'], l.map(m => ({ go: `accOpen('${m.cid}')`, c: [accDay(m.day), `<b>${esc(accCName(m.cid))}</b><small>${[accBName(m), m.name === 'دفعة' ? '' : m.name, m.note, 'سجّلها ' + m.by].filter(Boolean).map(esc).join(' • ')}</small>`, esc(m.pay), accP(m.amount)] })));
}
function accPassView() {
  const r = accMonthly(accV.m);
  return accMBar() + `<div class="acbig">${accP(r.passT)}</div><div class="hint" style="color:var(--muted);margin-bottom:8px">فلوس دفعناها بدل العميل وبتتضاف على حسابه، فبترجع لنا ومش محسوبة إيراد.</div>` + accTbl(['التاريخ', 'البند', 'العميل', 'المبلغ'], r.pass.map(m => ({ go: `accOpen('${m.cid}')`, c: [accDay(m.day), `<b>${esc(m.name)}</b><small>${esc(m.note)}</small>`, esc([accCName(m.cid), accBName(m)].filter(Boolean).join(' / ')), accP(m.amount)] })));
}
function accIncView() {
  const r = accMonthly(accV.m), it = r.subs.filter(l => l.a).map(l => l.x ? { cid: l.cid, s: 'خصومات', a: l.a, k: 'خصم' } : { cid: l.cid, s: l.s, a: l.a, k: 'اشتراك شهري' }).concat(r.svc.map(m => ({ cid: m.cid, s: m.name, a: m.amount, k: 'بالمرة' })), r.disc.map(m => ({ cid: m.cid, s: 'خصومات', a: -m.amount, k: 'خصم' }))), pc = a => r.inc > 0 ? Math.round(a / r.inc * 100) + '%' : '';
  return accMBar() + `<div class="acbig">${accP(r.inc)}</div>${r.subs.some(l => l.pend) ? '<div class="hint" style="color:var(--muted)">فيه اشتراكات محسوبة من مسودات لسه ما اتعتمدتش.</div>' : ''}<h3 class="ach3">من أنهي خدمة</h3>` + accTbl(['الخدمة', 'النوع', 'العدد', 'القيمة', ''], accGroup(it, x => x.k + '|' + x.s, x => x.a).map(g => [`<b>${esc(g.l[0].s)}</b>`, g.l[0].k, g.n, accP(g.a), `<small>${pc(g.a)}</small>`]), ['الإجمالي', '', '', accP(r.inc), '']) +
    '<h3 class="ach3">من أنهي عميل</h3>' + accTbl(['العميل', 'القيمة', ''], accGroup(it, x => x.cid, x => x.a).map(g => ({ go: `accOpen('${g.k}')`, c: [`<b>${esc(accCName(g.k))}</b>`, accP(g.a), `<small>${pc(g.a)}</small>`] })));
}
function accMonView() {
  const pay = acc.pay && acs, ex = !!acc.exps, st = accInvStat(), rows = accMonths().map(m => { const r = accMonthly(m), c = pay && acs.cost[m]; return Object.assign(r, { left: accSum(acc.invoices.filter(v => v.month === m), v => st[v.id].left), c }); });
  return '<div class="hint" style="color:var(--muted);margin-bottom:8px">دوس على أي شهر تشوف إيراده بالتفصيل.' + (pay ? ' الصافي = الإيراد - المرتبات' + (ex ? ' - مصاريف المكتب المتسجلة.' : '، ومش داخل فيه مصاريف المكتب.') : '') + '</div>' +
    accTbl(['الشهر', 'الإيراد', 'اتحصّل فيه', 'باقي من فواتيره', 'دفعناه عنهم'].concat(pay ? ['المرتبات'] : [], ex ? ['مصاريف المكتب'] : [], pay ? ['الصافي'] : []), rows.map(r => ({ go: `accGo('inc','${r.m}')`, c: [`<b>${accMon(r.m)}</b>`, accP(r.inc), `<span class="acok">${accP(r.paidT)}</span>`, acc.invoices.some(v => v.month === r.m) ? accP(r.left) : '<small>لسه ما اتفوترش</small>', accP(r.passT)].concat(pay ? [r.c ? accP(r.c.a) + (r.c.ok ? '' : '<small>تقديري</small>') : '-'] : [], ex ? [accExpT(r.m) ? accP(accExpT(r.m)) : '-'] : [], pay ? [`<b>${accP(accR(r.inc - (r.c ? r.c.a : 0) - accExpT(r.m)))}</b>`] : []) })));
}
// ---------- مصاريف المكتب: بنود شهرية بتفكّرك + أي مصروف تاني ----------
const accExpM = m => (acc.exps || []).filter(x => x.month === m), accExpT = m => accSum(accExpM(m), x => x.amount);
function accExpView() {
  const m = accV.m, l = accExpM(m).sort((a, b) => a.day < b.day ? 1 : -1), its = acc.xits.slice().sort((a, b) => (a.active === 'لا') - (b.active === 'لا')), left = its.filter(i => i.active !== 'لا' && !l.some(x => x.xid === i.id));
  return accMBar('<button class="btn" onclick="accExpDlg()">＋ مصروف</button>') + `<div class="acbig">${accP(accExpT(m))}</div><div class="hint" style="color:var(--muted);margin-bottom:8px">بتتخصم من صافي ${accMon(m)} في «حساب الشهور».${left.length ? ' لسه ما اتسجلش: ' + left.map(i => esc(i.name)).join('، ') + '.' : ''}</div>` +
    `<div class="acbar" style="margin-top:14px"><b>البنود الشهرية</b><span class="sp"></span><button class="btn ghost" onclick="accXitDlg()">＋ بند شهري</button></div>` + accTbl(['البند', 'المعتاد', 'في ' + accMon(m), ''], its.map(i => { const p = l.filter(x => x.xid === i.id), off = i.active === 'لا'; return [`<b>${esc(i.name)}</b>${off ? ' <span class="acchip off">متوقف</span>' : ''}`, i.amount === '' ? '<small>بيتغير</small>' : accP(+i.amount), p.length ? `<span class="acchip inv">اتدفع ${accP(accSum(p, x => x.amount))}</span>` : off ? '-' : '<span class="acchip bad">لسه</span>', (off ? '' : `<button class="btn${p.length ? ' soft' : ' green'}" onclick="accExpDlg('${i.id}')">سجّل</button> `) + `<button class="btn soft" onclick="accXitDlg('${i.id}')">تعديل</button> ` + accOnBtn('xit', i) + accDelBtn('xit', i.id)]; })) +
    '<h3 class="ach3">اللي اتصرف</h3>' + accTbl(['اتدفع يوم', 'المصروف', 'من خزنة', 'المبلغ', ''], l.map(x => [accDay(x.day), `<b>${esc(x.name)}</b><small>${[x.note, x.by].filter(Boolean).map(esc).join(' • ')}</small>`, esc(acbW(x.pay)), accP(x.amount), `${x.pic ? acoPicBtn(x.id) + ' ' : ''}<button class="btn soft" style="color:#A3211A" onclick="accExpDel('${x.id}')">حذف</button>`]), l.length ? ['الإجمالي', '', '', accP(accExpT(m)), ''] : null);
}
function accExpDlg(xid) {
  const i = xid ? acc.xits.find(x => x.id === xid) : null, ms = [accMNext(acc.cur)]; let y = +acc.cur.slice(0, 4), n = +acc.cur.slice(5); for (let k = 0; k < 12; k++) { ms.push(y + '-' + ('0' + n).slice(-2)); if (!--n) { n = 12; y--; } } if (!ms.includes(accV.m)) ms.push(accV.m);
  accForm = { rid: accRid(), xid: xid || '' };
  dlg(`<div class="acf"><h3>${i ? 'سجّل ' + esc(i.name) : 'مصروف للمكتب'}</h3>${i ? '' : '<label for="acN">على إيه؟</label><input id="acN" placeholder="مثلًا: أدوات مكتبية">'}<div class="two"><div><label for="acP">المبلغ</label><input id="acP" inputmode="decimal" value="${i ? esc(i.amount) : ''}"></div><div><label for="acMm">عن شهر</label><select id="acMm">${accOpt(ms.map(m => [m, accMon(m)]), accV.m)}</select></div></div><label for="acS">اتدفع يوم</label><input id="acS" type="date" value="${acc.today}" max="${acc.today}">${accWal('acPay', 'صارف من أنهي خزنة؟', 1, '#acP')}<label for="acNt">ملاحظة</label><input id="acNt" placeholder="اختياري">${acoPicF}<div class="hint">دي مصاريفنا إحنا. لو دفعت حاجة بدل عميل، سجّلها من عنده «مصروف دفعناه عنه».</div>` +
    accEnd('accExpSave()', '💾 سجّل'));
}
async function accExpSave() {
  if (!accWalOk('acPay')) return;
  const img = await acoPicB(); if (img === null) return;
  accSend('expAdd', { rid: accForm.rid, xid: accForm.xid, name: $('acN') ? $('acN').value : '', amount: $('acP').value, of: $('acMm').value, day: $('acS').value, pay: $('acPay').value, note: $('acNt').value, img }, '✅ اتسجل');
}
function accXitDlg(id) {
  const i = id ? acc.xits.find(x => x.id === id) : { name: '', amount: '' };
  dlg(`<div class="acf"><h3>${id ? 'تعديل بند' : 'بند شهري جديد'}</h3><label for="acN">البند</label><input id="acN" value="${esc(i.name)}" placeholder="مثلًا: إيجار"><label for="acP">المبلغ المعتاد</label><input id="acP" inputmode="decimal" value="${esc(i.amount)}" placeholder="سيبه فاضي لو بيتغير كل شهر"><div class="hint">المبلغ بينزل لوحده لما تدوس «سجّل»، وتقدر تغيّره ساعتها. المصروف ما بيتحسبش غير لما تسجله.</div>` + accEnd(`accSend('xitSave',{item:{id:'${id || ''}',name:$('acN').value,amount:$('acP').value}},'✅ اتحفظ')`, '💾 احفظ'));
}
function accExpDel(id) { const x = acc.exps.find(y => y.id === id); dlg(`<div class="acf"><h3>تحذف المصروف ده؟</h3><p><b>${esc(x.name)}</b> • ${accP(x.amount)} • عن ${accMon(x.month)}</p>` + accEnd(`accSend('expCancel',{id:'${id}'},'✅ اتحذف')`, '🗑️ احذفه', 'red')); }
// الخدمات اللي قدمناها: بحث وفلتر وإكسل
function accSvcRows() {
  const f = accV.f, q = accNorm(f.q), ms = f.m ? [f.m] : accMonths(), out = [];
  ms.forEach(m => { const r = accMonthly(m); r.svc.forEach(x => out.push({ d: x.day, m, cid: x.cid, b: accBName(x), s: x.name, k: 'بالمرة', a: x.amount, n: 1, by: x.by, o: x.note })); accGroup(r.subs, l => l.cid + '|' + l.s + '|' + (f.q || !accCli(l.cid) || accCli(l.cid).group !== 'نعم' ? l.b : ''), l => l.a).forEach(g => { const l = g.l[0]; out.push({ d: m + '-31', m, cid: l.cid, b: accCli(l.cid) && accCli(l.cid).group === 'نعم' ? (g.n > 1 ? accN(g.n, 'فرع', 'فرعين', 'فروع') : l.n) : '', s: l.s, k: 'شهري', a: g.a, n: g.n, by: '', o: l.pend ? 'لسه ما اتعتمدش' : '' }); }); });
  return out.filter(x => (!f.c || x.cid === f.c) && (!f.s || x.s === f.s) && (!q || accNorm([accCName(x.cid), x.b, x.s, x.o].join(' ')).includes(q))).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.a - a.a);
}
function accSvcView() {
  if (!accV.f) accV.f = { m: acc.cur, c: '', s: '', q: '' };
  const f = accV.f, names = [...new Set(acc.services.map(s => s.name).concat(acc.moves.filter(m => m.type === 'خدمة' || m.type === 'إضافة').map(m => m.name), acc.clients.flatMap(c => c.pendL.map(l => l.s))))].sort();
  return `<div class="acbar acflt">${accMSel("accV.f.m=this.value;accSvcList2()", f.m, true)}<select id="acFc" aria-label="العميل" onchange="accV.f.c=this.value;accSvcList2()">${accOpt([['', 'كل العملاء']].concat(acc.clients.map(c => [c.id, c.name])), f.c)}</select><select id="acFs" aria-label="الخدمة" onchange="accV.f.s=this.value;accSvcList2()">${accOpt([['', 'كل الخدمات']].concat(names), f.s)}</select><input id="acFq" placeholder="🔍 فرع أو خدمة" value="${esc(f.q)}" oninput="accV.f.q=this.value;accSvcList2()"><button class="btn soft" onclick="accMake(this,accSvcXlsx)">📊 إكسل</button></div><div id="acSvL"></div>`;
}
function accSvcList2() {
  const l = accSvcRows();
  $('acSvL').innerHTML = `<div class="acbar"><span class="acbig">${accP(accSum(l, x => x.a))}</span><span style="color:var(--muted)">${accSum(l, x => x.n)} مرة</span></div><div class="acbar">${accGroup(l, x => x.s, x => x.a).slice(0, 12).map(g => `<span class="acchip">${esc(g.k)}: ${accP(g.a)} <small>(${accSum(g.l, x => x.n)})</small></span>`).join('')}</div>` +
    accTbl(['التاريخ', 'الخدمة', 'العميل / الفرع', 'القيمة'], l.map(x => ({ go: `accOpen('${x.cid}')`, c: [x.k === 'شهري' ? accMon(x.m) : accDay(x.d), `<b>${esc(x.s)}</b><small>${[x.k, x.o, x.by].filter(Boolean).map(esc).join(' • ')}</small>`, `${esc(accCName(x.cid))}${x.b ? `<small>${esc(x.b)}</small>` : ''}`, accP(x.a)] })));
}
const accSvcXlsx = () => { const l = accSvcRows(); if (!l.length) throw new Error('مفيش خدمات في الاختيار ده'); return accSheetFile('الخدمات اللي قدمناها' + (accV.f.m ? ' - ' + accMon(accV.f.m) : ''), [['م', 6], ['التاريخ', 16], ['الخدمة', 24], ['النوع', 12], ['العميل', 22], ['الفرع', 24], ['القيمة', 14, 1], ['ملاحظات', 26]], l.map((x, i) => [i + 1, x.k === 'شهري' ? accMon(x.m) : accDay(x.d), x.s, x.k, accCName(x.cid), x.b, x.a, x.o])); };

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
    return '<div class="acrow go" role="button" tabindex="0" onkeydown="if(event.key===\'Enter\')this.click()" onclick="accOpen(\'' + c.id + '\')"><div><b>' + esc(c.name) + '</b><small>' + (c.group === 'نعم' ? on + ' فرع شغال' + (bs.length - on ? ' • ' + (bs.length - on) + ' متوقف' : '') : on ? 'محل واحد' : 'متوقف') + accRepN(c.id) + '</small></div><div class="c2"><span class="acchip' + (c.timing === 'مؤخر' ? ' arr' : '') + '">' + esc(c.timing) + '</span></div><div class="r">' + accBal(c.tot) + (c.pend ? '<small>منهم اشتراك ' + accMon(c.pendM) + ' ' + accP(c.pend) + '</small>' : '') + '</div><span aria-hidden="true">‹</span></div>';
  }).join('') || '<div class="empty">مفيش نتيجة</div>';
}
function accOpen(id) { accV.cid = id; accV.sub = 'mov'; accV.br = ''; accRender(); window.scrollTo(0, 0); }

function accRenderCli() {
  const c = accCli(accV.cid), boss = acc.lv === 3, id = c.id, tab = (k, t) => '<button class="' + (accV.sub === k ? 'on' : '') + '" onclick="accV.sub=\'' + k + '\';accRender()">' + t + '</button>';
  const add = (t, cls, l) => '<button class="btn ' + cls + '" onclick="accMovDlg(\'' + t + '\',\'' + id + '\')">' + l + '</button>';
  $('pageAcc').innerHTML = '<div class="pane"><div class="acbar"><button class="btn soft" onclick="accV.cid=\'\';accV.tab===\'home\'&&(accV.tab=\'cli\');accRender()">→ رجوع</button><h2>' + esc(c.name) + '</h2><span class="acchip' + (c.timing === 'مؤخر' ? ' arr' : '') + '">دفع ' + esc(c.timing) + '</span><span class="sp"></span>' + (boss ? '<button class="btn ghost" onclick="accCliDlg(\'' + id + '\')">✏️ بيانات العميل</button>' : '') + '</div>' +
    '<div class="acbar"><div><small style="color:var(--muted);font-weight:700">' + (c.tot < 0 ? 'رصيد ليه عندنا' : 'المتبقي عليه') + '</small><div class="acbig">' + accBal(c.tot) + '</div>' + (c.pend ? '<small style="color:var(--muted)">متسجل في الكشف ' + accP(c.bal) + ' + اشتراك ' + accMon(c.pendM) + ' ' + accP(c.pend) + ' (ينزل في الكشف لما تعتمد الفاتورة)</small>' : '') + '</div><span class="sp"></span>' + (acc.lv > 1 ? add('خدمة', '', '＋ خدمة') + add('دفعة', 'green', '＋ دفعة') + add('مصروف', 'soft', '＋ مصروف دفعناه عنه') + (boss ? '<button class="btn soft" onclick="accDscDlg(\'' + id + '\')">＋ خصم</button>' : add('خصم', 'soft', '＋ خصم')) : '') + '</div>' +
    '<div class="actabs">' + tab('mov', 'كشف الحساب') + tab('brn', c.group === 'نعم' ? 'الفروع والمناديب' : 'الاشتراك والمناديب') + tab('dsc', 'الخصومات') + tab('prc', 'الأسعار') + tab('inv', 'الفواتير') + '</div>' + (accV.sub === 'brn' ? accBrnTab(c) : accV.sub === 'dsc' ? accDscTab(c) : accV.sub === 'prc' ? accPrcTab(c) : accV.sub === 'inv' ? accCliInv(c) : accMovTab(c)) + '</div>';
}
const accLast = (c, m) => { const b = accBrn(m.bid); return b && c.group === 'نعم' ? ' • ' + esc(b.name) : ''; };
function accMovTab(c) {
  const bs = acc.branches.filter(b => b.cid === c.id), br = c.group === 'نعم' && accBrn(accV.br) ? accV.br : '', rows = acc.moves.filter(m => m.cid === c.id && (!br || m.bid === br)).map(m => ({ d: m.day, k: m.at, m }));
  acc.invoices.filter(v => v.cid === c.id).forEach(v => { const a = br ? accSum(v.sub.filter(l => l.b === br), l => l.a) : v.subs; if (a) rows.push({ d: v.at.slice(0, 10), k: v.at, v, a }); });
  rows.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : a.k < b.k ? 1 : -1);
  let h = c.group === 'نعم' && bs.length > 1 ? '<div class="acbar"><div style="flex:1;max-width:340px">' + accPick('acBrF', [['', 'كل الفروع']].concat(bs.map(b => [b.id, b.name])), br, '🔍 كشف فرع لوحده', () => { accV.br = $('acBrF').value; if ($('acBrF').dataset.ok) accRender(); }) + '</div></div>' : '';
  if (br) { // حساب الفرع لوحده
    const pend = accSum(c.pendL.filter(l => l.b === br), l => l.a), sum = f => accSum(rows.filter(r => r.m && !r.m.cancel && f(r.m.type)), r => r.m.amount), minus = sum(t => t === 'خصم' || t === 'دفعة'), plus = accR(sum(t => t !== 'خصم' && t !== 'دفعة') + accSum(rows.filter(r => r.v), r => r.a) + pend);
    h += '<div class="acbar"><span class="acchip">اتحسب عليه ' + accP(plus) + '</span><span class="acchip inv">مدفوع وخصومات ' + accP(minus) + '</span><span class="acchip arr">الباقي ' + accP(accR(plus - minus)) + '</span></div>' + (pend ? '<div class="hint" style="color:var(--muted)">منهم اشتراك ' + accMon(c.pendM) + ' ' + accP(pend) + ' لسه ما اتعتمدش.</div>' : '') + '<div class="hint" style="color:var(--muted);margin-bottom:8px">الدفعات المتسجلة على الحساب كله والمتبقي القديم مش داخلين هنا.</div>';
  }
  if (!rows.length && (br || !c.open)) return h + '<div class="empty">لسه مفيش حركات</div>';
  return h + '<div class="acwrap"><table class="actbl"><thead><tr><th>التاريخ</th><th>البيان</th><th>عليه</th><th>له</th><th></th></tr></thead><tbody>' + rows.map(r => {
    if (r.v) return '<tr><td>' + accDay(r.d) + '</td><td><b>اشتراك ' + accMon(r.v.period) + '</b>' + (r.v.sub.some(l => l.x && (!br || l.b === br)) ? '<small>بعد الخصم</small>' : '') + '</td><td>' + accP(r.a) + '</td><td></td><td><span class="acchip inv">فاتورة ' + esc(r.v.no) + '</span></td></tr>';
    const m = r.m, minus = m.type === 'خصم' || m.type === 'دفعة';
    return '<tr class="' + (m.cancel ? 'x' : '') + '"><td>' + accDay(m.day) + '</td><td><b>' + esc(m.name) + '</b>' + (m.type === 'مصروف' ? ' <span class="acchip off">دفعناه عنه</span>' : m.type === 'خصم' ? ' <span class="acchip off">خصم</span>' : '') + accLast(c, m) + '<small>' + [m.pay, m.note, m.by].filter(Boolean).map(esc).join(' • ') + '</small></td><td>' + (minus ? '' : accP(m.amount)) + '</td><td>' + (minus ? '<span class="acok">' + accP(m.amount) + '</span>' : '') + '</td><td>' + (m.cancel ? 'ملغية' : m.inv ? '<span class="acchip inv">فاتورة ' + esc(m.inv) + '</span>' : acc.lv === 3 ? '<button class="btn soft" onclick="accCancelDlg(\'' + m.id + '\')">إلغاء</button>' : '') + '</td></tr>';
  }).join('') + (c.open && !br ? '<tr><td></td><td><b>رصيد قديم قبل البرنامج</b></td><td>' + (c.open > 0 ? accP(c.open) : '') + '</td><td>' + (c.open < 0 ? accP(-c.open) : '') + '</td><td></td></tr>' : '') + '</tbody></table></div>';
}
// خدمات الفرع الشهرية: قايمته الخاصة، أو خدمة وسعر العميل
const accBSvc = b => { const c = accCli(b.cid), own = acc.bsv.filter(x => x.bid === b.id && x.kind === 'شهري'); return own.length ? own : [{ name: b.svc || c.svc || 'اشتراك شهري', price: b.price !== '' ? +b.price : c.price, def: b.price === '' && !b.svc }]; };
function accBrnTab(c) {
  const boss = acc.lv === 3, bs = acc.branches.filter(b => b.cid === c.id), fx = acc.fixed.filter(f => f.cid === c.id);
  let h = '<div class="acbar"><b>' + (c.free ? 'سعر الاشتراك: مجاني' : c.price ? 'سعر الاشتراك: ' + accM(c.price) + ' جنيه' + (c.group === 'نعم' ? ' لكل فرع' : '') : (c.group === 'نعم' ? 'مفيش سعر موحّد: دوس «الخدمات» قدام كل فرع واكتب خدماته' : '<span class="acdue">سعر الاشتراك لسه ما اتكتبش</span>')) + '</b><span class="sp"></span>' + (boss ? '<button class="btn ghost" onclick="accBrnAddDlg(\'' + c.id + '\')">' + (c.group === 'نعم' ? '＋ فروع' : '＋ عنده فرع تاني') + '</button>' : '') + '</div>';
  h += '<div class="acwrap"><table class="actbl"><thead><tr><th>الفرع</th><th>الخدمات الشهرية</th><th>الشهري</th><th>الحالة</th><th></th></tr></thead><tbody>' + bs.slice().sort((a, b) => b.on - a.on).map(b => {
    const l = b.st[b.st.length - 1] || {}, sv = accBSvc(b), once = acc.bsv.filter(x => x.bid === b.id && x.kind === 'بالمرة'), tot = accSum(sv, x => x.price);
    return '<tr><td><b>' + esc(b.name) + '</b>' + (b.notes ? '<small>' + esc(b.notes) + '</small>' : '') + '</td><td>' + (sv.length > 1 ? sv.map(x => esc(x.name) + ' ' + accP(x.price)).join('<br>') : esc(sv[0].name)) + (once.length ? '<small>' + once.map(x => esc(x.name) + ' ' + accP(x.price)).join(' • ') + '</small>' : '') + '</td><td><b>' + (tot ? accP(tot) : !sv[0].def || c.free ? 'مجاني' : '<span class="acdue">من غير سعر</span>') + '</b>' + (sv[0].def ? '' : '<small>خاص بيه</small>') + '</td><td>' + (b.on ? '<span class="acchip inv">شغال</span><small>من ' + accDay(l.s) + '</small>' : '<span class="acchip off">متوقف</span>' + (l.e ? '<small>آخر يوم ' + accDay(l.e) + '</small>' : '')) + '</td><td>' + (c.group === 'نعم' ? '<button class="btn soft" onclick="accV.br=\'' + b.id + '\';accV.sub=\'mov\';accRender()">كشف</button> ' : '') + (boss ? '<button class="btn soft" onclick="accBrnDlg(\'' + b.id + '\')">الخدمات</button> <button class="btn soft" onclick="accOnOffDlg(\'' + b.id + '\')">' + (b.on ? 'إيقاف' : 'تشغيل') + '</button>' : '') + '</td></tr>';
  }).join('') + '</tbody></table></div>' + (bs.length ? '' : '<div class="empty">لسه مفيش فروع' + (boss ? ' - دوس «＋ فروع»' : '') + '</div>');
  h += accRepSec(c);
  h += '<div class="acbar" style="margin-top:22px"><b>مبالغ شهرية على العميل كله (زي الدعم الفني)</b><span class="sp"></span>' + (boss ? '<button class="btn ghost" onclick="accFixDlg(\'\',\'' + c.id + '\')">＋ مبلغ شهري</button>' : '') + '</div>';
  return h + (fx.length ? '<div class="acwrap"><table class="actbl"><tbody>' + fx.map(f => '<tr><td><b>' + esc(f.name) + '</b>' + (f.active === 'لا' ? ' <span class="acchip off">متوقف</span>' : '') + '</td><td>' + accP(+f.amount) + '</td><td>' + (boss ? '<button class="btn soft" onclick="accFixDlg(\'' + f.id + '\')">تعديل</button> ' + accOnBtn('fix', f) + accDelBtn('fix', f.id) : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="hint" style="color:var(--muted)">مفيش</div>');
}
const accOnBtn = (t, o) => `<button class="btn soft" onclick="accSend('onOff',{t:'${t}',id:'${o.id}',v:${o.active === 'لا' ? 1 : 0}},'${o.active === 'لا' ? '✅ اشتغل تاني' : '✅ اتوقف'}')">${o.active === 'لا' ? 'تشغيل' : 'وقف'}</button> `;
const accDelBtn = (t, id) => `<button class="btn soft" style="color:#A3211A" onclick="accDelDlg('${t}','${id}')">حذف</button>`;
function accDelDlg(t, id) {
  const o = (t === 'fix' ? acc.fixed : t === 'rep' ? acc.reps : t === 'xit' ? acc.xits : acc.discs).find(x => x.id === id), n = t === 'dsc' ? accDscT(o) : o.name;
  dlg(`<div class="acf"><h3>تحذف «${esc(n)}»؟</h3><p>${t === 'xit' ? 'هيختفي من البنود الشهرية، والمصاريف اللي اتسجلت قبل كده بتفضل زي ما هي.' : 'هيختفي خالص من عند العميل، وهيتشال من الفاتورة اللي لسه مسودة.'}${t === 'rep' && acc.discs.some(x => x.bid === id) ? ' والخصم اللي عليه هيتحذف معاه.' : ''}</p><div class="hint">${t === 'xit' ? '' : 'الفواتير المعتمدة ما بتتغيرش.'}${t === 'rep' ? ' لو المندوب مشي وعايز تحتفظ بيه، استعمل «إيقاف» بدل الحذف.' : ''}</div>` + accEnd(`accSend('del',{t:'${t}',id:'${id}'},'✅ اتحذف')`, '🗑️ احذفه', 'red'));
}
// ---------- المناديب: تحميل وتفريغ، كل مندوب بسعره ----------
const accReps = cid => acc.reps.filter(r => r.cid === cid);
const accRepN = cid => { const n = accReps(cid).filter(r => r.on).length; return n ? ' • ' + accN(n, 'مندوب', 'مندوبين', 'مناديب') : ''; };
const accRepT = l => l.n + ': ' + (l.a ? accM(l.a) : 'مجاني') + (l.d ? ' (' + accN(l.d, 'يوم', 'يومين', 'أيام') + ')' : '');
function accRepSec(c) {
  const boss = acc.lv === 3, l = accReps(c.id).sort((a, b) => b.on - a.on), on = l.filter(r => r.on);
  return `<div class="acbar" style="margin-top:22px"><b>🚚 المناديب (${esc(acc.rep)})</b><span class="sp"></span>${boss ? `<button class="btn ghost" onclick="accRepAddDlg('${c.id}')">＋ مناديب</button>` : ''}</div>` + (l.length ? `<div class="acwrap"><table class="actbl"><thead><tr><th>المندوب</th><th>في الشهر</th><th>الحالة</th><th></th></tr></thead><tbody>${l.map(r => { const t = r.st[r.st.length - 1] || {}; return `<tr><td><b>${esc(r.name)}</b></td><td><b>${r.price ? accP(r.price) : 'مجاني'}</b></td><td>${r.on ? `<span class="acchip inv">شغال</span><small>من ${accDay(t.s)}</small>` : `<span class="acchip off">متوقف</span>${t.e ? `<small>آخر يوم ${accDay(t.e)}</small>` : ''}`}</td><td>${boss ? `<button class="btn soft" onclick="accRepDlg('${r.id}')">تعديل</button> <button class="btn soft" onclick="accOnOffDlg('${r.id}','rep')">${r.on ? 'إيقاف' : 'تشغيل'}</button> ${accDelBtn('rep', r.id)}` : ''}</td></tr>`; }).join('')}</tbody><tfoot><tr><td>${accN(on.length, 'مندوب', 'مندوبين', 'مناديب')} شغالين</td><td>${accP(accSum(on, r => r.price))}</td><td></td><td></td></tr></tfoot></table></div>` : '<div class="hint" style="color:var(--muted)">مفيش مناديب عند العميل ده</div>');
}
function accRepAddDlg(cid) {
  const l = accReps(cid), last = l[l.length - 1];
  dlg(`<div class="acf"><h3>مناديب ${esc(accCli(cid).name)}</h3><label for="acNs">أسماء المناديب (كل واحد في سطر)</label><textarea id="acNs" rows="4" placeholder="مندوب 1&#10;مندوب 2"></textarea><div class="two"><div><label for="acP">سعر المندوب في الشهر</label><input id="acP" inputmode="decimal" value="${last ? last.price : ''}"></div><div><label for="acS">بدأوا يوم</label><input id="acS" type="date" value="${acc.today.slice(0, 7)}-01"></div></div><div class="hint">لو كل مندوب بسعر، ضيفهم وبعدين دوس «تعديل» قدام المختلف. اللي يبدأ بعد يوم 1 ما يتحسبش الشهر ده.</div>` + accEnd(`accSend('repAdd',{cid:'${cid}',names:$('acNs').value.split('\\n'),price:$('acP').value,start:$('acS').value},'✅ اتضافوا')`, '＋ ضيف'));
}
function accRepDlg(id) {
  const r = acc.reps.find(x => x.id === id), many = accReps(r.cid).length > 1;
  dlg(`<div class="acf"><h3>تعديل مندوب</h3><label for="acN">الاسم</label><input id="acN" value="${esc(r.name)}"><label for="acP">السعر في الشهر</label><input id="acP" inputmode="decimal" value="${r.price}">${many ? '<label class="ln"><input type="checkbox" id="acAll"> نفس السعر لكل مناديب العميل</label>' : ''}` + accEnd(`accSend('repSave',{item:{id:'${id}',name:$('acN').value,price:$('acP').value,all:!!($('acAll')&&$('acAll').checked)}},'✅ اتحفظ')`, '💾 احفظ'));
}
// ---------- الخصومات اللي بتنزل في الفاتورة ----------
const accDscOn = x => x.on === 'all' ? 'إجمالي الفاتورة' : x.on === 'base' ? 'الاشتراك الأساسي' : x.svc;
const accDscT = x => 'خصم ' + accM(x.val) + (x.mode === 'نسبة' ? '%' : ' جنيه') + ' على ' + accDscOn(x);
const accDscW = x => { const w = x.bid && (accBrn(x.bid) || acc.reps.find(r => r.id === x.bid)); return w ? w.name : ''; };
function accDscTab(c) {
  const boss = acc.lv === 3, l = acc.discs.filter(x => x.cid === c.id).reverse(), iv = acc.invoices.filter(v => v.cid === c.id);
  return `<div class="acbar"><b>خصومات بتنزل في الفاتورة</b><span class="sp"></span>${boss ? `<button class="btn ghost" onclick="accDscDlg('${c.id}')">＋ خصم</button>` : ''}</div>` + (l.length ? accTbl(['الخصم', 'التكرار', 'نزل بكام', 'الحالة', ''], l.map(x => {
    const done = x.every === 'مرة' && iv.find(v => v.sub.some(s => s.k === x.id)), p = c.pendL.find(s => s.k === x.id), miss = x.every === 'مرة' && !done && iv.some(v => v.month >= x.month), last = done || iv.slice().reverse().find(v => v.sub.some(s => s.k === x.id));
    return [`<b>${esc(accDscT(x))}</b><small>${[accDscW(x), x.note].filter(Boolean).map(esc).join(' • ')}</small>`, x.every === 'مرة' ? `مرة واحدة<small>فاتورة ${accMon(x.month)}</small>` : `كل شهر<small>من فاتورة ${accMon(x.month)}</small>`, p ? accP(p.a) + '<small>في المسودة</small>' : last ? accP(last.sub.find(s => s.k === x.id).a) + `<small>فاتورة ${esc(last.no)}</small>` : '-', done ? '<span class="acchip inv">نزل</span>' : miss ? '<span class="acchip off">ما نزلش</span><small>البند ما كانش في الفاتورة</small>' : x.active === 'لا' ? '<span class="acchip off">متوقف</span>' : '<span class="acchip inv">شغال</span>', boss ? (done || miss ? '' : accOnBtn('dsc', x)) + accDelBtn('dsc', x.id) : ''];
  })) : '<div class="empty" style="padding:26px">مفيش خصومات على العميل ده</div>') + '<div class="hint" style="color:var(--muted)">الخصم العام اللي متسجل على الحساب بيبان في «كشف الحساب».</div>';
}
const accMNext = m => { const y = +m.slice(0, 4), n = +m.slice(5); return n === 12 ? (y + 1) + '-01' : y + '-' + ('0' + (n + 1)).slice(-2); };
let accDscF = null;
function accDscDlg(cid) {
  const c = accCli(cid), ms = [], sv = []; let m = acc.bill; acc.invoices.filter(v => v.cid === cid).forEach(v => { if (v.month >= m) m = accMNext(v.month); });
  for (let i = 0; i < 6; i++) { ms.push([m, 'فاتورة ' + accMon(m)]); m = accMNext(m); }
  const put = n => { if (n && !sv.some(x => accNorm(x) === accNorm(n))) sv.push(n); };
  if (accReps(cid).length) put(acc.rep);
  acc.fixed.filter(f => f.cid === cid).forEach(f => put(f.name)); acc.branches.filter(b => b.cid === cid).forEach(b => accBSvc(b).forEach(x => put(x.name)));
  accSvcList('بالمرة').forEach(put); put('سهر'); acc.prices.filter(p => p.cid === cid).forEach(p => put(p.name));
  accDscF = { cid, rid: accRid() };
  dlg(`<div class="acf"><h3>خصم لـ ${esc(c.name)}</h3><label for="acOn">الخصم على إيه؟</label><select id="acOn" onchange="accDscUi()">${accOpt([['base', 'الاشتراك الأساسي'], ['svc', 'خدمة معينة (مناديب، جرد، سهر...)'], ['all', 'إجمالي الفاتورة'], ['mov', 'خصم عام على الحساب (من غير فاتورة)']], 'base')}</select>` +
    `<div id="acDx"><div id="acDs"><label for="acV">الخدمة</label><select id="acV" onchange="accDscUi()">${accOpt(sv)}</select></div><div id="acDw"></div><div class="two"><div><label for="acMo">نوع الخصم</label><select id="acMo" onchange="accDscUi()">${accOpt([['مبلغ', 'مبلغ بالجنيه'], ['نسبة', 'نسبة %']])}</select></div><div><label for="acP" id="acPl"></label><input id="acP" inputmode="decimal"></div></div>` +
    `<div class="two"><div><label for="acE">التكرار</label><select id="acE" onchange="accDscUi()">${accOpt([['مرة', 'مرة واحدة'], ['شهري', 'كل شهر لحد ما أوقفه']])}</select></div><div><label for="acMm" id="acMl"></label><select id="acMm">${accOpt(ms)}</select></div></div><label for="acNt">السبب (بيظهر للعميل في الفاتورة)</label><input id="acNt" placeholder="اختياري"><div class="hint" id="acDh"></div></div>` + accEnd('accDscSave()', '💾 سجّل الخصم'));
  accDscUi();
}
function accDscUi() {
  const on = $('acOn').value, rep = on === 'svc' && accNorm($('acV').value) === accNorm(acc.rep), c = accCli(accDscF.cid);
  if (on === 'mov') return accMovDlg('خصم', c.id);
  $('acDs').classList.toggle('hidden', on !== 'svc');
  const l = on === 'all' ? [] : rep ? accReps(c.id).map(r => [r.id, r.name]) : c.group === 'نعم' ? acc.branches.filter(b => b.cid === c.id).map(b => [b.id, b.name]) : [], k = on === 'all' ? '' : rep ? 'r' : 'b';
  if (accDscF.k !== k) { accDscF.k = k; $('acDw').innerHTML = l.length > 1 ? `<label for="acBq">${rep ? 'المندوب' : 'الفرع'}</label>` + accPick('acB', [['', rep ? 'كل المناديب' : 'كل الفروع']].concat(l), '', '🔍 اكتب حرفين من الاسم') : ''; }
  $('acPl').textContent = $('acMo').value === 'نسبة' ? 'النسبة %' : 'المبلغ (الإجمالي)'; $('acMl').textContent = $('acE').value === 'مرة' ? 'على فاتورة' : 'يبدأ من';
  $('acDh').textContent = on === 'all' ? 'على الاشتراكات والخدمات بعد أي خصم تاني. المصاريف اللي دفعناها عن العميل والمتبقي القديم برّه الخصم.' : 'لو المبلغ أكبر من البند نفسه، بينزل بقيمة البند بس.';
}
function accDscSave() {
  if ($('acOn').value === 'svc' && !$('acV').value) return toast('اختار الخدمة');
  if ($('acB') && !$('acB').dataset.ok) return toast('اختار من القايمة');
  accSend('dscAdd', { rid: accDscF.rid, cid: accDscF.cid, on: $('acOn').value, svc: $('acV').value, bid: $('acB') ? $('acB').value : '', mode: $('acMo').value, val: $('acP').value, every: $('acE').value, from: $('acMm').value, note: $('acNt').value }, '✅ اتسجل الخصم');
}
// أسعار العميل: الخدمات اللي بالمرة + السهر + أي بند متسجل ليه سعر
const accPrc = (cid, name, bid) => { const n = accNorm(name), o = bid && acc.bsv.find(x => x.bid === bid && x.kind === 'بالمرة' && accNorm(x.name) === n); if (o) return o.price; const p = acc.prices.find(x => x.cid === cid && accNorm(x.name) === n); if (p) return p.price; const s = acc.services.find(x => accNorm(x.name) === n); return s && s.price !== '' ? +s.price : ''; };
function accPrcTab(c) {
  const boss = acc.lv === 3, names = accSvcList('بالمرة'), has = n => names.some(x => accNorm(x) === accNorm(n));
  if (!has('سهر')) names.push('سهر');
  acc.prices.filter(p => p.cid === c.id && !has(p.name)).forEach(p => names.push(p.name));
  const row = (n, i) => { const p = acc.prices.find(x => x.cid === c.id && accNorm(x.name) === accNorm(n)), s = acc.services.find(x => accNorm(x.name) === accNorm(n)); return '<div class="acprc"><label for="acPr' + i + '">' + esc(n) + '</label><input id="acPr' + i + '" data-n="' + esc(n) + '" inputmode="decimal" value="' + (p ? p.price : '') + '" placeholder="' + (s && s.price !== '' ? 'المعتاد ' + accM(s.price) : 'من غير سعر') + '"' + (boss ? '' : ' disabled') + '></div>'; };
  return '<div class="acbar"><b>أسعار ' + esc(c.name) + '</b><span class="sp"></span>' + (boss ? '<button class="btn ghost" onclick="accPrcMore()">＋ بند</button>' : '') + '</div><div style="color:var(--muted);margin-bottom:8px">السعر بينزل لوحده لما تسجل خدمة على أي فرع، وتقدر تغيّره ساعتها. التعديل هنا بيمشي على الجديد بس. لو فرع ليه سعر مختلف: تاب «الفروع» ← «الخدمات».</div>' +
    '<div class="acprc"><b>الاشتراك الشهري للفرع</b><span>' + (c.free ? 'مجاني' : accP(c.price)) + (boss ? ' <button class="btn soft acsm" onclick="accCliDlg(\'' + c.id + '\')">تعديل</button>' : '') + '</span></div><div id="acPrs">' + names.map(row).join('') + '</div>' + (boss ? '<button class="btn" style="margin-top:14px" onclick="accPrcSave()">💾 احفظ الأسعار</button>' : '');
}
function accPrcMore() { $('acPrs').insertAdjacentHTML('beforeend', '<div class="acprc"><input aria-label="اسم البند" placeholder="اسم البند"><input aria-label="السعر" data-n="" inputmode="decimal" placeholder="السعر"></div>'); $('acPrs').lastChild.firstChild.focus(); }
function accPrcSave() { accSend('prcSave', { cid: accV.cid, list: [...document.querySelectorAll('#acPrs .acprc')].map(x => { const p = x.lastChild; return { name: p.dataset.n || x.firstChild.value, price: p.value }; }) }, '✅ اتحفظت الأسعار'); }
// حالة كل فاتورة: المدفوع بيسدد الأقدم فالأقدم (القديم قبل البرنامج، وبعده الفواتير بالترتيب)
function accInvStat() {
  const out = {};
  acc.clients.forEach(c => {
    let pay = accR(accSum(acc.moves.filter(m => m.cid === c.id && !m.cancel && m.type === 'دفعة'), m => m.amount) + accSum(acc.moves.filter(m => m.cid === c.id && !m.cancel && !m.inv && m.type === 'خصم'), m => m.amount) - c.open);
    acc.invoices.filter(v => v.cid === c.id).sort((a, b) => a.month < b.month ? -1 : 1).forEach(v => { const own = accR(v.subs + v.extra - v.disc), got = Math.max(0, Math.min(own, pay)); pay = accR(pay - own); out[v.id] = { own, left: Math.max(0, accR(own - got)) }; });
  });
  return out;
}
const accStChip = x => x.left <= 0 ? '<span class="acchip inv">مدفوعة</span>' : x.left < x.own ? '<span class="acchip arr">باقي منها ' + accP(x.left) + '</span>' : '<span class="acchip bad">لسه ما اتدفعتش</span>';
// سجل الإرسال: السيرفر بيرجّع snds لكل فاتورة معتمدة، الأقدم فالأحدث
const accTm = t => { const h = +t.slice(11, 13); return accDay(t.slice(0, 10)) + ' ' + (h % 12 || 12) + ':' + t.slice(14, 16) + ' ' + (h < 12 ? 'ص' : 'م'); };
const accTimes = n => n === 1 ? 'مرة واحدة' : n === 2 ? 'مرتين' : n <= 10 ? n + ' مرات' : n + ' مرة';
// دفعة أو خصم اتسجلوا بعد آخر إرسال ولسه فيه باقي
const accSndNew = (v, x) => { const l = v.snds || [], t = l.length && l[l.length - 1].at; return !!t && x.left > 0 && x.left < x.own && acc.moves.some(m => m.cid === v.cid && !m.cancel && (m.type === 'دفعة' || (m.type === 'خصم' && !m.inv)) && m.at > t); };
const accSndChip = (v, x) => { const l = v.snds || [], n = l.length; return '<button class="acchip ' + (n ? 'inv' : 'off') + '" title="سجل الإرسال" onclick="accSndDlg(\'' + v.id + '\')">' + (n ? '📤 اتبعتت ' + accTimes(n) + ' • آخر مرة ' + accTm(l[n - 1].at) : 'لسه ما اتبعتتش') + '</button>' + (accSndNew(v, x) ? '<br><span class="acchip arr" style="margin-top:5px">⚠️ اتدفع منها بعد آخر إرسال</span>' : ''); };
function accSndDlg(id) {
  const v = acc.invoices.find(x => x.id === id); if (!v) return;
  const l = (v.snds || []).slice().reverse(), now = new Date(), two = n => ('0' + n).slice(-2);
  accForm = { rid: accRid() };
  dlg('<div class="acf"><h3>سجل إرسال فاتورة ' + esc(v.no) + '</h3><p>' + esc(v.client) + ' • ' + accMon(v.month) + '</p>' +
    (l.length ? accTbl(['#', 'اتبعتت إمتى', 'إيه', 'مين بعتها', ''], l.map((x, i) => [l.length - i, accTm(x.at), esc(x.kind) + (x.old ? ' <span class="acchip off">متسجل بإيدك</span>' : ''), esc(x.by), x.del ? '<button class="btn soft" onclick="accSndDel(\'' + v.id + '\',\'' + x.id + '\')">مسح</button>' : ''])) : '<div class="empty" style="padding:18px">لسه ما اتبعتتش للعميل</div>') +
    '<details style="margin-top:14px"' + (l.length ? '' : ' open') + '><summary style="cursor:pointer;font-weight:700;color:var(--blue-2)">＋ سجّل إرسال قديم</summary><div class="two"><div><label for="asD">يوم الإرسال</label><input id="asD" type="date" min="' + v.at.slice(0, 10) + '" max="' + acc.today + '" value="' + acc.today + '"></div><div><label for="asH">الساعة</label><input id="asH" type="time" value="' + two(now.getHours()) + ':' + two(now.getMinutes()) + '"></div></div><label for="asK">اتبعتت إيه؟</label><select id="asK">' + accOpt(['صورة', 'PDF'], 'صورة') + '</select><div class="end"><button class="btn" onclick="accSndOld(\'' + v.id + '\')">💾 سجّل</button></div></details>' +
    '<div class="end"><button class="btn ghost" onclick="closeDlg()">رجوع</button></div></div>');
}
async function accSndOld(id) {
  const d = $('asD').value, h = $('asH').value; if (!d || !h) return toast('اختار اليوم والساعة');
  if (await accSend('sndAdd', { rid: accForm.rid, iid: id, kind: $('asK').value, at: d + ' ' + h.slice(0, 5) }, '✅ اتسجل الإرسال', true)) accSndDlg(id);
}
async function accSndDel(id, sid) { if (await accSend('sndCancel', { id: sid }, 'اتمسح من السجل', true)) accSndDlg(id); }
// بعد زرار الإرسال: الداش بورد ما يعرفش اللي حصل في الواتساب، فبيسأل
function accSndAsk() {
  const o = accSh, q = $('acSndQ'); if (!o || !o.iid || !q) return;
  o.rid = accRid(); o.sk = accShImg() ? 'صورة' : 'PDF';
  q.innerHTML = '<div class="acsndq" role="status"><b>' + (accShImg() ? 'الصورة اتبعتت' : 'الملف اتبعت') + ' للعميل؟</b><div class="hint">ابعتها من الواتساب الأول، وبعدها ارجع هنا وأكّد.</div><div class="acseg"><button type="button" class="btn green" style="background:#1A7A38;color:#fff" onclick="accSndYes()">✅ أيوه، اتبعتت</button><button type="button" class="btn" onclick="$(\'acSndQ\').innerHTML=\'\'">لأ</button></div></div>';
  q.scrollIntoView({ block: 'nearest' });
}
async function accSndYes() {
  const o = accSh, r = await accSend('sndAdd', { rid: o.rid, iid: o.iid, kind: o.sk }, '✅ اتسجل الإرسال', true);
  if (!r || !$('acSndQ')) return;
  const v = acc.invoices.find(x => x.id === o.iid);
  $('acSndQ').innerHTML = '<div class="acsndq ok" role="status">✅ اتسجلت. الفاتورة دي اتبعتت ' + accTimes((v.snds || []).length) + '.</div>';
}
const accInvRow = (v, st) => '<div class="acrow"><div><b>' + esc(v.client) + '</b><small>فاتورة ' + esc(v.no) + ' • ' + accMon(v.month) + ' • ' + accDay(v.at.slice(0, 10)) + '</small></div><div class="c2">' + accStChip(st[v.id]) + '<br>' + accSndChip(v, st[v.id]) + '</div><div class="r">' + accP(st[v.id].own) + '</div><button class="btn soft c4" onclick="accInvDlg(\'i\',\'' + v.id + '\')">افتح / ابعت</button></div>';
const accDrRow = d => '<div class="acrow"><div><b>' + esc(d.client) + '</b><small>' + accMon(d.month) + ' • اشتراكات ' + accM(d.subs) + (d.extra ? ' + خدمات ومصاريف ' + accM(d.extra) : '') + (d.prev ? ' + سابق ' + accM(d.prev) : '') + (d.disc ? ' − خصم ' + accM(d.disc) : '') + (d.paid ? ' − مدفوع ' + accM(d.paid) : '') + '</small>' + (d.warn.length ? '<small class="acdue">⚠️ ' + d.warn.map(esc).join('، ') + '</small>' : '') + '</div><div class="c2"><span class="acchip arr">مسودة</span></div><div class="r">' + accP(d.due) + '</div><button class="btn c4" onclick="accInvDlg(\'d\',\'' + d.cid + '\')">راجع</button></div>';
function accCliInv(c) {
  const st = accInvStat(), l = acc.invoices.filter(v => v.cid === c.id).slice().reverse(), d = acc.drafts.find(x => x.cid === c.id);
  return (d ? accDrRow(d) : '') + l.map(v => accInvRow(v, st)).join('') + (d || l.length ? '' : '<div class="empty">لسه مفيش فواتير</div>');
}
function accInvTab() {
  const M = acc.month, ms = []; let y = +acc.cur.slice(0, 4), n = +acc.cur.slice(5);
  for (let i = 0; i < 12; i++) { ms.push([y + '-' + ('0' + n).slice(-2), ACC_MON[n - 1] + ' ' + y]); if (!--n) { n = 12; y--; } }
  const ds = acc.drafts, ok = ds.filter(d => !d.warn.length && !d.empty);
  return accRemBox() + '<div class="acbar"><h3 class="ach3" style="margin:0">مستنية اعتماد - شهر</h3><select id="accMonth" aria-label="شهر المسودات" style="width:auto" onchange="accV.month=this.value;accLoad()">' + accOpt(ms, M) + '</select><span class="sp"></span>' + (acc.lv === 3 && ok.length > 1 ? '<button class="btn green" onclick="accAllDlg()">✅ اعتمد الجاهز كله (' + ok.length + ')</button>' : '') + '</div>' +
    (ds.length ? ds.map(accDrRow).join('') : '<div class="empty" style="padding:18px">مفيش مسودات في الشهر ده</div>') +
    '<h3 class="ach3">الفواتير المعتمدة</h3><div class="acbar acflt"><input id="acIq" placeholder="🔍 اسم العميل أو رقم الفاتورة" value="' + esc(accV.iq || '') + '" oninput="accV.iq=this.value;accInvList()"><select id="acIs" aria-label="الحالة" onchange="accV.is=this.value;accInvList()">' + accOpt([['', 'كل الحالات'], ['no', 'عليها فلوس'], ['ok', 'مدفوعة']], accV.is || '') + '</select><select id="acId" aria-label="الإرسال" onchange="accV.sd=this.value;accInvList()">' + accOpt([['', 'اتبعتت ولا لأ: الكل'], ['no', 'لسه ما اتبعتتش'], ['ok', 'اتبعتت']], accV.sd || '') + '</select></div><div id="acInL"></div>';
}
function accInvList() {
  const q = accNorm(accV.iq), st = accInvStat(), l = acc.invoices.filter(v => (!q || accNorm(v.client).includes(q) || String(v.no).includes(q)) && (!accV.is || (st[v.id].left > 0) === (accV.is === 'no')) && (!accV.sd || !!(v.snds || []).length === (accV.sd === 'ok'))).sort((a, b) => b.no - a.no);
  $('acInL').innerHTML = l.map(v => accInvRow(v, st)).join('') || '<div class="empty" style="padding:18px">' + (acc.invoices.length ? 'مفيش نتيجة' : 'لسه مفيش فواتير معتمدة') + '</div>';
}
function accSetTab() {
  const lv = ['مخفي', 'يشوف بس', 'يشوف ويسجّل'];
  return '<div class="acbar"><b>الخدمات</b><span class="sp"></span><button class="btn ghost" onclick="accSvcDlg()">＋ خدمة جديدة</button></div><div class="acwrap"><table class="actbl"><tbody>' +
    acc.services.map(s => '<tr><td><b>' + esc(s.name) + '</b>' + (s.active === 'لا' ? ' <span class="acchip off">موقوفة</span>' : '') + '</td><td>' + esc(s.kind) + '</td><td>' + (s.price !== '' ? accP(+s.price) : '-') + '</td><td><button class="btn soft" onclick="accSvcDlg(\'' + s.id + '\')">تعديل</button></td></tr>').join('') + '</tbody></table></div>' +
    '<div class="acbar" style="margin:24px 0 6px"><b>مين يشوف الحسابات معاك</b></div>' + (acc.team || []).map((t, i) => { const sel = (k, v, l, L) => '<label class="acpm">' + l + '<select id="accPm' + k + i + '" onchange="accSend(\'permSave\',{k:\'' + k + '\',email:acc.team[' + i + '].email,v:+this.value},\'✅ اتحفظت الصلاحية\').then(r=>r||accRender())">' + accOpt((L || lv).map((x, n) => [String(n), x]), String(v)) + '</select></label>'; return '<div class="acrow acpr"><b>' + esc(t.name) + '</b>' + (t.v === 3 ? '<span class="acchip inv">صاحب الحسابات</span>' : sel('acc', t.v, 'العملاء') + sel('pay', t.p || 0, 'المرتبات') + sel('off', t.o || 0, 'خزنة المكتب', ['مخفي', 'بيصرف منها'])) + '</div>'; }).join('') +
    '<div class="acf" style="margin-top:24px;max-width:420px"><label for="accLow">نبّهني لو خزنة المكتب نزلت عن</label><div style="display:flex;gap:8px"><input id="accLow" inputmode="decimal" value="' + (acc.offLow || '') + '" placeholder="مثلًا: 300"><button class="btn" onclick="accSend(\'offLow\',{low:$(\'accLow\').value},\'✅ اتحفظ\')">💾 احفظ</button></div></div>' +
    accPayForm();
}

// ---------- النوافذ ----------
const accEnd = (fn, t, cls) => '<div class="end"><button class="btn ' + (cls || '') + '" onclick="' + fn + '">' + t + '</button><button class="btn ghost" onclick="closeDlg()">رجوع</button></div></div>';
const accSvcList = kind => acc.services.filter(s => s.active !== 'لا' && (!kind || s.kind === kind)).map(s => s.name);
function accCliDlg(id) {
  const c = id ? accCli(id) : { name: '', timing: 'مقدم', price: '', svc: accSvcList('شهري')[0] || '', wa: '', open: '', notes: '', active: 'نعم' }, sv = accSvcList('شهري'), lock = id && acc.invoices.some(v => v.cid === id), one = id && c.group !== 'نعم' ? acc.branches.find(b => b.cid === id) : null;
  const used = new Set(acc.branches.filter(b => b !== one).map(b => accNorm(b.name))), shops = (typeof stores !== 'undefined' ? stores : []).map(s => typeof s === 'string' ? s : s.name).filter(n => n && !used.has(accNorm(n))).map(n => [n, n]);
  if (one && !shops.some(x => x[0] === one.name)) shops.unshift([one.name, one.name + (accNorm(one.name) === accNorm(c.name) ? ' (بنفس اسم العميل)' : '')]);
  const shop = shops.length && (!id || one) ? '<label for="acSrq">المحل بتاعه في الداش بورد (اختياري)</label>' + accPick('acSr', shops, one ? one.name : null, '🔍 اكتب اسم المحل', () => { if ($('acSr').dataset.ok && !$('acN').value.trim()) $('acN').value = $('acSr').value; }) : '';
  if (c.svc && !sv.includes(c.svc)) sv.push(c.svc);
  dlg('<div class="acf"><h3>' + (id ? 'بيانات العميل' : 'عميل جديد') + '</h3><label for="acN">اسم العميل</label><input id="acN" value="' + esc(c.name) + '">' +
    (id ? '' : '<label class="ln"><input type="checkbox" id="acG" onchange="$(\'acSt\').classList.toggle(\'hidden\',this.checked)"> مجموعة ليها كذا فرع (بتضيف الفروع بعد الحفظ)</label><div id="acSt">' + shop + '<label for="acS">بدأ معانا يوم</label><input id="acS" type="date" value="' + acc.today.slice(0, 7) + '-01"></div>') + (id ? shop : '') +
    '<div class="two"><div><label for="acT">الدفع</label><select id="acT">' + accOpt([['مقدم', 'مقدم (الشهر الجاي)'], ['مؤخر', 'مؤخر (الشهر اللي فات)']], c.timing) + '</select></div><div><label for="acP">الاشتراك الشهري للفرع</label><input id="acP" inputmode="decimal" placeholder="0 لو مجاني" value="' + (c.free ? 0 : c.price || '') + '"></div></div>' +
    '<div class="two"><div><label for="acV">الخدمة الأساسية</label><select id="acV">' + accOpt(sv, c.svc) + '</select></div><div><label for="acW">واتساب</label><input id="acW" inputmode="tel" dir="ltr" value="' + esc(c.wa) + '" placeholder="01xxxxxxxxx"></div></div>' +
    '<label for="acO">متبقي قديم عليه قبل البرنامج</label><input id="acO" inputmode="decimal" value="' + (c.open || '') + '"' + (lock ? ' disabled' : '') + '>' + (lock ? '<div class="hint">اتقفل بعد أول فاتورة</div>' : '') +
    '<label for="acNt">ملاحظات</label><input id="acNt" value="' + esc(c.notes) + '">' + (id ? '<label class="ln"><input type="checkbox" id="acA"' + (c.active !== 'لا' ? ' checked' : '') + '> العميل شغال معانا</label>' : '') + accEnd('accCliSave(\'' + (id || '') + '\')', '💾 احفظ'));
}
async function accCliSave(id) {
  const item = { id, name: $('acN').value, timing: $('acT').value, price: $('acP').value, svc: $('acV').value, wa: $('acW').value, open: $('acO').value, notes: $('acNt').value };
  if ($('acSr') && $('acSr').dataset.ok) item.store = $('acSr').value;
  if (id) item.active = $('acA').checked; else { item.group = $('acG').checked; item.start = $('acS').value || acc.today.slice(0, 7) + '-01'; }
  const r = await accSend('cliSave', { item }, '✅ اتحفظ');
  if (r && !id) { accV.cid = r.id; accV.sub = 'brn'; accRender(); if (item.group) accBrnAddDlg(r.id); }
}
function accBrnAddDlg(cid) {
  const used = new Set(acc.branches.map(b => accNorm(b.name))), l = (typeof stores !== 'undefined' ? stores : []).map(s => typeof s === 'string' ? s : s.name).filter(n => n && !used.has(accNorm(n)));
  dlg('<div class="acf"><h3>ضيف فروع لـ ' + esc(accCli(cid).name) + '</h3>' + (accCli(cid).group === 'نعم' ? '' : '<div class="acwarn">العميل ده ليه محل واحد متسجل فعلًا. ضيف هنا الفروع الزيادة بس، وكل فرع هيتحسب عليه اشتراك.</div>') + (l.length ? '<label for="acQ">من محلات الداش بورد</label><input id="acQ" placeholder="🔍 دوّر" oninput="const q=accNorm(this.value);document.querySelectorAll(\'.acpick label\').forEach(x=>x.classList.toggle(\'hidden\',!accNorm(x.textContent).includes(q)))"><label class="ln"><input type="checkbox" onchange="document.querySelectorAll(\'.acpick label:not(.hidden) input\').forEach(x=>x.checked=this.checked)"> علّم على كل اللي ظاهر</label><div class="acpick">' + l.map(n => '<label class="ln"><input type="checkbox" value="' + esc(n) + '"> ' + esc(n) + '</label>').join('') + '</div>' : '') +
    '<label for="acNs">أو اكتب الأسماء (كل فرع في سطر)</label><textarea id="acNs" rows="4"></textarea><label for="acS">بدأوا معانا يوم</label><input id="acS" type="date" value="' + acc.today.slice(0, 7) + '-01"><div class="hint">اللي يبدأ بعد يوم 1 ما يتحسبش عليه الشهر ده</div>' + accEnd('accBrnAdd(\'' + cid + '\')', '＋ ضيف'));
}
function accBrnAdd(cid) { accSend('brnAdd', { cid, start: $('acS').value, names: [...document.querySelectorAll('.acpick input:checked')].map(x => x.value).concat($('acNs').value.split('\n')) }, '✅ اتضافوا'); }
const accBRow = (n, p, list) => `<div class="acx"><input aria-label="الخدمة" list="${list}" value="${esc(n)}" placeholder="الخدمة"><input aria-label="السعر" inputmode="decimal" value="${p}" placeholder="السعر"><button class="btn soft acsm" aria-label="شيل السطر" onclick="this.parentNode.remove();accBTot()">✕</button></div>`;
function accBrnDlg(id) {
  const b = accBrn(id), c = accCli(b.cid), sv = accBSvc(b), own = !sv[0].def || !(c.price || c.free), once = acc.bsv.filter(x => x.bid === id && x.kind === 'بالمرة');
  const o1 = ['جرد', 'سهر'].concat(once.map(x => x.name)).filter((n, i, a) => a.findIndex(y => accNorm(y) === accNorm(n)) === i);
  dlg(`<div class="acf"><h3>خدمات ${esc(b.name)}</h3><label for="acN">اسم الفرع</label><input id="acN" value="${esc(b.name)}">` +
    (c.price || c.free ? `<label class="ln"><input type="radio" name="acMd" id="acMd0" ${own ? '' : 'checked'} onchange="accBTot()"> زي باقي الفروع: ${esc(c.svc || 'اشتراك')} ${accP(c.price)}</label><label class="ln"><input type="radio" name="acMd" id="acMd1" ${own ? 'checked' : ''} onchange="accBTot()"> خدمات خاصة بيه</label>` : '') +
    `<div id="acOwn"><label>الخدمات الشهرية وسعر كل واحدة</label><div id="acMon" oninput="accBTot()">${(own && (sv[0].price || !sv[0].def) ? sv : [{ name: c.svc || '', price: '' }]).map(x => accBRow(x.name, x.price, 'acDl1')).join('')}</div><button class="btn soft acsm" style="margin-top:8px" onclick="$('acMon').insertAdjacentHTML('beforeend',accBRow('','','acDl1'))">＋ خدمة شهرية</button><div class="hint" id="acBT"></div></div>` +
    `<label>أسعار الجرد والسهر للفرع ده (فاضي = سعر العميل)</label><div id="acOnc">${o1.map(n => { const x = once.find(y => accNorm(y.name) === accNorm(n)); return accBRow(n, x ? x.price : '', 'acDl2'); }).join('')}</div><button class="btn soft acsm" style="margin-top:8px" onclick="$('acOnc').insertAdjacentHTML('beforeend',accBRow('','','acDl2'))">＋ بند</button>` +
    `<datalist id="acDl1">${accSvcList('شهري').map(n => `<option value="${esc(n)}">`).join('')}</datalist><datalist id="acDl2">${accSvcList('بالمرة').map(n => `<option value="${esc(n)}">`).join('')}</datalist><label for="acNt">ملاحظات</label><input id="acNt" value="${esc(b.notes)}">` + accEnd(`accBrnSave('${id}')`, '💾 احفظ'));
  accBTot();
}
const accBRead = id => [...document.querySelectorAll('#' + id + ' .acx')].map(x => ({ name: x.children[0].value, price: x.children[1].value }));
const accNumIn = v => Number(String(v || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[,٬\s]/g, '')) || 0;
function accBTot() { const own = !$('acMd1') || $('acMd1').checked; $('acOwn').classList.toggle('hidden', !own); $('acBT').innerHTML = 'إجمالي الشهر: <b>' + accP(accSum(accBRead('acMon'), x => accNumIn(x.price))) + '</b>'; }
function accBrnSave(id) {
  const own = !$('acMd1') || $('acMd1').checked, mon = own ? accBRead('acMon') : [];
  if (own && !mon.some(x => x.name.trim() && x.price.trim() !== '')) return toast('اكتب خدمة شهرية واحدة على الأقل بسعرها (0 لو مجانية)');
  accSend('brnSave', { item: { id, name: $('acN').value, notes: $('acNt').value, mon, once: accBRead('acOnc').filter(x => x.price.trim()) } }, '✅ اتحفظ');
}
function accOnOffDlg(id, t) {
  const b = t ? acc.reps.find(x => x.id === id) : accBrn(id), c = accCli(b.cid);
  dlg('<div class="acf"><h3>' + (b.on ? 'إيقاف ' : 'تشغيل ') + esc(b.name) + '</h3><label for="acS">' + (b.on ? 'آخر يوم شغل' : 'رجع اشتغل يوم') + '</label><input id="acS" type="date" value="' + acc.today + '"' + (b.on ? ' max="' + acc.today + '"' : '') + '><div class="hint">' + (b.on ? (c.timing === 'مؤخر' ? 'هيتحسب عليه الأيام اللي اشتغلناها من الشهر بس. لو كان واقف من قبل الشهر، اختار أي يوم من الشهر اللي قبله ومش هيتحسب عليه حاجة.' : 'الشهر المدفوع ما بيرجعش، والاشتراك يقف من الشهر اللي بعده.') : 'لو رجع بعد يوم 1، يبدأ حسابه من الشهر اللي بعده.') + '</div>' + accEnd('accSend(\'' + (t || 'brn') + (b.on ? 'Stop' : 'Start') + '\',{id:\'' + id + '\',day:$(\'acS\').value},\'✅ تم\')', b.on ? 'أوقفه' : 'شغّله', b.on ? 'red' : 'green'));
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
// «دخلت فين؟ / صارف من أنهي؟»: زراير من غير اختيار جاهز. out = صرف: يبان الرصيد وينبّه لو المبلغ أكبر منه
const ACC_WI = { 'كاش': '💵', 'إنستاباي': '📱', 'فودافون كاش': '🔴', 'تحويل بنكي': '🏦', 'خزنة المكتب': '🧰' };
let accWalF = null;
function accWal(id, label, out, amt) {
  const l = out ? ((acc && acc.wals) || (acs && acs.wals) || []) : acc.pays;
  accWalF = { id, out, amt }; setTimeout(accWalInit);
  return `<label>${label}</label><input type="hidden" id="${id}"><div class="acwp" id="${id}W">${l.map(w => `<button type="button" data-w="${esc(w)}" onclick="accWalSet('${id}',this)"><i>${ACC_WI[w] || '💰'}</i>${esc(acbW(w))}<small></small></button>`).join('')}</div><div class="acw1" id="${id}E" role="status"></div>`;
}
function accWalInit() {
  const f = accWalF; if (!f || !$(f.id + 'W')) return;
  if (f.out && f.amt) document.querySelectorAll(f.amt).forEach(x => x.addEventListener('input', accWalChk));
  accWalBal();
  if (f.out && acc && acc.lv === 3) acbLoad().then(accWalBal);
}
function accWalBal() { const f = accWalF; if (!f.out || !acb || !acb.open || !(acc && acc.lv === 3) || !$(f.id + 'W')) return; document.querySelectorAll('#' + f.id + 'W button').forEach(b => { b.lastChild.innerHTML = 'فيها ' + accP(acb.wal[b.dataset.w] || 0); }); accWalChk(); }
function accWalSet(id, b) { $(id).value = b.dataset.w; const w = $(id + 'W'); w.classList.remove('need'); [...w.children].forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); accWalChk(); }
function accWalChk() {
  const f = accWalF, e = f && $(f.id + 'E'); if (!e) return; const w = $(f.id).value;
  const t = f.out && f.amt ? accSum([...document.querySelectorAll(f.amt)].filter(x => { const c = x.parentNode.querySelector('[data-e]'); return !c || c.checked; }), x => accNumIn(x.value)) : 0, has = w && acb && acb.open && acc && acc.lv === 3 ? acb.wal[w] || 0 : null;
  e.innerHTML = f.out && has != null && t > has ? '⚠️ «' + esc(acbW(w)) + '» فيها ' + accP(has) + ' بس' : '';
}
// ما اختارش: ما يتسجلش
function accWalOk(id) { if (!$(id) || $(id).value) return true; $(id + 'W').classList.add('need'); const o = accWalF && accWalF.out; $(id + 'E').textContent = o ? 'اختار صارف من أنهي خزنة' : 'اختار الفلوس دخلت فين'; toast(o ? 'اختار صارف من أنهي خزنة' : 'اختار الفلوس دخلت فين'); return false; }
// خدمة / دفعة / مصروف / خصم
let accForm = null;
function accMovDlg(type, cid, bid) {
  accForm = { type, rid: accRid(), bid };
  const T = { 'خدمة': 'خدمة على عميل', 'دفعة': 'دفعة من عميل', 'مصروف': 'مصروف دفعناه عن العميل', 'خصم': 'خصم لعميل' }[type], sv = acc.services.filter(s => s.active !== 'لا').sort((a, b) => (a.kind === 'شهري') - (b.kind === 'شهري')).map(s => s.name);
  dlg('<div class="acf"><h3>' + T + '</h3><label for="acCq">العميل</label>' + accPick('acC', acc.clients.filter(c => c.active !== 'لا' || c.id === cid || c.bal).map(c => [c.id, c.name]), cid || null, '🔍 اكتب اسم العميل', accMovCli) + '<div id="acBx"></div>' +
    (type === 'خدمة' ? '<label for="acV">الخدمة</label><select id="acV" onchange="accMovSvc()">' + accOpt(sv.concat([['*', 'حاجة تانية...']])) + '</select><input id="acN" class="hidden" style="margin-top:6px" placeholder="اكتب الخدمة">' : type === 'دفعة' ? '' : '<label for="acN">البيان</label><input id="acN" placeholder="' + (type === 'مصروف' ? 'مثلًا: سيرفر' : 'سبب الخصم') + '">') +
    '<div class="two"><div><label for="acP">المبلغ</label><input id="acP" inputmode="decimal"></div><div><label for="acS">التاريخ</label><input id="acS" type="date" value="' + acc.today + '" max="' + acc.today + '"></div></div>' +
    (type === 'خدمة' ? '<div id="acXs"></div><button class="btn soft acsm" style="margin-top:8px" onclick="accMovX()">＋ إضافة على الخدمة (زي السهر)</button>' : '') +
    (type === 'دفعة' ? accWal('acPay', 'الفلوس دخلت فين؟') : type === 'خصم' ? '' : (type === 'مصروف' ? accWal('acBox', 'صارف من أنهي خزنة؟', 1, '#acP') : '') + '<label for="acPay">' + (type === 'مصروف' ? 'العميل رجّعها لنا؟' : 'العميل دفع؟') + '</label><select id="acPay">' + accOpt([['', 'لسه، على الحساب']].concat(acc.pays.map(p => [p, 'دفع، ودخلت: ' + acbW(p)]))) + '</select>') +
    '<label for="acNt">ملاحظة</label><input id="acNt" placeholder="اختياري">' + accEnd('accMovSave()', '💾 سجّل', type === 'دفعة' ? 'green' : ''));
  accMovCli(); if (type === 'خدمة') accMovSvc();
}
function accMovCli() {
  const c = accCli($('acC').value), bs = c ? acc.branches.filter(b => b.cid === c.id) : [], t = accForm.type;
  const all = t === 'دفعة' ? 'على الحساب كله' : 'على المجموعة كلها', pre = accForm.bid && bs.some(b => b.id === accForm.bid) ? accForm.bid : t === 'خدمة' && bs.length ? null : '';
  $('acBx').innerHTML = !c ? '' : (t === 'دفعة' ? '<div class="hint">المتبقي عليه: ' + accBal(c.tot) + '</div>' : '') + (c.group === 'نعم' ? '<label for="acBq">الفرع</label>' + accPick('acB', [['', all]].concat(bs.map(b => [b.id, b.name + (b.on ? '' : ' (متوقف)')])), pre, '🔍 اكتب حرفين من اسم الفرع', accMovAuto) : '<input type="hidden" id="acB" data-ok="1" value="' + (bs[0] ? bs[0].id : '') + '">');
  accMovAuto();
}
function accMovSvc() {
  $('acN').classList.toggle('hidden', $('acV').value !== '*');
  accMovAuto();
}
// السعر الجاهز للعميل ده. لو الموظف كتب رقم بإيده ما بنلمسوش
function accFill(p, v) { if (!p.value || p.value === p.dataset.auto) p.value = p.dataset.auto = v === '' ? '' : String(v); }
function accMovAuto() {
  if (!$('acV') || !$('acP')) return;
  accFill($('acP'), $('acV').value === '*' ? '' : accPrc($('acC').value, $('acV').value, $('acB') && $('acB').value));
  document.querySelectorAll('.acx').forEach(x => accFill(x.children[1], accPrc($('acC').value, x.children[0].value, $('acB') && $('acB').value)));
}
function accMovX() { $('acXs').insertAdjacentHTML('beforeend', '<div class="acx"><input aria-label="اسم الإضافة" value="' + ($('acXs').children.length ? '' : 'سهر') + '" oninput="accMovAuto()"><input aria-label="مبلغ الإضافة" inputmode="decimal" placeholder="المبلغ"><button class="btn soft acsm" aria-label="شيل الإضافة" onclick="this.parentNode.remove()">✕</button></div>'); accMovAuto(); }
function accMovSave() {
  const f = accForm, v = $('acV') ? $('acV').value : '';
  if (!$('acC').value) return toast('اختار العميل من القايمة');
  if ($('acB') && !$('acB').dataset.ok) return toast('اختار الفرع من القايمة');
  if (!accWalOk(f.type === 'مصروف' ? 'acBox' : f.type === 'دفعة' ? 'acPay' : '-')) return;
  accSend('movAdd', { rid: f.rid, type: f.type, cid: $('acC').value, bid: $('acB') ? $('acB').value : '', name: v && v !== '*' ? v : $('acN') ? $('acN').value : '', amount: $('acP').value, day: $('acS').value, pay: $('acPay') ? $('acPay').value : '', box: $('acBox') ? $('acBox').value : '', note: $('acNt').value, extras: [...document.querySelectorAll('.acx')].map(x => ({ name: x.children[0].value, amount: x.children[1].value })) }, '✅ اتسجلت');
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
  const reps = v.sub.filter(l => l.r && !l.x);
  v.sub.filter(l => !l.x).forEach(l => { if (l.r) { if (l === reps[0]) put('r', { t: l.s + per, m: (reps.length > 1 ? accN(reps.length, 'مندوب', 'مندوبين', 'مناديب') + ' - ' : '') + reps.map(accRepT).join(' • '), a: accSum(reps, x => x.a) }); } else if (!l.b) put('f' + l.s, { t: l.s + per, a: l.a }); else if (l.d) put('d' + l.b, { t: l.s + per, m: (v.group ? l.n + ': ' : '') + accN(l.d, 'يوم', 'يومين', 'أيام') + ' من الشهر', a: l.a }); else put('s' + l.s + l.p, { t: l.s + per, br: v.group, bn: l.n, a: l.a }); });
  v.mov.filter(m => m.t !== 'خصم' && m.t !== 'دفعة').forEach(m => put('m' + (m.t === 'مصروف') + m.s, { t: m.s + (m.t === 'مصروف' ? ' (مدفوع عنكم)' : ''), one: [m.n && v.group ? m.n : '', accDay(m.d), m.o].filter(Boolean).join(' • '), a: m.a, x: 1 }));
  v.sub.filter(l => l.x).forEach((l, i) => put('x' + i, { t: l.s, m: [l.n, l.y].filter(Boolean).join(' • '), a: l.a }));
  return out.map(o => ({ t: o.t, a: o.a, m: o.m || (o.br ? (o.c > 1 ? accN(o.c, 'فرع', 'فرعين', 'فروع') + ' × ' + accM(o.u) : o.bn) : o.x ? (o.c === 1 ? o.one : (o.c === 2 ? 'مرتين' : o.c + ' مرات') + (o.same ? ' × ' + accM(o.u) : '')) : '') }));
}
// الدفعات والخصومات بعد الإجمالي
const accMinus = v => v.mov.filter(m => m.t === 'خصم' || m.t === 'دفعة').map(m => ({ t: m.t === 'خصم' ? 'خصم: ' + m.s : 'مدفوع: ' + (m.s === 'دفعة' ? m.w : m.s.replace(/^دفعة /, '') + ' (' + m.w + ')'), m: [m.n && v.group ? m.n : '', accDay(m.d)].filter(Boolean).join(' • '), a: -m.a }));
// كشف الفروع: كل فرع باشتراكه (s) وخدماته (x) وإجماليه (a)
function accBrnRows(v) {
  const by = {}, ord = [], at = (id, n) => by[id] || (ord.push(id), by[id] = { n: n, s: 0, x: [], a: 0 });
  const cnt = {}; v.sub.forEach(l => { if (l.b && !l.x) cnt[l.b] = (cnt[l.b] || 0) + 1; });
  v.sub.filter(l => l.b).forEach(l => { const o = at(l.b, l.n); if (l.x) return; o.s += l.a; o.a += l.a; if (cnt[l.b] > 1) o.x.push(l.s + ' ' + (l.a ? accM(l.a) : 'مجاني') + (l.d ? ' (' + accN(l.d, 'يوم', 'يومين', 'أيام') + ')' : '')); else if (l.d) o.x.push('اشتراك ' + accN(l.d, 'يوم', 'يومين', 'أيام')); });
  v.mov.filter(m => m.b && m.t !== 'خصم' && m.t !== 'دفعة').forEach(m => { const o = at(m.b, m.n); o.a += m.a; o.x.push(m.s + ' ' + accM(m.a) + (m.p ? '' : ' (' + accDay(m.d).replace(/\/\d+$/, '') + ')')); });
  v.sub.filter(l => l.x && l.b).forEach(l => { const o = at(l.b, l.n); o.a += l.a; o.x.push(l.s + ' (' + accM(-l.a) + ')'); });
  return ord.map(i => by[i]);
}
const accName = v => (v.no ? 'فاتورة ' + v.no : 'مسودة فاتورة') + ' - ' + v.client.replace(/[\\/:*?"<>|]/g, ' ') + ' - ' + accMon(v.month);
function accInvHtml(v) {
  const logo = window.ACC_LOGO || 'logo_wide.png', tr = (t, m, a, c) => '<tr class="' + (c || '') + '"><td>' + esc(t) + (m ? '<small>' + esc(m) + '</small>' : '') + '</td><td class="n">' + (a ? accP(a) : c ? '0' : 'مجاني') + '</td></tr>';
  const now = accR(v.subs + v.extra);
  let h = '<div class="aiv" dir="rtl"><div class="ib"><div class="top"><img src="' + logo + '" alt="مدقق"><div class="t"><b>فاتورة ' + accMon(v.month) + '</b>' + (v.no ? 'رقم ' + esc(v.no) + ' • ' + accDay(v.at.slice(0, 10)) : 'مسودة للمراجعة') + '</div></div><div class="to"><div><span>السادة</span><b>' + esc(v.client) + '</b></div><span>المبالغ بالجنيه المصري</span></div></div>' +
    '<div class="ib"><table><thead><tr><th>البند</th><th class="n">القيمة</th></tr></thead><tbody>' + accLines(v).map(l => tr(l.t, l.m, l.a)).join('') + tr('إجمالي الفاتورة', '', now, 's') +
    (v.prev ? tr(v.prev > 0 ? 'متبقي سابق' : 'رصيد سابق لكم', '', v.prev) : '') + accMinus(v).map(m => tr(m.t, m.m, m.a)).join('') + '</tbody></table></div>' +
    '<div class="ib"><div class="due"><span>' + (v.due < 0 ? 'رصيد لكم' : 'المطلوب سداده') + '</span><b>' + accP(Math.abs(v.due)) + ' جنيه</b></div></div>' + (acc.payNote ? '<div class="ib"><div class="note">' + esc(acc.payNote) + '</div></div>' : '');
  h += '</div>';
  if (!v.group) return h;
  const rows = accBrnRows(v);
  if (!rows.length) return h;
  const head = '<thead><tr><th class="q">م</th><th>الفرع</th><th class="n">الاشتراك</th><th>التفاصيل</th><th class="n">الإجمالي</th></tr></thead>', tot = accR(rows.reduce((t, r) => t + r.a, 0));
  h += '<div class="aiv an" dir="rtl"><div class="ib brk" style="padding-top:26px"><h4>كشف الفروع - ' + esc(v.client) + ' - ' + accMon(v.month) + '</h4></div>';
  for (let i = 0; i < rows.length; i += 4) h += '<div class="ib" style="padding-bottom:0"><table>' + (i ? '' : head) + '<tbody>' + rows.slice(i, i + 4).map((r, k) => '<tr><td class="q">' + (i + k + 1) + '</td><td style="width:200px">' + esc(r.n) + '</td><td class="n">' + (r.s ? accP(r.s) : '-') + '</td><td>' + esc(r.x.join(' • ')) + '</td><td class="n">' + accP(r.a) + '</td></tr>').join('') + '</tbody></table></div>';
  const rest = accR(now - tot);
  h += '<div class="ib"><table><tbody><tr class="s"><td>إجمالي الفروع</td><td class="n">' + accP(tot) + '</td></tr>' + (rest ? '<tr><td>بنود على العميل كله (مناديب ومبالغ شهرية وخصومات)</td><td class="n">' + accP(rest) + '</td></tr><tr class="s"><td>إجمالي الفاتورة</td><td class="n">' + accP(now) + '</td></tr>' : '') + '</tbody></table></div>' +
    (v.skip.length ? '<div class="ib"><div class="note">فروع من غير اشتراك في الفاتورة دي: ' + v.skip.map(s => esc(s.n) + ' (' + esc(s.w) + ')').join('، ') + '</div></div>' : '');
  return h + '</div>';
}
const accR = n => Math.round(n * 100) / 100;
// بيانات التحويل: متخزنة سطور في «بيانات الدفع» (payNote)، فبتظهر في الفاتورة والرسالة من نفس المكان
const ACC_PN = 'التحويل على إنستاباي أو فودافون كاش على رقم: ', ACC_PL = 'لينك إنستاباي: ';
function accPayParse() {
  const r = { num: '', link: '', more: [] };
  String(acc.payNote || '').split('\n').forEach(l => { if (!r.num && l.startsWith(ACC_PN)) r.num = l.slice(ACC_PN.length).trim(); else if (!r.link && l.startsWith(ACC_PL)) r.link = l.slice(ACC_PL.length).trim(); else r.more.push(l); });
  r.more = r.more.join('\n').trim(); return r;
}
function accPayForm() {
  const p = accPayParse();
  return '<div class="acf" style="margin-top:24px"><h3>💸 بيانات التحويل</h3><div class="hint">بتظهر تحت في الفاتورة وفي رسالة الواتساب.</div>' +
    '<label for="accPNum">رقم إنستاباي وفودافون كاش</label><input id="accPNum" type="tel" dir="ltr" value="' + esc(p.num) + '" placeholder="01xxxxxxxxx">' +
    '<label for="accPLink">لينك إنستاباي</label><input id="accPLink" type="url" dir="ltr" value="' + esc(p.link) + '" placeholder="https://ipn.eg/...">' +
    '<label for="accNote">كلام زيادة (اختياري)</label><textarea id="accNote" rows="2">' + esc(p.more) + '</textarea><div class="end"><button class="btn" onclick="accPaySave()">💾 احفظ</button></div></div>';
}
function accPaySave() {
  const num = $('accPNum').value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s-]/g, ''), link = $('accPLink').value.trim(), more = $('accNote').value.trim();
  if (num && !/^01[0125]\d{8}$/.test(num)) return toast('الرقم مش مظبوط: لازم 11 رقم ويبدأ بـ01');
  if (link && !/^https:\/\/\S+$/.test(link)) return toast('اللينك لازم يبدأ بـ https:// ومن غير مسافات');
  const note = [num && ACC_PN + num, link && ACC_PL + link, more].filter(Boolean).join('\n');
  if (note.length > 400) return toast('الكلام طويل - اختصر الكلام الزيادة');
  accSend('noteSave', { note }, '✅ اتحفظ');
}
// رسالة الواتساب: بيانات التحويل للفاتورة المعتمدة اللي عليها فلوس بس
// الباقي دلوقتي على العميل لحد الفاتورة دي (نفس حسبة accRem_ في السيرفر)
function accOwe(v) {
  const c = accCli(v.cid); if (!c) return v.due;
  const mv = acc.moves.filter(m => m.cid === c.id && !m.cancel && (m.type === 'دفعة' || (m.type === 'خصم' && !m.inv)));
  return accR(c.open + accSum(acc.invoices.filter(x => x.cid === c.id && x.month <= v.month), x => x.subs + x.extra - x.disc) - accSum(mv, m => m.amount));
}
function accMsg(v) {
  const p = accPayParse(), pay = [], owe = v.no && v.due > 0 ? accOwe(v) : v.due, done = v.no && v.due > 0 && owe <= 0, part = owe > 0 && owe < v.due, again = !!(v.no && (v.snds || []).length && owe > 0);
  if (v.no && v.due > 0 && !done) {
    if (p.num) pay.push('التحويل على إنستاباي أو فودافون كاش على الرقم ده:\n' + p.num);
    if (p.link) pay.push((p.num ? 'أو على لينك إنستاباي ده على طول:\n' : 'التحويل على لينك إنستاباي ده:\n') + p.link);
    if (p.more) pay.push(p.more);
  }
  const sum = part ? 'إجمالي المطلوب في الفاتورة: ' + accM(v.due) + ' جنيه.\nاتدفع منهم: ' + accM(accR(v.due - owe)) + ' جنيه.\nالباقي: ' + accM(owe) + ' جنيه.' : '';
  if (again) return ['السلام عليكم، إزي حضرتك يا فندم؟', 'بنفكّر حضرتك بفاتورة مدقق رقم ' + v.no + ' عن شهر ' + accMon(v.month) + '.\n' + (sum || 'المطلوب سداده: ' + accM(v.due) + ' جنيه.')].concat(pay, 'ولو حضرتك حوّلت المبلغ، ابعت لنا صورة التحويل.\nشكرًا لحضرتك.').join('\n\n');
  return ['السلام عليكم، إزي حضرتك يا فندم؟\nكل شهر وحضرتك طيب 🌷', 'دي ' + (v.no ? 'فاتورة مدقق رقم ' + v.no : 'مسودة فاتورة مدقق للمراجعة') + ' عن شهر ' + accMon(v.month) + '.\n' +
    (done ? 'الفاتورة اتدفعت بالكامل.' : sum ? sum : v.due > 0 ? 'المطلوب سداده: ' + accM(v.due) + ' جنيه.' : v.due < 0 ? 'رصيد لحضرتك: ' + accM(-v.due) + ' جنيه.' : 'الحساب خالص.')].concat(pay, 'شكرًا لحضرتك.').join('\n\n');
}
let accInvCur = null;
function accInvDlg(k, id) {
  const v = k === 'i' ? acc.invoices.find(x => x.id === id) : acc.drafts.find(x => x.cid === id); if (!v) return;
  accInvCur = v;
  dlg('<div class="acinvdlg"><div class="acbar" style="margin:0"><h3 style="margin:0">' + (v.no ? 'فاتورة ' + esc(v.no) : 'راجع المسودة') + '</h3><span class="sp"></span>' +
    '<button class="btn soft" onclick="accImg(this)">🖼️ صورة</button><button class="btn soft" onclick="accPdf(this)">⬇️ PDF</button><button class="btn soft" onclick="accXlsx(this)">📊 إكسل</button><button class="btn soft" onclick="accPrint()">🖨️ طباعة</button><button class="btn' + (v.no ? ' green' : ' soft') + '" onclick="accWa()">💬 واتساب</button>' + (v.no ? '' : acc.lv === 3 && !v.warn.length ? '<button class="btn green" onclick="accApprove()">✅ اعتمد</button>' : '') + '<button class="btn ghost" onclick="closeDlg()">رجوع</button></div>' +
    (v.no ? '' : '<div class="hint" style="color:var(--muted);margin-top:8px">لسه مسودة: أي ملف أو ورقة من هنا بيبقى مكتوب عليها «مسودة للمراجعة». لو هتبعتها للعميل نهائي، اعتمدها الأول.</div>') + (v.warn || []).map(w => '<div class="acwarn" style="margin-top:10px">⚠️ ' + esc(w) + '</div>').join('') + (v.tip || []).map(w => '<div class="acwarn" style="margin-top:10px">ℹ️ ' + esc(w) + '</div>').join('') + (v.later ? '<div class="acwarn" style="margin-top:10px">فيه ' + v.later + ' حركة بتاريخ بعد ' + accMon(v.month) + '، هتنزل في الفاتورة الجاية.</div>' : '') + '<div class="acpaper" id="accPaper">' + accInvHtml(v) + '</div></div>');
}
async function accApprove() {
  const v = accInvCur, r = await accSend('invApprove', { month: v.month, list: [{ cid: v.cid, due: v.due }] }, '✅ اتعتمدت');
  if (r) accInvDlg('i', r.id);
}
// مشاركة واتساب: الملف بيتجهّز أول ما النافذة تفتح، علشان المتصفح ما بيسمحش بالمشاركة غير بعد الضغطة على طول
let accWaF = null, accWaTo = '';
function accWa() {
  const v = accInvCur, c = accCli(v.cid);
  accShare({ title: 'مشاركة ' + (v.no ? 'الفاتورة' : 'المسودة') + ' على واتساب', wa: c ? c.wa : '', who: v.client, draft: !v.no, iid: v.no ? v.id : '', make: () => accPdfFile(v), imgs: () => accImgFiles(v), back: () => accInvDlg(v.no ? 'i' : 'd', v.no ? v.id : v.cid),
    text: accMsg(v) });
}
let accShBack = null, accSh = null;
const accShImg = () => !!accSh && accSh.kind === 'img';
function accShare(o) {
  accWaTo = o.wa || ''; accShBack = o.back; accSh = Object.assign({ kind: o.imgs ? 'img' : 'pdf', got: {} }, o);
  dlg('<div class="acf" id="acWaBox"><h3>' + esc(o.title) + '</h3>' + (o.imgs ? '<label>تتبعت إزاي؟</label><div class="acseg" id="acWaK"><button type="button" data-k="img" onclick="accShKind(\'img\')">🖼️ صورة</button><button type="button" data-k="pdf" onclick="accShKind(\'pdf\')">📄 ملف PDF</button></div>' : '') +
    '<div id="acSndQ"></div><label for="acWaT">الرسالة</label><textarea id="acWaT" rows="' + (o.imgs ? 9 : 4) + '">' + esc(o.text) + '</textarea>' + (o.draft ? '<div class="acwarn" style="margin-top:8px">دي لسه مسودة، ومكتوب عليها «مسودة للمراجعة».</div>' : '') + '<div id="acWaB"></div><div class="end"><button class="btn ghost" onclick="accShBack()">رجوع</button></div></div>');
  accShKind(accSh.kind);
}
function accShKind(k) {
  const o = accSh, box = $('acWaBox'), img = k === 'img', what = img ? 'الصورة' : 'الملف'; o.kind = k; accWaF = null;
  document.querySelectorAll('#acWaK button').forEach(b => { b.classList.toggle('on', b.dataset.k === k); b.setAttribute('aria-pressed', b.dataset.k === k); });
  let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [img ? new File(['x'], 'x.png', { type: 'image/png' }) : new File(['x'], 'x.pdf', { type: 'application/pdf' })] }); } catch (e) { can = false; }
  const pc = matchMedia('(hover: hover) and (pointer: fine)').matches; // الكمبيوتر: فتح الشات الأول، وبعده نافذة مشاركة ويندوز
  const cp = img && accCanCopy(), to = o.wa ? 'بيفتح شات ' + esc(o.who) : 'مفيش رقم واتساب متسجل، هتختار الشات بنفسك. بيفتح واتساب', b = (id, c, f) => '<button class="btn ' + c + '" id="' + id + '" style="width:100%;margin-top:12px" disabled onclick="' + f + '()">⏳ بجهّز ' + what + '...</button>';
  const share = !can ? '' : b('acWaS', pc ? 'ghost' : 'green', 'accWaShare') + '<div class="hint">' + (pc ? 'بيفتح نافذة المشاركة بتاعة ويندوز. واتساب بيظهر فيها لو متسطب كبرنامج من Microsoft Store.' : 'بيفتح قايمة المشاركة، اختار منها واتساب.') + ' الرسالة بتتنسخ كمان: لو ما ظهرتش مع ' + what + '، الزقها.</div>',
    chat = b('acWaC', can && !pc ? 'ghost' : 'green', 'accWaChat') + '<div class="hint">' + to + ' والرسالة مكتوبة. ' + (cp ? '<b>الصورة بتبقى منسوخة: دوس Ctrl+V في الشات وابعت.</b>' : 'و' + what + ' بينزل عندك، وإنت ترفقه في الشات.') + '</div>';
  $('acWaB').innerHTML = (pc ? chat + share : share + chat) + b('acWaD', 'soft', 'accWaDown') + '<div class="hint" id="acWaN"></div>';
  (o.got[k] = o.got[k] || (img ? o.imgs() : o.make().then(f => [f]))).then(fs => {
    if (!box.isConnected || o.kind !== k) return; accWaF = fs; const two = img && fs.length > 1, w = two ? 'الصورتين' : what;
    [['acWaS', '📤 شارك ' + w + ' والرسالة'], ['acWaC', cp ? '💬 افتح الشات والصورة منسوخة' : '💬 افتح الشات ونزّل ' + w], ['acWaD', '⬇️ نزّل ' + w + ' بس']].forEach(x => { if ($(x[0])) { $(x[0]).disabled = false; $(x[0]).textContent = x[1]; } });
    if (two) $('acWaN').textContent = 'كشف الفروع طويل، فنازل صورة لوحده.' + (cp ? ' مع «افتح الشات» الفاتورة بتتنسخ، وصورة الكشف بتنزل عندك ترفقها.' : '');
  }).catch(e => { console.error(e); o.got[k] = null; if (!box.isConnected || o.kind !== k) return; toast('مقدرتش أجهّز ' + what + ' - اتأكد من النت وجرّب تاني'); ['acWaS', 'acWaC', 'acWaD'].forEach(i => { if ($(i)) $(i).textContent = what + (img ? ' ما اتجهزتش' : ' ما اتجهزش'); }); });
}
// نسخ الصورة للزق في واتساب: كمبيوتر بس (الموبايل بيشارك على طول)
const accCanCopy = () => !!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) && matchMedia('(hover: hover)').matches;
async function accWaShare() {
  const t = $('acWaT').value; try { navigator.clipboard.writeText(t).catch(() => {}); } catch (e) { /* من غير نسخ */ }
  try { await navigator.share({ files: accWaF, text: t }); accSndAsk(); } catch (e) { if (e.name !== 'AbortError') toast('المشاركة مش شغالة على الجهاز ده - استعمل «افتح الشات»'); }
}
async function accWaDown() { for (const f of accWaF) { accSaveFile(f); await new Promise(ok => setTimeout(ok, 500)); } accSndAsk(); }
async function accWaChat() {
  const fs = accWaF, url = 'https://wa.me/' + accWaTo + '?text=' + encodeURIComponent($('acWaT').value); let done = false;
  if (accShImg() && accCanCopy()) try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': fs[0] })]); done = true; } catch (e) { done = false; }
  (done ? fs.slice(1) : fs).forEach(accSaveFile);
  if (accShImg()) toast(done ? '✅ الصورة اتنسخت - دوس Ctrl+V في الشات' : 'الصورة نزلت عندك - ارفقها في الشات');
  const a = document.createElement('a'); a.target = '_blank'; a.rel = 'noopener'; a.href = url; document.body.appendChild(a); a.click(); a.remove(); accSndAsk();
}
const accLoad1 = src => new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(new Error('مقدرتش أجهّز الملف - اتأكد من النت وجرّب تاني')); document.head.appendChild(s); });
// ملف PDF: كل حتة بتتصور لوحدها علشان الجدول ما يتقطعش في نص سطر
const accPdfFile = v => accPdfFrom(accInvHtml(v), accName(v));
// الفاتورة صور PNG: الكشف القصير مع الفاتورة في صورة واحدة، والطويل صورة لوحده علشان الكلام يفضل مقروء
async function accImgFiles(v) {
  if (!window.html2canvas) await accLoad1('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js');
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;top:0;left:-9999px;width:794px;background:#fff'; box.innerHTML = accInvHtml(v); document.body.appendChild(box);
  try {
    await Promise.all([...box.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const pg = [...box.children]; pg.forEach(x => { x.style.paddingBottom = '14px'; });
    const els = pg.length > 1 && box.offsetHeight > 1500 ? pg : [box], out = [];
    for (const el of els) {
      const cv = await window.html2canvas(el, { scale: 2, backgroundColor: '#ffffff', logging: false }), b = await new Promise(ok => cv.toBlob(ok, 'image/png'));
      if (!b) throw new Error('الصورة ما اتعملتش');
      out.push(new File([b], accName(v) + (out.length ? ' - كشف الفروع' : '') + '.png', { type: 'image/png' }));
    }
    return out;
  } finally { box.remove(); }
}
async function accPdfFrom(html, name) {
  if (!window.html2canvas) await accLoad1('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js');
  if (!window.jspdf) await accLoad1('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;top:0;left:-9999px;width:794px'; box.innerHTML = html; document.body.appendChild(box);
  try {
    await Promise.all([...box.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }), PH = 287; let y = 0;
    for (const b of box.querySelectorAll('.ib')) {
      const cv = await window.html2canvas(b, { scale: 2, backgroundColor: '#ffffff', logging: false }), h = cv.height * 210 / cv.width;
      if (y && (b.classList.contains('brk') || y + h > PH)) { pdf.addPage(); y = b.classList.contains('brk') ? 0 : 10; }
      pdf.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', 0, y, 210, h); y += h;
    }
    return new File([pdf.output('blob')], name + '.pdf', { type: 'application/pdf' });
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
  L.forEach(l => { put(w, r, 1, l.t); put(w, r, 2, l.m || (l.a ? '' : 'مجاني')); put(w, r, 3, l.a); r++; });
  const totR = r; put(w, r, 1, 'إجمالي الفاتورة', { b: 1, f: 'FFF1F6FC' }); put(w, r, 2, '', { f: 'FFF1F6FC' }); put(w, r, 3, L.length ? { formula: 'SUM(C' + first + ':C' + (r - 1) + ')', result: now } : 0, { b: 1, f: 'FFF1F6FC' }); r++;
  (v.prev ? [{ t: v.prev > 0 ? 'متبقي سابق' : 'رصيد سابق لكم', m: '', a: v.prev }] : []).concat(accMinus(v)).forEach(l => { put(w, r, 1, l.t); put(w, r, 2, l.m || ''); put(w, r, 3, l.a); r++; });
  put(w, r, 1, v.due < 0 ? 'رصيد لكم' : 'المطلوب سداده'); put(w, r, 2, ''); put(w, r, 3, { formula: (v.due < 0 ? '-' : '') + 'SUM(C' + totR + ':C' + (r - 1) + ')', result: Math.abs(v.due) });
  [1, 2, 3].forEach(c => { const x = w.getCell(r, c); x.fill = fill('FF1479D3'); x.font = { bold: true, size: 15, color: { argb: 'FFFFFFFF' } }; }); w.getRow(r).height = 30;
  if (acc.payNote) { r += 2; w.mergeCells(r, 1, r, 3); w.getCell(r, 1).value = acc.payNote; w.getCell(r, 1).alignment = { wrapText: true, horizontal: 'right', vertical: 'top' }; w.getRow(r).height = 18 * Math.max(1, acc.payNote.split('\n').length, Math.ceil(acc.payNote.length / 85)); }
  const rows = v.group ? accBrnRows(v) : [];
  if (rows.length) {
    const b = sheet('كشف الفروع', [7, 30, 14, 42, 15, 15]); b.mergeCells('A1:F1');
    b.getCell('A1').value = 'كشف الفروع - ' + v.client + ' - ' + accMon(v.month) + (v.no ? ' - فاتورة ' + v.no : ' - مسودة'); b.getCell('A1').font = { bold: true, size: 15, color: { argb: 'FF0B3D6E' } }; b.getCell('A1').alignment = { horizontal: 'right' }; b.getRow(1).height = 28;
    head(b, 2, ['م', 'الفرع', 'الاشتراك', 'التفاصيل', 'خدمات إضافية', 'الإجمالي']); b.views = [{ rightToLeft: true, showGridLines: false, state: 'frozen', ySplit: 2 }]; b.pageSetup.printTitlesRow = '1:2';
    rows.forEach((x, i) => { const k = i + 3; put(b, k, 1, i + 1); put(b, k, 2, x.n); put(b, k, 3, accR(x.s)); put(b, k, 4, x.x.join(' • ')); put(b, k, 5, accR(x.a - x.s)); put(b, k, 6, { formula: 'C' + k + '+E' + k, result: accR(x.a) }); if (x.x.join(' • ').length > 46) b.getRow(k).height = 16 * Math.ceil(x.x.join(' • ').length / 46); });
    const e = rows.length + 2, t = e + 1, sum = (c, f) => ({ formula: 'SUM(' + c + '3:' + c + e + ')', result: accR(rows.reduce((s, x) => s + f(x), 0)) }), o = { b: 1, f: 'FFF1F6FC' };
    put(b, t, 1, '', o); put(b, t, 2, 'إجمالي الفروع', o); put(b, t, 3, sum('C', x => x.s), o); put(b, t, 4, '', o); put(b, t, 5, sum('E', x => x.a - x.s), o); put(b, t, 6, sum('F', x => x.a), o);
    if (v.skip.length) { b.mergeCells(t + 2, 1, t + 2, 6); const c = b.getCell(t + 2, 1); c.value = 'فروع من غير اشتراك في الفاتورة دي: ' + v.skip.map(s => s.n + ' (' + s.w + ')').join('، '); c.alignment = { wrapText: true, horizontal: 'right', vertical: 'top' }; b.getRow(t + 2).height = 16 * Math.ceil(c.value.length / 100); }
  }
  wb.eachSheet(x => x.eachRow(q => q.eachCell(c => { if (typeof c.value === 'string') c.alignment = Object.assign({}, c.alignment, { readingOrder: 'rtl' }); }))); // «37 فرع × 1,800» ما تتقلبش
  return new File([await wb.xlsx.writeBuffer()], accName(v) + '.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
// جدول واحد بلوجو مدقق: cols = [[العنوان, العرض, 1 = عمود فلوس بيتجمع]]
async function accSheetFile(title, cols, rows) {
  if (!window.ExcelJS) await accLoad1('https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js');
  const wb = new window.ExcelJS.Workbook(), N = cols.length, col = i => String.fromCharCode(64 + i); wb.creator = 'مدقق';
  const w = wb.addWorksheet(title.replace(/[\\/?*:[\]]/g, ' ').slice(0, 30), { views: [{ rightToLeft: true, showGridLines: false, state: 'frozen', ySplit: 5 }], pageSetup: { paperSize: 9, orientation: N > 6 ? 'landscape' : 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '5:5', margins: { left: .4, right: .4, top: .5, bottom: .5, header: .2, footer: .2 } } });
  w.columns = cols.map(c => ({ width: c[1] }));
  try { w.addImage(wb.addImage({ buffer: new Uint8Array(await (await fetch(window.ACC_LOGO || 'logo_wide.png')).arrayBuffer()), extension: 'png' }), { tl: { col: 0.05, row: 0.1 }, ext: { width: 160, height: 53 } }); } catch (e) { w.getCell('A1').value = 'مدقق'; }
  w.mergeCells(4, 1, 4, N); w.getCell(4, 1).value = title; w.getCell(4, 1).font = { bold: true, size: 15, color: { argb: 'FF0B3D6E' } }; w.getRow(4).height = 26;
  const paint = (c, bg, fc) => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } }; c.font = { bold: true, size: 12, color: { argb: fc } }; };
  cols.forEach((c, i) => { const x = w.getCell(5, i + 1); x.value = c[0]; paint(x, 'FF0B3D6E', 'FFFFFFFF'); });
  const put = (r, i, v) => { const x = w.getCell(r, i); x.value = v; const n = v && typeof v === 'object' ? v.result : v; if (typeof n === 'number') x.numFmt = Number.isInteger(n) ? '#,##0;[Red]-#,##0' : '#,##0.00;[Red]-#,##0.00'; return x; };
  rows.forEach((r, k) => r.forEach((v, i) => { put(k + 6, i + 1, v).border = { bottom: { style: 'thin', color: { argb: 'FFDFE7F1' } } }; }));
  const t = rows.length + 6; cols.forEach((c, i) => { paint(c[2] ? put(t, i + 1, { formula: 'SUM(' + col(i + 1) + '6:' + col(i + 1) + (t - 1) + ')', result: accSum(rows, r => +r[i] || 0) }) : put(t, i + 1, i === 1 ? 'الإجمالي' : ''), 'FFF1F6FC', 'FF0B3D6E'); });
  w.eachRow(q => q.eachCell(c => { c.alignment = { horizontal: typeof c.value === 'string' ? 'right' : 'center', vertical: 'middle', wrapText: true, readingOrder: 'rtl' }; }));
  return new File([await wb.xlsx.writeBuffer()], title.replace(/[\\/:*?"<>|]/g, ' ') + '.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
async function accMake(btn, make) {
  const t = btn.textContent; btn.disabled = true; btn.textContent = '⏳ بجهّز...';
  try { const fs = [].concat(await make(accInvCur)); for (const f of fs) { await accSaveFile(f); if (fs.length > 1) await new Promise(ok => setTimeout(ok, 500)); } toast(fs.length > 1 ? '✅ نزلت الصورتين' : '✅ الملف جاهز'); } catch (e) { console.error(e); toast(/[\u0600-\u06FF]/.test(msg(e)) ? msg(e) : 'مقدرتش أجهّز الملف - جرّب تاني'); }
  btn.disabled = false; btn.textContent = t;
}
const accImg = btn => accMake(btn, accImgFiles), accPdf = btn => accMake(btn, accPdfFile), accXlsx = btn => accMake(btn, accXlsxFile);
// طباعة: الفاتورة لوحدها في إطار مخفي علشان شاشة الداش بورد ما تتطبعش معاها
const accPrint = () => accPrintHtml(accInvHtml(accInvCur), accName(accInvCur));
async function accPrintHtml(html, title) {
  const old = $('accFrame'); if (old) old.remove();
  const f = document.createElement('iframe'); f.id = 'accFrame'; f.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;height:1123px;border:0'; document.body.appendChild(f);
  const d = f.contentDocument; d.open();
  d.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(title) + '</title><base href="' + esc(document.baseURI) + '"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap">' + $('accCss').outerHTML +
    '<style>@page{size:A4;margin:10mm 0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body{margin:0;background:#fff}.aiv{width:100%}.aiv .top{padding-top:4px}.ib{break-inside:avoid}.brk{break-before:page;break-after:avoid;padding-top:0!important}</style></head><body>' + html + '</body></html>'); d.close();
  try {
    await Promise.race([Promise.all([...d.images].map(i => i.decode().catch(() => {})).concat(new Promise(ok => { const l = d.querySelector('link'); if (l.sheet) ok(); l.onload = l.onerror = ok; }).then(() => d.fonts && d.fonts.ready))), new Promise(ok => setTimeout(ok, 4000))]);
    f.contentWindow.focus(); f.contentWindow.print();
  } catch (e) { toast('الطباعة مش متاحة هنا - نزّل PDF واطبعه'); }
}

// ===== 🏦 الخزنة والموقف المالي (Accounts.gs: acbGet / acbDo) — لصاحب الحسابات بس =====
let acbErr = '';
async function acbLoad() {
  try { acb = await api('acbGet', { token }, true); acbErr = ''; } catch (e) { if (!$('dlg')) { if (acb) toast(msg(e)); else acbErr = msg(e); } }
  if (['box', 'pos', 'home'].includes(accV.tab) && !accV.cid && !$('dlg')) accRender();
}
async function acbSend(op, data, done) {
  if (accBusy) return null;
  accBusy = true; const bs = [...document.querySelectorAll('#dlg .box button')]; bs.forEach(b => { b.disabled = true; });
  try { acb = await api('acbDo', Object.assign({ token, op }, data), true); closeDlg(); accRender(); toast(done); return acb; }
  catch (e) { toast(msg(e)); return null; }
  finally { accBusy = false; bs.forEach(b => { b.disabled = false; }); }
}
const acbWait = () => acbErr ? `<div class="empty">${esc(acbErr)} <button class="btn soft" onclick="acbErr='';accRender();acbLoad()">حاول تاني</button></div>` : '<div class="empty"><span class="spin"></span></div>';
const acbW = w => w === 'تحويل بنكي' ? 'البنك' : w, acbOpt = v => accOpt(acb.pays.map(w => [w, acbW(w)]), v);
function acbView() {
  if (!acb) return acbWait();
  if (!acb.open) return '<div class="empty">الخزنة لسه ما بدأتش.<br>عدّ الفلوس اللي معاك دلوقتي واكتبها، ومن بعدها كل حاجة تتسجل بتدخل وتخرج لوحدها.<br><br><button class="btn" onclick="acbListDlg(\'open\')">ابدأ الخزنة</button></div>';
  const f = accV.bf || '', m = accV.bm == null ? acb.today.slice(0, 7) : accV.bm, ms = [...new Set([acb.today.slice(0, 7)].concat(acb.rows.map(r => r.day.slice(0, 7))))].sort().reverse(), l = acb.rows.filter(r => (!f || r.w === f) && (!m || r.day.slice(0, 7) === m)), inn = l.filter(r => r.a > 0 && r.t !== 'تحويل'), out = l.filter(r => r.a < 0 && r.t !== 'تحويل');
  return `<div class="acbar"><div><small style="color:var(--muted);font-weight:700">معانا دلوقتي</small><div class="acbig">${accP(acb.total)}</div></div><span class="sp"></span><button class="btn green" onclick="acbAddDlg('إيداع')">＋ إيداع</button><button class="btn red" onclick="acbAddDlg('سحب')">− سحب</button><button class="btn" onclick="acbAddDlg('تحويل',acb.off)">🧰 حط في خزنة المكتب</button><button class="btn soft" onclick="acbAddDlg('تحويل')">⇄ تحويل</button><button class="btn soft" onclick="acbListDlg('count')">🧮 جرد الخزنة</button></div>` + acoLowT(acb.wal[acb.off], acb.low) +
    `<div class="acwals">${acb.pays.map(p => `<div><small>${esc(acbW(p))}</small><b class="${acb.wal[p] < 0 ? 'acdue' : ''}">${accP(acb.wal[p])}</b></div>`).join('')}</div>` + (acb.pays.some(p => acb.wal[p] < 0) ? '<div class="acwarn">⚠️ فيه خزنة رصيدها بالسالب: غالبًا فيه إيداع أو تحويل ما اتسجلش.</div>' : '') +
    `<div class="acbar acflt"><select id="abM" aria-label="الشهر" onchange="accV.bm=this.value;accRender()">${accOpt([['', 'كل الشهور']].concat(ms.map(x => [x, accMon(x)])), m)}</select><select id="abF" aria-label="الخزنة" onchange="accV.bf=this.value;accRender()">${accOpt([['', 'كل الخزن']].concat(acb.pays.map(w => [w, acbW(w)])), f)}</select><span class="acchip inv">داخل ${accP(accSum(inn, r => r.a))}</span><span class="acchip bad">خارج ${accP(-accSum(out, r => r.a))}</span></div>` +
    accTbl(['التاريخ', 'الحركة', 'الخزنة', 'داخل', 'خارج', ''], l.map(r => [accDay(r.day), `<b>${esc(r.t)}</b><small>${[r.x, r.by].filter(Boolean).map(esc).join(' • ')}</small>`, esc(acbW(r.w)), r.a > 0 ? `<span class="acok">${accP(r.a)}</span>` : '', r.a < 0 ? `<span class="acdue">${accP(-r.a)}</span>` : r.a ? '' : '<small>مظبوط</small>', r.k === 'box' && r.t !== 'رصيد أول المدة' ? `<button class="btn soft" onclick="acbNoDlg('${r.id}')">إلغاء</button>` : ''])) +
    (acb.more ? `<div class="hint" style="color:var(--muted)">فيه ${acb.more} حركة أقدم محسوبة في الرصيد ومش ظاهرة هنا.</div>` : '') + `<div class="hint" style="color:var(--muted);margin-top:8px">الخزنة بدأت يوم ${accDay(acb.open)}. الدفعات والمصاريف والمرتبات بتتعدل من أماكنها، والخزنة بتتظبط لوحدها.</div>`;
}
function acbAddDlg(type, to) {
  accForm = { rid: accRid(), type }; const tr = type === 'تحويل';
  dlg(`<div class="acf"><h3>${{ 'إيداع': 'إيداع في الخزنة', 'سحب': 'سحب من الخزنة', 'تحويل': 'تحويل بين الخزن' }[type]}</h3><div class="two"><div><label for="abW">${tr ? 'من' : 'الخزنة'}</label><select id="abW">${acbOpt()}</select></div>${tr ? `<div><label for="abT">إلى</label><select id="abT">${acbOpt(to || acb.pays[1])}</select></div>` : '<div><label for="abA">المبلغ</label><input id="abA" inputmode="decimal"></div>'}</div><div class="two">${tr ? '<div><label for="abA">المبلغ</label><input id="abA" inputmode="decimal"></div>' : ''}<div><label for="abD">التاريخ</label><input id="abD" type="date" value="${acb.today}" min="${acb.open}" max="${acb.today}"></div></div><label for="abN">${tr ? 'ملاحظة' : type === 'سحب' ? 'السحب ده ليه؟' : 'الفلوس دي منين؟'}</label><input id="abN" placeholder="${tr ? 'اختياري' : type === 'سحب' ? 'مثلًا: سحب شخصي' : 'مثلًا: من جيبي'}">${tr ? '' : `<div class="hint">${type === 'سحب' ? 'الإيجار والمرتبات والسلف بتتسجل من أماكنها وبتخرج لوحدها، ما تكتبهاش هنا.' : 'دفعات العملاء بتتسجل من «＋ دفعة» وبتدخل لوحدها، ما تكتبهاش هنا.'}</div>`}` + accEnd('acbAdd()', '💾 سجّل', type === 'إيداع' ? 'green' : type === 'سحب' ? 'red' : ''));
}
function acbAdd() { const off = accForm.off; acbSend('add', { rid: accForm.rid, type: accForm.type, wal: $('abW').value, to: $('abT') ? $('abT').value : '', amount: $('abA').value, day: $('abD').value, note: $('abN').value }, '✅ اتسجلت').then(r => { if (r && off) acoLoad(); }); }
// رصيد أول المدة، أو جرد
function acbListDlg(op) {
  const c = op === 'count';
  dlg(`<div class="acf"><h3>${c ? 'جرد الخزنة' : 'رصيد أول المدة'}</h3><div class="hint">${c ? 'اكتب اللي عدّيته فعلًا. سيب الخانة فاضية لو ما عدّيتهاش.' : 'اكتب اللي معاك دلوقتي في كل مكان. الدفعات والمصاريف اللي اتسجلت قبل كده داخلة أصلًا في المبلغ ده، فمش هتتحسب تاني.'}</div><div id="abL" oninput="acbCalc()">${acb.pays.map((p, i) => `<div class="acprc"><label for="abL${i}" style="margin:0">${esc(acbW(p))}${c ? `<small style="display:block;color:var(--muted)">المفروض ${accP(acb.wal[p])}</small>` : ''}</label><span><input id="abL${i}" data-w="${esc(p)}" inputmode="decimal" placeholder="${c ? 'اللي عدّيته' : '0'}"><small id="abX${i}"></small></span></div>`).join('')}</div>${c ? '<label for="abN">ملاحظة</label><input id="abN" placeholder="اختياري">' : '<div class="hint" id="abS"></div>'}` + accEnd(`acbList('${op}')`, c ? '💾 سجّل الجرد' : 'ابدأ الخزنة', 'green'));
}
function acbCalc() {
  let t = 0; document.querySelectorAll('#abL input').forEach((x, i) => { const v = x.value.trim(), n = accNumIn(v), d = accR(n - acb.wal[x.dataset.w]); t += n; if ($('abN')) $('abX' + i).innerHTML = v === '' ? '' : d === 0 ? '<b class="acok">مظبوط</b>' : d > 0 ? '<b class="acok">زيادة ' + accP(d) + '</b>' : '<b class="acdue">عجز ' + accP(-d) + '</b>'; });
  if ($('abS')) $('abS').innerHTML = 'الإجمالي: <b>' + accP(accR(t)) + '</b>';
}
function acbList(op) { const list = {}; document.querySelectorAll('#abL input').forEach(x => { list[x.dataset.w] = x.value; }); acbSend(op, { list, note: $('abN') ? $('abN').value : '' }, op === 'open' ? '✅ الخزنة بدأت' : '✅ اتسجل الجرد'); }
function acbNoDlg(id) { const r = acb.rows.find(x => x.id === id); dlg(`<div class="acf"><h3>تلغي الحركة دي؟</h3><p><b>${esc(r.t)}</b> • ${accP(Math.abs(r.a))} • ${esc(r.x)}</p>` + accEnd(`acbSend('cancel',{id:'${id}'},'✅ اتلغت')`, 'الغيها', 'red')); }
// معانا + داخل - خارج = هيتبقى. اللي على العملاء بييجي من accGet، والباقي من acbGet
function acbPos() {
  if (!acb) return acbWait();
  const cl = acc.clients.filter(c => c.tot > 0).sort((a, b) => b.tot - a.tot), inn = accSum(cl, c => c.tot), S = acb.due.sal, E = acb.due.exp, sal = accSum(S, x => x.a), exp = accSum(E, x => x.a), have = acb.total, left = accR(have + inn - sal - exp), need = accR(sal + exp - have), unk = E.filter(x => !x.a);
  const est = '<small>تقديري</small>', row = (sg, t, v, cls, body, hint) => `<details class="acdet"><summary><b>${sg} ${t}</b><span class="${cls}">${accP(v)}</span></summary>${hint ? `<div class="hint" style="color:var(--muted);margin:6px 0">${hint}</div>` : ''}${body}</details>`;
  return (acb.open ? '' : '<div class="acwarn">الخزنة لسه ما بدأتش، فالرصيد محسوب صفر. <button class="btn soft acsm" onclick="acbListDlg(\'open\')">اكتب اللي معاك دلوقتي</button></div>') +
    `<div class="acposr" style="background:#0B3D6E;color:#fff"><span>معانا دلوقتي في الخزنة</span>${accP(have)}</div><div class="acwals" style="margin-top:0">${acb.pays.map(p => `<div><small>${esc(acbW(p))}</small><b class="${acb.wal[p] < 0 ? 'acdue' : ''}">${accP(acb.wal[p])}</b></div>`).join('')}</div>${acoLowT(acb.wal[acb.off], acb.low)}` +
    row('＋', 'لسه هيدخل من العملاء', inn, 'acok', accTbl(['العميل', 'عليه'], cl.map(c => ({ go: `accOpen('${c.id}')`, c: [`<b>${esc(c.name)}</b>${c.pend ? `<small>منهم اشتراك ${accMon(c.pendM)} ${accP(c.pend)} لسه ما اتعتمدش</small>` : ''}`, accP(c.tot)] })))) +
    row('−', 'مرتبات لسه ما اتصرفتش', sal, 'acdue', accTbl(['الموظف', 'عن شهر', 'الصافي'], S.map(x => [`<b>${esc(x.n)}</b>`, accMon(x.m), accP(x.a) + (x.est ? '<small>لسه ما اتعتمدش</small>' : '')])), 'بعد الخصومات والسلف.') +
    row('−', 'إيجار ومصاريف مكتب لسه', exp, 'acdue', accTbl(['البند', 'عن شهر', 'المبلغ'], E.map(x => [`<b>${esc(x.n)}</b>`, accMon(x.m), x.a ? accP(x.a) + (x.est ? est : '') : '<small class="acdue">مش معروف</small>']))) +
    `<div class="acposr" style="background:${left < 0 ? '#FDE7E5;color:#A3211A' : '#E3F4E8;color:#14632D'}"><span>${left < 0 ? 'هيبقى ناقصنا' : 'هيتبقى معانا'}</span>${accP(Math.abs(left))}</div>` +
    (need > 0 ? `<div class="acwarn">⚠️ اللي في الخزنة ما يكفيش المرتبات والمصاريف. محتاج تحصّل <b>${accP(need)}</b> من العملاء قبل ما تصرفهم.</div>` : sal + exp > 0 ? '<div class="hint" style="color:#14632D;font-weight:700">👌 اللي في الخزنة يكفي المرتبات والمصاريف من غير ما تستنى تحصيل.</div>' : '') +
    (unk.length ? `<div class="hint" style="color:var(--muted)">${unk.map(x => esc(x.n)).join('، ')}: مبلغه مش معروف لسه فمش محسوب. اكتبه من <a href="#" onclick="event.preventDefault();accGo('exp')">مصاريف المكتب</a> ← «تعديل».</div>` : '') + '<div class="hint" style="color:var(--muted)">دوس على أي سطر تشوف تفاصيله.</div>';
}

// ===== 🧰 خزنة المكتب (Accounts.gs: acoGet / acoDo / acoPic) — عهدة بيصرف منها اللي المدير يحدده =====
let acoErr = '';
const acoLowT = (b, low) => low && b < low ? `<div class="acwarn">⚠️ خزنة المكتب فيها ${accP(b)} بس، محتاجة فلوس.</div>` : '';
async function acoLoad() {
  try { aco = await api('acoGet', { token }, true); acoErr = ''; } catch (e) { if (aco) toast(msg(e)); else acoErr = msg(e); }
  if (accV.tab === 'off' && !accV.cid && !$('dlg')) accRender();
}
async function acoSend(op, data, done) {
  if (accBusy) return null;
  accBusy = true; const bs = [...document.querySelectorAll('#dlg .box button')]; bs.forEach(b => { b.disabled = true; });
  try { aco = await api('acoDo', Object.assign({ token, op }, data), true); closeDlg(); accRender(); toast(done); return aco; }
  catch (e) { toast(msg(e)); return null; }
  finally { accBusy = false; bs.forEach(b => { b.disabled = false; }); }
}
function acoView() {
  if (!aco) return acoErr ? `<div class="empty">${esc(acoErr)} <button class="btn soft" onclick="acoErr='';accRender();acoLoad()">حاول تاني</button></div>` : '<div class="empty"><span class="spin"></span></div>';
  const boss = aco.lv === 3;
  if (!aco.open) return `<div class="empty">${boss ? 'ابدأ الخزنة الرئيسية الأول، وبعدين حوّل فلوس لخزنة المكتب.<br><br><button class="btn" onclick="accGo(\'box\')">روح للخزنة</button>' : 'المدير لسه ما بدأش الخزنة.'}</div>`;
  const cur = aco.today.slice(0, 7), m = accV.om == null ? cur : accV.om, ms = [...new Set([cur].concat(aco.rows.map(r => r.day.slice(0, 7))))].sort().reverse(), l = aco.rows.filter(r => !m || r.day.slice(0, 7) === m);
  return `<div class="acbar"><div><small style="color:var(--muted);font-weight:700">الموجود في خزنة المكتب</small><div class="acbig${aco.bal < 0 ? ' acdue' : ''}">${accP(aco.bal)}</div></div><span class="sp"></span><button class="btn red" onclick="acoExpDlg()">− سجّل مصروف</button><button class="btn soft" onclick="acoCntDlg()">🧮 جرد</button>${boss ? '<button class="btn green" onclick="acoFill()">＋ حط فلوس</button>' : ''}</div>` + acoLowT(aco.bal, aco.low) + (aco.bal < 0 ? '<div class="acwarn">الرصيد بالسالب: غالبًا فيه فلوس اتحطت وما اتسجلتش.</div>' : '') +
    `<div class="acbar acflt"><select id="aoM" aria-label="الشهر" style="max-width:260px" onchange="accV.om=this.value;accRender()">${accOpt([['', 'كل الشهور']].concat(ms.map(x => [x, accMon(x)])), m)}</select><span class="acchip inv">دخلها ${accP(accSum(l.filter(r => r.a > 0), r => r.a))}</span><span class="acchip bad">خرج ${accP(-accSum(l.filter(r => r.a < 0), r => r.a))}</span></div>` +
    accTbl(['التاريخ', 'الحركة', 'داخل', 'خارج', ''], l.map(r => [accDay(r.day), `<b>${esc(r.k === 'exp' ? r.x : r.t)}</b><small>${[r.k === 'exp' ? '' : r.x, r.by].filter(Boolean).map(esc).join(' • ')}</small>`, r.a > 0 ? `<span class="acok">${accP(r.a)}</span>` : '', r.a < 0 ? `<span class="acdue">${accP(-r.a)}</span>` : r.a ? '' : '<small>مظبوط</small>', r.pic ? acoPicBtn(r.id) : ''])) +
    `<div class="hint" style="color:var(--muted);margin-top:8px">${boss ? 'المصروف من هنا بيدخل في «مصاريف المكتب» لوحده، والحذف من هناك. اللي بيسجّل فيها بتختاره من الإعدادات.' : 'لو سجلت حاجة غلط، كلّم المدير يحذفها.'}</div>`;
}
async function acoFill() { if (!acb) { await acbLoad(); if (!acb) return toast(acbErr || 'جرّب تاني'); } acbAddDlg('تحويل', acb.off); accForm.off = 1; }
const acoPicF = '<label>صورة الإيصال (اختياري)</label><label for="aoI" class="btn soft" id="aoIb" style="display:block;text-align:center;margin:0;padding:11px;border-radius:12px;cursor:pointer;color:var(--blue-2);font-size:15px">📷 صوّر أو اختار صورة</label><input id="aoI" type="file" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px" onchange="$(\'aoIb\').textContent=this.files[0]?\'✅ الصورة جاهزة، دوس لو عايز تغيّرها\':\'📷 صوّر أو اختار صورة\'">';
const acoPicBtn = id => `<button class="btn soft" onclick="acoPicDlg('${id}')" aria-label="صورة الإيصال">📷</button>`;
async function acoPicB() { const f = $('aoI') && $('aoI').files[0]; if (!f) return ''; try { return await shrink(f, 1400, 0.8); } catch (e) { toast('الملف ده مش صورة'); return null; } }
async function acoPicDlg(id) {
  dlg('<h3>صورة الإيصال</h3><div id="aoP"><div class="empty"><span class="spin"></span></div></div>'); const box = $('aoP');
  try { const r = await api('acoPic', { token, id }, true); box.innerHTML = '<img alt="صورة الإيصال" style="width:100%;border-radius:12px" src="data:image/jpeg;base64,' + r.image + '">'; } catch (e) { box.innerHTML = '<div class="empty">' + esc(msg(e)) + '</div>'; }
}
function acoExpDlg() {
  accForm = { rid: accRid() };
  dlg(`<div class="acf"><h3>مصروف من خزنة المكتب</h3><div class="hint">الموجود فيها: ${accP(aco.bal)}</div><label for="aoN">على إيه؟</label><input id="aoN" list="aoL" placeholder="مثلًا: شاي وسكر"><datalist id="aoL">${aco.items.map(n => `<option value="${esc(n)}">`).join('')}</datalist><div class="two"><div><label for="aoA">المبلغ</label><input id="aoA" inputmode="decimal" oninput="$('aoE').textContent=accNumIn(this.value)>aco.bal?'⚠️ أكبر من اللي في الخزنة':''"></div><div><label for="aoD">التاريخ</label><input id="aoD" type="date" value="${aco.today}" min="${aco.open}" max="${aco.today}"></div></div><div class="acw1" id="aoE"></div>${acoPicF}<label for="aoT">ملاحظة</label><input id="aoT" placeholder="اختياري">` + accEnd('acoExpSave()', '💾 سجّل'));
}
async function acoExpSave() { const img = await acoPicB(); if (img === null) return; acoSend('exp', { rid: accForm.rid, name: $('aoN').value, amount: $('aoA').value, day: $('aoD').value, note: $('aoT').value, img }, '✅ اتسجل المصروف'); }
function acoCntDlg() { dlg(`<div class="acf"><h3>جرد خزنة المكتب</h3><p>المفروض فيها <b>${accP(aco.bal)}</b></p><label for="aoA">اللي عدّيته فعلًا</label><input id="aoA" inputmode="decimal" oninput="const d=accR(accNumIn(this.value)-aco.bal);$('aoE').innerHTML=this.value.trim()===''?'':d===0?'<b class=acok>مظبوط</b>':d>0?'<b class=acok>زيادة '+accP(d)+'</b>':'عجز '+accP(-d)"><div class="acw1" id="aoE"></div><label for="aoT">ملاحظة</label><input id="aoT" placeholder="اختياري">` + accEnd(`$('aoA').value.trim()===''?toast('اكتب اللي عدّيته'):acoSend('count',{amount:$('aoA').value,note:$('aoT').value},'✅ اتسجل الجرد')`, '💾 سجّل الجرد', 'green')); }

// ===== 💵 المرتبات (Accounts.gs: acsGet / acsDo) — صلاحية لوحدها =====
async function acsLoad() {
  try { acs = await api('acsGet', { token, month: accV.pm || '' }, true); if (['home', 'pay', 'mon'].includes(accV.tab) && !accV.cid && !$('dlg')) accRender(); }
  catch (e) { if (accV.tab === 'pay') { if (acs) toast(msg(e)); else $('pageAcc').innerHTML = '<div class="pane"><div class="empty">' + esc(msg(e)) + ' <button class="btn soft" onclick="acsLoad()">حاول تاني</button></div></div>'; } }
}
async function acsSend(op, data, done) {
  if (accBusy) return null;
  accBusy = true; const bs = [...document.querySelectorAll('#dlg .box button')]; bs.forEach(b => { b.disabled = true; });
  try { acs = await api('acsDo', Object.assign({ token, op, month: acs.month }, data), true); closeDlg(); accRender(); if (done) toast(done); return acs; }
  catch (e) { toast(msg(e)); return null; }
  finally { accBusy = false; bs.forEach(b => { b.disabled = false; }); }
}
// المحاسب اللي مرتبه بالفرع
const acsMine = eid => { const on = new Set(acs.brl.filter(b => b.on).map(b => b.id)); return acs.brs.filter(x => x.eid === eid && !x.e && on.has(x.bid)); };
const acsMonT = e => accR(e.sal + (e.rate ? e.rate * acsMine(e.id).length : 0));
const acsBrN = n => accN(n, 'فرع', 'فرعين', 'فروع');
const acsPayT = h => [h.amount || h.sal ? accM(h.amount || h.sal) : '', h.rate ? accM(h.rate) + ' للفرع' : ''].filter(Boolean).join(' + ');
const acsHold = bid => { const x = acs.brs.find(y => y.bid === bid && !y.e), e = x && acs.emps.find(y => y.id === x.eid); return e && !(e.end && e.end < acs.today) ? e : null; };
// كل عميل ليه فروع متوزعة: كام فرع بكام، ومين من غير محاسب
function acsCover() {
  const cl = {}; acs.brl.forEach(b => { (cl[b.cid] = cl[b.cid] || { n: b.client, l: [] }).l.push(b); });
  return Object.values(cl).filter(c => c.l.some(b => acs.brs.some(x => x.bid === b.id && !x.e))).map(c => { const on = c.l.filter(b => b.on), got = on.filter(b => acsHold(b.id)); return { n: c.n, k: got.length, a: accSum(got, b => acsHold(b.id).rate), gap: on.filter(b => !acsHold(b.id)) }; });
}
const acsGapT = () => acsCover().filter(c => c.gap.length).map(c => `<div class="acwarn">⚠️ ${esc(c.n)}: ${acsBrN(c.gap.length)} من غير محاسب: ${c.gap.slice(0, 8).map(b => esc(b.name)).join('، ')}${c.gap.length > 8 ? ' و' + (c.gap.length - 8) + ' كمان' : ''}</div>`).join('');
function acsBrnDlg(eid) {
  const e = acs.emps.find(x => x.id === eid), mine = new Set(acs.brs.filter(x => x.eid === eid && !x.e).map(x => x.bid)), l = acs.brl.filter(b => b.on || mine.has(b.id)), cs = [...new Map(l.map(b => [b.cid, b.client]))], many = cs.length > 1;
  const c0 = many ? (l.find(b => mine.has(b.id)) || l.find(b => acs.brs.some(x => x.bid === b.id)) || cs.map(c => ({ cid: c[0], n: l.filter(b => b.cid === c[0]).length })).sort((a, b) => b.n - a.n)[0]).cid : '';
  acsForm = { eid };
  dlg(`<div class="acf"><h3>فروع ${esc(e.name)}</h3>${many ? `<label for="asC">العميل</label><select id="asC" onchange="acsBrnF()">${accOpt([['', 'كل العملاء']].concat(cs), c0)}</select>` : ''}<label for="asQ">علّم على الفروع اللي ماسكها</label><input id="asQ" placeholder="🔍 دوّر" oninput="acsBrnF()"><label class="ln"><input type="checkbox" id="asAll" onchange="document.querySelectorAll('.acpick label:not(.hidden) input').forEach(x=>x.checked=this.checked);acsBrnT()"> علّم على كل اللي ظاهر</label><div class="acpick" onchange="acsBrnT()">${l.map(b => { const h = acsHold(b.id); return `<label class="ln" data-c="${b.cid}"><input type="checkbox" value="${b.id}"${mine.has(b.id) ? ' checked' : ''}> <span>${esc(b.name)}${b.on ? '' : ' (متوقف)'}${h && h.id !== eid ? ` <small style="color:#7A4B00">مع ${esc(h.name)}</small>` : ''}</span></label>`; }).join('')}</div><div class="hint" id="asH"></div><label for="asY">من يوم</label><input id="asY" type="date" value="${mine.size ? acs.today : [acs.closedM.includes(acs.month) ? acs.cur + '-01' : acs.month + '-01', e.start].sort().pop()}"><div class="hint">الفرع اللي مع محاسب تاني هيتنقل منه من اليوم ده، وكل واحد ياخد أيامه.</div>` + accEnd('acsBrnSave()', '💾 احفظ'));
  acsBrnF();
}
function acsBrnF() { const q = accNorm($('asQ').value), c = $('asC') ? $('asC').value : ''; document.querySelectorAll('.acpick label').forEach(x => x.classList.toggle('hidden', (c && x.dataset.c !== c) || !accNorm(x.textContent).includes(q))); $('asAll').checked = false; acsBrnT(); }
function acsBrnT() { const e = acs.emps.find(x => x.id === acsForm.eid), n = document.querySelectorAll('.acpick input:checked').length; $('asH').innerHTML = `معاه <b>${acsBrN(n)}</b> × ${accM(e.rate)} = <b>${accP(accR(n * e.rate))}</b> في الشهر`; }
function acsBrnSave() { acsSend('brnSet', { eid: acsForm.eid, day: $('asY').value, bids: [...document.querySelectorAll('.acpick input:checked')].map(x => x.value) }, '✅ اتحفظت الفروع'); }
const acsPaid = (eid, m) => accSum(acs.paid.filter(p => p.eid === eid && p.month === m), p => p.amount);
const acsLeft = s => Math.max(0, accR(Math.max(0, s.net) - acsPaid(s.eid, s.month)));
function acsView() {
  if (!acs) return '<div class="empty"><span class="spin"></span></div>';
  const t = accV.pt || 'slip', tab = (k, x) => `<button class="${t === k ? 'on' : ''}" onclick="accV.pt='${k}';accRender()">${x}</button>`, ms = []; let m = acs.cur;
  for (let i = 0; i < 24 && m >= acs.first; i++) { ms.push([m, accMon(m)]); m = +m.slice(5) === 1 ? (+m.slice(0, 4) - 1) + '-12' : m.slice(0, 5) + ('0' + (+m.slice(5) - 1)).slice(-2); }
  if (!acs.emps.length) return `<div class="empty">لسه مفيش موظفين.${acs.lv === 3 ? '<br><br><button class="btn" onclick="acsEmpDlg()">＋ ضيف أول موظف</button>' : ''}</div>`;
  const add = acs.lv > 1 ? `<button class="btn red" onclick="acsAdjDlg('خصم')">＋ خصم</button><button class="btn" onclick="acsAdjDlg('سلفة')">＋ سلفة</button><button class="btn green" onclick="acsAdjDlg('مكافأة')">＋ مكافأة</button>` : '';
  return `<div class="acbar"><b>مرتبات شهر</b><select id="acPm" aria-label="الشهر" style="width:auto" onchange="accV.pm=this.value;acsLoad()">${accOpt(ms, acs.month)}</select><span class="sp"></span>${add}</div><div class="actabs">${tab('slip', 'كشف الشهر')}${tab('adj', 'الخصومات والسلف')}${tab('emp', 'الموظفين')}</div>` + ({ slip: acsSlips, adj: acsAdjs, emp: acsEmps }[t] || acsSlips)();
}
function acsSlips() {
  const l = acs.slips, boss = acs.lv === 3, T = f => accP(accSum(l, f)), left = accSum(l, acsLeft);
  if (!l.length) return '<div class="empty">مفيش مرتبات في الشهر ده</div>';
  return (acs.closed ? '' : acsGapT()) + `<div class="acbar"><span class="acchip${acs.closed ? ' inv' : ' arr'}">${acs.closed ? 'معتمد ' + accDay(acs.at.slice(0, 10)) : acs.canClose ? 'مستني المراجعة والاعتماد' : 'الشهر لسه شغال، الأرقام بتتغير'}</span>${acs.closed ? (left ? `<span class="acchip bad">باقي صرف ${accP(left)}</span>` : '<span class="acchip inv">اتصرف كله</span>') : ''}<span class="sp"></span><button class="btn soft" onclick="accMake(this,acsXlsx)">📊 إكسل</button>${boss && acs.canClose && !acs.closed ? '<button class="btn green" onclick="acsCloseDlg()">✅ اعتمد الشهر</button>' : ''}${boss && acs.closed && left ? '<button class="btn green" onclick="acsPayDlg()">💵 سجّل الصرف</button>' : ''}</div>` +
    accTbl(['الموظف', 'المستحق', 'مكافآت', 'خصومات', 'سلف', 'الصافي', ''], l.map((s, i) => [`<b>${esc(s.name)}</b>${(s.br || []).length ? `<small>${acsBrN(s.br.length)}${s.fix ? ' + ثابت ' + accM(s.fix) : ''}</small>` : s.rate ? '<small class="acdue">لسه مالوش فروع</small>' : ''}${s.days < 30 ? `<small>${accN(s.days, 'يوم', 'يومين', 'أيام')} شغل</small>` : ''}${s.carry ? `<small class="acdue">مرحّل من شهر فات ${accP(s.carry)}</small>` : ''}`, accP(s.base), s.bon ? accP(s.bon) : '-', s.ded ? `<span class="acdue">${accP(s.ded)}</span>` : '-', s.adv ? accP(s.adv) : '-', `<b>${accP(s.net)}</b>${acs.closed ? (acsLeft(s) ? `<small class="acdue">باقي ${accP(acsLeft(s))}</small>` : '<small class="acok">اتصرف</small>') : ''}`, `<button class="btn soft" onclick="acsSlipDlg(${i})">الكشف</button>`]), ['الإجمالي', T(s => s.base), T(s => s.bon), T(s => s.ded), T(s => s.adv), T(s => s.net), '']) +
    (acs.closed ? acsPays() : '');
}
function acsPays() {
  const l = acs.paid.filter(p => p.month === acs.month), nm = id => (acs.emps.find(e => e.id === id) || {}).name || '';
  return l.length ? '<h3 class="ach3">اللي اتصرف</h3>' + accTbl(['التاريخ', 'الموظف', 'الطريقة', 'المبلغ', ''], l.map(p => [accDay(p.day), esc(nm(p.eid)), esc(p.pay), accP(p.amount), acs.lv === 3 ? `<button class="btn soft" onclick="acsNoDlg('payCancel','${p.id}','${accM(p.amount)}')">إلغاء</button>` : ''])) : '';
}
function acsAdjs() {
  const nm = id => (acs.emps.find(e => e.id === id) || {}).name || '', l = acs.adj.filter(a => a.month === acs.month).sort((a, b) => a.day < b.day ? 1 : a.day > b.day ? -1 : a.at < b.at ? 1 : -1);
  return accTbl(['التاريخ', 'الموظف', 'السبب', 'القيمة', ''], l.map(a => { const s = acs.slips.find(x => x.eid === a.eid), v = a.days === '' ? a.amount : ((s && s.adj.find(x => x.id === a.id)) || {}).a; return [accDay(a.day), `<b>${esc(nm(a.eid))}</b>`, `<span class="acchip ${a.type === 'مكافأة' ? 'inv' : a.type === 'خصم' ? 'bad' : ''}">${esc(a.type)}</span> ${esc(a.name)}<small>${esc([a.by, a.cancel ? 'ملغية' : ''].filter(Boolean).join(' • '))}</small>`, a.cancel ? '<s>' + (a.amount === '' ? a.days + ' يوم' : accM(a.amount)) + '</s>' : (v == null ? '-' : accP(v)) + (a.days !== '' ? `<small>${a.days} يوم</small>` : ''), a.cancel || a.lock || acs.lv < 3 ? '' : `<button class="btn soft" onclick="acsNoDlg('adjCancel','${a.id}','${esc(a.type)}')">إلغاء</button>`]; }));
}
function acsEmps() {
  const l = acs.emps.slice().sort((a, b) => (a.end ? 1 : 0) - (b.end ? 1 : 0));
  return acsGapT() + `<div class="acbar">${acsCover().map(c => `<span class="acchip">${esc(c.n)}: ${acsBrN(c.k)} مع المحاسبين = ${accP(c.a)} في الشهر</span>`).join('')}<span class="sp"></span>${acs.lv === 3 ? '<button class="btn ghost" onclick="acsEmpDlg()">＋ موظف</button>' : ''}</div>` + accTbl(['الموظف', 'المرتب في الشهر', 'الحالة', ''], l.map(e => [`<b>${esc(e.name)}</b><small>${esc(e.notes)}</small>`, `<b>${accP(acsMonT(e))}</b>` + (e.rate ? `<small>${e.sal ? 'ثابت ' + accM(e.sal) + ' + ' : ''}${acsBrN(acsMine(e.id).length)} × ${accM(e.rate)}</small>` : '') + (e.hist.length > 1 ? `<small>${e.hist.map(h => accMon(h.from) + ': ' + acsPayT(h)).join(' • ')}</small>` : ''), e.end ? `<span class="acchip off">ساب ${accDay(e.end)}</span>` : `<span class="acchip inv">شغال</span><small>من ${accDay(e.start)}</small>`, acs.lv === 3 ? (e.rate && !e.end ? `<button class="btn green" onclick="acsBrnDlg('${e.id}')">الفروع</button> ` : '') + `<button class="btn soft" onclick="acsSalDlg('${e.id}')">المرتب</button> <button class="btn soft" onclick="acsEmpDlg('${e.id}')">تعديل</button>` : '']));
}
// نوع المرتب: ثابت / بالفرع / الاتنين
const acsKindF = (sal, rate) => `<label for="asK">نوع المرتب</label><select id="asK" onchange="acsKindU()">${accOpt([['f', 'ثابت'], ['b', 'بالفرع (محاسبين)'], ['x', 'ثابت + بالفرع']], rate ? (sal ? 'x' : 'b') : 'f')}</select><div class="two"><div id="asSx"><label for="asS">المرتب الثابت في الشهر</label><input id="asS" inputmode="decimal" value="${sal || ''}"></div><div id="asRx"><label for="asR">سعر الفرع في الشهر</label><input id="asR" inputmode="decimal" value="${rate || 600}"></div></div>`;
function acsKindU() { const k = $('asK').value; $('asSx').classList.toggle('hidden', k === 'b'); $('asRx').classList.toggle('hidden', k === 'f'); }
function acsKindV() { const k = $('asK').value, s = k === 'b' ? '' : $('asS').value, r = k === 'f' ? '' : $('asR').value; if (k !== 'b' && !accNumIn(s)) { toast('اكتب المرتب الثابت'); return null; } if (k !== 'f' && !accNumIn(r)) { toast('اكتب سعر الفرع'); return null; } return { s, r }; }
function acsEmpDlg(id) {
  const e = id ? acs.emps.find(x => x.id === id) : { name: '', wa: '', email: '', start: acs.cur + '-01', end: '', notes: '' }, op = [acs.cur]; op.push(+acs.cur.slice(5) === 12 ? (+acs.cur.slice(0, 4) + 1) + '-01' : acs.cur.slice(0, 5) + ('0' + (+acs.cur.slice(5) + 1)).slice(-2));
  dlg(`<div class="acf"><h3>${id ? 'بيانات الموظف' : 'موظف جديد'}</h3><label for="asN">الاسم</label><input id="asN" value="${esc(e.name)}">${id ? '' : acsKindF('', 0) + `<label for="asF">أول شهر نحسبه</label><select id="asF">${accOpt(op.map(m => [m, accMon(m)]), acs.cur)}</select>`}<div class="two"><div><label for="asB">بدأ شغل يوم</label><input id="asB" type="date" value="${e.start}"></div><div><label for="asE">آخر يوم (لو ساب)</label><input id="asE" type="date" value="${e.end}"></div></div><div class="two"><div><label for="asW">واتساب</label><input id="asW" inputmode="tel" dir="ltr" value="${esc(e.wa)}" placeholder="01xxxxxxxxx"></div><div><label for="asM">حسابه في الداش بورد</label><select id="asM">${accOpt([['', 'مش مربوط']].concat(acs.team.map(t => [t.email, t.name])), e.email)}</select></div></div><div class="hint">الربط بحساب الداش بورد اختياري، هنحتاجه بعدين لخصومات التأخير والغلطات.</div><label for="asT">ملاحظات</label><input id="asT" value="${esc(e.notes)}">` + accEnd(`acsEmpSave('${id || ''}')`, '💾 احفظ'));
  if (!id) acsKindU();
}
async function acsEmpSave(id) { const it = { id, name: $('asN').value, start: $('asB').value, end: $('asE').value, wa: $('asW').value, email: $('asM').value, notes: $('asT').value }; if (!id) { const v = acsKindV(); if (!v) return; it.sal = v.s; it.rate = v.r; it.from = $('asF').value; } const r = await acsSend('empSave', { item: it }, '✅ اتحفظ'); if (r && it.rate) acsBrnDlg(r.id); }
function acsSalDlg(id) {
  const e = acs.emps.find(x => x.id === id), op = []; let m = acs.cur; for (let i = 0; i < 4; i++) { op.push([m, accMon(m)]); m = +m.slice(5) === 12 ? (+m.slice(0, 4) + 1) + '-01' : m.slice(0, 5) + ('0' + (+m.slice(5) + 1)).slice(-2); }
  dlg(`<div class="acf"><h3>مرتب ${esc(e.name)}</h3>${acsKindF(e.sal, e.rate)}<label for="asF">يمشي من شهر</label><select id="asF">${accOpt(op, acs.cur)}</select><div class="hint">الشهور اللي قبله بتفضل بالمرتب القديم.</div>` + accEnd(`acsSalSave('${id}')`, '💾 احفظ'));
  acsKindU();
}
function acsSalSave(id) { const v = acsKindV(); if (v) acsSend('salSave', { eid: id, amount: v.s, rate: v.r, from: $('asF').value }, '✅ اتعدّل المرتب'); }
let acsForm = null;
function acsAdjDlg(type) {
  acsForm = { type, rid: accRid() }; const l = acs.emps.filter(e => !e.end || e.end.slice(0, 7) >= acs.month).map(e => [e.id, e.name]);
  dlg(`<div class="acf"><h3>${{ 'خصم': 'خصم على موظف', 'سلفة': 'سلفة لموظف', 'مكافأة': 'مكافأة لموظف' }[type]}</h3><label for="asPq">الموظف</label>${accPick('asP', l, l.length === 1 ? l[0][0] : null, '🔍 اكتب اسم الموظف', acsAdjCalc)}` +
    (type === 'خصم' ? `<div class="acbar" style="margin:12px 0 0"><label class="ln" style="margin:0"><input type="radio" name="asK" id="asK0" checked onchange="acsAdjKind()"> بالمبلغ</label><label class="ln" style="margin:0"><input type="radio" name="asK" id="asK1" onchange="acsAdjKind()"> بالأيام</label></div><div id="asDx" class="hidden"><label for="asD">عدد الأيام</label><input id="asD" inputmode="decimal" oninput="acsAdjCalc()"><div class="acbar" style="margin:6px 0 0">${[['ربع يوم', .25], ['نص يوم', .5], ['يوم', 1], ['يومين', 2]].map(x => `<button class="btn soft acsm" onclick="$('asD').value=${x[1]};acsAdjCalc()">${x[0]}</button>`).join('')}</div><div class="hint" id="asH"></div></div>` : '') +
    `<div class="two"><div id="asAx"><label for="asA">المبلغ</label><input id="asA" inputmode="decimal" oninput="acsAdjCalc()"></div><div><label for="asY">التاريخ</label><input id="asY" type="date" value="${acs.today}" max="${acs.today}"></div></div>` + (type === 'سلفة' ? `<label for="asR">تتخصم على</label><select id="asR" onchange="acsAdjCalc()">${accOpt([['1', 'مرة واحدة من نفس الشهر']].concat([2, 3, 4, 5, 6, 8, 10, 12].map(n => [String(n), n + ' شهور'])), '1')}</select><div class="hint" id="asH"></div>${accWal('asX', 'صارف من أنهي خزنة؟', 1, '#asA')}` : '') +
    `<label for="asT">السبب</label><input id="asT" placeholder="${type === 'خصم' ? 'مثلًا: تأخير أو غياب' : type === 'سلفة' ? 'اختياري' : 'مثلًا: شغل زيادة'}">` + accEnd('acsAdjSave()', '💾 سجّل', type === 'مكافأة' ? 'green' : ''));
}
function acsAdjKind() { const d = $('asK1').checked; $('asDx').classList.toggle('hidden', !d); $('asAx').classList.toggle('hidden', d); acsAdjCalc(); }
function acsAdjCalc() {
  const h = $('asH'); if (!h) return; const e = acs.emps.find(x => x.id === $('asP').value), a = accNumIn($('asA').value);
  if (acsForm.type === 'خصم') { const d = accNumIn($('asD').value), sl = e && $('asY').value.slice(0, 7) === acs.month && acs.slips.find(x => x.eid === e.id), S = sl ? sl.sal : e ? acsMonT(e) : 0; h.innerHTML = e && d ? 'هيتخصم ' + accP(accR(S / 30 * d)) + ' (مرتبه ' + accM(S) + ' ÷ 30 × ' + d + ')' : 'اليوم = المرتب ÷ 30'; }
  else { const n = +$('asR').value; h.innerHTML = n > 1 && a ? 'كل شهر حوالي ' + accP(Math.floor(a / n)) + '، وأول قسط من شهر التاريخ اللي فوق' : ''; }
}
function acsAdjSave() {
  if (!$('asP').dataset.ok) return toast('اختار الموظف من القايمة');
  if (!accWalOk('asX')) return;
  const d = $('asK1') && $('asK1').checked;
  if (d && !accNumIn($('asD').value)) return toast('اكتب عدد الأيام');
  acsSend('adjAdd', { rid: acsForm.rid, type: acsForm.type, eid: $('asP').value, day: $('asY').value, name: $('asT').value, amount: d ? '' : $('asA').value, days: d ? $('asD').value : '', parts: $('asR') ? $('asR').value : 1, box: $('asX') ? $('asX').value : '' }, '✅ اتسجلت');
}
function acsNoDlg(op, id, t) {
  const a = op === 'adjCancel' && acs.adj.find(x => x.id === id), n = a ? acs.adj.filter(x => !x.cancel && !x.lock && (x.parent || x.id) === (a.parent || a.id)).length : 0;
  dlg(`<div class="acf"><h3>تلغي ${op === 'payCancel' ? 'الصرف ده' : 'الحركة دي'}؟</h3><p>${esc(a ? a.type + ': ' + a.name : t)}${n > 1 ? '<br><b>هيتلغي معاها ' + n + ' أقساط لسه ما اتخصمتش.</b>' : ''}</p>` + accEnd(`acsSend('${op}',{id:'${id}'},'✅ اتلغت')`, 'الغيها', 'red'));
}
function acsCloseDlg() {
  const net = accSum(acs.slips, s => s.net);
  dlg(`<div class="acf"><h3>اعتماد مرتبات ${accMon(acs.month)}</h3><p>${acs.slips.length} موظف، والصافي <b>${accP(net)}</b> جنيه.</p>${acs.slips.some(s => s.net < 0) ? '<div class="acwarn">فيه موظف صافيه بالسالب، والمبلغ هيترحّل على الشهر اللي بعده.</div>' : ''}<div class="hint">بعد الاعتماد الشهر بيتقفل، وأي تصحيح بيتسجل في الشهر الجديد.</div>` + accEnd(`acsSend('runClose',{m:acs.month,net:${net}},'✅ اتعتمدت المرتبات')`, '✅ اعتمد', 'green'));
}
function acsPayDlg() {
  const l = acs.slips.filter(s => acsLeft(s) > 0); acsForm = { rid: accRid() };
  dlg(`<div class="acf"><h3>صرف مرتبات ${accMon(acs.month)}</h3><div id="asL">${l.map(s => `<div class="acprc"><label class="ln" style="margin:0"><input type="checkbox" checked data-e="${s.eid}"> ${esc(s.name)}</label><input aria-label="المبلغ" inputmode="decimal" value="${acsLeft(s)}"></div>`).join('')}</div>${accWal('asG', 'صارف من أنهي خزنة؟', 1, '#asL input[inputmode]')}<label for="asY">التاريخ</label><input id="asY" type="date" value="${acs.today}" max="${acs.today}"><div class="hint">شيل العلامة من اللي ما قبضش، ولو قبض جزء اكتب اللي قبضه بس.</div>` + accEnd('acsPaySave()', '💵 سجّل', 'green'));
}
function acsPaySave() { const list = [...document.querySelectorAll('#asL .acprc')].filter(x => x.querySelector('[data-e]').checked).map(x => ({ eid: x.querySelector('[data-e]').dataset.e, amount: x.lastChild.value })); if (!list.length) return toast('علّم على موظف واحد على الأقل'); if (!accWalOk('asG')) return; acsSend('payAdd', { rid: acsForm.rid, m: acs.month, day: $('asY').value, pay: $('asG').value, list }, '✅ اتسجل الصرف'); }
const acsXlsx = () => accSheetFile('مرتبات ' + accMon(acs.month) + (acs.closed ? '' : ' - قبل الاعتماد'), [['م', 6], ['الموظف', 26], ['المرتب', 13], ['عدد الفروع', 12], ['أيام الشغل', 12], ['المستحق', 13, 1], ['مكافآت', 12, 1], ['خصومات', 12, 1], ['سلف', 12, 1], ['مرحّل', 12, 1], ['الصافي', 14, 1], ['اتصرف', 13, 1]], acs.slips.map((s, i) => [i + 1, s.name, s.sal, (s.br || []).length, s.days, s.base, s.bon, s.ded, s.adv, s.carry, s.net, acsPaid(s.eid, s.month)]));
// كشف الموظف
let acsCur = null;
const acsName = s => 'كشف مرتب - ' + s.name.replace(/[\\/:*?"<>|]/g, ' ') + ' - ' + accMon(s.month) + (acs.closed ? '' : ' - قبل الاعتماد');
function acsHtml(s) {
  const tr = (t, m, a, c) => `<tr class="${c || ''}"><td>${esc(t)}${m ? `<small>${esc(m)}</small>` : ''}</td><td class="n">${accP(a)}</td></tr>`;
  return `<div class="aiv" dir="rtl"><div class="ib"><div class="top"><img src="${window.ACC_LOGO || 'logo_wide.png'}" alt="مدقق"><div class="t"><b>كشف مرتب ${accMon(s.month)}</b>${acs.closed ? 'اتعتمد ' + accDay(acs.at.slice(0, 10)) : 'قبل الاعتماد'}</div></div><div class="to"><div><span>الموظف</span><b>${esc(s.name)}</b></div><span>المبالغ بالجنيه المصري</span></div></div><div class="ib"><table><thead><tr><th>البند</th><th class="n">القيمة</th></tr></thead><tbody>` +
    (s.rate && !s.fix ? '' : tr('المرتب الأساسي', s.days < 30 ? accM(s.fix == null ? s.sal : s.fix) + ' ÷ 30 × ' + accN(s.days, 'يوم', 'يومين', 'أيام') : '', accR(s.base - (s.bt || 0)))) + (s.rate ? tr(`${acsBrN(s.br.length)} × ${accM(s.rate)}`, s.br.map(b => b.n + (b.d < 30 ? ' (' + accN(b.d, 'يوم', 'يومين', 'أيام') + ': ' + accM(b.a) + ')' : '')).join(' • '), s.bt) : '') + s.adj.filter(a => a.t === 'مكافأة').map(a => tr('مكافأة: ' + a.s, accDay(a.d), a.a)).join('') + s.adj.filter(a => a.t === 'خصم').map(a => tr('خصم: ' + a.s, accDay(a.d) + (a.k ? ' • ' + ({ .25: 'ربع يوم', .5: 'نص يوم' }[a.k] || accN(a.k, 'يوم', 'يومين', 'أيام')) : ''), -a.a)).join('') + s.adj.filter(a => a.t === 'سلفة').map(a => tr(a.s, accDay(a.d), -a.a)).join('') + (s.carry ? tr('مرحّل من شهر فات', '', s.carry) : '') +
    `</tbody></table></div><div class="ib"><div class="due"><span>الصافي</span><b>${accP(s.net)} جنيه</b></div></div></div>`;
}
function acsSlipDlg(i) {
  const s = acs.slips[i]; acsCur = s;
  dlg(`<div class="acinvdlg"><div class="acbar" style="margin:0"><h3 style="margin:0">${esc(s.name)}</h3><span class="sp"></span><button class="btn soft" onclick="accMake(this,()=>accPdfFrom(acsHtml(acsCur),acsName(acsCur)))">⬇️ PDF</button><button class="btn soft" onclick="accPrintHtml(acsHtml(acsCur),acsName(acsCur))">🖨️ طباعة</button><button class="btn green" onclick="acsWa(${i})">💬 واتساب</button><button class="btn ghost" onclick="closeDlg()">رجوع</button></div><div class="acpaper">${acsHtml(s)}</div></div>`);
}
function acsWa(i) {
  const s = acs.slips[i], e = acs.emps.find(x => x.id === s.eid) || {};
  accShare({ title: 'إرسال الكشف لـ ' + s.name, wa: e.wa, who: s.name, make: () => accPdfFrom(acsHtml(s), acsName(s)), back: () => acsSlipDlg(i), text: 'السلام عليكم ' + s.name + '،\nكشف مرتب شهر ' + accMon(s.month) + (acs.closed ? '' : ' (قبل الاعتماد)') + '.\nالصافي: ' + accM(s.net) + ' جنيه.' });
}
