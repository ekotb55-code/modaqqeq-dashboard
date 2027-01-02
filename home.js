// ===== 🏠 الرئيسية بالكروت + شريط الخدمات الملوّن + «الجديد علينا» في الفواتير (1/1/2027) =====
// شكل وتنقل بس: كل الأرقام من اللي متحمّل في الصفحة أصلًا، ومفيش أي طلب زيادة للسيرفر.
// المدير بيفتح على الرئيسية، والدعم والجودة بيفتحوا على الفواتير على طول.
const HM_I = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10', inv: 'M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4',
  stores: 'M3 9l2-6h14l2 6M4 9v12h16V9M3 9h18M9 21v-7h6v7', jinv: 'M9 3h6v4H9zM9 5H5v16h14V5h-4M8 14l3 3 5-6',
  rep: 'M4 3v18h17M9 17v-5M13 17V7M17 17v-8', ord: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  team: 'M4 4h16v12H10l-5 4v-4H4zM8 9h8M8 12h5', shifts: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  perf: 'M8 3h8v7a4 4 0 0 1-8 0zM8 5H4c0 4 2 5 4 5M16 5h4c0 4-2 5-4 5M12 14v4M8 21h8', ask: 'M5 8h14v11H5zM12 8V4M9 13h.01M15 13h.01M9 16h6M2 12v4M22 12v4',
  acc: 'M3 6h18v13H3zM3 10h18M15 15h3', rnw: 'M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',
  lnk: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', sup: 'M7 2h10v20H7zM11 18h2',
  items: 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10', fix: 'M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4M14 4v4M6 10v4M12 16v4',
  merge: 'M5 4v4a4 4 0 0 0 4 4h6a4 4 0 0 1 4 4v4M19 4v4a4 4 0 0 1-4 4M5 20v-4a4 4 0 0 1 4-4', factory: 'M3 21V9l6 4V9l6 4V4h5v17zM8 17h2M14 17h2'
};
const HM_C = { inv: '#1257A8', stores: '#0B6B64', jinv: '#B3400A', rep: '#1B5FC1', ord: '#0B6A80', team: '#6A3CB5', shifts: '#A8286A', perf: '#7D5800', ask: '#3949AB',
  acc: '#1F6F2B', rnw: '#B71C1C', lnk: '#6B4636', sup: '#3F525C', items: '#374A63', update: '#0F5FAE', fix: '#8424A0', merge: '#B81656', factory: '#4C6812' };
const HM_TITLE = { home: 'كل الخدمات', inv: 'الفواتير', items: 'أصناف أبو سمرة' };
// الخدمات: k = صفحة الداش بورد نفسها، badge = عداد الزرار الموجود
const HM_G = [
  ['الفروع', [
    { k: 'stores', t: 'المحلات', n: () => stores.length, s: 'محل على الداش بورد' },
    { k: 'jinv', t: 'طلبات الجرد', badge: 'jinvBadge', s1: 'مستنيين الموافقة', s: 'دعوات فريق الجرد' },
    { k: 'rep', t: 'تقارير الفروع', s: 'تقرير لأي فرع في أي فترة' },
    { k: 'ord', t: 'الطلبات الدورية', s: 'طلبات الموزع الرئيسي' }]],
  ['الفريق', [
    { k: 'team', t: 'الفريق', badge: 'teamBadge', s1: 'رسايل جديدة', s: 'دردشة الدعم والجودة' },
    { k: 'shifts', t: 'الورديات', badge: 'shiftBadge', s1: 'مستنية رد', s: 'مواعيد الفريق والإجازات' },
    { k: 'perf', t: 'أداء الدعم', n: () => hmToday(), s: 'فاتورة دخلت النهارده' },
    { k: 'ask', t: 'فهيم أفندي', s: 'حسابات ورصيد أصحاب المحلات' }]],
  ['المكتب', [
    { k: 'acc', t: 'الحسابات', badge: 'accBadge', s1: 'فواتير محتاجة تتبعت', s: 'العملاء والفواتير والخزنة' },
    { k: 'rnw', t: 'التجديدات', badge: 'rnwBadge', s1: 'محتاجة تجديد', s: 'السيرفرات والاشتراكات' },
    { k: 'lnk', t: 'اللينكات', s: 'لينكات الفروع والشيتات' },
    { k: 'sup', t: 'التطبيق المجمع', s: 'بحساب الدعم' }]]
];
const HM_TOOLS = [
  { k: 'update', i: 'ord', t: 'حدّث كل الفروع', s: 'حالة كل فرع والتحديث التلقائي', f: 'bsDlg' },
  { k: 'fix', i: 'fix', t: 'ظبّط أصناف الفرع على المخزن', s: 'معاينة الأول وبعدين تنفيذ', f: 'amDlg' },
  { k: 'merge', i: 'merge', t: 'تجميع أصناف', s: 'كذا صنف في صنف واحد', f: 'igDlg' },
  { k: 'factory', i: 'factory', t: 'مزامنة التصنيع', s: 'من المخزن للفروع', f: 'mfsDlg' }
];
const HM_NEW = [[ST_NEW, 'مشتريات', '#A84A0C'], ['new_lu', 'تحميل', '#A5482A'], ['new_ps', 'منصات', '#A8386C'], ['new_task', 'تاسكات', '#0F6B66']];
let hmPage = 'inv', hmMoved = /[?&]go=/.test(location.search), hmRole = '', hmNewF = 'all', hmLast = {}, hmBusy = false;

const hmG = c => 'linear-gradient(135deg,' + c + ',color-mix(in srgb,' + c + ' 86%,white))';
const hmSvg = k => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + HM_I[k] + '"/></svg>';
const hmBoss = () => myRole ? myRole === 'مدير' : !!me && ls('homeBoss') === me;
const hmAll = () => all.concat(tks, tasks, jrs, luItems());
const hmTab = k => CARD_TABS.find(x => x.k === k);
const hmBadge = id => Number(($(id) && !$(id).classList.contains('hidden') && $(id).textContent) || 0) || 0;
function hmToday() { const d = new Date(now()); d.setHours(0, 0, 0, 0); return all.filter(v => v.status === ST_DONE && new Date(v.doneAt) >= d).length; }
const hmPlain = t => t.replace(/^[^\u0600-\u06FF]+/, '');
// ما نرسمش تاني لو مفيش حاجة اتغيّرت (علشان الكروت ما ترمشش مع كل تحديث)
function hmPut(id, html) { const el = $(id); if (el && hmLast[id] !== html) { hmLast[id] = html; el.innerHTML = html; } }

document.head.insertAdjacentHTML('beforeend', '<style id="hmCss">' +
  '.hmcard,.hminv button,#newPane button,.nav button{font-family:inherit}.hmcard svg,.hminv svg,.nav svg{fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
  '#pageHome,#pageItems{max-width:none;padding:20px 24px 28px}#pageHome h2,#pageItems h2{margin:18px 2px 8px;font-size:17px;font-weight:800;color:var(--navy)}' +
  // لوجو مدقق خفيف جوه الكروت
  '.hmwm{position:relative;isolation:isolate;overflow:hidden}.hmwm::after,#stats .stat.big::after{content:"";position:absolute;z-index:-1;inset:auto auto 12px 10px;width:32%;max-width:150px;height:auto;aspect-ratio:400/123;border-radius:0;background:url(logo_white.png) left bottom/contain no-repeat;opacity:.26}' +
  '#stats .stat.big{isolation:isolate}#stats .stat.big::after{width:42%;max-width:120px;bottom:32px}' +
  '.hmrow{display:flex;flex-wrap:wrap;gap:14px}.hmcard{flex:1 1 250px;min-width:0;min-height:140px;border-radius:18px;padding:15px 18px;background:var(--g);color:#fff;text-align:start;display:flex;flex-direction:column;justify-content:space-between;gap:10px;transition:transform .12s,box-shadow .15s}.hmcard:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(11,61,110,.22)}' +
  '.hmcard .h{display:flex;align-items:center;gap:11px;width:100%;font-size:19px;font-weight:800;line-height:1.45}.hmcard .h i{flex:none;width:46px;height:46px;border-radius:14px;background:rgba(255,255,255,.2);display:grid;place-items:center}.hmcard .h svg{width:27px;height:27px}.hmcard .h span{flex:1;min-width:0}.hmcard .h em{flex:none;font-style:normal;font-size:13px;background:#fff;color:#B71C1C;border-radius:999px;padding:1px 11px}' +
  '.hmcard .v{display:flex;align-items:baseline;gap:10px;max-width:68%;font-size:14.5px;font-weight:600;line-height:1.5}.hmcard .v b{font-size:34px;font-weight:800;line-height:1.15}' +
  '.hminv{border-radius:20px;padding:18px 22px 22px;color:#fff;background:linear-gradient(135deg,#0D4488,#1867C0)}.hminv .top{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:14px}.hminv .go{flex:1;min-width:210px;display:flex;align-items:center;gap:15px;background:none;color:#fff;padding:2px 0;text-align:start}.hminv .go svg{width:46px;height:46px;flex:none}.hminv .go b{display:block;font-size:27px;line-height:1.35}.hminv .go small{font-size:14.5px;font-weight:600}' +
  '.hminv .late{background:#fff;color:#B71C1C;border-radius:16px;padding:6px 20px;display:flex;align-items:center;gap:10px;font-size:16px}.hminv .late b{font-size:29px;line-height:1.4}' +
  '.hmst{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px}.hmst button{background:var(--g);color:#fff;border:2px solid rgba(255,255,255,.45);border-radius:16px;padding:12px 15px;min-height:124px;text-align:start;display:flex;flex-direction:column;justify-content:space-between;transition:transform .12s}.hmst button:hover{transform:translateY(-2px)}.hmst .hmwm::after{width:44%;max-width:120px}.hmst span{font-size:16px;font-weight:700;line-height:1.4}.hmst b{font-size:36px;line-height:1.15;font-weight:800}' +
  '@media(max-width:1200px){.hmst{grid-template-columns:repeat(4,minmax(0,1fr))}}' +
  // كروت مراحل الفاتورة بنفس الألوان
  '#stats .s1{background:' + hmG('#A84A0C') + '}#stats .s16{background:' + hmG('#A5482A') + '}#stats .s17{background:' + hmG('#A8386C') + '}#stats .s18{background:' + hmG('#0F6B66') + '}#stats .stat.s2{background:' + hmG('#1565C0') + '}#stats .stat.s11{background:' + hmG('#6A3CB5') + '}#stats .stat.s3{background:' + hmG('#2B7032') + '}#stats.picking button.stat:not(.on){opacity:1}#stats .flow{padding:6px 5px}#stats .flow small{font-size:14px;font-weight:700;opacity:1}' +
  // الفواتير: القايمة تحت الكروت بعرض الشاشة، والجديد على الجنب
  '#mainCol>.tabs{margin:14px 2px 8px}#mainCol>.filters{display:flex;flex-wrap:wrap}#mainCol>.filters input{flex:1 1 220px;width:auto;max-width:420px}#mainCol>#list{max-height:none;overflow:visible;display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:10px;align-items:start}#mainCol>#list>*{margin:0;min-width:0}#mainCol>#list>.empty{grid-column:1/-1}' +
  '#newPane{background:#fff;border-radius:18px;box-shadow:var(--shadow);padding:14px 12px}#newPane h3{margin:0 4px 10px;font-size:18px;color:var(--navy);display:flex;align-items:center;gap:8px}#newPane h3 b{font-size:14px;background:var(--sky);color:var(--blue-2);border-radius:999px;padding:0 11px}' +
  '.nwt{display:flex;gap:5px;margin-bottom:10px}.nwt button{flex:1 1 auto;padding:8px 4px;border-radius:10px;font-size:13px;background:var(--sky);color:var(--blue-2)}.nwt button.on{background:#1257A8;color:#fff}.nwl{display:flex;flex-direction:column;gap:8px;max-height:calc(100vh - 260px);min-height:120px;overflow-y:auto;padding:1px}' +
  '.nwi{flex:none;background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:9px 12px;text-align:start;color:var(--text);display:block;width:100%;font-weight:600}.nwi:hover{border-color:var(--blue);background:#F7FAFE}.nwi .a,.nwi .b{display:flex;align-items:center;gap:8px}.nwi .a b{flex:1;min-width:0;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nwi .a i{flex:none;font-style:normal;font-size:12px;font-weight:700;color:#fff;border-radius:999px;padding:1px 10px;background:var(--c)}.nwi .b{justify-content:space-between;margin-top:3px;font-size:13px;color:#56616E}.nwi .b .l{color:#B3261E;font-weight:800}.nwi .b span{min-width:0}' +
  '@media(max-width:1000px){#newPane{display:none}#mainCol>#list{grid-template-columns:minmax(0,1fr)}}' +
  // الشريط: الخدمات كلها ملوّنة في سطر واحد
  '.nav button svg{width:21px;height:21px;display:block}.hmon .nav{display:none!important}' +
  '@media(min-width:761px){.hbar .nav{flex-wrap:nowrap;justify-content:flex-start;gap:6px;overflow-x:auto;padding:6px 5px}.nav button,.nav button.on{flex:1 0 auto;min-width:68px;min-height:64px;padding:6px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:var(--g);color:#fff;font-size:13px;border-radius:12px;line-height:1.4}.nav button i{margin:0}.nav button.on{box-shadow:0 0 0 2px #fff,0 0 0 5px #16243A}' +
  '.nav #navHome{background:#fff;color:var(--navy);border:1.5px solid #C3D0E2}.nav button .nbadge{position:absolute;top:4px;inset-inline-start:calc(50% + 7px);margin:0;background:#fff;color:#B71C1C;font-size:11.5px;line-height:18px;min-width:19px;box-shadow:0 1px 3px rgba(0,0,0,.25)}' +
  '.team-page{height:calc(100vh - 176px)!important}.board{height:calc(100vh - 242px)}.supp{height:min(860px,calc(100dvh - 205px))}.lkc{max-height:calc(100vh - 332px)}}' +
  '@media(max-width:760px){.nav{justify-content:flex-start!important;overflow-x:auto!important}.nav button{flex:0 0 74px!important}.nav button i{color:var(--hc,#0F5FA8)}#pageHome,#pageItems{padding:10px}.hminv{padding:14px}.hmst{grid-template-columns:1fr 1fr;gap:9px}.hmst button{min-height:100px}.hmrow{gap:9px}.hmcard{flex-basis:44%;min-height:128px;padding:12px}.hmcard .h{font-size:15.5px;gap:8px;flex-wrap:wrap}.hmcard .h i{width:38px;height:38px}.hmcard .v{max-width:none;flex-wrap:wrap;gap:0 8px;font-size:13px}.hmcard .v b{font-size:28px}.hmcard{position:relative}.hmcard.hmwm::after{opacity:.13}.hmcard .h em{position:absolute;top:5px;left:6px;font-size:11px;padding:0 7px}}' +
  '@media(prefers-reduced-motion:reduce){.hmcard,.hmst button{transition:none}}' +
  '</style>');

const hmCard = (c, icon, t, v, go, al) => '<button class="hmcard hmwm" style="--g:' + hmG(c) + '" onclick="' + go + '"><span class="h"><i>' + hmSvg(icon) + '</i><span>' + t + '</span>' + (al ? '<em>محتاج متابعة</em>' : '') + '</span><span class="v">' + v + '</span></button>';
const hmToolsHtml = () => '<div class="hmrow">' + HM_TOOLS.map(x => hmCard(HM_C[x.k], x.i, x.t, x.s, "hmTool('" + x.f + "')")).join('') + '</div>';
function hmHome() {
  if (hmPage !== 'home') return;
  const ready = !!known, base = hmAll(), n = k => ready ? base.filter(hmTab(k).f).length : '…';
  const seen = k => { const b = $('nav' + k[0].toUpperCase() + k.slice(1)); return b && !b.classList.contains('hidden'); };
  hmPut('pageHome', '<section class="hminv"><div class="top"><button class="go" onclick="hmInv()">' + hmSvg('inv') + '<span><b>الفواتير</b><small>افتح شاشة الفواتير</small></span></button>' +
    '<button class="late" onclick="hmInv(\'late\')"><b>' + n('late') + '</b>متأخرة</button></div><div class="hmst">' +
    CARD_TABS.filter(x => x.stage).map(x => '<button class="hmwm" style="--g:' + hmG(hmStage(x.k)) + '" onclick="hmInv(\'' + x.k + '\')"><span>' + hmPlain(x.t) + '</span><b>' + n(x.k) + '</b></button>').join('') + '</div></section>' +
    HM_G.map(([g, L]) => { const l = L.filter(x => seen(x.k)); return l.length ? '<h2>' + g + '</h2><div class="hmrow">' + l.map(x => {
      const b = x.badge ? hmBadge(x.badge) : 0, v = x.n ? (ready ? x.n() : '…') : b || '';
      return hmCard(HM_C[x.k], x.k, x.t, (v !== '' ? '<b>' + v + '</b>' : '') + '<span>' + (b ? x.s1 : x.s) + '</span>', "page('" + x.k + "')", b > 0);
    }).join('') + '</div>' : ''; }).join('') +
    (isQA() ? '' : '<h2>أصناف أبو سمرة</h2>' + hmToolsHtml()));
}
const hmStage = k => (HM_NEW.find(x => x[0] === k) || [0, 0, k === ST_WORK ? '#1565C0' : k === ST_QA ? '#6A3CB5' : '#2B7032'])[2];
// من الرئيسية للفواتير: على الكارت اللي اتداس، أو أول كارت فيه شغل
function hmInv(k) {
  if (!k) {
    const b = hmAll(), has = x => x && b.some(x.f);
    k = has(hmTab(tab)) ? tab : (CARD_TABS.filter(x => x.stage && x.k !== ST_DONE).find(has) || { k: ST_NEW }).k;
  }
  page('inv'); pickTab(k);
}
// الأداة بتفتح شاشتها بس - التنفيذ من الزرار اللي جواها
async function hmTool(f) {
  if (hmBusy) return;
  hmBusy = true; const id = busyOn('بنفتح الشاشة');
  try { await window[f](); } finally { busyOff(id); hmBusy = false; }
}
// «الجديد علينا»: كل اللي لسه محدش استلمه في قايمة واحدة (والجودة: اللي مستني المراجعة)
function hmNewPane() {
  if (!$('newPane')) return;
  const qa = isQA(), kinds = qa ? [[ST_QA, 'مراجعة', '#6A3CB5']] : HM_NEW.slice(), base = hmAll(), late = hmTab('late').f;
  // تاسكات إرسال فواتير العملاء (accounts.js): للي ليه صلاحية الحسابات بس
  const rem = typeof accRemDue === 'function' && !qa ? accRemDue() : []; if (rem.length) kinds.push(['rem', 'تحصيل', '#1F6F2B']);
  const L = []; kinds.filter(x => x[0] !== 'rem').forEach(x => { const f = hmTab(x[0]).f; base.forEach(v => { if (f(v)) L.push([v, x]); }); });
  if (!kinds.some(x => x[0] === hmNewF)) hmNewF = 'all';
  const show = L.filter(x => hmNewF === 'all' || x[1][0] === hmNewF).sort((a, b) => qSort(a[0], b[0]));
  const name = v => v.kind === 'lu' ? (v.r.type === 'load' ? 'تحميل ' : 'تفريغ ') + v.driver : v.kind === 'jr' ? 'طلب جرد' : v.kind ? v.title : 'فاتورة ' + (v.supplier || 'من غير مورد');
  const go = v => v.kind === 'tk' ? "openTk('" + esc(v.id) + "')" : v.kind ? "openTask('" + v.kind + "','" + esc(v.id) + "')" : "openInv('" + esc(v.id) + "')";
  const box = document.querySelector('#newPane .nwl'), y = box ? box.scrollTop : 0;
  hmPut('newPane', '<h3>' + (qa ? 'مستنية مراجعتك' : 'الجديد علينا') + ' <b>' + (L.length + rem.length) + '</b></h3>' +
    (qa ? '' : '<div class="nwt">' + [['all', 'الكل']].concat(kinds).map(x => '<button class="' + (hmNewF === x[0] ? 'on' : '') + '" aria-pressed="' + (hmNewF === x[0]) + '" onclick="hmNewF=\'' + x[0] + '\';hmNewPane()">' + x[1] + '</button>').join('') + '</div>') +
    '<div class="nwl">' + (hmNewF === 'all' || hmNewF === 'rem' ? rem.map(x => '<button class="nwi" onclick="accRemGo(\'' + esc(x.iid) + '\')"><span class="a"><b>ابعت فاتورة ' + esc(x.client) + '</b><i style="--c:#1F6F2B">تحصيل</i></span><span class="b"><span>باقي ' + accP(x.owe) + '</span><span>' + (x.n ? 'اتبعتت ' + accTimes(x.n) : 'لسه ما اتبعتتش') + '</span></span></button>').join('') : '') + (show.length ? show.map(([v, k]) => '<button class="nwi" onclick="' + go(v) + '"><span class="a"><b>' + esc(name(v)) + '</b><i style="--c:' + k[2] + '">' + k[1] + '</i></span>' +
      '<span class="b"><span>' + sdot(v.store) + esc(v.store) + '</span><span' + (late(v) ? ' class="l">متأخرة • ' : '>') + dt(qa ? v.doneAt : qTime(v)) + '</span></span></button>').join('') : rem.length && (hmNewF === 'all' || hmNewF === 'rem') ? '' : '<div class="empty" style="padding:30px 10px">مفيش جديد 🎉</div>') + '</div>');
  const nb = document.querySelector('#newPane .nwl'); if (nb && nb.scrollTop !== y) nb.scrollTop = y;
}

(function () {
  const nav = document.querySelector('.nav'), after = $('pageRnw'), page0 = window.page;
  if (!nav || !after || typeof page0 !== 'function') return;
  // القايمة والفلاتر تحت الكروت، والجنب للجديد
  $('stats').after($('tabs'), document.querySelector('#listPane .filters'), $('list'));
  $('listPane').insertAdjacentHTML('beforeend', '<div id="newPane"></div>');
  after.insertAdjacentHTML('afterend', '<div id="pageHome" class="main hidden"></div><div id="pageItems" class="main hidden"></div>');
  $('pageItems').innerHTML = '<h2>أصناف أبو سمرة</h2>' + hmToolsHtml();
  nav.insertAdjacentHTML('afterbegin', '<button id="navHome" class="hidden" onclick="page(\'home\')"><i>🏠</i><span>الرئيسية</span></button>');
  nav.insertAdjacentHTML('beforeend', '<button id="navItems" onclick="page(\'items\')"><i>📦</i><span>أصناف أبو سمرة</span></button>');
  // فيه زراير بتتضاف بعد الدخول (الحسابات، فهيم): تاخد نفس الشكل أول ما تظهر
  function paint() {
    nav.querySelectorAll('button[id^=nav]:not([data-hm])').forEach(b => {
      const k = b.id.slice(3).toLowerCase(), i = b.querySelector('i');
      b.dataset.hm = k; if (HM_C[k]) { b.style.setProperty('--g', hmG(HM_C[k])); b.style.setProperty('--hc', HM_C[k]); } if (i && HM_I[k]) i.innerHTML = hmSvg(k);
    });
    if ($('navItems') !== nav.lastElementChild) nav.append($('navItems'));
    hmHome();
  }
  new MutationObserver(paint).observe(nav, { childList: true });
  paint();
  window.page = function (p) {
    if (p === 'home' && !hmBoss()) p = 'inv';
    const moved = p !== hmPage; hmPage = p; hmMoved = true;
    page0(p);
    ['home', 'items'].forEach(k => $(k === 'home' ? 'pageHome' : 'pageItems').classList.toggle('hidden', p !== k));
    $('navItems').classList.toggle('on', p === 'items'); document.body.classList.toggle('hmon', p === 'home');
    const b = nav.querySelector('button.on'), t = document.querySelector('.hbar .title');
    if (t) t.textContent = HM_TITLE[p] || (b && b.querySelector('span').textContent) || 'الداش بورد';
    if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (moved) window.scrollTo(0, 0);
    hmHome();
  };
  // الأرقام بتتحدّث مع كل تحديث للقايمة
  const rl = window.renderList; window.renderList = function () { const r = rl.apply(this, arguments); hmNewPane(); role(); hmHome(); return r; };
  const ut = window.updateTitle; window.updateTitle = function () { const r = ut.apply(this, arguments); hmHome(); return r; };
  // مين يفتح على الرئيسية: المدير بس (وأول ما نعرف الصلاحية نظبط الزراير)
  function role() {
    if (!myRole || hmRole === myRole) return;
    hmRole = myRole; const boss = hmBoss();
    ls('homeBoss', boss ? me : null);
    $('navHome').classList.toggle('hidden', !boss); $('navItems').classList.toggle('hidden', isQA());
    if (!boss && hmPage === 'home') page('inv'); else if (boss && !hmMoved && !dpIsOpen()) page('home');
  }
  const open = () => { if (!hmMoved && hmBoss()) { $('navHome').classList.remove('hidden'); page('home'); } };
  const sa = window.showApp; window.showApp = function () { const r = sa.apply(this, arguments); open(); return r; };
  if (!$('app').classList.contains('hidden')) open();
  renderTitle0();
  function renderTitle0() { const t = document.querySelector('.hbar .title'); if (t && hmPage === 'inv') t.textContent = HM_TITLE.inv; }
  setInterval(() => { if (!document.hidden) hmHome(); }, 15000); // العدادات اللي بتتحدّث لوحدها (الفريق، الورديات، التجديدات)
})();
