// ===== 📱 «التطبيق المجمع» في داش بورد الدعم (31/12/2026): التطبيق نفسه جوه شاشة موبايل، بحساب موظف الدعم =====
// السيرفر: SupPhone.gs (مفتاح مؤقت 12 ساعة، مشاهدة بس + «الفاتورة دي اترفعت على الفرع غلط»).
// بيانات الدخول بتتسلم للتطبيق من sessionStorage (نفس التاب) - مش في اللينك.
let supAt = 0, supBusy = false, supTry = 0;
const SUP_APP = 'modaqqeq/?sup=1', SUP_KEEP = 11 * 3600e3;
document.head.insertAdjacentHTML('beforeend', '<style id="supCss">' +
  '.supw{display:flex;gap:26px;justify-content:center;align-items:flex-start;flex-wrap:wrap}' +
  '.supp{position:relative;flex:none;width:min(412px,100%);height:min(860px,calc(100dvh - 165px));min-height:520px;background:#0E1726;border-radius:46px;padding:12px;box-shadow:0 18px 50px rgba(8,25,45,.28)}' +
  '.supp iframe{width:100%;height:100%;border:0;border-radius:35px;background:#1479D3;display:block}' +
  '.supm{position:absolute;inset:12px;border-radius:35px;background:#F3F7FC;color:var(--navy);display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:26px;font-weight:700;line-height:1.8}' +
  '.supi{width:270px;line-height:1.8}.supi h2{margin:0 0 8px;color:var(--navy);font-size:21px}.supi p{margin:0 0 12px}.supi .btn{width:100%}' +
  // الأزرار كترت وكانت بتطلع برّه الشاشة: تنزل على سطر لوحدها في كل الشاشات الكبيرة
  '@media(min-width:761px){.hbar{flex-wrap:wrap;row-gap:4px}.nav{order:10;width:100%;justify-content:center;flex-wrap:wrap}.team-page{height:calc(100vh - 140px)}}' +
  '@media(max-width:760px){.supi{width:100%;order:2}.supp{border-radius:22px;padding:5px;height:calc(100dvh - 190px)}.supp iframe,.supm{border-radius:18px}.supm{inset:5px}}' +
  '</style>');
try { sessionStorage.removeItem('mdqSup'); } catch (e) {} // الداش بورد اتفتح من جديد: دخول جديد

(function () {
  const nav = document.querySelector('.nav'), after = $('pageLnk') || $('pageAcc') || $('pageRnw'), page0 = window.page;
  if (!nav || !after || typeof page0 !== 'function') return;
  const st = document.createElement('div'); st.id = 'pageSup'; st.className = 'main hidden'; after.after(st);
  const b = document.createElement('button'); b.id = 'navSup'; b.innerHTML = '<i>📱</i><span>التطبيق المجمع</span>'; b.onclick = () => window.page('sup'); nav.append(b);
  window.page = function (p) {
    page0(p); st.classList.toggle('hidden', p !== 'sup'); b.classList.toggle('on', p === 'sup');
    if (p === 'sup' && (!$('supF') || Date.now() - supAt > SUP_KEEP)) supOpen();
  };
})();
function supMsg(html) {
  const m = $('supM'); if (!m) return;
  m.innerHTML = html; m.classList.toggle('hidden', !html);
}
async function supOpen() {
  if (supBusy) return;
  supBusy = true; supTry = 0;
  $('pageSup').innerHTML = '<div class="supw"><div class="supp" id="supP"><div class="supm" id="supM"><span class="spin"></span><div>بنفتح التطبيق بحسابك...</div></div></div>' +
    '<div class="supi"><h2>📱 التطبيق المجمع</h2><p>دوس على اسم الفرع فوق علشان تختار الفرع، وهتشوف اللي عنده.</p>' +
    '<p>الحساب هنا للمشاهدة. ولو فاتورة استلام راحت لفرع غلط: افتحها ← ⚙️ ← <b>«الفاتورة دي اترفعت على الفرع غلط»</b>.</p>' +
    '<button class="btn soft" onclick="supOpen()">🔄 افتح من جديد</button></div></div>';
  try {
    const r = await api('dSupPhone', { token }, true);
    delete r.ok;
    sessionStorage.setItem('mdqSup', JSON.stringify(r));
    const f = document.createElement('iframe');
    f.id = 'supF'; f.title = 'التطبيق المجمع'; f.allow = 'camera; clipboard-write';
    f.addEventListener('load', supLoaded);
    f.src = SUP_APP;
    $('supP').prepend(f);
    supAt = Date.now();
  } catch (e) { supMsg('<div>' + esc(msg(e)) + '</div><button class="btn" onclick="supOpen()">جرّب تاني</button>'); }
  supBusy = false;
}
// المتصفح ممكن يكون مخزّن نسخة قديمة من التطبيق (ما تعرفش وضع الدعم): ما نعرضهاش، ونحدّثها الأول
function supLoaded() {
  const f = $('supF'); if (!f) return;
  let q = null; try { q = f.contentWindow.mdq; } catch (e) {}
  if (q && typeof q.supGrab === 'function') { supMsg(''); return; }
  if (q && typeof q.update === 'function' && supTry < 2) {
    supTry++; supMsg('<span class="spin"></span><div>بنجيب أحدث نسخة من التطبيق...</div>');
    q.update(); return;
  }
  f.remove(); supMsg('<div>التطبيق ما فتحش. حدّث الصفحة وجرّب تاني.</div><button class="btn" onclick="supOpen()">جرّب تاني</button>');
}
