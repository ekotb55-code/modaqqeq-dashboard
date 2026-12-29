// ===== 👥 شاشة الموظفين (25/12/2026) — المدير ومدير المخزن. السيرفر: DashStaff.gs (stfList / stfSave / stfPass / stfActive / stfBioOff) =====
// إضافة وتعديل وإيقاف موظفين أبو سمرة. مفيش مسح. تبويب «الصلاحيات» القديم (perms.js) بقى جزء تاني جوه نفس الشاشة وللمدير بس.
// بيستخدم من index.html: api / toast / esc / msg / arNorm / sn / sSort / closeModal   ومن perms.js: PM_K / PM_LV / PM_SETS / pmSum / pmOpen
const SF_T = {
  col: ['💰', 'محصّل', 'شاشة التحصيل بس، كاش'], rep: ['🚚', 'مندوب', 'استلام المرتجعات من الفروع'], wh: ['📦', 'مخزن', 'المرتجعات والطلبات والأسعار'],
  mix: ['📦', 'مخزن ومحصّل', 'مخزن + زرار «تحصيل» كاش'], safe: ['👛', 'خزنة', 'يستلم الكاش من المحصّلين'], cus: ['🎛️', 'صلاحيات خاصة', 'تختار يشوف إيه ويعدّل إيه'],
  whm: ['🗝️', 'مدير المخزن', 'كل حاجة، ويضيف موظفين'], area: ['🧭', 'مسؤول منطقة', 'يراجع أصناف فروعه'], boss: ['🔑', 'مدير', '']
};
const SF_COLS = ['col', 'mix', 'area'];
let sfD = null, sfQ = '', sfOff = false, sfE = null, sfBusy = false, sfSub = 'staff';
const sfBox = h => { document.getElementById('mbox').innerHTML = h; document.getElementById('modal').classList.remove('hidden'); };
const sfPh = p => { let n = String(p || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, ''); if (n.indexOf('0020') === 0) n = n.slice(4); else if (n.indexOf('20') === 0 && n.length === 12) n = n.slice(2); return n && n[0] !== '0' ? '0' + n : n; };

(function () {
  const css = document.createElement('style');
  css.textContent = `
  .sft { display: flex; gap: 8px; margin-bottom: 12px; } .sft button { font: inherit; font-weight: 800; padding: 9px 16px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--navy); cursor: pointer; } .sft button.on { background: var(--main); border-color: var(--main); color: #fff; }
  .sfr { display: flex; align-items: center; gap: 12px; width: 100%; text-align: right; font: inherit; background: none; border: 0; border-top: 1px solid var(--line); padding: 12px 4px; cursor: pointer; color: var(--text); } .sfr:hover { background: #F7FAFE; }
  .sfr .i { flex: none; width: 44px; height: 44px; border-radius: 50%; background: var(--soft); display: grid; place-items: center; font-size: 21px; } .sfr .t { flex: 1; min-width: 0; } .sfr b { display: block; font-size: 16px; color: var(--navy); } .sfr small { display: block; color: var(--muted); font-size: 12.5px; line-height: 1.7; }
  .sfr.off { opacity: .6; } .sfr .g { flex: none; font-size: 12.5px; font-weight: 800; border-radius: 20px; padding: 4px 11px; background: #EAF7EE; color: #1F7A35; } .sfr.off .g { background: #FDECEC; color: #B42318; } .sfr .g.k { background: #EEF1F5; color: #46556A; }
  .sff label { display: block; font-weight: 700; margin: 10px 0 0; color: var(--navy); } .sff input[type=text], .sff input[type=tel] { width: 100%; margin-top: 4px; font-size: 16px; } .sff .s { color: var(--muted); font-size: 12.5px; font-weight: 600; margin: 3px 0 0; }
  .sfg { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; margin-top: 6px; } .sfg button { font: inherit; text-align: right; padding: 10px 12px; border-radius: 14px; border: 2px solid var(--line); background: var(--card); color: var(--text); cursor: pointer; font-weight: 800; line-height: 1.5; } .sfg button small { display: block; color: var(--muted); font-weight: 600; font-size: 12px; } .sfg button.on { border-color: var(--main); background: var(--soft); }
  .sfb { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 6px; max-height: 230px; overflow-y: auto; margin-top: 6px; } .sfb label { display: flex; align-items: center; gap: 8px; margin: 0; padding: 8px 10px; border: 1.5px solid var(--line); border-radius: 12px; cursor: pointer; font-size: 14px; } .sfb label.on { border-color: #2FA84F; background: #EFFAF2; } .sfb input { width: 18px; height: 18px; flex: none; }
  .sfe { color: var(--red); font-weight: 700; min-height: 22px; margin: 10px 0; line-height: 1.7; } .sfx { display: flex; gap: 8px; flex-wrap: wrap; } .sfx .btn { flex: 1; min-width: 130px; } .sfm { border-top: 1px solid var(--line); margin-top: 14px; padding-top: 12px; }
  .sfp { display: flex; gap: 8px; align-items: flex-end; } .sfp label { flex: 1; } .sfok { text-align: center; } .sfok .n { background: var(--soft); border-radius: 14px; padding: 12px; margin: 12px 0; line-height: 2; font-weight: 700; } .sfok .n b { direction: ltr; unicode-bidi: isolate; font-size: 18px; color: var(--navy); }`;
  document.head.appendChild(css);
})();

function sfTabs() {
  const boss = myRole === 'مدير';
  if (!boss) sfSub = 'staff';
  document.getElementById('sfTabs').innerHTML = boss ? '<div class="sft"><button class="' + (sfSub === 'staff' ? 'on' : '') + '" onclick="sfGo(\'staff\')">👥 الموظفين</button><button class="' + (sfSub === 'perm' ? 'on' : '') + '" onclick="sfGo(\'perm\')">🔑 الصلاحيات</button></div>' : '';
  document.getElementById('sfBody').classList.toggle('hidden', sfSub !== 'staff');
  document.getElementById('pmBody').classList.toggle('hidden', sfSub !== 'perm');
}
function sfGo(s) { sfSub = s; sfOpenTab(); }
function sfOpenTab() { sfTabs(); return sfSub === 'perm' ? pmLoad() : sfLoad(); }
async function sfLoad() {
  const b = document.getElementById('sfBody');
  if (!sfD) b.innerHTML = '<div class="empty">بيحمّل الموظفين…</div>'; else sfDraw();
  try { sfD = await api('stfList'); sfDraw(); }
  catch (e) { if (!sfD) b.innerHTML = '<div class="empty">' + esc(msg(e)) + '<br><button class="btn soft" style="margin-top:10px" onclick="sfLoad()">حاول تاني</button></div>'; else toast(msg(e)); }
}
function sfDraw() {
  document.getElementById('sfBody').innerHTML = '<div class="pmw"><div class="pmt"><h3>👥 موظفين أبو سمرة</h3><input type="search" id="sfQ" placeholder="🔍 دوّر بالاسم أو الموبايل" autocomplete="off" oninput="sfQ=this.value;sfList()"><button class="btn green" onclick="sfNew()">➕ إضافة موظف</button></div><div id="sfL"></div></div>';
  document.getElementById('sfQ').value = sfQ; sfList();
}
function sfSub1(u) {
  const T = SF_T[u.type] || SF_T.cus;
  if (u.type === 'boss') return 'كل حاجة';
  if (SF_COLS.indexOf(u.type) !== -1) return T[1] + ' · 🏪 ' + (u.stores.length ? u.stores.length + ' فرع: ' + u.stores.slice(0, 3).map(sn).join('، ') + (u.stores.length > 3 ? '…' : '') : 'كل الفروع');
  return T[1] + (u.type === 'cus' && u.perm ? ' · ' + pmSum({ perm: u.perm }) : '');
}
function sfRow(u) {
  const T = SF_T[u.type] || SF_T.cus;
  return '<button class="sfr' + (u.active ? '' : ' off') + '" data-e="' + esc(u.email) + '" onclick="sfOpen(this.dataset.e)"><span class="i">' + T[0] + '</span><span class="t"><b>' + esc(u.name) + '</b><small>' + esc(sfSub1(u)) + '</small>' +
    (u.phone ? '<small dir="ltr" style="text-align:right">' + esc(u.phone) + '</small>' : '') + '</span>' + (u.lock ? '<span class="g k">🔒</span>' : '') + '<span class="g">' + (u.active ? 'شغال' : 'موقوف') + '</span></button>';
}
function sfList() {
  const q = arNorm(sfQ), ph = sfPh(sfQ), l = sfD.users.filter(u => !q || arNorm(u.name).indexOf(q) !== -1 || ph.length > 2 && String(u.phone).indexOf(ph) !== -1);
  const by = (a, b) => (a.type === 'boss') - (b.type === 'boss') || a.name.localeCompare(b.name, 'ar'), on = l.filter(u => u.active).sort(by), off = l.filter(u => !u.active).sort(by);
  document.getElementById('sfL').innerHTML = '<div class="pmg">الشغالين (' + on.length + ')</div>' + (on.map(sfRow).join('') || '<div class="empty">مفيش موظف بالاسم ده</div>') +
    (off.length ? '<button class="btn ghost sm" style="margin-top:14px" onclick="sfOff=!sfOff;sfList()">' + (sfOff || q ? '▾' : '◂') + ' الموقوفين (' + off.length + ')</button>' + (sfOff || q ? off.map(sfRow).join('') : '') : '');
}

// ---------- الفورم ----------
function sfNew() { sfE = { u: null, name: '', phone: '', type: '', pass: '', stores: new Set(), perm: Object.fromEntries(PM_K.map(k => [k[0], 0])) }; sfForm(); }
function sfOpen(e) {
  const u = sfD.users.find(x => x.email === e); if (!u) return;
  if (u.lock) return sfBox('<h3 style="margin:0 0 8px;color:var(--navy)">🔒 ' + esc(u.name) + '</h3><p style="line-height:1.9;font-weight:600">' + esc(u.lock) + '.</p><button class="btn ghost" onclick="closeModal()">قفل</button>');
  sfE = { u, name: u.name, phone: u.phone, type: u.type, pass: '', stores: new Set(u.stores), perm: Object.assign(Object.fromEntries(PM_K.map(k => [k[0], 0])), u.perm || {}) }; sfForm();
}
function sfKeep() { ['name', 'phone', 'pass'].forEach(k => { const i = document.getElementById('sf_' + k); if (i) sfE[k] = i.value; }); }
function sfPick(t) { sfKeep(); sfE.type = t; sfForm(); }
function sfForm() {
  const e = sfE, u = e.u, types = sfD.types.concat(u && sfD.types.indexOf(u.type) === -1 ? [u.type] : []), old = document.querySelector('#mbox .sfb'), top = old ? old.scrollTop : 0;
  let h = '<div class="mhead"><h3>' + (u ? '⚙️ ' + esc(u.name) : '➕ موظف جديد') + '</h3>' + (u ? '<span class="chip ' + (u.active ? 'c-ok' : 'c-bad') + '">' + (u.active ? 'شغال' : 'موقوف') + '</span>' : '') + '</div><div class="sff">' +
    '<label>الاسم<input type="text" id="sf_name" maxlength="60" autocomplete="off" value="' + esc(e.name) + '"></label>' +
    '<label>رقم الموبايل<input type="tel" id="sf_phone" dir="ltr" style="text-align:right" autocomplete="off" placeholder="01xxxxxxxxx" value="' + esc(e.phone) + '"></label><div class="s">هيدخل بيه التطبيق، أو باسمه</div>' +
    (u ? '' : '<div class="sfp"><label>كلمة السر<input type="text" id="sf_pass" dir="ltr" style="text-align:right" autocomplete="off" autocapitalize="off" value="' + esc(e.pass) + '"></label><button class="btn soft" type="button" onclick="sfSug()">🎲 اقترح</button></div>') +
    '<label>شغله إيه؟</label><div class="sfg">' + types.map(t => '<button type="button" class="' + (e.type === t ? 'on' : '') + '" aria-pressed="' + (e.type === t) + '" onclick="sfPick(\'' + t + '\')">' + SF_T[t][0] + ' ' + SF_T[t][1] + '<small>' + SF_T[t][2] + '</small></button>').join('') + '</div>';
  if (SF_COLS.indexOf(e.type) !== -1 && sfD.stores.length) h += '<label>🏪 ' + (e.type === 'area' ? 'الفروع اللي بيراجعها' : 'الفروع اللي يحصّل منها') + ' <span class="s" id="sfN"></span></label><div class="sfx" style="margin-top:6px"><button type="button" class="btn ghost sm" onclick="sfAll(1)">اختار الكل</button><button type="button" class="btn ghost sm" onclick="sfAll(0)">شيل الكل</button></div><div class="sfb">' +
    sSort(sfD.stores).map((s, i) => '<label class="' + (e.stores.has(s) ? 'on' : '') + '"><input type="checkbox" data-i="' + i + '"' + (e.stores.has(s) ? ' checked' : '') + ' onchange="sfTick(this)">' + esc(sn(s)) + '</label>').join('') + '</div>';
  if (e.type === 'cus') h += '<div class="pmq" style="margin-top:12px"><span style="color:var(--muted);font-size:13px">اختيار سريع:</span>' + Object.keys(PM_SETS).filter(k => sfFits(PM_SETS[k])).map(k => '<button type="button" class="btn ghost sm" style="padding:5px 12px" onclick="sfSet0(\'' + k + '\')">' + k + '</button>').join('') + '</div>' +
    PM_K.map(k => '<div class="pmr"><div><b>' + k[1] + '</b><small>' + k[2] + '</small></div><div class="pms">' + (k[3] || PM_LV).map((t, v) => '<button type="button" class="l' + v + (e.perm[k[0]] === v ? ' on' : '') + '"' + (sfD.max && v > (sfD.max[k[0]] || 0) ? ' disabled style="opacity:.35" title="مش معاك"' : '') + ' onclick="sfSet(\'' + k[0] + '\',' + v + ')">' + t + '</button>').join('') + '</div></div>').join('');
  h += '<div class="sfe" id="sfErr"></div><div class="sfx"><button class="btn green" id="sfSave" onclick="sfSaveGo()">' + (u ? '✅ احفظ' : '➕ ضيف الموظف') + '</button><button class="btn ghost" onclick="closeModal()">رجوع</button></div>';
  if (u) h += '<div class="sfm sfx"><button class="btn soft" onclick="sfPassAsk()">🔑 كلمة سر جديدة</button>' +
    (myRole === 'مدير' && ['col', 'rep', 'cus', 'area'].indexOf(u.type) === -1 && u.active ? '<button class="btn soft" onclick="sfPerm()">🎛️ صلاحياته بالتفصيل</button>' : '') +
    (u.bio ? '<button class="btn soft" onclick="sfRun(\'stfBioOff\',{},\'البصمة اتلغت ✓\')">👆 إلغاء البصمة (' + u.bio + ' موبايل)</button>' : '') +
    (u.active ? '<button class="btn soft" style="color:var(--red)" onclick="sfStop()">⛔ إيقاف الموظف</button>' : '<button class="btn soft" onclick="sfRun(\'stfActive\',{on:true},\'رجع يشتغل ✓\')">✅ شغّله تاني</button>') + '</div>';
  sfBox(h + '</div>'); sfCount();
  const nb = document.querySelector('#mbox .sfb'); if (nb) nb.scrollTop = top;
}
const sfFits = v => !sfD.max || PM_K.every((k, i) => Number(v[i]) <= (sfD.max[k[0]] || 0));
function sfCount() { const n = document.getElementById('sfN'); if (n) n.textContent = sfE.stores.size ? '(' + sfE.stores.size + ' فرع)' : '(مفيش اختيار = كل الفروع)'; }
function sfTick(el) { const s = sSort(sfD.stores)[+el.dataset.i]; if (el.checked) sfE.stores.add(s); else sfE.stores.delete(s); el.parentNode.classList.toggle('on', el.checked); sfCount(); }
function sfAll(on) { sfKeep(); sfE.stores = new Set(on ? sfD.stores : []); sfForm(); }
function sfSet0(k) { sfKeep(); PM_K.forEach((x, i) => { sfE.perm[x[0]] = Number(PM_SETS[k][i]); }); sfForm(); }
function sfSet(k, v) {
  sfKeep(); const p = sfE.perm; p[k] = v;
  if ((k === 'crs' || k === 'safe') && v && !p.col) p.col = 1; // الاتنين جوه شاشة التحصيل اليومي
  if (k === 'col' && !v) p.crs = p.safe = 0;
  sfForm();
}
function sfSug() { const a = new Uint32Array(1); crypto.getRandomValues(a); document.getElementById('sf_pass').value = String(100000 + a[0] % 900000); }
const sfErr = t => { const x = document.getElementById('sfErr'); if (x) { x.textContent = t; x.scrollIntoView({ block: 'nearest' }); } };
// سؤال تأكيد جوه نفس النافذة ← true / false
function sfAsk(t, b, ok) {
  return new Promise(res => {
    sfBox('<h3 style="margin:0 0 8px;color:var(--navy)">' + esc(t) + '</h3><p style="line-height:1.9;font-weight:600">' + esc(b) + '</p><div class="sfx"><button class="btn" id="sfY">' + esc(ok) + '</button><button class="btn ghost" id="sfNo">رجوع</button></div>');
    document.getElementById('sfY').onclick = () => res(true); document.getElementById('sfNo').onclick = () => res(false);
  });
}
async function sfSaveGo() {
  if (sfBusy) return; sfKeep();
  const e = sfE, ph = sfPh(e.phone), all = e.stores.size === sfD.stores.length;
  if (e.name.trim().length < 2) return sfErr('اكتب اسم الموظف');
  if (!(e.u && !e.u.phone && !ph) && !/^01[0125]\d{8}$/.test(ph)) return sfErr('رقم الموبايل لازم 11 رقم وأوله 010 أو 011 أو 012 أو 015');
  if (!e.u && e.pass.trim().length < 4) return sfErr('كلمة السر لازم 4 حروف أو أرقام على الأقل');
  if (!e.type) return sfErr('اختار شغله إيه');
  if (e.type === 'cus' && !PM_K.some(k => e.perm[k[0]])) return sfErr('اختار صلاحية واحدة على الأقل');
  const d = { name: e.name.trim(), phone: ph, type: e.type, stores: all ? [] : [...e.stores] };
  if (e.type === 'cus') d.perm = e.perm;
  if (e.u) d.email = e.u.email; else d.pass = e.pass.trim();
  const b = document.getElementById('sfSave'); sfBusy = true; b.disabled = true; sfErr('بيحفظ…');
  try {
    let j = await api('stfSave', d);
    if (j.ask) {
      if (!(await sfAsk('⚠️ استنى', j.ask, 'أيوه كمّل'))) { sfBusy = false; return sfForm(); }
      sfForm(); sfErr('بيحفظ…'); j = await api('stfSave', Object.assign(d, { sure: true }));
    }
    sfD = j; sfList();
    if (e.u) { closeModal(); toast('اتحفظ ✓' + (e.u.type !== e.type ? ' — هيدخل من الأول بشاشته الجديدة' : '')); } else sfDone(d);
  } catch (x) { if (!document.getElementById('sfErr')) sfForm(); sfErr(msg(x)); const s = document.getElementById('sfSave'); if (s) s.disabled = false; }
  sfBusy = false;
}
const sfLink = () => APP_URL;
function sfDone(d) {
  const first = d.name.split(' ')[0], t = 'أهلًا يا ' + first + '،\nده لينك تطبيق «إدارة أبو سمرة»:\n' + sfLink() + '\n\nادخل برقم موبايلك ده، وكلمة السر هتاخدها من الإدارة.';
  sfBox('<div class="sfok"><h3 style="margin:0;color:var(--navy)">✅ ' + esc(d.name) + ' اتضاف</h3><div class="n">يدخل برقم: <b>' + esc(d.phone) + '</b><br>كلمة السر: <b>' + esc(d.pass) + '</b></div><div class="s" style="color:var(--muted);margin-bottom:12px;line-height:1.8">كلمة السر مش هتظهر تاني بعد ما تقفل، ومش بتتبعت في رسالة الواتساب. قولهاله بنفسك.</div>' +
    '<div class="sfx"><a class="btn green" style="display:flex;align-items:center;justify-content:center;text-decoration:none;border-radius:12px;padding:11px 14px" target="_blank" rel="noopener" href="https://wa.me/2' + esc(d.phone) + '?text=' + encodeURIComponent(t) + '">📲 ابعتله اللينك واتساب</a><button class="btn ghost" onclick="closeModal()">تمام</button></div></div>');
}
// عملية على الموظف المفتوح: الرد = القايمة الجديدة
async function sfRun(act, d, ok) {
  if (sfBusy) return; sfBusy = true; const u = sfE.u; sfErr('بيحفظ…');
  try {
    let j = await api(act, Object.assign({ email: u.email }, d));
    if (j.ask) { if (!(await sfAsk('⚠️ استنى', j.ask, 'أيوه كمّل'))) { sfBusy = false; return sfForm(); } j = await api(act, Object.assign({ email: u.email, sure: true }, d)); }
    sfD = j; sfList(); closeModal(); toast(ok);
  } catch (e) { if (!document.getElementById('sfErr')) sfForm(); sfErr(msg(e)); }
  sfBusy = false;
}
async function sfStop() {
  const u = sfE.u;
  if (await sfAsk('توقف ' + u.name + '؟', 'هيخرج من التطبيق على طول ومش هيقدر يدخل تاني. شغله القديم بيفضل باسمه، وتقدر تشغّله تاني في أي وقت.', '⛔ أوقفه')) { sfForm(); sfRun('stfActive', { on: false }, u.name + ' اتوقف ✓'); } else sfForm();
}
function sfPassAsk() {
  const u = sfE.u;
  sfBox('<h3 style="margin:0 0 8px;color:var(--navy)">🔑 كلمة سر جديدة لـ ' + esc(u.name) + '</h3><p style="line-height:1.8;font-weight:600;margin:0">هيخرج من التطبيق ويدخل بالكلمة الجديدة' + (u.bio ? '، والبصمة هيفعّلها تاني' : '') + '.</p><div class="sff"><div class="sfp"><label>الكلمة الجديدة<input type="text" id="sf_pass" dir="ltr" style="text-align:right" autocomplete="off" autocapitalize="off"></label><button class="btn soft" onclick="sfSug()">🎲 اقترح</button></div></div><div class="sfe" id="sfErr"></div><div class="sfx"><button class="btn green" id="sfPS">حفظ</button><button class="btn ghost" onclick="sfForm()">رجوع</button></div>');
  document.getElementById('sfPS').onclick = () => {
    const p = document.getElementById('sf_pass').value.trim();
    if (p.length < 4) return sfErr('كلمة السر لازم 4 حروف أو أرقام على الأقل');
    sfRun('stfPass', { pass: p }, 'كلمة السر اتغيرت ✓ قولهاله بنفسك');
  };
}
async function sfPerm() {
  if (sfBusy) return; sfBusy = true; const e = sfE.u.email; sfErr('بيحمّل…');
  try { pmUsers = (await api('dpList')).users || []; sfBusy = false; pmOpen(e); } catch (x) { sfErr(msg(x)); }
  sfBusy = false;
}
if (typeof tab !== 'undefined' && tab === 'perm') sfOpenTab();
