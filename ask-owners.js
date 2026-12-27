// ===== 💬 «المساعد» في داشبورد المشتريات (26/12/2026): تحكم المدير في مساعد مدقق عند أصحاب المحلات =====
// تفعيل ورصيد وربط السيستم. الشاشة نفسها من صفحة المساعد (assistant/?owners) وليها دخولها، وهنا الزرار بس.
(function () {
  const nav = document.querySelector('.nav'), after = document.getElementById('pageRnw');
  if (!nav || !after || typeof window.page !== 'function') return;
  const page0 = window.page; let b = null, box = null;
  const boss = () => { try { return myRole === 'مدير'; } catch (e) { return false; } };
  function size() { const f = box && box.firstChild; if (f && !box.classList.contains('hidden')) f.style.height = Math.max(420, window.innerHeight - (f.getBoundingClientRect().top + window.scrollY) - (window.innerWidth <= 820 ? 84 : 14)) + 'px'; }
  function check() {
    if (boss() && !b) {
      // زرار زيادة في الشريط: التبويبات تنزل سطر لوحدها علشان ميخرجش برة الشاشة
      const st = document.createElement('style'); st.textContent = '@media (min-width:1321px) and (max-width:2060px){.hbar{flex-wrap:wrap;row-gap:4px}.nav{order:10;width:100%;justify-content:center}.team-page{height:calc(100vh - 128px)}}'; document.head.append(st);
      b = document.createElement('button'); b.id = 'navAsk'; b.innerHTML = '<i>🤖</i><span>فهيم أفندي</span>'; b.onclick = () => window.page('ask'); nav.append(b);
      box = document.createElement('div'); box.id = 'pageAsk'; box.className = 'main hidden'; box.style.display = 'block'; box.style.padding = '10px'; after.after(box);
    }
    if (b) b.classList.toggle('hidden', !boss());
    if (b && !boss()) { box.replaceChildren(); if (!box.classList.contains('hidden')) window.page('inv'); }
  }
  window.page = function (p) {
    page0(p);
    if (!b) return;
    const on = p === 'ask' && boss(); box.classList.toggle('hidden', !on); box.style.display = on ? 'block' : 'none'; b.classList.toggle('on', on);
    if (!on) return;
    if (!box.firstChild) { const f = document.createElement('iframe'); f.src = 'assistant/?owners=1&v=30'; f.title = 'فهيم أفندي لأصحاب المحلات'; f.style.cssText = 'width:100%;border:0;border-radius:16px;display:block;background:#F4F6F9'; box.append(f); }
    size();
  };
  window.addEventListener('resize', size);
  check(); setInterval(check, 3000);
})();
