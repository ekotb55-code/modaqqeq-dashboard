// ===== قايمة المحلات لنسخ الأصناف على GitHub =====
// مشروع لوحده (مش «دليل الموظفين»). بيقرا تاب «ربط برامج البيع» في شيت الدليل ويرجّع المحلات اللي رابطها pos-assists
// (يعني مش فروع أبو سمرة) متشفّرة بمفتاح SLK_KEY اللي في Script Properties — نفس المفتاح متحط في GitHub كـ SHOPS_KEY.
// GitHub Actions (ريبو modaqqeq-dashboard، wh-items.yml) بيطلبه مرتين في اليوم، ويعمل لكل محل نسخة أصنافه في wh-data/s/<id>/.
// مفيش أي طلب نت من هنا (UrlFetch) — قراية الشيت بس.
//
// التجهيز مرة واحدة: شغّل slkSetup من المحرر ← المفتاح بيظهر في السجل (Execution log) ← يتحط في GitHub كـ SHOPS_KEY.
// وبعدين: نشر ← نشر جديد ← تطبيق ويب ← التنفيذ: أنا ← الوصول: أي شخص.

const SLK_DIR_ID = '1RCOiGnylrzjxBqrY0f0U0ZgIjbzbzJkLgTK9S5xpdVE';
const SLK_TAB = 'ربط برامج البيع';

function doGet() {
  const key = PropertiesService.getScriptProperties().getProperty('SLK_KEY');
  if (!key) return slkOut_('مفيش مفتاح — شغّل slkSetup من المحرر');
  const sh = SpreadsheetApp.openById(SLK_DIR_ID).getSheetByName(SLK_TAB);
  if (!sh) return slkOut_('تاب «' + SLK_TAB + '» مش موجود');
  const n = sh.getLastRow() - 1;
  const rows = n > 0 ? sh.getRange(2, 1, n, 4).getValues() : [];
  const shops = [];
  const seen = {};
  for (const r of rows) {
    const name = String(r[0] || '').replace(/\s+/g, ' ').trim();
    const url = String(r[1] || '').trim();
    const user = String(r[2] || '').trim(), pass = String(r[3] || '');
    if (!name || !url || !user || !pass) continue;
    if (!/pos-assists\./i.test(url)) continue; // فروع أبو سمرة ليها نسخة المخزن
    if (seen[name]) continue;
    seen[name] = 1;
    shops.push({ name: name, url: url, user: user, pass: pass });
  }
  const body = JSON.stringify({ at: new Date().toISOString(), shops: shops });
  return ContentService.createTextOutput(slkEnc_(key, body)).setMimeType(ContentService.MimeType.TEXT);
}

function slkOut_(msg) {
  return ContentService.createTextOutput('ERR:' + msg).setMimeType(ContentService.MimeType.TEXT);
}

// مفتاح جديد (64 حرف hex). لو فيه مفتاح قديم بيفضل زي ما هو إلا لو شغّلت slkNewKey
function slkSetup() {
  const p = PropertiesService.getScriptProperties();
  let key = p.getProperty('SLK_KEY');
  if (!key) {
    key = slkHexOf_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
      Utilities.getUuid() + Utilities.getUuid() + Date.now() + Math.random()));
    p.setProperty('SLK_KEY', key);
  }
  Logger.log('SHOPS_KEY = ' + key);
  // تجربة: عدد المحلات اللي هتتبعت
  const sh = SpreadsheetApp.openById(SLK_DIR_ID).getSheetByName(SLK_TAB);
  const vals = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 2).getValues();
  const list = vals.filter(r => r[0] && /pos-assists\./i.test(String(r[1]))).map(r => r[0]);
  Logger.log('المحلات (' + list.length + '): ' + list.join('، '));
}

function slkNewKey() {
  PropertiesService.getScriptProperties().deleteProperty('SLK_KEY');
  slkSetup();
}

// ---------- التشفير: "MDQ1" + nonce (16) + (البيانات XOR SHA256(key || nonce || i)) — base64 ----------
function slkS_(v) { v &= 255; return v > 127 ? v - 256 : v; }
function slkHex_(h) { const o = []; for (let i = 0; i < h.length; i += 2) o.push(slkS_(parseInt(h.substr(i, 2), 16))); return o; }
function slkHexOf_(b) { return b.map(x => ('0' + (x & 255).toString(16)).slice(-2)).join(''); }

function slkEnc_(keyHex, str) {
  const key = slkHex_(keyHex);
  const data = Utilities.newBlob(str).getBytes();
  const nonce = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Date.now()).slice(0, 16);
  const out = new Array(data.length);
  for (let i = 0, blk = 0; i < data.length; i += 32, blk++) {
    const ks = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
      key.concat(nonce, [slkS_(blk >> 24), slkS_(blk >> 16), slkS_(blk >> 8), slkS_(blk)]));
    for (let j = 0; j < 32 && i + j < data.length; j++) out[i + j] = slkS_(data[i + j] ^ ks[j]);
  }
  return Utilities.base64Encode(Utilities.newBlob('MDQ1').getBytes().concat(nonce, out));
}
