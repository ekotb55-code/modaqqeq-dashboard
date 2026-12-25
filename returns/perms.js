// ===== 👥 شاشة الصلاحيات (24/12/2026) — للمدير بس. السيرفر: DashPerms.gs (dpList / dpSet) =====
// بيستخدم حاجات index.html: api / toast / esc / msg / arNorm / closeModal
const PM_K = [
  ['ret', '↩️ المرتجعات', 'التعديل: يأكد ويرفع على المخزن'], ['diff', '📦 فروقات الاستلام', 'التعديل: يراجع ويأكد ويرفع'], ['sch', '🗓️ جدول المرتجعات', 'التعديل: يحدد تالف أو سليم أو مقفول'],
  ['col', '💰 التحصيل اليومي', 'التعديل: يغيّر نسب الفروع'], ['crs', '🧾 تسجيل تحصيل من الفروع', 'يظهر له زرار «تحصيل»', ['لأ', 'كاش بس', 'كاش وتحويلات']], ['safe', '👛 الخزنة', 'الفلوس اللي مع المحصّلين', ['مخفي', 'يشوف بس', 'يشوف ويستلم']],
  ['ord', '🧾 طلب الفروع', 'التعديل: يسحب طلبات جديدة'], ['ps', '💲 تحديث الأسعار', 'التعديل: يرفع ملفات الأسعار'], ['stag', '📉 الأصناف الراكدة', 'التعديل: يسحب تقرير جديد']];
const PM_MINE = ['الكل', 'بتاعته بس'];
const PM_LV = ['مخفي', 'يشوف بس', 'يشوف ويعدّل'];
const PM_SETS = { 'خزنة': '000102000', 'مبيعات': '221000000', 'حسابات': '000221000', 'مشتريات': '000000222', 'مخزن': '221200222', 'كل حاجة': '222220222' };
let pmUsers = [], pmQ = '', pmE = null, pmBusy = false;
const pmHas = u => !!u.perm && PM_K.some(k => u.perm[k[0]] > 0);
function pmSum(u) {
  if (u.boss) return 'مدير: كل حاجة + السجل + الصلاحيات';
  if (u.own) return 'شاشة ' + u.own + ' لوحدها' + (u.col ? ' · التحصيلات: ' + PM_MINE[u.mine ? 1 : 0] : '');
  const l = PM_K.filter(k => u.perm[k[0]] > 0).map(k => k[1].replace(/^\S+ /, '') + (k[0] === 'crs' ? ' (' + k[3][u.perm.crs] + ')' : u.perm[k[0]] === 1 ? ' (يشوف بس)' : ''));
  return l.join(' · ') || 'مالوش صلاحيات هنا';
}
async function pmLoad() {
  const b = document.getElementById('pmBody');
  if (!pmUsers.length) b.innerHTML = '<div class="empty">بيحمّل…</div>';
  try { pmUsers = (await api('dpList')).users || []; pmDraw(); }
  catch (e) { b.innerHTML = '<div class="empty">' + esc(msg(e)) + '</div>'; }
}
function pmDraw() {
  document.getElementById('pmBody').innerHTML = '<div class="pmw"><div class="pmt"><h3>👥 الصلاحيات</h3><input type="search" id="pmQ" placeholder="🔍 دوّر على أي موظف بالاسم علشان تدّيله صلاحية…" autocomplete="off" oninput="pmQ=this.value;pmList()"></div>' +
    '<div class="pmn">دوس على الاسم وحدد يشوف إيه ويعدّل إيه. التغيير بيشتغل على السيرفر على طول، والشاشة عنده بتتظبط لما يقفل التطبيق ويفتحه. كل تغيير بيتكتب في السجل.</div><div id="pmL"></div></div>';
  document.getElementById('pmQ').value = pmQ; pmList();
}
function pmRow(u) {
  return '<button class="pmu" data-e="' + esc(u.email) + '" onclick="pmOpen(this.dataset.e)"' + (u.boss || (u.own && !u.col) ? ' disabled' : '') + '><span><b>' + esc(u.name) + '</b><small>' + esc(pmSum(u)) + '</small></span>' +
    '<span class="r">' + (u.boss ? '🔑 مدير' : u.own ? esc(u.own) + (u.col ? ' ◀' : '') : (u.custom ? '✏️ متحددة من هنا' : esc(u.role || '')) + ' ◀') + '</span></button>';
}
function pmList() {
  if (!document.getElementById('pmL')) { if (window.sfLoad && sfSub === 'staff') sfLoad(); return; } // اتفتحت من شاشة الموظفين
  const q = arNorm(pmQ), has = pmUsers.filter(u => u.boss || u.own || u.custom || pmHas(u)), ord = u => u.boss ? 2 : u.own ? 1 : 0;
  let h = '';
  if (q) {
    const l = pmUsers.filter(u => (arNorm(u.name) + ' ' + u.email).indexOf(q) !== -1), a = l.slice(0, 30);
    h = a.map(pmRow).join('') || '<div class="empty">مفيش موظف بالاسم ده في الشيت (أو موقوف)</div>';
    if (l.length > a.length) h += '<div class="pmn">فيه ' + (l.length - a.length) + ' كمان — اكتب الاسم أكتر</div>';
  } else h = '<div class="pmg">اللي بيدخلوا الداش بورد (' + has.length + ')</div>' + has.sort((a, b) => ord(a) - ord(b) || a.name.localeCompare(b.name, 'ar')).map(pmRow).join('');
  document.getElementById('pmL').innerHTML = h;
}
function pmOpen(e) {
  const u = pmUsers.find(x => x.email === e); if (!u || u.boss || (u.own && !u.col)) return;
  pmE = { u, p: Object.assign({}, u.perm), mine: !!u.mine }; pmEdit(); document.getElementById('modal').classList.remove('hidden');
}
// بيحصّل وبيستلم للخزنة مع بعض: مسموح، بس بنفكّر المدير
function pmBoth() { return !pmE.u.col && pmE.p.crs > 0 && pmE.p.safe === 2; }
function pmDirty() { return pmE.mine !== !!pmE.u.mine || !pmE.u.col && PM_K.some(k => pmE.p[k[0]] !== pmE.u.perm[k[0]]); }
// 👁️ «اتحصّل النهارده»: بتاعته بس ولا الكل
function pmMineRow() {
  return '<div class="pmr"><div><b>👁️ التحصيلات اللي بيشوفها</b><small>«اتحصّل النهارده» وقايمة الإيصالات. «الباقي» بيفضل محسوب على الكل</small></div><div class="pms">' +
    PM_MINE.map((t, v) => '<button class="l' + (v ? 1 : 2) + (pmE.mine === !!v ? ' on' : '') + '" aria-pressed="' + (pmE.mine === !!v) + '" onclick="pmE.mine=' + !!v + ';pmEdit()">' + t + '</button>').join('') + '</div></div>';
}
function pmEdit() {
  const { u, p } = pmE;
  if (u.col) {
    document.getElementById('mbox').innerHTML = '<div class="mhead"><h3>👥 صلاحيات ' + esc(u.name) + '</h3><span class="chip c-wait">' + esc(u.own) + '</span></div>' + pmMineRow() +
      '<div id="pmErr" style="color:var(--red);font-weight:700;margin:10px 0;min-height:20px"></div><div style="display:flex;gap:8px"><button class="btn green" id="pmSave" onclick="pmGo()"' + (pmDirty() ? '' : ' disabled style="opacity:.45"') + '>✅ احفظ</button><button class="btn ghost" onclick="closeModal()">رجوع</button></div>';
    return;
  }
  document.getElementById('mbox').innerHTML = '<div class="mhead"><h3>👥 صلاحيات ' + esc(u.name) + '</h3>' + (u.role ? '<span class="chip c-wait">في الشيت: ' + esc(u.role) + '</span>' : '') + '</div>' +
    (u.custom && u.by ? '<div class="pmn" style="margin:0">آخر تغيير: ' + esc(u.by) + ' · ' + dt(u.at) + '</div>' : '') +
    '<div class="pmq"><span style="color:var(--muted);font-size:13px">اختيار سريع:</span>' + Object.keys(PM_SETS).map(k => '<button class="btn ghost sm" style="padding:5px 12px" onclick="pmPick(\'' + k + '\')">' + k + '</button>').join('') + '</div>' +
    PM_K.map(k => '<div class="pmr"><div><b>' + k[1] + '</b><small>' + k[2] + '</small></div><div class="pms">' + (k[3] || PM_LV).map((t, v) => '<button class="l' + v + (p[k[0]] === v ? ' on' : '') + '" aria-pressed="' + (p[k[0]] === v) + '" onclick="pmSet(\'' + k[0] + '\',' + v + ')">' + t + '</button>').join('') + '</div></div>' + (k[0] === 'crs' && p.col ? pmMineRow() : '')).join('') +
    '<div id="pmErr" class="crerr" style="color:var(--red);font-weight:700;margin:10px 0;min-height:20px">' + (pmBoth() ? '⚠️ هيحصّل من الفروع ويستلم من نفسه، ومفيش حد تاني هيعدّ وراه. العملية هتتعلّم «استلمها من نفسه».' : pmHas({ perm: p }) ? '' : '⚠️ كده مش هيقدر يدخل الداش بورد') + '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn green" id="pmSave" onclick="pmGo()"' + (!pmDirty() ? ' disabled style="opacity:.45"' : '') + '>✅ احفظ</button><button class="btn ghost" onclick="closeModal()">رجوع</button>' +
    (u.custom ? '<span style="flex:1"></span><button class="btn soft" onclick="pmGo(true)">↩️ رجّعه لصلاحيات الشيت</button>' : '') + '</div>';
}
function pmPick(k) { PM_K.forEach((x, i) => { pmE.p[x[0]] = Number(PM_SETS[k][i]); }); pmEdit(); }
function pmSet(k, v) {
  pmE.p[k] = v;
  if ((k === 'crs' || k === 'safe') && v && !pmE.p.col) pmE.p.col = 1; // الاتنين جوه شاشة التحصيل اليومي
  if (k === 'col' && !v) { pmE.p.crs = pmE.p.safe = 0; pmE.mine = false; }
  pmEdit();
}
async function pmGo(reset) {
  if (pmBusy) return;
  if (reset && !confirm('ترجّع «' + pmE.u.name + '» للصلاحيات الأصلية بتاعة «' + (pmE.u.role || 'من غير صلاحية') + '» اللي في الشيت؟')) return;
  pmBusy = true; const er = document.getElementById('pmErr'); er.textContent = 'بيحفظ…';
  try {
    pmUsers = (await api('dpSet', reset ? { email: pmE.u.email, reset: true } : pmE.u.col ? { email: pmE.u.email, mine: pmE.mine } : { email: pmE.u.email, perm: pmE.p, mine: pmE.mine })).users || [];
    closeModal(); toast('اتحفظت صلاحيات ' + pmE.u.name + ' ✓'); pmList();
  } catch (e) { er.textContent = msg(e); }
  pmBusy = false;
}

