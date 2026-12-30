// ===== 🔗 «اللينكات» في داش بورد الدعم (31/12/2026): أعمدة زي Trello، كل كارت بيفتح لينك =====
// السيرفر: Links.gs (الصلاحيات والمنع هناك). عمود الفروع بيتملى هنا من لينكات سيستم الفروع (storeSysUrl).
let lnk = null, lnkQ = '', lnkBusy = false, lnkDrag = null, lnkErr = '';
const LNK_HUE = { blue: ['#1557C7', '#E3EDFF', 'أزرق'], green: ['#0B7A45', '#DDF5E7', 'أخضر'], orange: ['#B8470B', '#FFEADB', 'برتقالي'], purple: ['#5F3BC4', '#ECE4FF', 'بنفسجي'], pink: ['#B4235A', '#FFE4EE', 'وردي'], teal: ['#0B6A8A', '#DBF1F7', 'تركواز'], gray: ['#46566A', '#E9EEF4', 'رمادي'] };
const lnkNorm = x => String(x || '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
const LNK_I = {
  sheet: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M4 9h16M4 15h16M12 9v12"/>', doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M9 12h6M9 16h6"/>', drive: '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2.5h8.5A1.5 1.5 0 0 1 21 10v7.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>',
  chat: '<path d="M4 20l1.400-4A8 8 0 1 1 8.5 19z"/>', shop: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6z"/><path d="M9.5 20v-6h5v6"/>', web: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5.5 5 11.5 0 17M12 3.5c-5 5.5-5 11.5 0 17"/>',
  star: '<path d="M12 3.800l2.5 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>', copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 5.5v-.5A1.5 1.5 0 0 0 14 3.5H5A1.5 1.5 0 0 0 3.5 5v9A1.5 1.5 0 0 0 5 15.5h.500"/>', edit: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z"/>', plus: '<path d="M12 5v14M5 12h14"/>', find: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'
};
const lnkI = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${LNK_I[k]}</svg>`;
// نوع اللينك من عنوانه: الأيقونة والوصف لو مفيش وصف
function lnkKind(u) {
  let h = '', p = ''; try { const x = new URL(u); h = x.hostname; p = x.pathname; } catch (e) {}
  if (h === 'docs.google.com') return /^\/spreadsheets/.test(p) ? ['sheet', 'شيت جوجل'] : ['doc', /^\/forms/.test(p) ? 'فورم جوجل' : /^\/presentation/.test(p) ? 'عرض جوجل' : 'مستند جوجل'];
  if (h === 'drive.google.com') return ['drive', 'جوجل درايف'];
  if (/(^|\.)(whatsapp\.com|wa\.me)$/.test(h)) return ['chat', 'واتساب'];
  return ['web', h.replace(/^www\./, '')];
}
document.head.insertAdjacentHTML('beforeend', '<style id="lnkCss">' +
  '#pageLnk svg,.lnkf svg{fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}#pageLnk h2{margin:0;color:var(--navy);font-size:21px}#pageLnk button{font-family:inherit}' +
  '.lktop{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}.lkq{position:relative;flex:1;min-width:200px;max-width:440px;margin-inline-start:auto}.lkq input{width:100%;padding-inline-start:42px;border-radius:14px}.lkq svg{position:absolute;inset-inline-start:13px;top:50%;width:21px;height:21px;margin-top:-10px;color:var(--muted);pointer-events:none}' +
  '.lkfav{display:flex;gap:9px;align-items:center;overflow-x:auto;padding:2px 2px 12px}.lkfav>b{color:#8A5A00;white-space:nowrap;display:flex;align-items:center;gap:6px;font-size:15px}#pageLnk .lkfav>b svg{width:20px;height:20px;fill:#F5B301;stroke:#F5B301}.lkfav a{white-space:nowrap;text-decoration:none;font-weight:700;font-size:14.5px;border-radius:999px;padding:7px 15px;background:var(--t);color:var(--c)}.lkfav a:hover{background:var(--c);color:#fff}' +
  '.lkb{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x proximity;padding-bottom:12px;align-items:flex-start}.lkc{flex:0 0 calc((100% - 32px)/3);min-width:290px;scroll-snap-align:start;background:var(--t);border-radius:24px;padding:8px;display:flex;flex-direction:column;max-height:calc(100vh - 292px);min-height:200px}.lkc.over{box-shadow:0 0 0 3px var(--c)}' +
  '.lkh{display:flex;align-items:center;gap:8px;padding:7px 8px 10px 6px;color:var(--c)}.lkh h3{margin:0;font-size:19px;font-weight:800;color:var(--c);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lkh span{font-weight:700;font-size:13px;background:#fff;border-radius:999px;padding:1px 10px}.lkh em{font-style:normal;font-size:12px;font-weight:700;opacity:.9;margin-inline-start:auto;white-space:nowrap}.lkh button{flex:none;width:36px;height:36px;padding:0;border-radius:12px;background:none;color:var(--c);display:grid;place-items:center}.lkh em+button,.lkh span+button{margin-inline-start:0}.lkh button:hover{background:#fff}.lkh button svg{width:20px;height:20px}' +
  '.lkl{overflow-y:auto;display:flex;flex-direction:column;gap:7px;flex:1;border-radius:17px}.lki{display:flex;align-items:center;background:#fff;border-radius:17px;position:relative;transition:box-shadow .15s,transform .15s}.lki:hover{box-shadow:0 5px 14px rgba(10,42,82,.14)}.lki[draggable=true]{cursor:grab}.lki.drag{opacity:.4}.lki.bf::before{content:"";position:absolute;inset-inline:8px;top:-5px;height:3px;border-radius:3px;background:var(--c)}' +
  '.lki>a{flex:1;min-width:0;display:flex;align-items:center;gap:11px;padding:10px 11px;text-decoration:none;color:var(--text)}.lki>a>i{flex:none;width:42px;height:42px;border-radius:13px;background:var(--c);color:#fff;display:grid;place-items:center}.lki>a>i svg{width:23px;height:23px}.lki>a span{min-width:0}.lki>a b{display:block;color:#0A2A52;font-size:16px;font-weight:700;line-height:1.45;overflow-wrap:anywhere}.lki>a small{display:block;color:#4C5B6E;font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
  '.lkx{display:flex;padding-inline-end:6px}.lkx button{width:34px;height:40px;padding:0;background:none;color:#6B7A8D;border-radius:10px;display:grid;place-items:center}.lkx button:hover{background:var(--t);color:var(--c)}.lkx svg{width:19px;height:19px}.lkx button.on{color:#D99500}#pageLnk .lkx button.on svg{fill:#F5B301;stroke:#D99500}' +
  '.lkadd{margin-top:8px;background:rgba(255,255,255,.65);color:var(--c);border-radius:15px;padding:10px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px}.lkadd:hover{background:#fff}.lkadd svg{width:19px;height:19px}.lkno{padding:20px 12px;text-align:center;color:var(--c);font-weight:600;font-size:14px}.lkmiss{font-size:13px;color:var(--c);font-weight:600;padding:9px 10px 2px}.lkmiss button{background:none;padding:0;color:inherit;font-size:13px;text-decoration:underline}' +
  '.lnkc{display:flex;gap:9px;flex-wrap:wrap}.lnkc label{margin:0!important;cursor:pointer}.lnkc label{position:relative}.lnkc input{position:absolute;opacity:0;width:1px;height:1px;min-width:0;padding:0;pointer-events:none}.lnkc span{display:block;width:38px;height:38px;border-radius:13px;background:var(--c)}.lnkc input:checked+span{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--c)}.lnkc input:focus-visible+span{outline:3px solid #0A2A52;outline-offset:7px}' +
  '@media(max-width:1000px){.lkc{flex-basis:calc((100% - 16px)/2)}}@media(max-width:700px){.lkb{gap:11px;scroll-snap-type:x mandatory}.lkc{flex-basis:88%;min-width:0;max-height:calc(100dvh - 270px)}.lkq{order:9;flex-basis:100%;max-width:none}}@media(prefers-reduced-motion:reduce){.lki{transition:none}}' +
  '</style>');

(function () {
  const nav = document.querySelector('.nav'), after = $('pageAcc') || $('pageRnw'), page0 = window.page;
  if (!nav || !after || typeof page0 !== 'function') return;
  const st = document.createElement('div'); st.id = 'pageLnk'; st.className = 'main hidden'; after.after(st);
  const b = document.createElement('button'); b.id = 'navLnk'; b.innerHTML = '<i>🔗</i><span>اللينكات</span>'; b.onclick = () => window.page('lnk'); nav.append(b);
  window.page = function (p) { page0(p); st.classList.toggle('hidden', p !== 'lnk'); b.classList.toggle('on', p === 'lnk'); if (p === 'lnk') lnkLoad(); };
})();
async function lnkLoad() {
  if (!lnk) lnkRender();
  try { lnk = await api('lnkGet', { token }); lnkErr = ''; } catch (e) { if (lnk) toast(msg(e)); else lnkErr = msg(e); }
  if (!lnkDrag) lnkRender();
}
async function lnkSend(op, data, done) {
  if (lnkBusy) return null;
  lnkBusy = true; const bs = [...document.querySelectorAll('#dlg .box button')]; bs.forEach(b => { b.disabled = true; });
  try { lnk = await api('lnkDo', Object.assign({ token, op }, data), true); closeDlg(); lnkRender(); if (done) toast(done); return lnk; }
  catch (e) { toast(msg(e)); return null; }
  finally { lnkBusy = false; bs.forEach(b => { b.disabled = false; }); }
}
// الكروت: الفروع من لينكات السيستم + المضاف بالإيد. لينك مكتوب بالإيد بنفس اسم الفرع بيحل محل التلقائي
function lnkItems(c) {
  if (c.id !== 'branches') return c.links;
  const own = new Set(c.links.map(l => lnkNorm(l.t).trim()));
  return stores.filter(n => storeSysUrl(n) && !own.has(lnkNorm(n).trim())).map(n => ({ id: 'b:' + n, t: n, u: storeSysUrl(n), d: 'سيستم الفرع', auto: 1 })).concat(c.links).sort((a, b) => a.t.localeCompare(b.t, 'ar'));
}
const lnkMiss = c => { const own = new Set(c.links.map(l => lnkNorm(l.t).trim())); return stores.filter(n => !storeSysUrl(n) && !own.has(lnkNorm(n).trim())); };
const lnkSafe = u => /^https?:\/\//i.test(u) ? u : '#';
function lnkRender() {
  const box = $('pageLnk'); if (!box) return;
  if (!lnk) { box.innerHTML = '<div class="pane"><div class="empty">' + (lnkErr ? esc(lnkErr) + ' <button class="btn soft" onclick="lnkErr=\'\';lnkLoad()">حاول تاني</button>' : '<span class="spin"></span>') + '</div></div>'; return; }
  if (!$('lkB')) box.innerHTML = '<div class="pane"><div class="lktop"><h2>اللينكات</h2><div class="lkq">' + lnkI('find') + '<input id="lkQ" type="search" aria-label="دوّر في كل اللينكات" placeholder="دوّر في كل اللينكات" oninput="lnkQ=this.value;lnkBoard()"></div><span id="lkBtn"></span></div><div id="lkF"></div><div class="lkb" id="lkB"></div></div>';
  $('lkQ').value = lnkQ; $('lkBtn').innerHTML = lnk.boss ? '<button class="btn" onclick="lnkColDlg()">＋ عمود</button>' : '';
  lnkBoard();
}
function lnkBoard() {
  const q = lnkNorm(lnkQ).trim(), B = $('lkB'), x0 = B.scrollLeft, ys = {}; B.querySelectorAll('.lkc').forEach(c => { ys[c.dataset.c] = c.querySelector('.lkl').scrollTop; });
  const fav = new Set(lnk.favs), stl = c => { const h = LNK_HUE[c.color] || LNK_HUE.blue; return `--c:${h[0]};--t:${h[1]}`; }, F = [];
  const visT = v => v === 'all' ? 'الكل شايفه' : v === 'me' ? '🔒 ليك بس' : 'ناس معينة';
  let hits = 0;
  B.innerHTML = lnk.cols.map(c => {
    const all0 = lnkItems(c); all0.forEach(l => { if (fav.has(l.id)) F.push([c, l]); });
    const l = q ? all0.filter(x => lnkNorm(x.t + ' ' + (x.d || '')).includes(q)) : all0; hits += l.length; if (q && !l.length) return '';
    const miss = c.id === 'branches' && lnk.boss && !q ? lnkMiss(c) : [];
    return `<section class="lkc" style="${stl(c)}" data-c="${esc(c.id)}"><div class="lkh"><h3>${esc(c.name)}</h3><span>${l.length}</span>${lnk.boss ? `<em>${visT(c.vis)}</em><button aria-label="تعديل عمود ${esc(c.name)}" title="تعديل العمود" onclick="lnkColDlg('${esc(c.id)}')">${lnkI('edit')}</button>` : ''}</div><div class="lkl">${l.map(x => lnkCard(c, x, fav.has(x.id), q)).join('') || '<div class="lkno">لسه مفيش لينكات هنا</div>'}</div>${miss.length ? `<div class="lkmiss">${miss.length === 1 ? 'فرع واحد' : miss.length === 2 ? 'فرعين' : miss.length + (miss.length < 11 ? ' فروع' : ' فرع')} من غير لينك. <button onclick="lnkMissDlg()">ضيف لينكاتهم</button></div>` : ''}${lnk.boss && !q ? `<button class="lkadd" onclick="lnkDlg('${esc(c.id)}')">${lnkI('plus')} لينك</button>` : ''}</section>`;
  }).join('') || `<div class="empty" style="flex:1">${q ? 'مفيش لينك بالاسم ده' : 'لسه مفيش لينكات متاحة ليك'}</div>`;
  $('lkF').innerHTML = F.length && !q ? '<div class="lkfav"><b>' + lnkI('star') + 'المفضلة</b>' + F.map(([c, l]) => `<a style="${stl(c)}" href="${esc(lnkSafe(l.u))}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join('') + '</div>' : '';
  B.scrollLeft = x0; B.querySelectorAll('.lkc').forEach(c => { c.querySelector('.lkl').scrollTop = ys[c.dataset.c] || 0; });
}
function lnkCard(c, l, on, q) {
  const k = l.auto ? ['shop', ''] : lnkKind(l.u), mv = lnk.boss && !q && !l.auto && c.id !== 'branches';
  return `<div class="lki" data-i="${esc(l.id)}"${mv ? ' draggable="true"' : ''}><a href="${esc(lnkSafe(l.u))}" target="_blank" rel="noopener" draggable="false"><i>${lnkI(c.id === 'branches' ? 'shop' : k[0])}</i><span><b>${esc(l.t)}</b><small>${esc(l.d || k[1])}</small></span></a><div class="lkx"><button data-a="fav" class="${on ? 'on' : ''}" aria-pressed="${on}" aria-label="المفضلة" title="المفضلة">${lnkI('star')}</button><button data-a="copy" aria-label="انسخ اللينك" title="انسخ اللينك">${lnkI('copy')}</button>${lnk.boss && !l.auto ? `<button data-a="edit" aria-label="تعديل" title="تعديل">${lnkI('edit')}</button>` : ''}</div></div>`;
}
const lnkFind = id => { for (const c of lnk.cols) { const l = lnkItems(c).find(x => x.id === id); if (l) return [c, l]; } return [null, null]; };
document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('#pageLnk .lkx button'); if (!b) return;
  const id = b.closest('.lki').dataset.i, [c, l] = lnkFind(id); if (!l) return;
  if (b.dataset.a === 'edit') return lnkDlg(c.id, id);
  if (b.dataset.a === 'copy') { try { await navigator.clipboard.writeText(l.u); toast('اللينك اتنسخ ✅'); } catch (x) { window.prompt('انسخ اللينك ده:', l.u); } return; }
  const on = !lnk.favs.includes(id), was = lnk.favs; lnk.favs = on ? was.concat(id) : was.filter(x => x !== id); lnkBoard();
  try { const r = await api('lnkFav', { token, id, on: on ? 1 : 0 }, true); lnk.favs = r.favs; } catch (x) { lnk.favs = was; lnkBoard(); toast(msg(x)); }
});
// السحب بالماوس (على الموبايل: النقل والترتيب من نافذة التعديل)
document.addEventListener('dragstart', e => { const i = e.target.closest && e.target.closest('#pageLnk .lki[draggable=true]'); if (!i) return; lnkDrag = i.dataset.i; i.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); });
const lnkClr = () => document.querySelectorAll('#pageLnk .over,#pageLnk .bf').forEach(x => x.classList.remove('over', 'bf'));
document.addEventListener('dragover', e => {
  if (!lnkDrag) return; const c = e.target.closest && e.target.closest('#pageLnk .lkc'); lnkClr(); if (!c || c.dataset.c === 'branches') return;
  e.preventDefault(); c.classList.add('over'); const n = [...c.querySelectorAll('.lki:not(.drag)')].find(x => { const r = x.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; }); if (n) n.classList.add('bf');
});
document.addEventListener('drop', e => {
  if (!lnkDrag) return; const c = e.target.closest && e.target.closest('#pageLnk .lkc'), id = lnkDrag; if (!c || c.dataset.c === 'branches') return;
  e.preventDefault(); const l = [...c.querySelectorAll('.lki:not(.drag)')], n = l.findIndex(x => x.classList.contains('bf')); lnkMove(id, c.dataset.c, n === -1 ? l.length : n);
});
document.addEventListener('dragend', () => { if (!lnkDrag) return; lnkDrag = null; lnkClr(); document.querySelectorAll('#pageLnk .drag').forEach(x => x.classList.remove('drag')); });
// الكارت بيتنقل قدامه على طول، ولو السيرفر رفض يرجع مكانه
async function lnkMove(id, col, at) {
  const was = JSON.stringify(lnk), [from, l] = lnkFind(id), to = lnk.cols.find(c => c.id === col); if (!l || !to) return;
  if (from === to && from.links.indexOf(l) === at) return;
  from.links = from.links.filter(x => x !== l); to.links.splice(at, 0, l); lnkDrag = null; lnkRender();
  if (!await lnkSend('move', { id, col, at })) { lnk = JSON.parse(was); lnkRender(); }
}
const lnkEnd = (go, t, del) => `<div class="end" style="display:flex;gap:8px;margin-top:16px"><button class="btn" onclick="${go}">${t}</button><button class="btn ghost" onclick="closeDlg()">رجوع</button>${del || ''}</div>`;
let lnkF = null;
function lnkDlg(col, id, t) {
  const [c, l] = id ? lnkFind(id) : [null, null], i = c && c.id !== 'branches' ? c.links.indexOf(l) : -1; lnkF = { id: id || '', col: c ? c.id : col };
  dlg(`<div class="acf lnkf"><h3>${id ? 'تعديل لينك' : 'لينك جديد'}</h3><label for="lkU">اللينك</label><input id="lkU" dir="ltr" inputmode="url" placeholder="https://" value="${l ? esc(l.u) : ''}"><label for="lkT">الاسم</label><input id="lkT" value="${esc(l ? l.t : t || '')}" placeholder="مثلًا: شيت الأسعار"><label for="lkD">وصف صغير</label><input id="lkD" value="${l ? esc(l.d || '') : ''}" placeholder="اختياري"><label for="lkC">العمود</label><select id="lkC">${lnk.cols.map(x => `<option value="${esc(x.id)}"${x.id === lnkF.col ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>${i > -1 && c.links.length > 1 ? `<label>مكانه في العمود</label><div style="display:flex;gap:8px"><button class="btn soft" ${i === 0 ? 'disabled' : ''} onclick="closeDlg();lnkMove('${esc(id)}','${esc(c.id)}',${i - 1})">⬆ لفوق</button><button class="btn soft" ${i === c.links.length - 1 ? 'disabled' : ''} onclick="closeDlg();lnkMove('${esc(id)}','${esc(c.id)}',${i + 1})">⬇ لتحت</button></div>` : ''}<div class="hint">ما تكتبش باسوردات هنا. اللينك بيفتح مع اللي ليه إذن عليه بس.</div>` + lnkEnd('lnkSave()', '💾 احفظ', id ? `<button class="btn soft" style="color:#A3211A;margin-inline-start:auto" onclick="lnkDelDlg('${esc(id)}')">حذف</button>` : '') + '</div>');
}
function lnkSave() { lnkSend('save', { col: $('lkC').value, item: { id: lnkF.id, t: $('lkT').value, u: $('lkU').value, d: $('lkD').value } }, '✅ اتحفظ'); }
function lnkDelDlg(id) { const [c, l] = lnkFind(id); dlg(`<div class="lnkf"><h3>تحذف «${esc(l.t)}»؟</h3><p>هيتشال من اللوحة بس، والشيت أو الصفحة نفسها مش هيحصل لها حاجة.</p>` + lnkEnd(`lnkSend('del',{col:'${esc(c.id)}',id:'${esc(id)}'},'✅ اتحذف')`, '🗑️ احذفه') + '</div>'); }
function lnkMissDlg() { const c = lnk.cols.find(x => x.id === 'branches'); dlg('<div class="lnkf"><h3>فروع من غير لينك</h3><p>دوس على الفرع وحط لينك السيستم بتاعه.</p><div style="display:flex;gap:8px;flex-wrap:wrap">' + lnkMiss(c).map(n => `<button class="btn soft" data-n="${esc(n)}" onclick="lnkDlg('branches','',this.dataset.n)">${esc(n)}</button>`).join('') + '</div></div>'); }
function lnkColDlg(id) {
  const c = id ? lnk.cols.find(x => x.id === id) : { name: '', color: 'orange', vis: 'me' }, i = lnk.cols.indexOf(c), some = c.vis !== 'all' && c.vis !== 'me', who = some ? c.vis.split(',') : []; lnkF = { id: id || '' };
  dlg(`<div class="acf lnkf"><h3>${id ? 'تعديل العمود' : 'عمود جديد'}</h3><label for="lkN">اسم العمود</label><input id="lkN" value="${esc(c.name)}" placeholder="مثلًا: الموردين"><label>اللون</label><div class="lnkc" id="lkH">${Object.keys(LNK_HUE).map(k => `<label style="--c:${LNK_HUE[k][0]}"><input type="radio" name="lkh" value="${k}" aria-label="${LNK_HUE[k][2]}"${k === c.color ? ' checked' : ''}><span></span></label>`).join('')}</div><label for="lkV">مين يشوفه؟</label><select id="lkV" onchange="$('lkW').classList.toggle('hidden',this.value!=='some')"><option value="me"${c.vis === 'me' ? ' selected' : ''}>أنا بس</option><option value="all"${c.vis === 'all' ? ' selected' : ''}>كل اللي على الداش بورد</option><option value="some"${some ? ' selected' : ''}>ناس معينة</option></select><div id="lkW" class="${some ? '' : 'hidden'}" style="max-height:190px;overflow-y:auto">${lnk.team.map(t => `<label class="ln"><input type="checkbox" value="${esc(t.email)}"${who.includes(t.email.toLowerCase()) ? ' checked' : ''}> ${esc(t.name)}</label>`).join('') || '<div class="hint">مفيش موظفين</div>'}</div>${id && lnk.cols.length > 1 ? `<label>مكانه في الصف</label><div style="display:flex;gap:8px"><button class="btn soft" ${i === 0 ? 'disabled' : ''} onclick="lnkColMove(${i},-1)">→ يمين</button><button class="btn soft" ${i === lnk.cols.length - 1 ? 'disabled' : ''} onclick="lnkColMove(${i},1)">شمال ←</button></div>` : ''}` + lnkEnd('lnkColSave()', '💾 احفظ', id && id !== 'branches' ? `<button class="btn soft" style="color:#A3211A;margin-inline-start:auto" onclick="lnkColDelDlg('${esc(id)}')">حذف</button>` : '') + '</div>');
}
function lnkColSave() { const h = document.querySelector('#lkH input:checked'); lnkSend('colSave', { item: { id: lnkF.id, name: $('lkN').value, color: h ? h.value : '', vis: $('lkV').value, who: [...document.querySelectorAll('#lkW input:checked')].map(x => x.value) } }, '✅ اتحفظ'); }
function lnkColMove(i, d) { const ids = lnk.cols.map(c => c.id); ids.splice(i + d, 0, ids.splice(i, 1)[0]); lnkSend('colOrd', { ids }, '✅ اتنقل'); }
function lnkColDelDlg(id) { const c = lnk.cols.find(x => x.id === id); dlg(`<div class="lnkf"><h3>تحذف عمود «${esc(c.name)}»؟</h3><p>${c.links.length ? 'هيتشال هو واللينكات اللي فيه (' + c.links.length + '). لو عايزهم، انقلهم لعمود تاني الأول.' : 'العمود فاضي.'}</p>` + lnkEnd(`lnkSend('colDel',{id:'${esc(id)}'},'✅ اتحذف')`, '🗑️ احذفه') + '</div>'); }
