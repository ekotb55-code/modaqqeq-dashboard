// ===== 💰 إعدادات المحصّل (24/12/2026): حجم الشاشة (7 درجات) · ثيمات · صورة وترحيب · كيبورد أرقام · الدخول بالبصمة =====
// للدور «محصل» بس (body.colmode). كل الإعدادات بتتحفظ على الموبايل: col_skin / col_size / col_pad / col_bio.
// السيرفر: CollectorMe.gs (colMe / colPhoto على النشر الأساسي ekotb55 · colBioOn / colBioLogin / colBioOff / colBioList على API)
// بيستخدم من index.html: api / esc / toast / msg / $ / me / token / logout / install / shareApp / isCol / money / sn
// ومن collect.js: CR / crFormDraw / crConfDraw / crUsers / crTot / crDraw   ومن التحصيل: colStores / colShown / colDrawCards
(function () {
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; };
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; };
  const colOn = () => typeof isCol === 'function' && isCol() && document.body.classList.contains('colmode');

  const css = document.createElement('style');
  css.textContent = `
  body.colmode { zoom: var(--z, 1); }
  body.colmode header { display: none !important; } /* (24/12) من غير هيدر: الترحيب هو أول حاجة فوق */
  body.colmode main { padding-top: 12px; }
  body.colmode #clStats, body.colmode #clDebt { display: none !important; } /* (26/12) المديونية بقت شريحة فوق */ /* (26/12) الأيام و«حصّلت» بقوا فوق في كارت الترحيب */
  body.colmode header .hbar { flex-wrap: nowrap; gap: 10px; padding: 8px 12px; } body.colmode header .hbar img { height: 36px; }
  body.colmode header .title { font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cm-gear { width: 46px; height: 46px; padding: 0; border-radius: 50%; background: var(--soft); color: var(--main-2); display: grid; place-items: center; overflow: hidden; flex: none; border: 2px solid var(--line); font-size: 18px; font-weight: 800; }
  .cm-gear img { width: 100%; height: 100%; object-fit: cover; } .cm-gear svg { width: 24px; height: 24px; }
  /* 👋 الترحيب */
  .cmhi { display: flex; align-items: center; gap: 14px; background: linear-gradient(135deg, var(--main), var(--main-2)); color: #fff; border-radius: 22px; padding: 14px 16px; margin-bottom: 12px; box-shadow: var(--shadow); }
  .cmhi .av { width: 64px; height: 64px; border-radius: 50%; flex: none; background: rgba(255,255,255,.22); border: 2.5px solid rgba(255,255,255,.7); display: grid; place-items: center; font-size: 28px; font-weight: 800; overflow: hidden; padding: 0; color: #fff; }
  .cmhi .av img { width: 100%; height: 100%; object-fit: cover; }
  .cmhi .tx { flex: 1; min-width: 0; } .cmhi .g { font-size: 19px; font-weight: 800; line-height: 1.4; } .cmhi .d { font-size: 13px; opacity: .88; font-weight: 600; }
  .cmhi .st { width: 40px; height: 40px; flex: none; border-radius: 50%; padding: 0; background: rgba(255,255,255,.18); color: #fff; display: grid; place-items: center; align-self: flex-start; } .cmhi .st svg { width: 22px; height: 22px; }
  .cmhi .ch { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 7px; } .cmhi .ch span { background: rgba(255,255,255,.2); border-radius: 20px; padding: 3px 11px; font-size: 13px; font-weight: 700; white-space: nowrap; }
  /* 📐 الترتيب على التطبيق: البحث فوق ← الفروع ← النتيجة (بتتفتح وتتقفل) ← التحصيلات النهارده تحت خالص */
  body.colmode #colSec > .clsearch { width: 100%; margin: 0 0 12px; background: var(--card); box-shadow: var(--shadow); }
  body.colmode .clwrap.cmshut { display: none !important; }
  /* 📅 النتيجة بتتفتح نافذة من زرار تاريخ الحساب اللي فوق */
  body.colmode .clwrap.cmpop { display: flex !important; position: fixed; left: 0; right: 0; bottom: 0; z-index: 66; margin: 0; max-height: calc(90vh / var(--z, 1)); overflow-y: auto; border-radius: 24px 24px 0 0; box-shadow: 0 -12px 40px rgba(0,0,0,.25); background: var(--card); }
  .cmcalbg { position: fixed; inset: 0; z-index: 65; background: rgba(10,20,35,.45); }
  .cmcalh { display: none; } body.colmode .clwrap.cmpop .cmcalh { display: flex; flex: 1 1 100%; justify-content: space-between; align-items: center; gap: 10px; font-size: 17px; color: var(--navy); }
  .cmcalh button { width: 40px; height: 40px; border-radius: 50%; padding: 0; background: var(--soft); color: var(--text); font-size: 18px; }
  .cmhi .ch .dbt { background: rgba(255,255,255,.2); color: #fff; border: 1.5px dashed rgba(255,255,255,.6); border-radius: 20px; padding: 3px 11px; font-size: 13px; font-weight: 700; white-space: nowrap; font-family: inherit; }
  /* 🗂️ كارت الفرع الصغير */
  .clc.cc { padding: 10px 12px; } .clc.cc .hd { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
  .clc.cc .nm { max-width: 38%; font-size: 16px; line-height: 1.3; } .clc.cc .dbx { flex: 1; text-align: center; line-height: 1.35; } .clc.cc .dbx small { display: block; font-size: 11.5px; color: var(--muted); font-weight: 700; }
  .clc.cc .dbx b { font-size: 15px; } .clc.cc .dbx .chip { font-size: 10.5px; padding: 1px 6px; }
  .clc.cc .g4 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; } .clc.cc .g4 > div { background: var(--bg); border-radius: 12px; padding: 6px 9px; line-height: 1.35; }
  .clc.cc .g4 small { display: block; font-size: 11.5px; color: var(--muted); font-weight: 700; } .clc.cc .g4 b { font-size: 15px; }
  .clc.cc .g4 .lf.bad { background: #FDECEC; color: #C92A2A; } .clc.cc .g4 .lf.mid { background: #FFF2E0; color: #B35C00; } .clc.cc .g4 .lf.ok { background: #E8F7EC; color: #1F7A35; }
  .clc.cc details { margin-top: 6px; }
  body.colmode.cmdark .clc.cc .g4 > div { background: var(--soft); } body.colmode.cmdark .clc.cc .g4 .lf.bad { background: #4A1F22; color: #FFB4B4; } body.colmode.cmdark .clc.cc .g4 .lf.mid { background: #3A2A14; color: #FFD29A; } body.colmode.cmdark .clc.cc .g4 .lf.ok { background: #173A25; color: #8EE0A6; }
  .cmhi .d { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; }
  .cmhi .dt { background: #fff; color: var(--main-2); border: 0; border-radius: 20px; padding: 5px 12px; font-size: 14px; font-weight: 800; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 8px rgba(0,0,0,.12); }
  .cmcalt { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 10px; background: var(--card); color: var(--navy); border: 2px solid var(--line); border-radius: 18px; padding: 14px 16px; margin: 16px 0 10px; font-size: 16px; box-shadow: var(--shadow); text-align: right; }
  .cmcalt b { color: var(--main-2); font-size: 14px; white-space: nowrap; } .cmcalt.open { border-color: var(--main); }
  body.colmode #crBox { margin-top: 14px; }
  /* 🔢 كيبورد الأرقام */
  /* (26/12) خانة المبلغ: «اكتب المبلغ هنا» ومؤشر بيرمش لما تبقى فاضية، وإطار بلون الثيم */
  .cmwrap { position: relative; display: block; } .cmwrap .cmamt.empty { border-color: var(--main) !important; animation: cmglow 1.6s ease-in-out infinite; }
  .cmph { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 2px; pointer-events: none; color: var(--muted); font-size: 19px; font-weight: 700; }
  .cmph i { display: inline-block; width: 3px; height: 30px; background: var(--main); border-radius: 2px; animation: cmblink 1s steps(1) infinite; }
  @keyframes cmblink { 50% { opacity: 0; } } @keyframes cmglow { 0%, 100% { box-shadow: 0 0 0 0 rgba(0,0,0,0); } 50% { box-shadow: 0 0 0 5px var(--soft); } }
  /* زراير النافذة دايمًا باينة تحت (مهما كان حجم الشاشة) */
  body.colmode .mbox { max-height: calc(92vh / var(--z, 1)); }
  body.colmode .crf .crb2 { position: sticky; bottom: -20px; margin: 12px -20px -20px; padding: 12px 20px 16px; background: var(--card); box-shadow: 0 -8px 16px rgba(0,0,0,.07); z-index: 2; }
  body.colmode .crf .crb2 .btn { padding: 14px 10px; }
  /* 🎓 الجولة التعريفية (على <html> علشان zoom ما يأثرش) */
  .cmtr-ov { position: fixed; inset: 0; z-index: 90; background: transparent; }
  .cmtr-hl { position: fixed; z-index: 91; border-radius: 16px; box-shadow: 0 0 0 9999px rgba(8,16,30,.66); outline: 3px solid var(--tm, #D9480F); outline-offset: 2px; pointer-events: none; transition: all .3s ease; }
  .cmtr-b { position: fixed; z-index: 92; background: #fff; color: #17212E; border-radius: 18px; padding: 14px 16px 12px; box-shadow: 0 14px 40px rgba(0,0,0,.3); direction: rtl; font-family: "Cairo", "Segoe UI", Tahoma, sans-serif; border-top: 5px solid var(--tm, #D9480F); max-width: 520px; margin: 0 auto; transition: top .3s ease; }
  .cmtr-b .h { font-size: 18px; font-weight: 800; margin-bottom: 6px; color: var(--tm, #D9480F); } .cmtr-b .x { font-size: 15px; line-height: 1.85; font-weight: 600; }
  .cmtr-b .f { display: flex; align-items: center; gap: 8px; margin-top: 12px; } .cmtr-b .c { font-size: 13px; color: #6B7785; font-weight: 700; }
  .cmtr-b button { border: 0; border-radius: 12px; padding: 10px 16px; font-size: 15px; font-weight: 800; font-family: inherit; cursor: pointer; }
  .cmtr-b .nx { background: var(--tm, #D9480F); color: #fff; } .cmtr-b .bk { background: #EEF2F7; color: #17212E; } .cmtr-b .sk { background: none; color: #6B7785; padding: 10px 6px; text-decoration: underline; }
  .cmtr-b .sk2 { display: block; margin: 4px auto 0; font-size: 13px; padding: 4px; }
  /* 📱 ادّي الموبايل للكاشير */
  .cmho { text-align: center; padding: 6px 0; } .cmho .ic { font-size: 44px; line-height: 1.2; margin: 6px 0 4px; direction: ltr; white-space: nowrap; }
  .cmho h3 { font-size: 22px !important; margin: 6px 0 !important; } .cmho p { margin: 4px 0 12px; line-height: 1.8; font-weight: 600; } .cmho .v { font-size: 28px; font-weight: 800; color: var(--main-2); }
  .cmamt { display: block; width: 100%; text-align: center; font-size: 34px !important; font-weight: 800; letter-spacing: .5px; color: var(--navy); background: var(--soft) !important; border: 2px solid var(--line) !important; border-radius: 16px !important; padding: 10px !important; caret-color: transparent; }
  .cmpad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 10px 0 12px; direction: ltr; }
  .cmpad button { height: 58px; font-size: 26px; font-weight: 800; border-radius: 16px; background: var(--card); color: var(--text); border: 1.5px solid var(--line); box-shadow: 0 2px 0 var(--line); padding: 0; }
  .cmpad button:active { transform: translateY(2px); box-shadow: none; } .cmpad button.k2 { font-size: 20px; background: var(--soft); color: var(--main-2); }
  /* 💸 الانترو: فلوس نازلة زي المطر وبتتكوّم تحت (كل ما التطبيق يتفتح) */
  .cmintro { position: fixed; inset: 0; z-index: 80; color: #fff; display: flex; align-items: center; justify-content: center; text-align: center; transition: opacity .45s; font-family: "Cairo", "Segoe UI", Tahoma, sans-serif; direction: rtl; overflow: hidden; }
  .cmintro.out { opacity: 0; pointer-events: none; } .cmintro canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  .cmintro .in { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 24px; margin-bottom: 18vh; }
  .cmintro .in > * { opacity: 0; animation: cmup .6s ease forwards; } .cmintro .in > :nth-child(1) { animation-delay: 1.1s; } .cmintro .in > :nth-child(2) { animation-delay: 1.35s; } .cmintro .in > :nth-child(n+3) { animation-delay: 1.6s; }
  .cmintro .av { width: 104px; height: 104px; border-radius: 50%; background: rgba(255,255,255,.2); border: 3px solid rgba(255,255,255,.8); display: grid; place-items: center; font-size: 44px; font-weight: 800; overflow: hidden; } .cmintro .av img { width: 100%; height: 100%; object-fit: cover; }
  .cmintro h2 { margin: 0; font-size: 26px; font-weight: 800; text-shadow: 0 2px 10px rgba(0,0,0,.18); } .cmintro p { margin: 0; font-weight: 700; font-size: 16px; opacity: .95; }
  .cmintro .lnk { background: none; color: #fff; text-decoration: underline; font-weight: 700; opacity: .9; } .cmintro .err { color: #fff; font-weight: 700; min-height: 20px; }
  @keyframes cmup { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
  .cmas { display: grid; grid-template-columns: 1fr; gap: 6px; max-height: 50vh; overflow-y: auto; margin: 8px 0; } .cmas label { display: flex; align-items: center; gap: 10px; padding: 9px 10px; border: 1.5px solid var(--line); border-radius: 12px; font-weight: 700; cursor: pointer; } .cmas label.on { border-color: var(--green); background: #EFFAF2; } .cmas input { width: 20px; height: 20px; }
  /* 🔒 قفل البصمة + زرار الدخول */
  .cmlock { position: fixed; inset: 0; z-index: 70; background: linear-gradient(160deg, var(--main), var(--main-2)); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 24px; text-align: center; }
  .cmlock .av { width: 108px; height: 108px; border-radius: 50%; background: rgba(255,255,255,.2); border: 3px solid rgba(255,255,255,.75); display: grid; place-items: center; font-size: 46px; font-weight: 800; overflow: hidden; } .cmlock .av img { width: 100%; height: 100%; object-fit: cover; }
  .cmlock h2 { margin: 0; font-size: 24px; } .cmlock p { margin: 0; opacity: .9; font-weight: 600; }
  .cmfp { width: 96px; height: 96px; border-radius: 50%; background: #fff; color: var(--main-2); display: grid; place-items: center; padding: 0; box-shadow: 0 10px 30px rgba(0,0,0,.2); } .cmfp svg { width: 56px; height: 56px; }
  .cmlock .lnk { background: none; color: #fff; text-decoration: underline; font-weight: 700; opacity: .9; }
  .cmbio { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; margin: 4px 0 12px; padding: 12px; background: var(--soft); color: var(--main-2); border: 2px solid var(--main); border-radius: 14px; font-size: 16px; }
  .cmbio .av { width: 38px; height: 38px; border-radius: 50%; overflow: hidden; background: var(--main); color: #fff; display: grid; place-items: center; font-weight: 800; flex: none; } .cmbio .av img { width: 100%; height: 100%; object-fit: cover; }
  .cm-tg { width: 52px; height: 30px; border-radius: 30px; background: #C9D3E0; position: relative; flex: none; transition: .2s; } .cm-tg::after { content: ''; position: absolute; top: 3px; right: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: .2s; }
  .cm-tg.on { background: var(--green); } .cm-tg.on::after { right: 25px; }
  .crbio { font-size: 12.5px; color: #1F7A35; font-weight: 700; margin-top: 3px; } .crbio button { padding: 2px 10px; font-size: 12px; margin-inline-start: 6px; }
  /* 🌙 الثيمات الغامقة */
  body.colmode.cmdark { --card: var(--sf); }
  body.colmode.cmdark header, body.colmode.cmdark .clwrap, body.colmode.cmdark .clc, body.colmode.cmdark .stat, body.colmode.cmdark .empty, body.colmode.cmdark .mbox,
  body.colmode.cmdark .crp, body.colmode.cmdark .btn.ghost, body.colmode.cmdark input, body.colmode.cmdark select, body.colmode.cmdark .clsearch input { background: var(--sf) !important; color: var(--text); border-color: var(--line); }
  body.colmode.cmdark .clsearch, body.colmode.cmdark .cal .d, body.colmode.cmdark .crhn, body.colmode.cmdark .clsearch .clq button { background: var(--soft); color: var(--text); }
  body.colmode.cmdark .cal .d.saved { background: #E03131; color: #fff; } body.colmode.cmdark .cal .d.part { background: #7A2E2E; color: #FFD8D8; }
  body.colmode.cmdark .cldebt { background: #1C2C48; border-color: #34507F; color: #BFD3FB; } body.colmode.cmdark .crw, body.colmode.cmdark .clnight.bad, body.colmode.cmdark .cldebt.bad { background: #3A2A14; border-color: #7A5420; color: #FFD29A; }
  body.colmode.cmdark .clnight.ok { background: #16321F; border-color: #2E6B40; color: #8EE0A6; } body.colmode.cmdark .crr.wait { background: #33291A; }
  body.colmode.cmdark .clc.ctot { background: var(--soft) !important; } body.colmode.cmdark .crt { color: #7EDC98; }
  body.colmode.cmdark .btn.soft, body.colmode.cmdark .cmpad button.k2, body.colmode.cmdark .cal .ch button, body.colmode.cmdark .clc summary, body.colmode.cmdark .crhd summary, body.colmode.cmdark .cm-gear, body.colmode.cmdark .cmcalt b { color: var(--text); }
  body.colmode.cmdark .cmhi .dt { background: var(--sf); color: var(--text); }
  body.colmode.cmdark .chip.c-bad { background: #4A1F22; color: #FFB4B4; } body.colmode.cmdark .chip.c-ok { background: #173A25; color: #8EE0A6; }
  `;
  document.head.appendChild(css);

  // ---------- 🎨 الثيمات (الأول = شكل «إدارة أبو سمرة» البرتقالي، والباقي زي المندوب والتطبيق المجمع) ----------
  // [id, الاسم, الأساسي, الغامق, الخلفية, الناعم, السطح, الكلام, الكلام الخفيف, ليلي]
  const SKINS = [['orange', '🧡 أبو سمرة', '#D9480F', '#B23A0A', '#F6F7FB', '#FFF1EA', '#FFFFFF', '#17212E', '#6B7785', 0],
    ['classic', '💙 مدقق الأزرق', '#1479D3', '#0B4F95', '#F2F6FB', '#E4EEF9', '#FFFFFF', '#1B2633', '#6B7785', 0], ['mint', '🌿 نعناع', '#0E9F8C', '#07695E', '#EFFAF7', '#DDF4EE', '#FFFFFF', '#15302C', '#5E7A75', 0],
    ['sunset', '🌅 غروب', '#F2643B', '#D6336C', '#FFF5EF', '#FFE6DA', '#FFFFFF', '#3A1F1A', '#8A6A62', 0], ['lavender', '💜 لافندر', '#7C5CD6', '#4E3AA6', '#F6F2FF', '#EAE2FF', '#FFFFFF', '#261D3D', '#746A8C', 0],
    ['night', '🌙 ليل أزرق', '#1E88E5', '#0A2A4F', '#0D1726', '#20385A', '#172A44', '#EAF2FF', '#8FA6C4', 1], ['gold', '✨ فحمي ذهبي', '#C9A24A', '#8A6A1F', '#141414', '#38332A', '#242424', '#F5EFE3', '#A89F8C', 1]];
  // 📏 7 درجات لحجم الشاشة كلها
  const SIZES = [[.6, 'أصغر حاجة'], [.65, 'صغير جدًا جدًا'], [.7, 'صغير قوي'], [.75, 'أصغر شوية'], [.8, 'صغير جدًا'], [.88, 'صغير'], [.94, 'صغير شوية'], [1, 'وسط'], [1.08, 'كبير شوية'], [1.18, 'كبير'], [1.3, 'كبير جدًا']];
  const skinId = () => SKINS.some(k => k[0] === ls('col_skin')) ? ls('col_skin') : 'orange';
  // (26/12) 4 درجات أصغر اتضافوا في الأول (11 درجة): col_sz الجديد، واللي كان محفوظ في col_size القديم بيتزق 4
  const sizeI = () => {
    let x = parseInt(ls('col_sz'), 10);
    if (!(x >= 0)) { const o = parseInt(ls('col_size'), 10); x = o >= 0 && o < 7 ? o + 4 : 7; }
    return x >= 0 && x < SIZES.length ? x : 7;
  };
  const padOn = () => ls('col_pad') !== '0';
  function applyLook() {
    const k = SKINS.find(x => x[0] === skinId()), b = document.body.style, dark = !!k[9];
    const v = { '--main': k[2], '--main-2': k[3], '--bg': k[4], '--soft': k[5], '--sf': k[6], '--card': k[6], '--text': k[7], '--muted': k[8], '--navy': dark ? k[7] : k[3],
      '--line': dark ? 'rgba(255,255,255,.16)' : '#E3E8F0', '--acc-soft': k[5], '--z': SIZES[sizeI()][0] };
    Object.keys(v).forEach(n => b.setProperty(n, v[n]));
    if (dark) { b.setProperty('--red', '#FF7B7B'); b.setProperty('--green', '#4CC776'); } else { b.removeProperty('--red'); b.removeProperty('--green'); }
    document.body.classList.toggle('cmdark', dark);
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = k[2];
  }
  function clearLook() { ['--main', '--main-2', '--bg', '--soft', '--sf', '--card', '--text', '--muted', '--navy', '--line', '--acc-soft', '--z', '--red', '--green'].forEach(n => document.body.style.removeProperty(n)); document.body.classList.remove('cmdark'); }

  // ---------- 📷 الصورة (على السيرفر الأساسي، علشان فولدر الصور في درايف ekotb55) ----------
  const MAIN = 'https://script.google.com/macros/s/AKfycbxUjxuVtROKO7MrxHtmBfzOxsjgwgfvWMVodCHxUdxuFszmgTyWMQFavjt82iJ8U0s/exec';
  async function mapi(action, data) {
    let j;
    try { const r = await fetch(MAIN + '?action=' + action, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ token }, data || {})) }); j = await r.json(); }
    catch (e) { throw new Error('النت فصل أو السيرفر ما ردّش - حاول تاني'); }
    if (!j.ok) throw new Error(j.error || 'حصلت مشكلة');
    return j;
  }
  const phK = n => 'col_ph_' + (n || me);
  const phOf = n => { try { return JSON.parse(ls(phK(n)) || 'null'); } catch (e) { return null; } };
  let ph = null, acc = false; // acc = السيرفر بيدعم الصورة
  async function loadMe() {
    ph = phOf();
    try {
      const j = await mapi('colMe', { have: ph ? ph.id : '' });
      acc = true;
      if (!j.photo) { ph = null; ls(phK(), null); } else if (j.image) { ph = { id: j.photo, img: 'data:image/jpeg;base64,' + j.image }; ls(phK(), JSON.stringify(ph)); }
    } catch (e) { acc = false; }
    paintAv();
  }
  const first = n => String(n || '').trim().split(/\s+/)[0] || '';
  const avHtml = (p, n) => p && p.img ? '<img src="' + esc(p.img) + '" alt="">' : esc(String(n || '؟').trim().charAt(0) || '؟');
  function paintAv() {
    gear.innerHTML = ph && ph.img ? '<img src="' + esc(ph.img) + '" alt="">' : GEAR;
    document.querySelectorAll('.cmav').forEach(a => { a.innerHTML = avHtml(ph, me) + (a.classList.contains('st-av') && acc ? '<i>📷</i>' : ''); });
  }

  // ---------- 👋 الترحيب ----------
  const hi = document.createElement('div'); hi.id = 'cmHi'; hi.className = 'cmhi';
  function greet() { const h = new Date().getHours(); return h >= 4 && h < 12 ? 'صباح الخير' : h >= 12 && h < 17 ? 'نهارك سعيد' : 'مساء الخير'; }
  // تاريخ الحساب (اليوم أو الفترة اللي الكروت معروضة عنها)
  const dmy = dd => new Date(dd + 'T12:00:00').toLocaleDateString('ar-EG', { day: 'numeric', month: 'numeric' });
  function accTxt() {
    try {
      if (!colRng || !colRng.from) return 'اختار يوم الحساب';
      if (colRng.from === colRng.to) return 'حساب ' + new Date(colRng.from + 'T12:00:00').toLocaleDateString('ar-EG', { weekday: 'long' }) + ' ' + dmy(colRng.from);
      return 'من ' + dmy(colRng.from) + ' لـ ' + dmy(colRng.to);
    } catch (e) { return 'اختار يوم الحساب'; }
  }
  // 🔄 شريحة المديونية: آخر تحديث، ودوسة بتحدّثها
  function debtTxt() {
    try {
      if (colDebtBusy) return '⏳ بيحدّث المديونية…';
      if (colDebtErr) return '⚠️ المديونية ما اتحدّثتش — جرّب تاني';
      if (!colDebtAt) return '🔄 حدّث المديونية';
      const d = new Date(colDebtAt), h = d.getHours(), t = (h % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0') + (h < 12 ? ' ص' : ' م');
      return '🔄 المديونية لحد ' + (day(d) === day(new Date()) ? '' : dmy(day(d)) + ' ') + t;
    } catch (e) { return '🔄 حدّث المديونية'; }
  }
  function hello() {
    if (!colOn()) return;
    const chips = [];
    try {
      if (typeof CR !== 'undefined' && CR) {
        const mine = (CR.hands || []).find(x => x.me);
        chips.push('👛 معاك دلوقتي ' + money(mine ? mine.amount : 0) + ' ج');
        if (typeof CR.mine === 'number') chips.push('✅ حصّلت ' + money(CR.mine) + ' ج');
        if (CR.paid && typeof crTot === 'function' && typeof colShown === 'function') {
          const r = crTot(colShown());
          if (!r.wait && (r.ok + r.mid + r.bad)) chips.push(r.bad + r.mid ? '🏪 فاضل ' + (r.bad + r.mid) + ' فرع' : '✅ كل الفروع خلصت');
        }
      }
    } catch (e) {}
    const d = new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
    hi.innerHTML = '<button class="av cmav" type="button" aria-label="الإعدادات">' + avHtml(ph, me) + '</button><div class="tx"><div class="g">' + greet() + ' يا ' + esc(first(me)) + ' 👋</div><div class="d"><span>' + esc(d) + '</span><button class="dt" type="button" aria-label="اختار يوم الحساب">📅 ' + esc(accTxt()) + ' ▾</button></div>' +
      '<div class="ch">' + chips.map(c => '<span>' + esc(c) + '</span>').join('') + '<button class="dbt" type="button" aria-label="حدّث المديونية">' + esc(debtTxt()) + '</button></div></div><button class="st" type="button" aria-label="الإعدادات">' + GEAR + '</button>';
    hi.querySelector('.av').onclick = () => settings(); hi.querySelector('.st').onclick = () => settings(); hi.querySelector('.dt').onclick = () => calOpen(true); hi.querySelector('.dbt').onclick = () => { if (typeof colDebtLoad === 'function' && !colDebtBusy) colDebtLoad(true); };
  }

  // ---------- ⚙️ الإعدادات ----------
  const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-2.88 1.2V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-2.9-1.2l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0-1.2-2.88H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.2-2.9l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 2.88-1.2V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 2.9 1.2l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0 1.2 2.88H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></svg>';
  const FP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 11v3.5c0 2.2-.7 4.2-1.9 5.8"/><path d="M8.5 8.6A4.5 4.5 0 0 1 16.5 11v2.5c0 1.7-.3 3.3-.9 4.8"/><path d="M5.6 7.2A7.5 7.5 0 0 1 19.5 11v1.5"/><path d="M7.5 11c0-.5.1-1 .2-1.4M7.5 13.5v1c0 1.6-.4 3.1-1.1 4.4"/><path d="M4.6 15.5c.3-1 .4-2 .4-3v-1.5c0-1 .2-2 .6-2.9"/><path d="M19.4 16c-.2 1.2-.5 2.3-1 3.3"/><path d="M12.7 4.1A7.5 7.5 0 0 0 7 5.4"/></svg>';
  const gear = document.createElement('button'); gear.className = 'cm-gear'; gear.type = 'button'; gear.title = 'الإعدادات'; gear.setAttribute('aria-label', 'الإعدادات'); gear.innerHTML = GEAR;
  gear.onclick = () => settings();

  let sh = null, shRes = null;
  function shClose(v) { if (sh) { sh.remove(); sh = null; const f = shRes; shRes = null; if (f) f(v === undefined ? null : v); } }
  function sheet(html, wire) {
    shClose();
    return new Promise(res => {
      shRes = res; sh = document.createElement('div'); sh.className = 'rp-ov'; sh.style.zIndex = 65; sh.innerHTML = '<div class="rp-sh">' + html + '</div>';
      sh.onclick = e => { if (e.target === sh) return shClose(); const b = e.target.closest('[data-v]'); if (b) shClose(b.dataset.v); };
      document.body.appendChild(sh); if (wire) wire(sh);
    });
  }
  const ask = (t, b, ok, red) => sheet('<h3>' + esc(t) + '</h3><p style="line-height:1.8;font-weight:600">' + esc(b) + '</p><button class="btn' + (red ? '' : ' green') + '" data-v="1">' + esc(ok) + '</button><button class="btn ghost" data-v="">رجوع</button>').then(v => v === '1');
  const row = (id, ic, l, sub, end) => '<button class="st-r" type="button" id="' + id + '"><span>' + ic + '</span><span class="l">' + l + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (end || '') + '</button>';

  async function settings() {
    const inst = $('instH') && !$('instH').classList.contains('hidden'), bioOk = await bioAvail(), bio = bioGet();
    const v = await sheet('<button class="st-av cmav" id="stAv" type="button" aria-label="صورتك"></button><div class="st-n">' + esc(me) + '</div><div class="st-h">💰 محصّل' + (acc ? ' · دوس على الصورة تغيّرها' : '') + '</div>' +
      '<div class="st-r"><span>🎨</span><span class="l">الثيم</span></div><div class="st-sk">' + SKINS.map(k => '<button type="button" data-sk="' + k[0] + '" style="background:' + k[4] + ';color:' + k[7] + '"><b style="background:linear-gradient(135deg,' + k[2] + ',' + k[3] + ')"></b>' + k[1] + '</button>').join('') + '</div>' +
      '<div class="st-r"><span>🔠</span><span class="l">حجم الشاشة<small>' + SIZES.length + ' درجة · الكتابة والزراير كلها</small></span></div><div class="st-z"><button type="button" data-z="1" style="font-size:25px" aria-label="كبّر" dir="ltr">أ+</button><span id="stZ"></span><button type="button" data-z="-1" style="font-size:16px" aria-label="صغّر" dir="ltr">أ-</button></div>' +
      row('stPad', '🔢', 'كيبورد الأرقام بتاع التطبيق', 'لكتابة مبلغ التحصيل بدل كيبورد الموبايل', '<span class="cm-tg' + (padOn() ? ' on' : '') + '" id="tgPad"></span>') +
      (bioOk ? row('stBio', '👆', 'الدخول بالبصمة', bio ? 'متفعّلة على الموبايل ده' : 'تفتح التطبيق بصباعك بدل كلمة السر', '<span class="cm-tg' + (bio ? ' on' : '') + '"></span>') : '') +
      (acc ? row('stPass', '🔑', 'تغيير كلمة السر') : '') +
      row('stTour', '🎓', 'الجولة التعريفية', 'شرح الشاشة خطوة خطوة') +
      row('stShare', '🔗', 'مشاركة التطبيق', 'اللينك وصورة QR') + (inst ? row('stInst', '📲', 'حمّل التطبيق على الموبايل') : '') +
      row('stOut', '🚪', '<span style="color:var(--red)">خروج</span>') +
      '<button class="btn ghost" data-v="" style="margin-top:10px">قفل</button>', el => {
      const paint = () => { el.querySelectorAll('[data-sk]').forEach(b => b.classList.toggle('on', b.dataset.sk === skinId())); el.querySelector('#stZ').textContent = SIZES[sizeI()][1] + ' (' + (sizeI() + 1) + ' من ' + SIZES.length + ')'; };
      paint(); paintAv();
      el.addEventListener('click', e => {
        const k = e.target.closest('[data-sk]'), z = e.target.closest('[data-z]');
        if (k) { ls('col_skin', k.dataset.sk); applyLook(); paint(); }
        if (z) { ls('col_sz', String(Math.max(0, Math.min(SIZES.length - 1, sizeI() + Number(z.dataset.z))))); applyLook(); paint(); }
      });
      el.querySelector('#stPad').onclick = () => { ls('col_pad', padOn() ? '0' : '1'); el.querySelector('#tgPad').classList.toggle('on', padOn()); };
      const go = (id, val) => { const b = el.querySelector('#' + id); if (b) b.onclick = () => shClose(val); };
      go('stTour', 'tour'); go('stShare', 'share'); go('stInst', 'inst'); go('stOut', 'out'); go('stBio', 'bio'); go('stPass', 'pass'); if (acc) go('stAv', 'photo');
    });
    if (v === 'tour') return setTimeout(tour, 250);
    if (v === 'share') return shareApp();
    if (v === 'inst') return install();
    if (v === 'photo') return photo();
    if (v === 'pass') return passwd();
    if (v === 'bio') return bio ? bioOff() : bioOn();
    if (v === 'out' && await ask('تخرج من حسابك؟', bioGet() ? 'تقدر تدخل تاني بالبصمة.' : 'هتحتاج تدخل بكلمة السر تاني.', 'خروج', true)) logout();
  }
  // 🔑 تغيير كلمة السر: بعدها البصمة (لو متفعّلة) بتاخد مفتاح جديد على نفس البصمة، علشان المفتاح القديم مربوط بالكلمة القديمة
  const passwd = () => sheet('<h3>🔑 تغيير كلمة السر</h3>' + [['pO', 'كلمة السر الحالية'], ['pN', 'كلمة السر الجديدة'], ['pR', 'اكتب الجديدة تاني']].map(x => '<label>' + x[1] + '<input id="' + x[0] + '" type="password" autocomplete="off"></label>').join('') +
    '<div class="err" id="pE"></div><button class="btn green" id="pS">حفظ</button><button class="btn ghost" data-v="">رجوع</button>', el => {
    const q = i => el.querySelector('#' + i), b = q('pS');
    b.onclick = async () => {
      const o = q('pO').value.trim(), n = q('pN').value.trim(), e = q('pE'); e.textContent = '';
      if (!o || !n) return void (e.textContent = 'اكتب كلمة السر الحالية والجديدة');
      if (n.length < 4) return void (e.textContent = 'كلمة السر لازم 4 حروف أو أرقام على الأقل');
      if (n !== q('pR').value.trim()) return void (e.textContent = 'الكلمتين الجداد مش زي بعض');
      b.disabled = true; b.textContent = 'بيحفظ…';
      try {
        await mapi('colPass', { old: o, next: n });
        const t = await bioRenew();
        shClose(); toast('كلمة السر اتغيرت ✓' + t);
      } catch (x) { e.textContent = msg(x); b.disabled = false; b.textContent = 'حفظ'; }
    };
  });
  async function photo() {
    const v = await sheet('<h3 style="text-align:center">صورتك</h3><button class="btn" data-v="cam">📷 صوّر نفسك</button><button class="btn soft" data-v="gal">🖼️ صورة من المعرض</button>' + (ph ? '<button class="btn ghost" data-v="del" style="color:var(--red)">شيل الصورة</button>' : '') + '<button class="btn ghost" data-v="">رجوع</button>');
    if (!v) return;
    if (v === 'del') { try { await mapi('colPhoto', { image: '' }); ph = null; ls(phK(), null); paintAv(); hello(); toast('الصورة اتشالت'); } catch (e) { toast(msg(e)); } return; }
    const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; if (v === 'cam') f.setAttribute('capture', 'user');
    f.onchange = async () => {
      if (!f.files[0]) return;
      toast('بيرفع الصورة…');
      try {
        const u = URL.createObjectURL(f.files[0]);
        const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('الصورة مش واضحة - اختار صورة تانية')); i.src = u; });
        const m = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 360;
        c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 360, 360); URL.revokeObjectURL(u);
        const d = c.toDataURL('image/jpeg', .82), j = await mapi('colPhoto', { image: d.split(',')[1] });
        ph = { id: j.photo, img: d }; ls(phK(), JSON.stringify(ph)); paintAv(); hello(); toast('الصورة اتحفظت ✓');
      } catch (e) { toast(msg(e)); }
    };
    f.click();
  }

  // ---------- 👆 البصمة: بتتأكد على الموبايل نفسه (WebAuthn)، والسيرفر بيدّي الموبايل مفتاح دخول ----------
  const b64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const rnd = n => crypto.getRandomValues(new Uint8Array(n));
  function bioGet() { try { const b = JSON.parse(ls('col_bio') || 'null'); return b && b.cred && b.id && b.key && b.email ? b : null; } catch (e) { return null; } }
  // المندوب (rep.js) بيستخدم نفس البصمة: على موبايل مشترك، بصمة حد تاني ما تقفلش عليه
  const repOn = () => document.body.classList.contains('repmode');
  const bioMine = () => { const b = bioGet(); return b && (!repOn() || b.name === me) ? b : null; };
  let bioOkC = null;
  async function bioAvail() {
    if (bioOkC !== null) return bioOkC;
    try { bioOkC = !!(window.PublicKeyCredential && window.isSecureContext && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { bioOkC = false; }
    return bioOkC;
  }
  async function fpCheck(cred) {
    const a = await navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: unb64(cred), transports: ['internal'] }], userVerification: 'required', timeout: 60000 } });
    if (!a) throw new Error('البصمة ما اتأكدتش');
  }
  const fpErr = e => e && (e.name === 'NotAllowedError' || e.name === 'AbortError') ? 'البصمة اتلغت أو الوقت خلص - جرّب تاني' : msg(e);
  async function bioOn() {
    if (!(await bioAvail())) return toast('الموبايل ده مفيهوش بصمة أو قفل شاشة');
    try {
      const c = await navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: 'إدارة أبو سمرة' }, user: { id: rnd(16), name: String(me), displayName: String(me) },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none' } });
      if (!c) throw new Error('البصمة ما اتسجلتش');
      const old = bioGet(), dev = (navigator.userAgentData && navigator.userAgentData.platform) || (/Android/i.test(navigator.userAgent) ? 'أندرويد' : /iPhone|iPad/i.test(navigator.userAgent) ? 'آيفون' : 'كمبيوتر');
      const j = await api('colBioOn', { dev: dev, old: old ? old.id : '' });
      ls('col_bio', JSON.stringify({ cred: b64(c.rawId), id: j.id, key: j.key, email: j.email, name: me }));
      unlockedNow = true;
      toast('👆 الدخول بالبصمة اتفعّل ✓');
    } catch (e) { toast(fpErr(e)); }
  }
  async function bioOff(askFn) {
    const b = bioGet(); if (!b) return;
    if (!(await (askFn || ask)('تلغي الدخول بالبصمة؟', 'هتدخل بكلمة السر بعد كده على الموبايل ده.', 'إلغاء البصمة', true))) return;
    try { await api('colBioOff', { id: b.id }); } catch (e) {}
    ls('col_bio', null); toast('البصمة اتلغت');
  }
  // بعد تغيير كلمة السر: مفتاح جديد على نفس البصمة ← بيرجّع آخر الرسالة
  async function bioRenew() {
    const bio = bioMine(); if (!bio) return '';
    try { const j = await api('colBioOn', { dev: 'بعد تغيير كلمة السر', old: bio.id }); ls('col_bio', JSON.stringify(Object.assign(bio, { id: j.id, key: j.key }))); return ' — والبصمة شغالة زي ما هي'; }
    catch (x) { ls('col_bio', null); return ' — فعّل البصمة تاني من الإعدادات'; }
  }
  // أول دخول بكلمة السر على موبايل فيه بصمة: نسأل مرة واحدة
  async function bioOffer() {
    if (bioMine() || ls('col_bio_ask') === me || !(await bioAvail())) return;
    ls('col_bio_ask', me);
    if (await ask('👆 تدخل بالبصمة المرة الجاية؟', 'تفتح التطبيق بصباعك من غير ما تكتب كلمة السر. تقدر تلغيها في أي وقت من ⚙️ الإعدادات.', 'فعّل البصمة')) bioOn();
  }
  // الدخول بالبصمة من شاشة الدخول (الجلسة خلصت أو عمل خروج)
  async function bioLogin(btn) {
    const b = bioGet(); if (!b) return;
    if (btn) btn.disabled = true;
    try {
      await fpCheck(b.cred);
      const j = await api('colBioLogin', { email: b.email, id: b.id, key: b.key });
      token = j.token; me = j.name; myRole = j.role || '';
      try { localStorage.setItem('retd', JSON.stringify({ token, me, role: myRole })); } catch (e) {}
      unlockedNow = true;
      const box = document.getElementById('cmBioL'); if (box) box.remove();
      start();
    } catch (e) {
      const t = fpErr(e);
      if (/اتلغت من الإدارة|كلمة السر اتغيرت|موقوف/.test(t)) { ls('col_bio', null); const box = document.getElementById('cmBioL'); if (box) box.remove(); }
      $('lErr').textContent = t;
    }
    if (btn) btn.disabled = false;
  }
  async function loginBtn() {
    const b = bioGet(); if (!b || token || !(await bioAvail()) || document.getElementById('cmBioL')) return;
    let p = phOf(b.name); if (!p) try { p = JSON.parse(ls('rep_ph_' + b.name) || 'null'); } catch (e) {}
    const x = document.createElement('button'); x.id = 'cmBioL'; x.type = 'button'; x.className = 'cmbio';
    x.innerHTML = '<span class="av">' + avHtml(p, b.name) + '</span><span>👆 ادخل بالبصمة — ' + esc(first(b.name)) + '</span>';
    x.onclick = () => bioLogin(x);
    const card = document.querySelector('#login .login-card'), h = card && card.querySelector('h2'); if (h) h.after(x);
    if (!ss('col_auto_fp')) { ss('col_auto_fp', '1'); bioLogin(x); } // أول ما يفتح: البصمة بتطلب لوحدها مرة
  }
  // 💸 الانترو (كل ما التطبيق يتفتح): فلوس نازلة زي المطر وبتتكوّم تحت، وبعدين الترحيب.
  //    لو البصمة متفعّلة والدخول من جلسة محفوظة: زرار البصمة بيظهر في الآخر ولازم يفتح بيها.
  let unlockedNow = false;
  function introLine() {
    try { const c = cacheGet(), mine = c && c.cr && (c.cr.hands || []).find(x => x.me); if (mine && mine.amount) return '👛 معاك دلوقتي ' + money(mine.amount) + ' ج'; } catch (e) {}
    return 'يلا بينا نحصّل 💪';
  }
  function rain(cv, done, draw) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight, x = cv.getContext('2d');
    cv.width = W * dpr; cv.height = H * dpr; x.scale(dpr, dpr);
    const sz = Math.max(26, Math.min(48, W / 9)), cols = Math.ceil(W / (sz * .5)), pile = new Array(cols).fill(0), ps = [];
    for (let i = 0; i < Math.round(W / 6); i++) ps.push({ x: Math.random() * W, y: -Math.random() * H * 1.3 - sz, v: H / 70 + Math.random() * H / 110, r: Math.random() * 6.3, vr: (Math.random() - .5) * .16, k: Math.random() < .3, c: Math.random(), done: false });
    const bill = p => {
      if (draw) { x.save(); x.translate(p.x, p.y); x.rotate(p.r); draw(x, sz, p); x.restore(); return; }
      x.save(); x.translate(p.x, p.y); x.rotate(p.r);
      if (p.k) { x.fillStyle = '#FFC93C'; x.strokeStyle = '#B07A00'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, sz * .27, 0, 6.3); x.fill(); x.stroke(); x.beginPath(); x.arc(0, 0, sz * .14, 0, 6.3); x.stroke(); }
      else { const w = sz, h = sz * .52; x.fillStyle = '#5DBB63'; x.strokeStyle = '#2E7D32'; x.lineWidth = 2; x.fillRect(-w / 2, -h / 2, w, h); x.strokeRect(-w / 2, -h / 2, w, h); x.fillStyle = '#E8F8EC'; x.beginPath(); x.arc(0, 0, h * .28, 0, 6.3); x.fill(); }
      x.restore();
    };
    const land = p => { const c = Math.max(0, Math.min(cols - 1, Math.floor(p.x / (sz * .5)))), f = H - pile[c] - sz * .2; p.y = f; p.done = true; p.vr = 0; p.r = (Math.random() - .5) * .7; pile[c] += sz * .22; if (c) pile[c - 1] += sz * .09; if (c < cols - 1) pile[c + 1] += sz * .09; };
    const still = document.documentElement.hasAttribute('data-reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) { ps.forEach(land); ps.forEach(bill); return () => {}; }
    let raf = 0, t0 = 0, stop = false;
    const fr = t => {
      if (stop) return; if (!t0) t0 = t;
      x.clearRect(0, 0, W, H);
      ps.forEach(p => { if (!p.done) { p.y += p.v; p.r += p.vr; const c = Math.max(0, Math.min(cols - 1, Math.floor(p.x / (sz * .5)))); if (p.y >= H - pile[c] - sz * .2) land(p); } bill(p); });
      if (t - t0 < 4500 && ps.some(p => !p.done)) raf = requestAnimationFrame(fr); else if (done) done();
    };
    raf = requestAnimationFrame(fr);
    return () => { stop = true; cancelAnimationFrame(raf); };
  }
  // opt (المندوب): { ph, line, draw, offer } - من غيره = المحصّل زي ما هو
  function intro(fromLoad, opt) {
    if (document.querySelector('.cmintro')) return;
    const b = bioMine(), needFp = !!b && fromLoad && !unlockedNow, cs = getComputedStyle(document.body);
    const o = document.createElement('div'); o.className = 'cmintro';
    o.style.background = 'linear-gradient(165deg,' + (cs.getPropertyValue('--main').trim() || '#D9480F') + ',' + (cs.getPropertyValue('--main-2').trim() || '#B23A0A') + ')';
    o.innerHTML = '<canvas aria-hidden="true"></canvas><div class="in"><div class="av">' + avHtml(opt ? opt.ph : ph || phOf(), me) + '</div><h2>' + greet() + ' يا ' + esc(first(me)) + ' 👋</h2><p>' + esc(opt ? opt.line : introLine()) + '</p>' +
      (needFp ? '<button class="cmfp" type="button" aria-label="افتح بالبصمة">' + FP + '</button><div class="err"></div><button class="lnk" type="button">ادخل بكلمة السر</button>' : '') + '</div>';
    document.documentElement.appendChild(o);
    let stopRain = () => {};
    const end = () => { if (o.classList.contains('out')) return; o.classList.add('out'); setTimeout(() => { stopRain(); o.remove(); }, 480); if (!bioMine()) setTimeout(() => { if (!opt || opt.offer()) bioOffer(); }, 900); };
    stopRain = rain(o.querySelector('canvas'), null, opt && opt.draw);
    if (!needFp) { const t = setTimeout(end, 3300); o.onclick = () => { clearTimeout(t); end(); }; return; }
    const go = async () => {
      const e = o.querySelector('.err'); e.textContent = '';
      try { await fpCheck(b.cred); unlockedNow = true; end(); } catch (x) { e.textContent = fpErr(x); }
    };
    o.querySelector('.cmfp').onclick = go;
    o.querySelector('.lnk').onclick = () => logout();
    setTimeout(go, 1700);
  }

  // ---------- 💾 آخر عرض محفوظ على الموبايل (يوم امبارح): بيظهر فورًا لما يفتح، وبعدين بيتحدّث ----------
  const cacheK = () => 'col_cache_' + me;
  function cacheGet() { try { return JSON.parse(ls(cacheK()) || 'null'); } catch (e) { return null; } }
  function cacheSave() {
    try {
      if (!colOn() || !colRng || typeof clYesterday !== 'function' || colRng.from !== clYesterday() || colRng.to !== colRng.from || !colStores.length) return;
      ls(cacheK(), JSON.stringify({ day: colRng.from, stores: colStores, pcts: colPcts, def: colDef, res: colRes, days: colDaysSel, debts: colDebts, debtAt: colDebtAt, cr: typeof CR !== 'undefined' ? CR : null, at: Date.now() }));
    } catch (e) {}
  }
  function cacheShow() {
    const c = cacheGet();
    if (!c || typeof clYesterday !== 'function' || c.day !== clYesterday() || !c.stores || !c.stores.length) return;
    try {
      colStores = c.stores; colPcts = c.pcts || {}; colDef = c.def || 90; colRes = c.res || {}; colDaysSel = c.days || [c.day]; colRng = { from: c.day, to: c.day };
      if (c.debts) { colDebts = c.debts; colDebtAt = c.debtAt || ''; }
      if (c.cr && typeof CR !== 'undefined' && !CR) { CR = c.cr; if (typeof crDay !== 'undefined') crDay = c.cr.from || crDay; }
      clFrom = c.day; clTo = '';
      window.cmHasView = true;
      if (typeof colDebtInfo === 'function') colDebtInfo();
      if (typeof colFilterInfo === 'function') colFilterInfo();
      if (CR && typeof crDraw === 'function') crDraw();
      colDraw();
    } catch (e) { window.cmHasView = false; }
  }

  // ---------- 🔢 كيبورد الأرقام (في خانة مبلغ التحصيل) ----------
  const fmt = s => { const [a, d] = String(s).split('.'); return (a ? Number(a).toLocaleString('en-US') : '0') + (d !== undefined ? '.' + d : ''); };
  function pad(inp) {
    if (!inp || inp.dataset.cm) return;
    inp.dataset.cm = '1';
    let raw = String(crNum(inp.value) > 0 ? crNum(inp.value) : '');
    inp.readOnly = true; inp.setAttribute('inputmode', 'none'); inp.classList.add('cmamt');
    const wr = document.createElement('span'); wr.className = 'cmwrap'; inp.parentNode.insertBefore(wr, inp); wr.appendChild(inp);
    const ph = document.createElement('span'); ph.className = 'cmph'; ph.innerHTML = 'اكتب المبلغ هنا<i></i>'; wr.appendChild(ph);
    const show = () => { inp.value = raw ? fmt(raw) : ''; inp.placeholder = ''; ph.style.display = raw ? 'none' : ''; inp.classList.toggle('empty', !raw); };
    const k = document.createElement('div'); k.className = 'cmpad';
    k.innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map(x => '<button type="button" data-k="' + x + '"' + (x === '⌫' || x === '.' ? ' class="k2"' : '') + '>' + x + '</button>').join('') +
      '<button type="button" data-k="000" class="k2" style="grid-column:span 2">000</button><button type="button" data-k="C" class="k2">مسح</button>';
    k.addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if (!b) return;
      const x = b.dataset.k;
      if (x === '⌫') raw = raw.slice(0, -1);
      else if (x === 'C') raw = '';
      else if (x === '.') { if (raw.indexOf('.') === -1) raw = (raw || '0') + '.'; }
      else {
        const add = (raw === '0' ? '' : raw) + x, dd = add.split('.')[1];
        if ((dd && dd.length > 2) || add.replace('.', '').length > 9) return;
        if (x === '000' && !raw) return;
        raw = add;
      }
      try { navigator.vibrate && navigator.vibrate(12); } catch (z) {}
      show();
    });
    (inp.closest('label') || inp).after(k);
    show();
  }
  function hookCr() {
    if (typeof crFormDraw === 'function' && !crFormDraw.cm) {
      const f0 = crFormDraw;
      window.crFormDraw = function () {
        const r = f0.apply(this, arguments);
        if (colOn()) {
          if (padOn()) pad(document.getElementById('crA'));
          const b = document.querySelector('#mbox .crb2 .btn.green'); if (b) b.textContent = '✅ تأكيد';
          if (typeof crForm !== 'undefined' && crForm) crForm.cmHo = false; // بعد أي تعديل في المبلغ: «ادّي الموبايل للكاشير» تاني
        }
        return r;
      };
      window.crFormDraw.cm = 1;
    }
    // 📱 قبل شاشة الكاشير: «ادّي الموبايل للكاشير» (مرة لكل مبلغ، ومش بتظهر لو كلمة المرور طلعت غلط ورجع يكتبها)
    if (typeof crCashier === 'function' && !crCashier.cm) {
      const c0 = crCashier;
      window.crCashier = function (warn, bad) {
        const f = typeof crForm !== 'undefined' ? crForm : null;
        if (!colOn() || !f || f.cmHo || bad) return c0.apply(this, arguments);
        window.cmHoGo = () => { f.cmHo = true; c0(warn, bad); };
        crBox('<div class="cmho"><div class="ic">📱 ➜ 🧑‍💼</div><h3>ادّي الموبايل للكاشير</h3>' +
          '<p>علشان يأكد إنه سلّمك</p><div class="v num">' + crPub(f.v) + '</div><p>من <b>' + esc(sn(f.s)) + '</b><br>هيكتب اسمه أو الإيميل وكلمة المرور بتاعته</p></div>' +
          '<div class="crb2"><button class="btn green" onclick="cmHoGo()">أنا الكاشير — كمّل</button><button class="btn ghost" onclick="crFormDraw()">رجوع</button></div>');
      };
      window.crCashier.cm = 1;
    }
    if (typeof crDraw === 'function' && !crDraw.cm) { const d0 = crDraw; window.crDraw = function () { const r = d0.apply(this, arguments); hello(); return r; }; window.crDraw.cm = 1; }
    if (typeof colDebtInfo === 'function' && !colDebtInfo.cm) { const i0 = colDebtInfo; window.colDebtInfo = function () { const r = i0.apply(this, arguments); hello(); return r; }; window.colDebtInfo.cm = 1; }
    if (typeof colDrawCards === 'function' && !colDrawCards.cm) { const c0 = colDrawCards; window.colDrawCards = function () { const r = c0.apply(this, arguments); hello(); cacheSave(); return r; }; window.colDrawCards.cm = 1; }
    // ⚙️ مين يأكد (للمدير ومدير المخزن): مين عنده بصمة + إلغاءها
    if (typeof crConf === 'function' && !crConf.cm) {
      const k0 = crConf;
      window.crConf = async function () {
        await k0.apply(this, arguments);
        const [b, a] = await Promise.all([api('colBioList').catch(() => null), api('colAssignList').catch(() => null)]);
        if (b) bioMap = b.bio || {};
        if (a) { asMap = a.assign || {}; asStores = a.stores || []; }
        if ((b || a) && document.querySelector('#mbox .crf') && typeof crConfDraw === 'function') crConfDraw();
      };
      window.crConf.cm = 1;
    }
  }
  let bioMap = {}, asMap = {}, asStores = [], asEdit = null;
  const isColRole = r => r === 'محصل' || r === 'مخزن ومحصل';
  // 🏪 فروع المحصّل: «كل الفروع» أو الفروع المحددة + زرار تعديل
  function asRow(x) {
    if (!x || !isColRole(x.role) || !asStores.length) return '';
    const l = asMap[x.email] || [];
    return '<div class="crm" style="margin-top:4px">🏪 ' + (l.length ? '<b>' + l.length + ' فرع:</b> ' + esc(l.map(sn).join('، ')) : '<b>كل الفروع</b>') +
      ' <button class="btn soft sm" onclick="cmAsOpen(\'' + esc(x.email).replace(/'/g, '') + '\')">تحديد الفروع</button></div>';
  }
  window.cmAsOpen = function (email) {
    const u = (typeof crUsers !== 'undefined' ? crUsers : []).find(x => x.email === email); if (!u) return;
    asEdit = { email, name: u.name, sel: new Set(asMap[email] || []) };
    asDraw();
  };
  function asDraw() {
    const e = asEdit, all = sSort(asStores);
    crBox('<h3>🏪 فروع ' + esc(e.name) + '</h3><div class="crm" style="line-height:1.8">اختار الفروع اللي هيشوفها ويحصّل منها. لو ما اخترتش ولا فرع = <b>كل الفروع</b>.</div>' +
      '<div style="display:flex;gap:8px;margin:8px 0"><button class="btn soft sm" onclick="cmAsAll(1)">اختار الكل</button><button class="btn ghost sm" onclick="cmAsAll(0)">شيل الكل</button><span class="crm" id="cmAsN" style="align-self:center"></span></div>' +
      '<div class="cmas">' + all.map((s, i) => '<label class="' + (e.sel.has(s) ? 'on' : '') + '"><input type="checkbox" data-i="' + i + '"' + (e.sel.has(s) ? ' checked' : '') + ' onchange="cmAsTick(this)">' + esc(sn(s)) + '</label>').join('') + '</div>' +
      '<div id="crE" class="crerr"></div><div class="crb2"><button class="btn green" onclick="cmAsSave()">حفظ</button><button class="btn ghost" onclick="crConfDraw()">رجوع</button></div>');
    asCount();
  }
  function asCount() { const n = document.getElementById('cmAsN'); if (n) n.textContent = asEdit.sel.size ? asEdit.sel.size + ' فرع' : 'كل الفروع'; }
  window.cmAsTick = function (el) { const s = sSort(asStores)[+el.dataset.i]; if (el.checked) asEdit.sel.add(s); else asEdit.sel.delete(s); el.parentNode.classList.toggle('on', el.checked); asCount(); };
  window.cmAsAll = function (on) { asEdit.sel = new Set(on ? asStores : []); asDraw(); };
  window.cmAsSave = async function () {
    const e = asEdit, all = e.sel.size === asStores.length;
    try { asMap = (await api('colAssignSet', { email: e.email, stores: all ? [] : [...e.sel] })).assign || {}; toast('اتحفظ ✓ — المحصّل يقفل التطبيق ويفتحه تاني'); crConfDraw(); }
    catch (x) { const el = document.getElementById('crE'); if (el) el.textContent = msg(x); }
  };
  // بيتنده من crConfDraw في collect.js لكل يوزر
  window.cmBioRow = function (x) {
    const b = x && bioMap[x.email]; if (!b) return asRow(x);
    return asRow(x) + '<div class="crbio">👆 بصمة على ' + b.n + ' موبايل' + (b.last ? ' · آخر دخول ' + esc(dt(b.last)) : '') + '<button class="btn ghost sm" onclick="cmBioKill(\'' + esc(x.email).replace(/'/g, '') + '\')">إلغاء البصمة</button></div>';
  };
  window.cmBioKill = async function (email) {
    const u = (typeof crUsers !== 'undefined' ? crUsers : []).find(x => x.email === email);
    if (!confirm('تلغي الدخول بالبصمة لـ«' + (u ? u.name : email) + '» على كل موبايلاته؟\nهيدخل بكلمة السر بعد كده.')) return;
    try { await api('colBioOff', { email }); delete bioMap[email]; toast('البصمة اتلغت ✓'); if (typeof crConfDraw === 'function') crConfDraw(); } catch (e) { toast(msg(e)); }
  };

  // ---------- 📐 ترتيب شاشة المحصّل ----------
  let calWrap = null, calBg = null;
  function calOpen(on) {
    if (!calWrap) return;
    calWrap.classList.toggle('cmshut', !on); calWrap.classList.toggle('cmpop', !!on);
    if (on && !calBg) { calBg = document.createElement('div'); calBg.className = 'cmcalbg'; calBg.onclick = () => calOpen(false); document.body.appendChild(calBg); }
    if (!on && calBg) { calBg.remove(); calBg = null; }
    if (on) calWrap.scrollTop = 0;
  }
  function layout() {
    const sec = $('colSec'); if (!sec || sec.dataset.cm) return;
    const srch = sec.querySelector('.clsearch'), wrap = sec.querySelector('.clwrap');
    if (!srch || !wrap || !$('clDebt') || !$('clStats') || !$('clList') || !$('crBox')) { sec.prepend(hi); return; }
    sec.dataset.cm = '1';
    calWrap = wrap;
    const h = document.createElement('div'); h.className = 'cmcalh';
    h.innerHTML = '<b>📅 اختار يوم أو فترة</b><button type="button" aria-label="قفل">✕</button>';
    h.querySelector('button').onclick = () => calOpen(false);
    wrap.prepend(h);
    sec.prepend(hi, srch, $('clDebt'), $('clStats'), $('clList'));
    sec.append(wrap, $('crBox'));
    wrap.classList.add('cmshut');
    // «عرض» بيقفل النتيجة
    if (typeof colLoad === 'function' && !colLoad.cm) { const l0 = colLoad; window.colLoad = function () { if (colOn()) calOpen(false); return l0.apply(this, arguments); }; window.colLoad.cm = 1; }
  }

  // ---------- 🎓 الجولة التعريفية (26/12): الشاشة بتغمّق وجزء واحد بينوّر وجنبه شرح ----------
  // لوحدها أول مرة لكل محصّل على الموبايل (col_tour_[الاسم])، وبعد كده من ⚙️ ← «🎓 الجولة التعريفية». «تخطي» = ما تظهرش لوحدها تاني.
  const TOUR = [
    { t: 'أهلًا يا {n} 👋', x: 'الجولة دي هتعرّفك التطبيق في دقيقة. دوس «التالي» علشان نبدأ.' },
    { s: ['#cmHi .av'], t: 'صورتك والإعدادات ⚙️', x: 'دوس على صورتك (أو الترس) علشان تفتح الإعدادات: حجم الشاشة، والثيم، وصورتك، والبصمة، وكلمة السر، والخروج.' },
    { s: ['#cmHi .dt'], t: '📅 يوم الحساب', x: 'ده اليوم اللي بتحصّل عنه (افتراضيًا امبارح). دوس عليه علشان تختار يوم تاني أو فترة من النتيجة، وبعدين «عرض».' },
    { s: ['#cmHi .ch'], t: 'الأرقام المهمة', x: '👛 «معاك دلوقتي» = الفلوس اللي لسه ما سلّمتهاش للمخزن.<br>✅ «حصّلت» = اللي حصّلته النهارده.<br>🏪 «فاضل» = الفروع اللي لسه.<br>🔄 «المديونية» = دوس عليها تحدّث مديونية الفروع.' },
    { s: ['#colSec > .clsearch'], t: '🔍 دوّر على فرع', x: 'اكتب جزء من اسم الفرع، والكروت بتتفلتر وانت بتكتب.' },
    { s: ['.clc.cc.ctot'], t: 'الإجمالي', x: 'المفروض يتحصّل والباقي على كل فروعك، وتحتهم كام فرع خلص وكام جزء وكام لسه.' },
    { s: ['.clc.cc:not(.ctot)'], t: 'كارت الفرع', x: 'فوق: مديونية الفرع. وتحت: صافي المبيعات، والمفروض، واللي اتحصّل، والباقي.<br>لون الباقي: <b style="color:#C92A2A">أحمر لسه</b> · <b style="color:#B35C00">برتقاني جزء</b> · <b style="color:#1F7A35">أخضر خلص</b>.' },
    { s: ['.clc.cc:not(.ctot) .btn.green'], t: '💰 تحصيل', x: '<ol style="margin:4px 0;padding-inline-start:20px;line-height:1.9"><li>اكتب المبلغ بالكيبورد.</li><li>دوس «✅ تأكيد».</li><li>ادّي الموبايل للكاشير.</li><li>الكاشير يكتب اسمه وكلمة المرور.</li><li>الإيصال بيتسجل في المخزن الرئيسي 💸</li></ol>' },
    { s: ['#crBox'], t: '💰 التحصيلات النهارده', x: 'تحت خالص: كل إيصالاتك. لو فيه عملية «مش مؤكدة» دوس «اتأكد» قبل ما تحصّل تاني من نفس الفرع.' },
    { s: ['#crBox .crhn', '#crBox'], t: '👛 تسليم الفلوس', x: 'لما توصل المخزن، سلّم الفلوس اللي معاك، وبتاع الخزنة يعدّها ويدوس «استلمت الفلوس» من عنده.' },
    { t: 'خلصنا ✅', x: 'تقدر تعيد الجولة في أي وقت من ⚙️ ← «🎓 الجولة التعريفية». بالتوفيق يا {n} 💪' }
  ];
  const tourK = () => 'col_tour_' + me;
  let tr = null;
  const tq = st => { for (const q of st.s || []) { const e = document.querySelector(q); if (e && e.offsetParent !== null) return e; } return null; };
  function tourEnd(done) {
    if (!tr) return;
    if (done) ls(tourK(), '1');
    ['ov', 'hl', 'b'].forEach(k => tr[k] && tr[k].remove());
    window.removeEventListener('resize', tr.re); tr = null;
  }
  function tourShow() {
    if (!tr) return;
    let st = TOUR[tr.i], el = st.s ? tq(st) : null;
    while (st.s && !el && tr.i < TOUR.length - 1) { tr.i += tr.dir; if (tr.i < 0) { tr.i = 0; tr.dir = 1; } st = TOUR[tr.i]; el = st.s ? tq(st) : null; }
    const place = () => {
      if (!tr) return;
      const b = tr.b, hl = tr.hl, W = innerWidth, H = innerHeight;
      const n = TOUR.filter(x => !x.s || tq(x)).length, k = TOUR.slice(0, tr.i + 1).filter(x => !x.s || tq(x)).length;
      b.innerHTML = '<div class="h">' + st.t.replace('{n}', esc(first(me))) + '</div><div class="x">' + st.x.replace('{n}', esc(first(me))) + '</div>' +
        '<div class="f"><span class="c">' + k + ' من ' + n + '</span><span style="flex:1"></span>' +
        (tr.i > 0 ? '<button type="button" class="bk">رجوع</button>' : '<button type="button" class="sk">تخطي الجولة</button>') +
        '<button type="button" class="nx">' + (tr.i === TOUR.length - 1 ? 'تمام ✅' : 'التالي ←') + '</button></div>' +
        (tr.i > 0 && tr.i < TOUR.length - 1 ? '<button type="button" class="sk sk2">تخطي الجولة</button>' : '');
      b.querySelector('.nx').onclick = () => { if (tr.i >= TOUR.length - 1) return tourEnd(true); tr.i++; tr.dir = 1; tourShow(); };
      const bk = b.querySelector('.bk'); if (bk) bk.onclick = () => { tr.i--; tr.dir = -1; tourShow(); };
      b.querySelectorAll('.sk').forEach(x => { x.onclick = () => tourEnd(true); });
      if (!el) { hl.style.cssText = 'left:50%;top:45%;width:0;height:0'; b.style.cssText = 'left:16px;right:16px;top:50%;transform:translateY(-50%)'; return; }
      const r = el.getBoundingClientRect(), pad = 6;
      hl.style.cssText = 'left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (Math.min(r.height, H * .6) + pad * 2) + 'px';
      const bh = b.offsetHeight, below = r.top + Math.min(r.height, H * .6) + pad + 12, above = r.top - pad - 12 - bh;
      b.style.cssText = 'left:12px;right:12px;top:' + (below + bh < H - 8 ? below : above > 8 ? above : Math.max(8, H - bh - 8)) + 'px';
    };
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: el.offsetHeight > innerHeight * .5 ? 'start' : 'center' }); setTimeout(place, 420); } else place();
    place();
  }
  function tour() {
    if (tr || !colOn()) return;
    calOpen(false); if (sh) shClose();
    const cs = getComputedStyle(document.body), root = document.documentElement;
    tr = { i: 0, dir: 1, ov: document.createElement('div'), hl: document.createElement('div'), b: document.createElement('div') };
    tr.ov.className = 'cmtr-ov'; tr.hl.className = 'cmtr-hl'; tr.b.className = 'cmtr-b';
    tr.b.style.setProperty('--tm', cs.getPropertyValue('--main').trim() || '#D9480F');
    root.style.setProperty('--tm', cs.getPropertyValue('--main').trim() || '#D9480F');
    root.append(tr.ov, tr.hl, tr.b);
    tr.re = () => tourShow(); window.addEventListener('resize', tr.re);
    tourShow();
  }
  window.cmTour = tour;
  // أول مرة: بعد الانترو والبيانات ما تتحمّل، ومن غير ما يقاطع نافذة مفتوحة (البصمة مثلًا)
  function tourAuto() {
    if (ls(tourK())) return;
    let n = 0, quiet = 0; // لازم 3 ثواني من غير أي نافذة (عرض البصمة بيطلع بعد الانترو بشوية)
    const t = setInterval(() => {
      n++;
      const busy = document.querySelector('.cmintro, .rp-ov, #modal:not(.hidden), .cmlock');
      quiet = !busy && document.querySelector('.clc.cc') ? quiet + 1 : 0;
      if (quiet >= 3) { clearInterval(t); if (!ls(tourK())) tour(); }
      else if (n > 120) clearInterval(t);
    }, 1000);
  }

  // ---------- البداية ----------
  let armed = false;
  // fromLoad = جلسة محفوظة (التطبيق لسه فاتح) ← لو البصمة متفعّلة لازم يفتح بيها. من غير fromLoad = لسه داخل بكلمة السر أو البصمة
  window.cmStartUI = function (fromLoad) {
    hookCr();
    if (!colOn() || armed) return; armed = true;
    if (!fromLoad) unlockedNow = true;
    applyLook();
    ph = phOf();
    intro(!!fromLoad);
    layout();
    paintAv(); cacheShow(); hello(); loadMe();
    tourAuto();
  };
  // نفس الأدوات لشاشة المندوب (rep.js)
  window.cmKit = { greet, first, avHtml, GEAR, bioAvail, bioMine, bioOn, bioOff, bioRenew, intro };
  if (repOn() && window.repIntro) window.repIntro(true); // جلسة محفوظة: rep.js اتحمّل قبل الملف ده
  hookCr();
  if (colOn()) window.cmStartUI(true);
  else if (!token) { loginBtn(); }
  // شاشة الدخول بتاعة أي حد تاني: ما تاخدش ثيم المحصّل
  // المندوب ليه ثيم لوحده (rep.js) على نفس المتغيرات - ما نمسحوش
  if (!colOn() && !document.body.classList.contains('repmode')) clearLook();
})();
