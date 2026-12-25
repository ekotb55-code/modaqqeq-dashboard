// ===== 💬 تبويب «مساعد مدقق» جوه إدارة أبو سمرة (25/12/2026) =====
// مخفي عن الكل. بيظهر بس على الجهاز اللي اتفتح عليه لينك ‎#ask واتعمل عليه دخول للمساعد (المساعد ليه موبايل ورقم سري وجهاز مسجل لوحده).
// الإخفاء ده للشكل، والمنع الحقيقي على سيرفر المساعد. الملف ده ما بيلمسش أي تبويب تاني.
(function () {
  const seen = () => { try { return localStorage.getItem('mdq-ask') === '1'; } catch (e) { return false; } };
  if (!seen() && location.hash !== '#ask') return;
  const tabs = document.querySelector('.tabs'), main = document.querySelector('#app main');
  if (!tabs || !main) return;
  const st = document.createElement('style');
  st.textContent = 'body[data-tab="ask"]{--acc:#0E2A47;--acc-2:#1769C4;--acc-soft:#E6F0FB;--acc-ring:rgba(14,42,71,.18)}' +
    '#tabAsk.on{background:linear-gradient(135deg,#0E2A47,#1769C4)!important}#askSec iframe{display:block;width:100%;height:max(540px,calc(100vh - 210px));border:1px solid #DDE3EB;border-radius:16px;background:#F4F6F9}' +
    '@media(max-width:800px){#askSec iframe{height:max(480px,calc(100vh - 170px));border-radius:12px}}';
  document.head.appendChild(st);
  const b = document.createElement('button');
  b.className = 'tab'; b.id = 'tabAsk'; b.textContent = '💬 مساعد مدقق'; b.onclick = () => showTab('ask');
  tabs.appendChild(b);
  const sec = document.createElement('div');
  sec.id = 'askSec'; sec.className = 'hidden'; main.appendChild(sec);
  const show0 = window.showTab, apply0 = window.dpApply;
  window.showTab = function (t) {
    show0(t);
    const on = t === 'ask';
    b.classList.toggle('on', on); sec.classList.toggle('hidden', !on);
    if (!on) return;
    document.querySelector('main > .filters').classList.add('hidden');
    if (!sec.firstChild) {
      const f = document.createElement('iframe');
      f.src = '../assistant/?v=2'; f.title = 'مساعد مدقق'; f.allow = 'microphone; web-share; clipboard-write';
      sec.appendChild(f);
    }
  };
  // تحديث الصلاحيات في الخلفية ما يخرجش المستخدم من المساعد
  window.dpApply = function () {
    const mine = tab === 'ask' || (location.hash === '#ask' && !sec.firstChild);
    apply0();
    if (mine) { $('noPerm').classList.add('hidden'); window.showTab('ask'); }
  };
})();
