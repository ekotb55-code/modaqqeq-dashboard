// ===== 💬 تبويب «مساعد مدقق» جوه إدارة أبو سمرة (25/12/2026) =====
// مخفي عن الكل، وبيظهر حسب حساب الداشبورد: اللي ليه حساب في المساعد بيشوفه من أي جهاز.
// أول مرة بس: يدخل من لينك ‎#ask ويفعّل حسابه بالكود، فسيرفر المساعد بيربطه بحساب الداشبورد بتاعه.
// الإخفاء ده للشكل، والمنع الحقيقي على سيرفر المساعد (موبايل + رقم سري). الملف ده ما بيلمسش أي تبويب تاني.
(function () {
  const ASK_API = 'https://script.google.com/macros/s/AKfycbzTfKQPcQkHgpQlkRgPOdIWmkCazyErXBTdJATuekjzhsiiA4NmHvEXXec8KTjEvw_Wlw/exec';
  const main = document.querySelector('#app main'), tabs = document.querySelector('.tabs');
  if (!tabs || !main || typeof window.showTab !== 'function' || typeof window.dpApply !== 'function') return;
  const link = location.hash === '#ask', show0 = window.showTab, apply0 = window.dpApply;
  let b = null, sec = null, last = '', first = link;
  const mem = v => { try { if (v === undefined) return localStorage.getItem('mdq-ask-who') || ''; if (v) localStorage.setItem('mdq-ask-who', v); else localStorage.removeItem('mdq-ask-who'); } catch (e) {} return ''; };
  function add() {
    if (b) { b.classList.remove('hidden'); return; }
    const st = document.createElement('style');
    st.textContent = 'body[data-tab="ask"]{--acc:#0E2A47;--acc-2:#1769C4;--acc-soft:#E6F0FB;--acc-ring:rgba(14,42,71,.18)}#tabAsk.on{background:linear-gradient(135deg,#0E2A47,#1769C4)!important}' +
      'body[data-tab="ask"] main{padding-bottom:10px}#askSec iframe{display:block;width:100%;height:340px;border:1px solid #DDE3EB;border-radius:16px;background:#F4F6F9}' +
      '@media(max-width:800px){#askSec iframe{border-radius:12px}}';
    document.head.appendChild(st);
    b = document.createElement('button'); b.className = 'tab'; b.id = 'tabAsk'; b.textContent = '💬 مساعد مدقق'; b.onclick = () => window.showTab('ask'); tabs.appendChild(b);
    sec = document.createElement('div'); sec.id = 'askSec'; sec.className = 'hidden'; main.appendChild(sec);
  }
  // الشاشة على قد الكلام: بتبدأ صغيرة وتكبر مع المحادثة لحد آخر الشاشة المتاحة، وبعدها الكلام بيتحرك جواها
  let need = 0;
  function size() {
    const f = sec && sec.firstChild;
    if (!f || !need || sec.classList.contains('hidden')) return;
    const room = window.innerHeight - (f.getBoundingClientRect().top + window.scrollY) - 12;
    f.style.height = Math.min(need + 2, Math.max(400, Math.floor(room))) + 'px';
  }
  window.__askFit = h => { if (h > 150) { need = Math.ceil(h); size(); } };
  window.addEventListener('resize', size);
  async function check() {
    const who = String(me || '').trim();
    if (!who || who === last) return;
    last = who;
    if (link || mem() === who) add();
    try {
      const j = await (await fetch(ASK_API, { method: 'POST', body: JSON.stringify({ action: 'tab', dash: who }) })).json();
      if (!j.ok || who !== String(me || '').trim()) return;
      if (j.show) { mem(who); add(); }
      else { if (mem() === who) mem(''); if (b && !link) { b.classList.add('hidden'); if (tab === 'ask') { tab = 'ret'; window.dpApply(); window.showTab(tab); } } }
    } catch (e) { /* السيرفر مش بيرد: نسيب اللي ظاهر زي ما هو */ }
  }
  window.showTab = function (t) {
    if (t === 'ask' && !b) t = 'ret';
    show0(t);
    if (!b) return;
    const on = t === 'ask';
    b.classList.toggle('on', on); sec.classList.toggle('hidden', !on);
    if (!on) return;
    document.querySelector('main > .filters').classList.add('hidden');
    if (!sec.firstChild) {
      window.__askWho = String(me || '').trim();
      const f = document.createElement('iframe');
      f.src = '../assistant/?v=18'; f.title = 'مساعد مدقق'; f.allow = 'microphone; web-share; clipboard-write';
      sec.appendChild(f);
    }
    size();
  };
  // تحديث الصلاحيات في الخلفية ما يخرجش المستخدم من المساعد
  window.dpApply = function () {
    check();
    const mine = b && (tab === 'ask' || first);
    first = first && !b;
    apply0();
    if (mine) { $('noPerm').classList.add('hidden'); window.showTab('ask'); }
  };
})();
