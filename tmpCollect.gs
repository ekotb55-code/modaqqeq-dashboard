// ===== التحصيل اليومي (داش بورد المرتجعات) =====
// لكل فرع أبو سمرة:
//   • صافي المبيعات = تقرير «مجمل الربح عن مدة زمنية» (reports/report6.php) - المبيعات ناقص مرتجع المبيعات
//   • المفروض يتحصّل = صافي المبيعات × نسبة الفرع (الواجهة بتحسبها من النسبة المحفوظة)
//   • اتحصّل فعلي = «دفع للمورد» في حساب مورد أبو سمرة جوه برنامج الفرع (payment.php)
// الهيستوري: كل يوم بيتسحب مرة ويتحفظ في شيت «التحصيل اليومي» (جوه شيت المرتجعات).
//   اليوم بيتقفل لما يتسحب بعد الساعة 1 بالليل من اليوم اللي بعده، وبعدها بيتقري من الشيت على طول
//   من غير ما يروح للبرنامج تاني - ومفيش تعديل بالإيد.
//   السحب الليلي: كل يوم 1:30 بالليل بيسحب امبارح لكل الفروع ويقفله (شغّل setupCollectNightly مرة من المحرر).
//   النهارده (لسه شغال) بيتسحب بس لما المستخدم يختاره ويدوس عرض، ومش بيتقفل.
// قراءة بس - ما بيعدّلش أي حاجة في برنامج البيع.
// ⚠️ خلّي الملف ده تحت Returns.gs و Stagnation.gs و BranchSync.gs في ترتيب الملفات.

const COL_SH = 'التحصيل اليومي';
const COL_SH_PCT = 'نسب التحصيل';
const COL_HEAD = ['المفتاح', 'الفرع', 'التاريخ', 'المبيعات', 'مرتجع المبيعات', 'صافي المبيعات', 'اتحصّل فعلي', 'عدد مرات الدفع', 'وقت السحب', 'وقت السحب (القاهرة)'];
const COL_PCT_HEAD = ['الفرع', 'النسبة %', 'رقم مورد أبو سمرة', 'اسم المورد', 'آخر تعديل', 'عدّلها'];
const COL_DEF_KEY = 'COL_DEF_PCT';
const COL_MAX_DAYS = 93;

const COL_CLOSE_HOUR = '01:00'; // اليوم بيتقفل لو اتسحب بعد الساعة دي من اليوم اللي بعده
const COL_NIGHT_KEY = 'COL_NIGHTLY';   // حالة السحب الليلي {day, done:[...], fail:{}}
const COL_NIGHT_BUDGET = 270000;       // 4.5 دقيقة لكل تشغيلة (جوجل بيوقف عند 6)
function colToday_() { return Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd'); }
function colStamp_(d) { return Utilities.formatDate(d || new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm'); }
function colNext_(dd) { const d = new Date(dd + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); }
// اليوم «متقفل» (هيستوري ثابت) لو اتسحب بعد الساعة 1 بالليل من اليوم اللي بعده
function colFinal_(stamp, dd) { return !!stamp && stamp >= colNext_(dd) + ' ' + COL_CLOSE_HOUR; }
function colNum_(v) { return parseFloat(String(v == null ? '' : v).replace(/[,٬\s]/g, '')) || 0; }
function colR2_(v) { return Math.round((Number(v) || 0) * 100) / 100; }
function colTxt_(h) { return String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); }
function colAr_(s) { return String(s || '').replace(/ى/g, 'ي').replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ').trim(); }
// 2026/11/01 أو 2026-11-01 (أو تاريخ جوجل) => 2026-11-01
function colDate_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Africa/Cairo', 'yyyy-MM-dd');
  const m = String(v || '').match(/(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : '';
}
function colDays_(from, to) {
  const out = [], d = new Date(from + 'T00:00:00Z'), e = new Date(to + 'T00:00:00Z');
  while (d <= e && out.length <= 400) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
  return out;
}
// صفوف جدول HTML => [[نص كل خانة]]
function colTable_(html) {
  return String(html).split(/<tr[\s>]/i).slice(1)
    .map(tr => (tr.split(/<\/tr>/i)[0].match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/gi) || []).map(colTxt_));
}

// عناوين الجدول: سطر جوه الجدول، أو <thead> من غير <tr> (زي تقرير مجمل الربح)
function colHead_(html, rows, test) {
  const r = rows.find(test);
  if (r) return r;
  const blk = (String(html).match(/<thead[\s\S]*?<\/thead>/gi) || []).map(b => (b.match(/<th[^>]*>[\s\S]*?<\/th>/gi) || []).map(colTxt_)).find(test);
  return blk || null;
}

// ---------- الشيتات ----------
function colSheet_(name, head, textCols) {
  const ss = retSS_();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setRightToLeft(true);
    (textCols || []).forEach(c => sh.getRange(c).setNumberFormat('@'));
  }
  return sh;
}
function colDataSheet_() { return colSheet_(COL_SH, COL_HEAD, ['A:C', 'J:J']); }
function colPctSheet_() { return colSheet_(COL_SH_PCT, COL_PCT_HEAD, ['A:A', 'C:D']); }

function colDefPct_() {
  const v = Number(PropertiesService.getScriptProperties().getProperty(COL_DEF_KEY));
  return v > 0 ? v : 90;
}
// نسب الفروع + رقم مورد أبو سمرة المحفوظ لكل فرع
function colPctTable_() {
  const sh = colPctSheet_();
  const vals = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, COL_PCT_HEAD.length).getValues() : [];
  const map = {};
  vals.forEach((r, i) => {
    const b = String(r[0] || '').trim();
    if (b) map[posNormBranch_(b)] = { row: i + 2, name: b, pct: Number(r[1]) || 0, supId: String(r[2] || '').trim(), supName: String(r[3] || '') };
  });
  return { sh: sh, map: map };
}
function colPctRow_(t, store) {
  const k = posNormBranch_(store);
  if (t.map[k]) return t.map[k].row;
  t.sh.appendRow([store, '', '', '', '', '']);
  const row = t.sh.getLastRow();
  t.map[k] = { row: row, name: store, pct: 0, supId: '', supName: '' };
  return row;
}

// كل الأيام المحفوظة: المفتاح (الفرع|التاريخ) => {row, ...}
function colData_() {
  const sh = colDataSheet_();
  const map = {};
  if (sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, COL_HEAD.length).getValues().forEach((r, i) => {
      const k = String(r[0] || '').trim();
      if (!k) return;
      map[k] = { row: i + 2, sales: Number(r[3]) || 0, ret: Number(r[4]) || 0, net: Number(r[5]) || 0, paid: Number(r[6]) || 0, n: Number(r[7]) || 0,
        at: r[8] instanceof Date ? r[8].toISOString() : String(r[8] || ''), stamp: r[9] instanceof Date ? colStamp_(r[9]) : String(r[9] || '').trim() };
    });
  }
  return { sh: sh, map: map };
}

// ---------- السحب من برنامج الفرع ----------
// تقرير مجمل الربح للفترة => التاريخ => {sales, ret, net}
function colSales_(s, from, to) {
  const html = bsFetch_(s, 'reports/report6.php', { method: 'post', form: true, payload: {
    date_start: from, date_end: to, mony_info: '0', store_id: '-1', client_id: '0', groupid: '0', add_id: '0' } }).getContentText('UTF-8');
  const rows = colTable_(html);
  const head = colHead_(html, rows, r => r.map(colAr_).indexOf('صافي المبيعات') !== -1);
  if (!head) throw new Error('مقدرتش أقرا تقرير مجمل الربح من برنامج الفرع');
  const h = head.map(colAr_), at = n => h.indexOf(n);
  let iD = at('التاريخ بعد التعديل'); if (iD === -1) iD = 1;
  const iS = at('المبيعات'), iR = at('مرتجع مبيعات'), iN = at('صافي المبيعات');
  const map = {};
  rows.forEach(r => {
    if (!/^\d+$/.test(r[0] || '')) return;
    const dd = colDate_(r[iD]);
    if (!dd || dd < from || dd > to) return;
    const c = map[dd] || (map[dd] = { sales: 0, ret: 0, net: 0 });
    c.sales += colNum_(r[iS]); c.ret += colNum_(r[iR]); c.net += colNum_(r[iN]);
  });
  return map;
}

// مورد أبو سمرة في برنامج الفرع (رقمه بيتحفظ في «نسب التحصيل» بعد أول مرة)
function colFindSup_(s) {
  const html = bsFetch_(s, 'incom_items/suppliers_list.php', { method: 'post', ajax: true, payload: { search: '', group_id: '' } }).getContentText('UTF-8');
  const list = [];
  String(html).split(/<tr[\s>]/i).slice(1).forEach(tr => {
    const m = tr.match(/onclick="payment\([^"]*"[^>]*?\bid="(\d+)"/i) || tr.match(/\bid="(\d+)"[^>]*onclick="payment\(/i);
    if (!m) return;
    const tds = (tr.match(/<td[^>]*>[\s\S]*?<\/td>/gi) || []).map(colTxt_);
    list.push({ id: m[1], name: tds[1] || '' });
  });
  const key = x => posNormBranch_(x).replace(/\s+/g, '');
  const hit = list.filter(x => key(x.name) === 'ابوسمره').concat(list.filter(x => key(x.name) !== 'ابوسمره' && key(x.name).indexOf('ابوسمر') !== -1));
  if (!hit.length) throw new Error('مش لاقي مورد «أبو سمرة» في برنامج الفرع');
  return hit[0];
}

// كشف حساب مورد أبو سمرة => التاريخ => {amt, n} (حركات «دفع للمورد» بس)
function colPaid_(s, supId) {
  const html = bsFetch_(s, 'payment.php', { method: 'post', ajax: true, payload: { id: supId, balance: '0', man_type: '2' } }).getContentText('UTF-8');
  const rows = colTable_(html);
  const has = (r, n) => r.findIndex(c => c.indexOf(n) !== -1);
  const head = colHead_(html, rows, r => has(r, 'مدفوع له') !== -1);
  if (!head) throw new Error('مقدرتش أقرا حساب مورد أبو سمرة من برنامج الفرع');
  const iP = has(head, 'مدفوع له'), iD0 = has(head, 'التاريخ'), iB0 = has(head, 'البيان');
  const iD = iD0 === -1 ? 1 : iD0, iB = iB0 === -1 ? 5 : iB0;
  const map = {};
  rows.forEach(r => {
    if (r === head || !/دفع للمورد/.test(r[iB] || '')) return;
    const dd = colDate_(r[iD]), v = colNum_(r[iP]);
    if (!dd || !v) return;
    const c = map[dd] || (map[dd] = { amt: 0, n: 0 });
    c.amt += v; c.n++;
  });
  return map;
}

function colPull_(store, from, to) {
  const run = s => {
    const sales = colSales_(s, from, to);
    const t = colPctTable_(), x = t.map[posNormBranch_(store)];
    let sup = x && x.supId ? { id: x.supId, name: x.supName } : null, paid;
    if (sup) { try { paid = colPaid_(s, sup.id); } catch (e) { sup = null; } } // الرقم المحفوظ اتغيّر؟ ندوّر تاني
    if (!sup) {
      sup = colFindSup_(s);
      paid = colPaid_(s, sup.id);
      const lock = LockService.getScriptLock(); lock.waitLock(20000);
      try { const t2 = colPctTable_(), row = colPctRow_(t2, store); t2.sh.getRange(row, 3, 1, 2).setValues([[sup.id, sup.name]]); }
      finally { lock.releaseLock(); }
    }
    return { sales: sales, paid: paid, sup: sup };
  };
  try { return run(bsLoginC_(store)); }
  catch (e) {
    if (!/مقدرتش|مش لاقي/.test(e.message)) throw e;
    // غالبًا الجلسة المحفوظة خلصت - دخول جديد ونجرب مرة كمان
    const s = bsLogin_(store);
    CacheService.getScriptCache().put(bsJarKey_(store), JSON.stringify(s.jar), 1200);
    return run(s);
  }
}

// ---------- الأكشنز ----------
// فروع أبو سمرة المربوطة (من غير نسخة المخزن)
function colStores_(d) {
  if (d && d.token) retDUser_(d.token);
  const sh = SpreadsheetApp.getActive().getSheetByName(SH_POS_LINKS), out = [];
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(r => {
    const name = String(r[0] || '').trim(), url = String(r[1] || '');
    if (name && /abosamrastore/i.test(url) && !/مخزن/.test(name) && out.indexOf(name) === -1) out.push(name);
  });
  return out;
}
// الفروع + نسبة كل فرع
function colInit_(d) {
  retDUser_(d.token);
  const stores = colStores_(d);
  const t = colPctTable_(), def = colDefPct_(), pcts = {};
  stores.forEach(s => { const x = t.map[posNormBranch_(s)]; pcts[s] = x && x.pct > 0 ? x.pct : def; });
  return { stores: stores, pcts: pcts, def: def, today: colToday_() };
}

// d: {pct, store} لفرع واحد  أو  {pct, all:true} لكل الفروع (وبتبقى الافتراضي للفروع الجديدة)
function colSetPct_(d) {
  const u = retDUser_(d.token);
  const pct = Number(d.pct);
  if (!(pct > 0 && pct <= 100)) throw new Error('النسبة لازم تبقى رقم من 1 لـ 100');
  const stores = d.all ? colStores_(d) : [String(d.store || '').trim()];
  if (!stores[0]) throw new Error('اختار الفرع');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (d.all) PropertiesService.getScriptProperties().setProperty(COL_DEF_KEY, String(pct));
    const t = colPctTable_(), who = (u && (u.name || u.email)) || '';
    stores.forEach(s => {
      const row = colPctRow_(t, s);
      t.sh.getRange(row, 2).setValue(pct);
      t.sh.getRange(row, 5, 1, 2).setValues([[new Date(), who]]);
    });
  } finally { lock.releaseLock(); }
  return colInit_(d);
}

// بيكتب أيام فرع في الشيت (تحديث لو موجودة، وإضافة لو جديدة) - p من colPull_
function colSave_(store, need, p) {
  const now = new Date(), stamp = colStamp_(now), K = dd => store + '|' + dd;
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    const data = colData_(); // ممكن حد تاني كتب في نفس الوقت
    const add = [];
    need.forEach(dd => {
      const sv = p.sales[dd] || { sales: 0, ret: 0, net: 0 }, pv = p.paid[dd] || { amt: 0, n: 0 };
      const line = [K(dd), store, dd, colR2_(sv.sales), colR2_(sv.ret), colR2_(sv.net), colR2_(pv.amt), pv.n, now, stamp];
      const x = data.map[K(dd)];
      if (x) data.sh.getRange(x.row, 1, 1, line.length).setValues([line]); else add.push(line);
      data.map[K(dd)] = { sales: line[3], ret: line[4], net: line[5], paid: line[6], n: line[7], at: now.toISOString(), stamp: stamp };
    });
    if (add.length) data.sh.getRange(data.sh.getLastRow() + 1, 1, add.length, COL_HEAD.length).setValues(add);
    return data;
  } finally { lock.releaseLock(); }
}
function colRow_(x, dd) {
  x = x || {};
  return { date: dd, sales: x.sales || 0, ret: x.ret || 0, net: x.net || 0, paid: x.paid || 0, n: x.n || 0, at: x.at || '', has: !!x.stamp, final: colFinal_(x.stamp, dd) };
}
function colRange_(d) {
  const from = String(d.from || '').trim(), to = String(d.to || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || from > to) throw new Error('التواريخ مش مظبوطة');
  const today = colToday_();
  if (from > today) throw new Error('الأيام دي لسه ما جاتش');
  const days = colDays_(from, to > today ? today : to);
  if (days.length > COL_MAX_DAYS) throw new Error('الفترة طويلة - أقصى حاجة ' + COL_MAX_DAYS + ' يوم');
  return days;
}

// d: {from, to} => اللي محفوظ في الهيستوري لكل الفروع (من غير ما يروح للبرنامج)
function colSaved_(d) {
  retDUser_(d.token);
  const days = colRange_(d), stores = colStores_(d), data = colData_().map, out = {};
  stores.forEach(s => { out[s] = days.map(dd => colRow_(data[s + '|' + dd], dd)); });
  return { days: days, rows: out, today: colToday_() };
}

// d: {store, from, to} => أيام الفترة للفرع: المقفول من الهيستوري، والناقص بيتسحب مرة ويتحفظ
function colBranch_(d) {
  retDUser_(d.token);
  const store = String(d.store || '').trim();
  if (!store) throw new Error('اختار الفرع');
  const days = colRange_(d), K = dd => store + '|' + dd;
  let data = colData_();
  const need = days.filter(dd => { const x = data.map[K(dd)]; return !x || !colFinal_(x.stamp, dd); });
  let sup = null;
  if (need.length) {
    const p = colPull_(store, need[0], need[need.length - 1]);
    sup = p.sup;
    data = colSave_(store, need, p);
  }
  return { store: store, rows: days.map(dd => colRow_(data.map[K(dd)], dd)), pulled: need.length, sup: sup ? sup.name : '', today: colToday_() };
}

// d: {month: 'yyyy-MM'} => كام فرع متقفل في كل يوم (علشان النتيجة تلوّن الأيام المحفوظة)
function colMonth_(d) {
  retDUser_(d.token);
  const mo = String(d.month || '').trim();
  if (!/^\d{4}-\d{2}$/.test(mo)) throw new Error('الشهر مش مظبوط');
  const stores = colStores_(d), set = {}, cnt = {};
  stores.forEach(s => set[s] = 1);
  const data = colData_().map;
  Object.keys(data).forEach(k => {
    const i = k.lastIndexOf('|'), s = k.slice(0, i), dd = k.slice(i + 1);
    if (dd.slice(0, 7) !== mo || !set[s] || !colFinal_(data[k].stamp, dd)) return;
    cnt[dd] = (cnt[dd] || 0) + 1;
  });
  return { month: mo, stores: stores.length, days: cnt, today: colToday_() };
}

// ---------- السحب الليلي (1:30 بالليل) ----------
// شغّلها مرة من المحرر: بتعمل التشغيل اليومي (وبتمسح أي نسخة قديمة منه)
function setupCollectNightly() {
  ScriptApp.getProjectTriggers().filter(t => ['colNightly', 'colNightlyCont'].indexOf(t.getHandlerFunction()) !== -1).forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('colNightly').timeBased().everyDays(1).atHour(1).nearMinute(30).inTimezone('Africa/Cairo').create();
  Logger.log('السحب الليلي للتحصيل اتظبط: كل يوم حوالي 1:30 بالليل');
}
// بداية الليلة: امبارح لكل الفروع
function colNightly() {
  const y = new Date(Date.now() - 864e5), day = Utilities.formatDate(y, 'Africa/Cairo', 'yyyy-MM-dd');
  PropertiesService.getScriptProperties().setProperty(COL_NIGHT_KEY, JSON.stringify({ day: day, done: [], fail: {}, start: colStamp_() }));
  colNightlyRun_();
}
// الكمالة (لو الفروع ما خلصتش في تشغيلة واحدة)
function colNightlyCont() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'colNightlyCont').forEach(t => ScriptApp.deleteTrigger(t));
  colNightlyRun_();
}
function colNightlyRun_() {
  const t0 = Date.now(), props = PropertiesService.getScriptProperties();
  const st = JSON.parse(props.getProperty(COL_NIGHT_KEY) || 'null');
  if (!st || !st.day) return;
  const stores = colStores_({}), data = colData_().map;
  const todo = stores.filter(s => st.done.indexOf(s) === -1 && (st.fail[s] || 0) < 2);
  for (const s of todo) {
    if (Date.now() - t0 > COL_NIGHT_BUDGET) break;
    try {
      const x = data[s + '|' + st.day];
      if (!x || !colFinal_(x.stamp, st.day)) colSave_(s, [st.day], colPull_(s, st.day, st.day));
      st.done.push(s);
    } catch (e) {
      st.fail[s] = (st.fail[s] || 0) + 1;
      st.err = st.err || {}; st.err[s] = String(e.message || e).slice(0, 150);
    }
    props.setProperty(COL_NIGHT_KEY, JSON.stringify(st));
  }
  const left = stores.filter(s => st.done.indexOf(s) === -1 && (st.fail[s] || 0) < 2);
  if (left.length) ScriptApp.newTrigger('colNightlyCont').timeBased().after(60 * 1000).create();
  else { st.end = colStamp_(); props.setProperty(COL_NIGHT_KEY, JSON.stringify(st)); Logger.log('السحب الليلي خلص: ' + st.done.length + ' فرع · فشل: ' + Object.keys(st.err || {}).join('، ')); }
}

// تسجيل الأكشنز في داش بورد المرتجعات (نفس نمط Returns.gs و Stagnation.gs)
(function () {
  try { if (typeof DASH_ACTIONS !== 'object') return; } catch (e) { return; }
  Object.assign(DASH_ACTIONS, {
    colInit: d => colInit_(d),
    colSetPct: d => colSetPct_(d),
    colBranch: d => colBranch_(d),
    colSaved: d => colSaved_(d),
    colMonth: d => colMonth_(d)
  });
})();
