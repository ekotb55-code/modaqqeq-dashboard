/* ===== مساعدات ===== */
const $=s=>document.querySelector(s);
const AR='٠١٢٣٤٥٦٧٨٩';
const enDigits=s=>String(s??'').replace(/[٠-٩]/g,d=>AR.indexOf(d));
const num=s=>{s=enDigits(s).trim().replace(/[٫,]/g,'.');if(s==='')return null;const v=parseFloat(s);return isNaN(v)?null:v};
const r3=v=>Math.round(v*1000)/1000;
const sum=a=>r3(a.reduce((x,y)=>x+(+y||0),0));
const fmt=v=>v==null||v===''?'—':Number(v).toLocaleString('ar-EG',{maximumFractionDigits:2});
const money=v=>fmt(v)+' ج';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s).replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/×/g,'').toLowerCase();
const fmtT=t=>{const m=String(t||'').match(/^(\d{1,2}):(\d{2})/);if(!m)return t||'';const h=+m[1];return `${(h%12||12).toLocaleString('ar-EG')}:${m[2].replace(/\d/g,d=>AR[d])} ${h<12?'ص':'م'}`};
const fmtD=d=>{const m=String(d||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?`${(+m[3]).toLocaleString('ar-EG')}/${(+m[2]).toLocaleString('ar-EG')}`:(d||'')};
const today=()=>new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,3000)}
function buzz(){try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}}
function downscale(file,max,cb){const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.82))};im.onerror=()=>toast('الصورة دي مش بتفتح، جرّب صورة تانية');im.src=fr.result};fr.readAsDataURL(file)}

/* ===== ثوابت ===== */
const EXP=['سولار','كارتة ورسوم طريق','أكل','صيانة العربية','دفعة لمورد','أخرى'];
const RECT=['عهدة أول اليوم','فكة','تحصيل من عميل','أخرى'];
const REPLIES=['تسوية الكمية','عجز','غلط وهراجع'];
const ST_LBL={load:{sent:'قيد التحميل',received:'الدعم استلم',qa:'الجودة بتراجع',done:'تم رفع الكمية'},unload:{sent:'طلب تفريغ',received:'الدعم استلم',qa:'الجودة بتراجع',done:'تم التفريغ'}};
const TRACK={load:['اتبعت للدعم','الدعم استلم','الجودة بتراجع','تم رفع الكمية'],unload:['طلب تفريغ','الدعم استلم','الجودة بتراجع','تم التفريغ']};
const SIDX={sent:0,received:1,qa:2,done:3};
const TABNAME={driver:'المندوب',support:'الدعم',acc:'المحاسب'};
const SKINS=[{id:'modaqqeq',n:'مدقق',c:['#1766E3','#B9F20D','#FF7B1C','#A57DFF']},{id:'melon',n:'بطيخ',c:['#D7263D','#7BD95A','#FF8A5B','#FFD23F']},{id:'sea',n:'بحر',c:['#0B4F6C','#3DDCC5','#FFB547','#8FD3FF']},{id:'mango',n:'مانجا',c:['#C25E00','#9BD24A','#FFC53D','#FF9F6B']},{id:'neon',n:'نيون الليل',c:['#07070F','#C6FF00','#FF3D7F','#00E5FF']},{id:'mint',n:'نعناع',c:['#0E8F6E','#9CF0C8','#FFC9A3','#C9E8FF']},{id:'berry',n:'فراولة',c:['#C2185B','#A8E6A1','#FF8FA3','#FFC4D6']},{id:'desert',n:'صحرا',c:['#7A4A2A','#E9C46A','#E76F51','#D4A373']},{id:'depot',n:'مخزن',c:['#16181C','#FFC400','#A6E22E','#FF6B1A']},{id:'pastel',n:'باستيل',c:['#5B6CD6','#C8F2C2','#FFD0B0','#D9CCFF']}];
const PERSON='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="25" r="11" fill="#13172A"/><path d="M10 62c1-13 10-20 22-20s21 7 22 20z" fill="#13172A"/></svg>';
const WIFI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5 12a10 10 0 0 1 14 0"/><path d="M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/></svg>';
const ICON={
  load:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 19h16"/></svg>',
  unload:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M4 19h16"/></svg>',
  hand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  wallet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2"/><path d="M3 9h18"/></svg>',
  out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',
  in:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7 7 17"/><path d="M16 17H7V8"/></svg>',
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18h2"/></svg>'
};

/* ===== الحالة ===== */
let CRED=null,REMEMBER=true;try{CRED=JSON.parse(localStorage.getItem('mdq-lu-cred')||'null');if(!CRED){CRED=JSON.parse(sessionStorage.getItem('mdq-lu-cred')||'null');if(CRED)REMEMBER=false}}catch(e){}
let LASTNAME='';try{LASTNAME=localStorage.getItem('mdq-lu-last')||''}catch(e){}
let SKIN='modaqqeq';try{SKIN=localStorage.getItem('modaqqeq-skin')||'modaqqeq'}catch(e){}
let ST=null,BUSY=false,TAB=null;
let CART={},UW=null;
const UI={skins:false,share:false,set:false,pin:false,print:null,op:null};
const CUST={list:null,busy:false};
// الكتابة في خانات الكمية: لوحة أرقام التطبيق (زي الجرد) أو كيبورد الموبايل - بتتحفظ على الموبايل
let KPM='app';try{KPM=localStorage.getItem('mdq-lu-kp')||'app'}catch(e){}
const kpOn=()=>KPM==='app';
let KP=null; // الخانة المفتوحة على اللوحة: {q:اسم الصنف} أو {u:1} لخانة التفريغ
// حساب زي الجرد: 12×6+3 = 75
function evalExpr(s){s=enDigits(s).replace(/[٫,]/g,'.').replace(/[x*]/gi,'×').replace(/\s/g,'');if(!s)return null;let tot=0;for(const term of s.split('+')){if(!term)return null;let p=1;for(const f of term.split('×')){if(!/^(\d+\.?\d*|\.\d+)$/.test(f))return null;p*=parseFloat(f)}tot+=p}return r3(tot)}
const isExpr=s=>/[+×*x]/i.test(String(s||''));
const KPRO=()=>kpOn()?' readonly inputmode="none"':' inputmode="decimal"';
const SVG_PAL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.9 2-2 0-.6-.3-1-.6-1.4-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.1-4-7.5-9-7.5Z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="14.5" cy="7" r="1.2"/></svg>';
const SVG_SHARE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/></svg>';
const SVG_OUT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4"/><path d="M6 12h10"/></svg>';
const SVG_KEY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8.2-8.2"/><path d="m16 7 3 3"/><path d="m14 9 2 2"/></svg>';
let PRPREV='',BIOOK=null;
const SVG_KEYS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 9h.01M11 9h.01M15 9h.01M7 13h.01M11 13h.01M15 13h.01M8 16.5h8"/></svg>';
const SHARE_URL='https://ekotb55-code.github.io/modaqqeq-dashboard/loading/';
// كيو آر للينك التطبيق (مكتبة qrcode.js محفوظة جنب التطبيق، فبتشتغل من غير نت)
function qrSvg(t){try{const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount(),m=2;let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+m} ${r+m}h1v1h-1z`;return `<svg viewBox="0 0 ${n+m*2} ${n+m*2}" shape-rendering="crispEdges" role="img" aria-label="كيو آر لينك التطبيق"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#111"/></svg>`}catch(e){return ''}}
const DV={screen:'home',search:'',sheet:null,req:null,zoom:null,thanks:'load'};
const SP={sel:null,filter:'all',noteFor:null};
const AC={sys:{}};
const IMG={};

function applySkin(){if(SKIN==='modaqqeq')delete document.documentElement.dataset.skin;else document.documentElement.dataset.skin=SKIN}
const lkey=k=>'mdq-lu-'+k+'-'+(CRED?CRED.name:'');
function saveLocal(){try{localStorage.setItem(lkey('fxc'),JSON.stringify(FXC));localStorage.setItem(lkey('cart'),JSON.stringify(CART));localStorage.setItem(lkey('uw'),JSON.stringify(UW))}catch(e){}}
function loadLocal(){try{FXC=JSON.parse(localStorage.getItem(lkey('fxc'))||'{}')||{};CART=JSON.parse(localStorage.getItem(lkey('cart'))||'{}')||{};UW=JSON.parse(localStorage.getItem(lkey('uw'))||'null')}catch(e){CART={};UW=null}}

/* ===== السيرفر ===== */
const API='https://script.google.com/macros/s/AKfycbzAiM8070GNCmLGOMYDeCHdf-cCMMFFJ3GIjpzznb5znOyWwAHlYZF1eRpqpju9-RoY/exec';
async function post(action,data){
  let r;
  try{r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({auth:CRED,action,data:data||{}})})}
  catch(e){throw new Error(navigator.onLine?'السيرفر مش بيرد، جرّب تاني':'مفيش نت، جرّب لما النت يرجع')}
  let j=null;try{j=await r.json()}catch(e){throw new Error('السيرفر مش بيرد صح، جرّب تاني')}
  if(!j||!j.ok)throw new Error(j&&j.err||'حصلت مشكلة، جرّب تاني');
  return j;
}
async function call(action,data){const r=await post(action,data);if(r.state){ST=r.state;if(Array.isArray(ST.items)){const seen=new Set();ST.items=ST.items.filter(x=>x&&!seen.has(x.n)&&seen.add(x.n))}}return r}
/* ===== شاشة الانتظار: العربية ماشية على الطريق لحد ما السيرفر يرد ===== */
const BK_SVG=(()=>{try{const sv=document.querySelector('#intro .in-truck svg');return sv?sv.outerHTML.replace(/id="in(\w+)"/g,'id="bk$1"').replace(/url\(#in(\w+)\)/g,'url(#bk$1)'):''}catch(e){return ''}})();
const BK_MSG={login:'بيدخّلك',state:'بيحدّث',startDay:'بيبدأ اليوم',sendLoad:'بيبعت التحميل للدعم',sendUnload:'بيبعت التفريغ للدعم',fxOrderSave:'بيبعت الطلب للمصنع',fxOrderCancel:'بيلغي الطلب',fxLoadConfirm:'بيأكّد التحميل',moneyAdd:'بيسجّل العملية',moneyDel:'بيمسح العملية',closeShift:'بيبعت التسليم للمحاسب',photo:'بيرفع الصورة',reply:'بيبعت الرد',setPin:'بيغيّر الرقم السري',shopItemsSet:'بيحفظ الأصناف',shopItems:'بيجيب الأصناف',fxDrvReview:'بيبعت مراجعتك للدعم'};
let BKDOTS=null;
function busyOn(action){
  const b=$('#busy');if(!b)return;
  b.innerHTML=`<div class="bkcard"><div class="bkscene"><div class="bkroad"></div>${BK_SVG?`<div class="bktruck">${BK_SVG}</div>`:''}</div><p class="bkmsg">${esc(BK_MSG[action]||'لحظة واحدة')}<i></i></p><p class="bksub">ثواني ويخلص، متقفلش التطبيق</p></div>`;
  b.hidden=false;let n=0;clearInterval(BKDOTS);BKDOTS=setInterval(()=>{const i=b.querySelector('.bkmsg i');if(i)i.textContent='.'.repeat(n=(n+1)%4)},350);
}
function busyOff(){const b=$('#busy');if(!b)return;b.hidden=true;b.innerHTML='';clearInterval(BKDOTS)}
async function act(action,data,okMsg){
  if(BUSY)return false;BUSY=true;busyOn(action);
  try{await call(action,data);if(okMsg)toast(okMsg);return true}
  catch(e){toast(e.message);return false}
  finally{BUSY=false;busyOff();render()}
}
function loadImg(id){
  if(!id||IMG[id])return;IMG[id]='…';
  post('img',{id}).then(r=>{if(r.img){IMG[id]=r.img;document.querySelectorAll(`img[data-img="${id}"]`).forEach(im=>im.src=r.img)}else delete IMG[id]}).catch(()=>{delete IMG[id]});
}
function hydrateImgs(){document.querySelectorAll('img[data-img]').forEach(im=>{const id=im.dataset.img;if(IMG[id]&&IMG[id]!=='…')im.src=IMG[id];else loadImg(id)})}

/* ===== قوايم مساعدة ===== */
const ITEMS=()=>ST&&ST.items||[];
const IT=n=>ITEMS().find(x=>x.n===n)||{n,w:false,bc:''};
const unit=it=>it.u||(it.w?'كيلو':'كرتونة');
// ترتيب أي قايمة أصناف زي ترتيب أصناف المحل (ترتيب شيت الجرد)
function byItems(arr,key){const o={};ITEMS().forEach((x,i)=>{if(o[x.n]==null)o[x.n]=i});return arr.map((x,i)=>[x,i]).sort((a,b)=>((o[key(a[0])]??1e9)-(o[key(b[0])]??1e9))||a[1]-b[1]).map(a=>a[0])}
const allReqs=()=>[...(ST.reqs||[]),...(ST.older||[]),...(ST.sreqs||[])];
const reqById=id=>allReqs().find(r=>r.id===id);
const pendingNotes=()=>[...(ST.reqs||[]),...(ST.older||[])].flatMap(r=>r.notes.filter(n=>!n.reply).map(n=>({r,n})));
const tabsFor=()=>['driver'];
function badgeN(t){if(t==='driver')return pendingNotes().length;if(t==='support')return (ST.sreqs||[]).filter(r=>r.status==='sent').length;return (ST.closings||[]).filter(c=>c.status==='مستني').length}
function piecesTxt(p){return p&&p.length>1?`<small>${p.map(fmt).join(' + ')}</small>`:''}

/* ===== الرسم ===== */
function render(){
  document.body.classList.toggle('nohead',!ST||(LOCKED&&!!CRED));
  if(!ST){$('#tabs').innerHTML='';$('#view').innerHTML=loginView();drawOverlays();kpSync();navTrack();syncHist();return}
  if(LOCKED&&CRED){$('#tabs').innerHTML='';$('#view').innerHTML=lockView();hydrateImgs();drawOverlays();navTrack();syncHist();return}
  const tabs=tabsFor();if(!tabs.includes(TAB))TAB=tabs[0];
  $('#tabs').innerHTML=tabs.length>1
    ?tabs.map(t=>{const n=badgeN(t);return `<button class="tab" role="tab" aria-selected="${t===TAB}" data-act="tab" data-tab="${t}">${TABNAME[t]}${n?` <span class="badge">${fmt(n)}</span>`:''}</button>`}).join('')
    :`<span class="tab" aria-selected="true">${esc(ST.me.name)}${badgeN(tabs[0])?` <span class="badge">${fmt(badgeN(tabs[0]))}</span>`:''}</span>`;
  $('#view').innerHTML=ST.me.role==='مندوب'?driverView():`<div class="phone"><div class="card c" style="margin-top:30px"><div class="logo big">م</div><h2>أهلاً يا ${esc(ST.me.name)}</h2><p class="muted">التطبيق ده للمناديب بس.<br>طلبات التحميل والتفريغ بتظهر في <b>داش بورد الدعم</b>، وتسليم المناديب بيظهر في <b>تطبيق الورديات</b> عند المحاسب.</p></div></div>`;
  hydrateImgs();drawOverlays();kpSync();navTrack();syncHist();
}
function drawOverlays(){
  const sb=$('#skinbox');
  if(UI.set){const sk=SKINS.find(k=>k.id===SKIN);sb.innerHTML=`<div class="scrim" data-act="closeset"></div><div class="panel" role="dialog" aria-label="الإعدادات"><div class="grab"></div><div class="row between"><h3>الإعدادات</h3><button class="btn ghost" data-act="closeset">تمام</button></div>
    <div class="setsec"><b>الكتابة في خانات الكمية</b><div class="segs"><button class="seg ${kpOn()?'on':''}" data-act="kpmode" data-v="app">لوحة أرقام التطبيق</button><button class="seg ${kpOn()?'':'on'}" data-act="kpmode" data-v="phone">كيبورد الموبايل</button></div><small>${kpOn()?'لوحة كبيرة زي الجرد، فيها × و + للحساب وزرار «التالي»':'الكيبورد العادي بتاع الموبايل'}</small></div>
    <div class="setsec"><b>الطباعة</b><div class="segs"><button class="seg ${PRM==='ble'?'on':''}" data-act="prm" data-v="ble">بلوتوث مباشر</button><button class="seg ${PRM==='rawbt'?'on':''}" data-act="prm" data-v="rawbt">تطبيق RawBT</button></div><div class="segs"><button class="seg ${PRW===58?'on':''}" data-act="prw" data-v="58">ورق 58 مم</button><button class="seg ${PRW===80?'on':''}" data-act="prw" data-v="80">ورق 80 مم</button></div><small>${PRM==='rawbt'?'لو البرنتر مش بيظهر في كروم: نزّل تطبيق RawBT من جوجل بلاي ووصّل البرنتر بيه':PRNAME?'البرنتر: '+esc(PRNAME)+' • <button class="link" data-act="prforget">اختار برنتر تاني</button>':'أول ما تطبع هتختار البرنتر من قايمة البلوتوث'}</small></div>
    <div class="setsec"><b>صوت الانترو</b><div class="segs"><button class="seg ${SND?'on':''}" data-act="snd" data-v="on">🔊 شغّال</button><button class="seg ${SND?'':'on'}" data-act="snd" data-v="off">🔇 مقفول</button></div><small>صوت العربية وهي داخلة وبتفرمل وبتزمّر لما التطبيق يتفتح</small></div>
    ${CRED&&REMEMBER?`<div class="setsec"><div class="row between"><b>الدخول بالبصمة</b>${bioGet()?'<button class="btn ghost" data-act="biooff">اقفلها</button>':`<button class="btn primary" data-act="bioon" ${BIOOK===false?'disabled':''}>شغّلها</button>`}</div><small>${bioGet()?'شغالة: التطبيق بيطلب بصمتك لما يتفتح أو ترجعله بعد 5 دقايق':BIOOK===false?'الموبايل ده مفيهوش بصمة أو قفل شاشة متسجل':'التطبيق يطلب بصمتك (أو وشك) لما يتفتح'}</small></div>`:''}
    ${CRED&&ST&&ST.me&&ST.me.role==='مندوب'&&ST.shop?`<button class="setrow" data-act="set-shopitems"><span class="ic">⚙️</span><span><b>أصناف ${esc(ST.shop)}</b><small>إظهار وإخفاء الأصناف في التحميل • بباسورد</small></span><span class="go">‹</span></button>`:''}
    ${CRED&&ST&&ST.me&&ST.me.role==='مندوب'?`<button class="setrow" data-act="pinopen"><span class="ic">${SVG_KEY}</span><span><b>غيّر الرقم السري</b><small>الرقم اللي بتدخل بيه التطبيق</small></span><span class="go">‹</span></button>`:''}
    <button class="setrow" data-act="skins"><span class="ic">${SVG_PAL}</span><span><b>الثيم</b><small>${esc(sk?sk.n:'')}</small></span><span class="go">‹</span></button>
    <button class="setrow" data-act="share"><span class="ic">${SVG_SHARE}</span><span><b>شارك التطبيق</b><small>كيو آر ولينك للمندوب الجديد</small></span><span class="go">‹</span></button>
    ${CRED?`<button class="setrow danger" data-act="logout"><span class="ic">${SVG_OUT}</span><span><b>خروج</b><small>${ST&&ST.me?esc(ST.me.name):''}</small></span></button>`:''}</div>`;sb.hidden=false}
  else if(UI.pin){sb.innerHTML=`<div class="scrim" data-act="pinclose"></div><div class="panel" role="dialog" aria-label="غيّر الرقم السري"><div class="grab"></div><div class="row between"><h3>غيّر الرقم السري</h3><button class="btn ghost" data-act="pinclose">إلغاء</button></div>
    <label class="fld"><span>الرقم السري الحالي</span><input id="pin0" type="password" inputmode="numeric" autocomplete="off"></label>
    <label class="fld"><span>الرقم السري الجديد (من 4 لـ 8 أرقام)</span><input id="pin1" type="password" inputmode="numeric" autocomplete="new-password"></label>
    <label class="fld"><span>اكتب الجديد تاني</span><input id="pin2" type="password" inputmode="numeric" autocomplete="new-password"></label>
    <button class="btn primary wide" data-act="pinsave">حفظ</button></div>`;sb.hidden=false}
  else if(UI.print){const r=reqById(UI.print);sb.innerHTML=`<div class="scrim" data-act="prclose"></div><div class="panel" role="dialog" aria-label="طباعة"><div class="grab"></div><div class="row between"><h3>طباعة ${r&&r.type==='unload'?'التفريغ':'التحميل'} ${r?'رقم '+fmt(r.no):''}</h3><button class="btn ghost" data-act="prclose">تمام</button></div>
    <div id="prprev" class="prprev">${PRPREV||'<p class="muted c">بيجهز الورقة…</p>'}</div>
    ${PR.msg?`<p class="sharehint"><b>${esc(PR.msg)}</b></p>`:''}
    <div class="row end"><button class="btn ghost" data-act="prshare" ${PR.busy?'disabled':''}>شارك كصورة</button><button class="btn primary" data-act="prgo" ${PR.busy?'disabled':''}>🖨️ اطبع</button></div>
    <p class="sharehint">${PRM==='rawbt'?'الطباعة عن طريق تطبيق RawBT':PRNAME?'البرنتر: '+esc(PRNAME)+' • <button class="link" data-act="prpick">برنتر تاني</button>':'أول مرة: هتطلعلك قايمة البلوتوث، اختار البرنتر منها'}</p></div>`;sb.hidden=false;if(!PRPREV)prPreview().then(()=>{const b=$('#prprev');if(b)PRPREV=b.innerHTML})}
  else if(UI.share){sb.innerHTML=`<div class="scrim" data-act="closeshare"></div><div class="panel" role="dialog" aria-label="شارك التطبيق"><div class="grab"></div><div class="row between"><h3>شارك التطبيق</h3><button class="btn ghost" data-act="closeshare">تمام</button></div><p class="sharehint">المندوب الجديد يصوّر الكود ده بكاميرا موبايله، والتطبيق يفتح معاه على طول</p><div class="shareqr">${qrSvg(SHARE_URL)}</div><div class="sharelink">${esc(SHARE_URL)}</div><div class="row end"><button class="btn ghost" data-act="sharecopy">انسخ اللينك</button><button class="btn primary" data-act="sharesend">شارك</button></div><p class="sharehint">علشان يبقى زي التطبيق على الموبايل: افتح اللينك، ومن قايمة المتصفح اختار «إضافة إلى الشاشة الرئيسية»</p></div>`;sb.hidden=false}
  else if(UI.skins){sb.innerHTML=`<div class="scrim" data-act="closeskins"></div><div class="panel" role="dialog" aria-label="اختار الثيم"><div class="grab"></div><div class="row between"><h3>اختار الثيم</h3><button class="btn ghost" data-act="closeskins">تمام</button></div><div class="skins">${SKINS.map(k=>`<button class="skin ${k.id===SKIN?'on':''}" data-act="skinpick" data-id="${k.id}"><span class="sw">${k.c.map(x=>`<i style="background:${x}"></i>`).join('')}</span><b>${k.n}</b></button>`).join('')}</div></div>`;sb.hidden=false}
  else if(UI.op){sb.innerHTML=opPanel();sb.hidden=false}
  else{sb.hidden=true;sb.innerHTML=''}
  const z=$('#zoom');
  if(DV.zoom){z.innerHTML=`<div class="zoom" data-act="unzoom"><img alt="صورة السيستم" data-img="${DV.zoom}"></div>`;z.hidden=false;hydrateImgs()}else{z.hidden=true;z.innerHTML=''}
  if(typeof syncHist==='function')syncHist();
}

/* ===== تذكرني + الدخول بالبصمة =====
   «تذكرني» = الحساب يتحفظ على الموبايل. من غيرها بيتحفظ لحد ما التطبيق يتقفل بس.
   البصمة (WebAuthn على الموبايل نفسه): لما تتشغّل، التطبيق بيتقفل لما يتفتح أو يرجعله بعد 5 دقايق، ويفتح بالبصمة أو بالرقم السري. */
const BIO_AWAY=5*60*1000;
let LOCKED=false,LOCKPIN=false,HIDDEN_AT=0;
function credSave(){try{if(REMEMBER){localStorage.setItem('mdq-lu-cred',JSON.stringify(CRED));sessionStorage.removeItem('mdq-lu-cred')}else{sessionStorage.setItem('mdq-lu-cred',JSON.stringify(CRED));localStorage.removeItem('mdq-lu-cred')}}catch(e){}}
function credClear(){try{localStorage.removeItem('mdq-lu-cred');sessionStorage.removeItem('mdq-lu-cred')}catch(e){}}
function bioGet(){try{const b=JSON.parse(localStorage.getItem('mdq-lu-bio')||'null');return b&&CRED&&b.name===CRED.name?b:null}catch(e){return null}}
const b64u=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
async function bioCan(){try{return !!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){return false}}
async function bioEnable(){
  if(!(await bioCan())){toast('الموبايل ده مفيهوش بصمة أو قفل شاشة متسجل - فعّلهم من إعدادات الموبايل الأول');return}
  try{
    const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'مدقق • التحميل والتفريغ'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:CRED.name,displayName:CRED.name},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000}});
    localStorage.setItem('mdq-lu-bio',JSON.stringify({name:CRED.name,id:b64u(c.rawId)}));toast('اتفعّل الدخول بالبصمة ✅');drawOverlays();
  }catch(e){toast(e&&e.name==='NotAllowedError'?'اتلغى تفعيل البصمة':'مش قادرين نفعّل البصمة على الموبايل ده')}
}
let BIOBUSY=false,LOCKFAIL=false;
async function bioUnlock(){
  if(BIOBUSY)return;const b=bioGet();if(!b){LOCKED=false;render();return}
  BIOBUSY=true;
  try{
    await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:ub64(b.id)}],userVerification:'required',timeout:60000}});
    LOCKED=false;LOCKPIN=false;LOCKFAIL=false;BIOBUSY=false;render();
  }catch(e){BIOBUSY=false;LOCKFAIL=true;render()}
}
// أول ما التطبيق يتفتح (بعد الانترو) البصمة بتطلع لوحدها من غير ما يختار حاجة
function bioAuto(){if(!LOCKED||BIOBUSY||document.hidden)return;if($('#intro')){setTimeout(bioAuto,250);return}bioUnlock()}
const SVG_FP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11v4"/><path d="M8.5 7.5A5 5 0 0 1 17 11v2a12 12 0 0 1-1 5"/><path d="M7 11a5 5 0 0 1 .4-2"/><path d="M7 14.5a13 13 0 0 0 1.5 5"/><path d="M10 11.5v1.5a9 9 0 0 0 2 6"/><path d="M5 18a17 17 0 0 1-1-5v-2a8 8 0 0 1 13.5-5.8"/><path d="M20 11v1"/></svg>';
function lockView(){
  return `<div class="phone"><div class="login lock" data-act="bioopen"><div class="avatar big">${ST&&ST.me&&ST.me.photo?`<img data-img="${ST.me.photo}" alt="">`:PERSON}</div><h1>أهلاً يا ${esc(CRED.name)}</h1>
  <div class="fpbig ${LOCKFAIL?'fail':''}">${SVG_FP}</div>
  <p class="muted" style="margin:0">${LOCKFAIL?'البصمة ما اتعرفتش - المس الشاشة وجرّب تاني':'حط صباعك على البصمة'}</p>
  ${LOCKFAIL?(LOCKPIN?`<label class="fld"><span>الرقم السري</span><input id="lockpin" type="password" inputmode="numeric" autocomplete="off"></label><button class="btn wide" data-act="lockpin">دخول</button>`:`<button class="link" data-act="lockpinshow">ادخل بالرقم السري</button>`)+`<button class="link" data-act="logout">مش أنا - خروج</button>`:''}</div></div>`;
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){HIDDEN_AT=Date.now();return}
  if(CRED&&bioGet()&&!LOCKED&&HIDDEN_AT&&Date.now()-HIDDEN_AT>BIO_AWAY){LOCKED=true;LOCKPIN=false;LOCKFAIL=false;setTimeout(bioAuto,150);kpClose();UI.set=UI.share=UI.skins=UI.pin=false;UI.print=null;DV.sheet=null;render()}
});

function loginView(){
  return `<div class="phone"><div class="login"><img class="logoimg big" src="icon-192.png" alt="مدقق"><h1>أهلاً بيك</h1><p class="muted" style="margin:0">ادخل باسمك والرقم السري</p>
  <label class="fld"><span>الاسم</span><input id="lname" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(LASTNAME)}"></label>
  <label class="fld"><span>الرقم السري</span><input id="pin" type="password" inputmode="numeric" autocomplete="one-time-code"></label>
  <button class="btn primary wide" data-act="login">دخول</button></div></div>`;
}

/* ===== المندوب ===== */
function bar(title,to='home'){return `<div class="bar"><button class="back" data-act="go" data-to="${to}" aria-label="رجوع">→</button><h2>${title}</h2></div>`}
function driverView(){
  const s=DV.screen;
  if(ST.me&&ST.me.role==='مصنع')return `<div class="phone"><div class="card c" style="margin-top:20px"><div class="logo big">🏭</div><h2 style="margin:0">حساب المصنع</h2><p>حساب المصنع بيشتغل من صفحة المصنع على الكمبيوتر (شاشة التوزيع والطباعة)</p><a class="btn primary wide" href="factory/">افتح صفحة المصنع</a><button class="btn ghost wide" data-act="logout">خروج</button></div></div>`;
  const h=s==='fxorder'?dFxOrder():s==='fxoreview'?dFxOReview():s==='fxview'?dFxView():s==='fxload'?dFxLoad():s==='load'?dLoad():s==='loadreview'?dLoadReview():s==='unload'?dUnload():s==='close'?dClose():s==='money'?dMoney():s==='thanks'?dThanks():s==='shopitems'?dShopItems():s==='short'?dShort():s==='hist'?dHist():s==='hreq'&&histReq()?dHReq():s==='req'&&reqById(DV.req)?dReq():dHome();
  return `<div class="phone">${h}</div>`;
}
function dHome(){
  const d=ST.me,dy=ST.day,rs=ST.reqs||[],pn=pendingNotes();
  const loads=rs.filter(r=>r.type==='load');const un=dy&&dy.unload?rs.find(r=>r.id===dy.unload):null;
  const items=new Set(loads.flatMap(r=>r.lines.map(l=>l.n))).size;
  const mon=ST.money||[],recT=sum(mon.filter(m=>m.kind==='استلام').map(m=>m.amt)),expT=sum(mon.filter(m=>m.kind==='مصروف').map(m=>m.amt));
  const started=!!dy,closed=!!(dy&&dy.closed);
  const steps=[['بداية اليوم',started],['التحميل'+(loads.length?` ${fmt(loads.length)}`:''),loads.length>0],['التفريغ',!!un],['التسليم',closed]];
  const cur=steps.findIndex(s=>!s[1]);
  const greet=new Date().getHours()<12?'صباح الفل':'مساء الفل';
  let h=`<section class="hero"><div class="hero-top"><label class="av" title="غيّر الصورة">${d.photo?`<img data-img="${d.photo}" alt="صورة ${esc(d.name)}">`:PERSON}<input type="file" id="avfile" accept="image/*" hidden><span class="cam">+</span></label><div class="hi"><h1>${greet} يا ${esc(d.name)}</h1><p>${esc(d.truck)}${started?' • بدأ '+fmtT(dy.startT):''} • ${today()}</p></div></div>
  <div class="hsteps">${steps.map((s,i)=>`<span class="${s[1]?'done':i===cur?'cur':''}">${s[1]?'✓':fmt(i+1)} ${s[0]}</span>`).join('')}</div>
  <div class="hstats"><button type="button" data-act="go-hist"><i class="go">‹</i><small>حمّلت</small><b>${fmt(items)}</b><small>صنف</small></button><button type="button" data-act="go-hist"><i class="go">‹</i><small>التحميلات</small><b>${fmt(loads.length)}</b><small>مرة</small></button><button type="button" data-act="go-ops"><i class="go">‹</i><small>المصروفات</small><b>${fmt(expT)}</b><small>جنيه</small></button></div>
  ${started&&!closed?'':`<button class="hcta" data-act="startday">${closed?'ابدأ وردية جديدة':'ابدأ اليوم'}<i>←</i></button>`}</section>`;
  if(pn.length)h+=`<button class="alert" data-act="openreq" data-id="${pn[0].r.id}"><i>!</i>الدعم سايبلك ${fmt(pn.length)} ملاحظة محتاجة رد</button>`;
  const list=[...rs].reverse();
  const reqsH=`<div class="sech"><h3>متابعة طلباتك مع الدعم</h3><button class="seclink" data-act="go-hist">السجل كله ‹</button></div><div class="reqs">${list.length?list.map(r=>`<button class="rq" data-act="openreq" data-id="${r.id}"><span class="tchip ${r.type}">${r.type==='load'?'تحميل':'تفريغ'}</span><span><b>طلب ${fmt(r.no)}</b>${r.notes.some(n=>!n.reply)?' <span class="pill warn">ملاحظة</span>':''}${rvNeed(r)?' <span class="pill warn">راجعه</span>':''}<small>${fmtT(r.t)} • ${fmt(r.lines.length)} صنف</small></span><span class="pill st-${r.status}">${ST_LBL[r.type][r.status]}</span></button>`).join(''):'<p class="muted">لسه مفيش طلبات</p>'}</div>`;
  if(fxOn())h+=fxCard();
  h+=reqsH;
  if(closed)h+=`<div class="done-banner">اليوم اتقفل، والتسليم وصل للمحاسب</div>`;
  else if(started){
    const nxt=!loads.length?'load':!un?'unload':'close';
    const tl=(key,cls,act,ic,b,s,why)=>{const on=key===nxt&&!why;return `<button class="pop ${cls} ${why?'off':''} ${on?'next':''}" data-act="${why?'why':act}" data-why="${why||''}">${on?'<span class="turn">دورك دلوقتي</span>':''}<span class="ic">${ICON[ic]}</span><span class="plus">+</span><b>${b}</b><small>${s}</small></button>`};
    h+=`<div class="tiles">
      ${fxOn()?tl('load','lime','fx-load','load','تحميل',loads.length?`${fmt(loads.length)} تحميلة النهارده`:'من طلب المصنع',un?'التفريغ اتعمل خلاص، مينفعش تحميل تاني النهارده':fxWhy()):tl('load','lime','newload','load','تحميل',loads.length?`${fmt(loads.length)} تحميلة النهارده`:'بالباركود أو من القائمة',un?'التفريغ اتعمل خلاص، مينفعش تحميل تاني النهارده':'')}
      ${tl('unload','orange','go-unload','unload','تفريغ',un?'اتبعت للدعم':'آخر اليوم، مرة واحدة',!loads.length?'لازم تحمّل الأول':un?'التفريغ اتبعت للدعم':'')}
    </div>`;
    h+=opsTiles();
    h+=`<div class="tiles">
      ${tl('close','ink wide2','go-close','hand','تسليم','آخر اليوم بعد التفريغ',!un?'التسليم بيكون بعد التفريغ':'')}
    </div>`;
    h+=opsList();
  }
  h+=`<div class="mine2"><button class="rq" data-act="go-short"><span class="tchip mi">⚖️</span><span><b>العجز والزيادة</b><small>نتيجة مراجعة تسليمك</small></span></button><button class="rq" data-act="go-hist"><span class="tchip mi">🗂️</span><span><b>السجل</b><small>تحميلاتك وتفريغاتك</small></span></button></div>`;
  return h;
}
function itemRows(q,store,exclude,fx){
  const nq=norm(enDigits(q).trim());
  const list=ITEMS().filter(it=>!(exclude&&exclude.includes(it.n))&&(!nq||norm(it.n).includes(nq)||(it.bc&&it.bc.includes(nq))));
  if(!ITEMS().length)return '<p class="muted c" style="padding:16px">مفيش أصناف في شيت «الأصناف»</p>';
  if(!list.length)return '<p class="muted c" style="padding:16px">مفيش صنف بالاسم ده</p>';
  return list.map(it=>{const has=store[it.n],v=has?has.qty:'';return `<div class="irow ${has?'in':''}"><span class="nm">${esc(it.n)}${it.c?`<small>${esc(it.c)}</small>`:''}</span><span class="un">${esc(fx?(it.u||'قطعة'):unit(it))}</span>${it.w&&!fx?`<button class="pcsb" data-act="pick" data-id="${esc(it.n)}" title="اجمع القطع بالوزن">قطع</button>`:''}<input class="qin"${KPRO()} enterkeyhint="next" autocomplete="off" data-qn="${esc(it.n)}" value="${v}" placeholder="0" aria-label="كمية ${esc(it.n)}"></div>`}).join('');
}
function dLoad(){
  const n=(ST.reqs||[]).filter(r=>r.type==='load').length+1,cnt=Object.keys(CART).length;
  return `${bar('تحميل رقم '+fmt(n))}
  <div class="tools"><button class="btn scan" data-act="scan">صوّر الباركود</button><input id="lsearch" class="search" placeholder="دوّر على صنف أو باركود…" value="${esc(DV.search)}"></div>
  <div id="list" class="ilist">${itemRows(DV.search,CART)}</div>
  <p class="hint" style="margin:0">اكتب الكمية قدام كل صنف على طول، والخانة الفاضية مش بتتحسب</p>
  <div class="foot"><span id="footcnt">${cnt?fmt(cnt)+' صنف في التحميل':'لسه مفيش أصناف'}</span><button class="btn primary" id="footbtn" data-act="go" data-to="loadreview" ${cnt?'':'disabled'}>مراجعة وإرسال</button></div>`;
}
function dLoadReview(){
  const e=byItems(Object.entries(CART),x=>x[0]);
  if(!e.length)return dLoad();
  return `${bar('مراجعة التحميل','load')}
  <p class="muted" style="margin:0">دوس على أي صنف لو عايز تعدّله</p>
  <div class="tblw"><table><thead><tr><th>الصنف</th><th>الكمية</th></tr></thead><tbody>${e.map(([n,v])=>`<tr class="edit" data-act="pick-edit" data-id="${esc(n)}"><td>${esc(n)}${piecesTxt(v.pieces)}</td><td class="n"><b>${fmt(v.qty)}</b> ${unit(IT(n))}</td></tr>`).join('')}</tbody></table></div>
  <button class="btn primary wide hero" data-act="sendload">تم التحميل</button>`;
}
/* ===== التحميل بطلب من المصنع (المحلات اللي «طريقة التحميل» بتاعتها «بطلب من المصنع») =====
   بالليل: المندوب يطلب ← المصنع يوزّع المتاح ← الصبح المندوب يأكد كل صنف (✓ أو يكتب اللي حمّله) */
let FXC={},FXL={k:'',v:{}};
const fxOn=()=>!!(ST&&ST.fx&&ST.fx.mode==='factory');
const fxO=()=>ST&&ST.fx&&ST.fx.order||null;
function fxWhy(){const o=fxO(),dy=ST.day;if(!dy||dy.closed)return 'ابدأ اليوم الأول';if(dy.unload&&(ST.reqs||[]).some(r=>r.id===dy.unload))return 'التفريغ اتعمل خلاص، مينفعش تحميل تاني النهارده';if(!o)return 'مفيش طلب من المصنع - اطلب الأول من كارت «طلب المصنع»';if(o.status==='طلب'||o.status==='بيتوزع')return 'المصنع لسه ما وزّعش نصيبك';if(o.status==='مستني المصنع')return 'التحميل مستني رد المصنع على الفرق';return ''}
const fxU=n=>{const it=IT(n);return it.u||'قطعة'};
const FX_LBL={'طلب':'وصل للمصنع','بيتوزع':'المصنع بيوزّع','اتوزع':'نصيبك جاهز','إعادة عد':'اعد العد','مستني المصنع':'مستني رد المصنع'};
const FX_CLS={'طلب':'warn','بيتوزع':'warn','اتوزع':'ok','إعادة عد':'bad','مستني المصنع':'warn'};
const fxSum=(L,k)=>L.reduce((a,l)=>a+(+l[k]||0),0);
function fxCard(){
  const o=fxO(),dy=ST.day,ready=!!(dy&&!dy.closed);
  let h=`<section class="fxcard"><div class="fxh"><span class="fxic">🏭</span><b>طلب المصنع</b>${o?`<span class="pill ${FX_CLS[o.status]||'warn'}">${FX_LBL[o.status]||esc(o.status)}</span>`:''}</div>`;
  if(!o)h+=`<p>اطلب الأصناف اللي محتاجها، والمصنع يجهّزلك نصيبك. تقدر تعدّل الطلب لحد ما المصنع يبدأ يوزّع</p><button class="btn primary wide" data-act="fx-new">اطلب من المصنع</button>`;
  else{
    const L=o.lines||[];
    if(o.status==='طلب')h+=`<p>طلبت ${fmt(L.length)} صنف (${fmt(fxSum(L,'req'))} قطعة) • آخر تعديل ${fmtT(o.t)}<br><small>تقدر تعدّله لحد ما المصنع يبدأ يوزّع</small></p><div class="fxbtns"><button class="btn primary" data-act="fx-new">عدّل الطلب</button><button class="btn ghost" data-act="fx-view">شوف الطلب</button><button class="btn danger" data-act="fx-cancel">${UI.fxcx?'متأكد؟ دوس تاني':'الغي الطلب'}</button></div>`;
    else if(o.status==='بيتوزع')h+=`<p>المصنع بدأ يوزّع والطلب اتقفل، وهيوصلك نصيبك أول ما يخلص</p><button class="btn ghost wide" data-act="fx-view">شوف طلبك</button>`;
    else if(o.status==='اتوزع'||o.status==='إعادة عد'){
      const short=L.filter(l=>(+l.alloc||0)<(+l.req||0)).length;
      h+=`<p>طلبت ${fmt(fxSum(L,'req'))} قطعة ونصيبك <b>${fmt(fxSum(L,'alloc'))}</b> قطعة${short?` • ${fmt(short)} صنف أقل من طلبك`:''}</p>`;
      if(o.status==='إعادة عد')h+=`<div class="warn">المصنع طالب تعيد عدّ اللي حمّلته${o.note?`: «${esc(o.note)}»`:''}</div>`;
      h+=ready?`<button class="btn primary wide" data-act="fx-load">${o.status==='إعادة عد'?'اعد العد وأكّد':'ابدأ التحميل وأكّد كل صنف'}</button>`:`<button class="btn ghost wide" data-act="fx-view">شوف نصيبك</button><p class="hint" style="margin:0">ابدأ اليوم الأول علشان تأكّد التحميل</p>`;
    }
    else if(o.status==='مستني المصنع'){const d=L.filter(l=>(+l.loaded||0)!==(+l.alloc||0)).length;h+=`<p>فيه فرق في ${fmt(d)} صنف بين اللي حمّلته ونصيبك، والمصنع بيراجعه دلوقتي</p><button class="btn ghost wide" data-act="fx-view">شوف التفاصيل</button>`}
  }
  return h+'</section>';
}
function dFxOrder(){
  const o=fxO(),cnt=Object.keys(FXC).length;
  return `${bar(o?'تعديل طلب المصنع':'طلب من المصنع')}
  <div class="tools"><input id="fsearch" class="search" placeholder="دوّر على صنف أو باركود…" value="${esc(DV.search)}"></div>
  <div id="list" class="ilist">${itemRows(DV.search,FXC,null,true)}</div>
  <p class="hint" style="margin:0">اكتب عدد القطع قدام كل صنف محتاجه (أرقام صحيحة بس)</p>
  <div class="foot"><span id="footcnt">${cnt?fmt(cnt)+' صنف في الطلب':'لسه مفيش أصناف'}</span><button class="btn primary" id="footbtn" data-act="go" data-to="fxoreview" ${cnt?'':'disabled'}>مراجعة</button></div>`;
}
function dFxOReview(){
  const e=byItems(Object.entries(FXC),x=>x[0]);if(!e.length)return dFxOrder();
  const bad=e.filter(([n,v])=>Math.round(v.qty)!==v.qty).map(([n])=>n);
  return `${bar('مراجعة طلب المصنع','fxorder')}
  <div class="tblw"><table><thead><tr><th>الصنف</th><th>العدد</th></tr></thead><tbody>${e.map(([n,v])=>`<tr><td>${esc(n)}</td><td class="n"><b>${fmt(v.qty)}</b> ${esc(fxU(n))}${bad.includes(n)?' <span class="pill bad">فيه كسر</span>':''}</td></tr>`).join('')}</tbody></table></div>
  <p class="muted" style="margin:0">الإجمالي ${fmt(e.reduce((a,[,v])=>a+v.qty,0))} قطعة</p>
  <button class="btn primary wide hero" data-act="fx-send">${fxO()?'احفظ التعديل':'ابعت الطلب للمصنع'}</button>`;
}
function dFxView(){
  const o=fxO();if(!o)return dHome();
  const L=byItems(o.lines||[],l=>l.n),al=['بيتوزع','طلب'].indexOf(o.status)<0,ld=o.status==='مستني المصنع';
  return `${bar('طلب المصنع')}
  <div class="card"><div class="fxh"><b>${fmtD(o.date)} • ${fmtT(o.t)}</b><span class="pill ${FX_CLS[o.status]||'warn'}">${FX_LBL[o.status]||esc(o.status)}</span></div>${o.note&&o.status!=='طلب'?`<div class="warn">ملاحظة المصنع: ${esc(o.note)}</div>`:''}</div>
  <div class="tblw"><table><thead><tr><th>الصنف</th><th>طلبت</th>${al?'<th>نصيبك</th>':''}${ld?'<th>حمّلت</th>':''}</tr></thead><tbody>${L.map(l=>{const a=+l.alloc||0,dd=ld&&(+l.loaded||0)!==a;return `<tr class="${dd?'fxdif':''}"><td>${esc(l.n)}</td><td class="n">${fmt(l.req)}</td>${al?`<td class="n"><b>${fmt(a)}</b></td>`:''}${ld?`<td class="n"><b>${fmt(l.loaded)}</b></td>`:''}</tr>`}).join('')}</tbody></table></div>`;
}
function fxLInit(o){const k=o.id+':'+o.round;if(FXL.k!==k)FXL={k,v:{}}}
function fxLRow(l,recount){
  const a=+l.alloc||0;
  if(!a)return `<div class="irow fxz"><span class="nm">${esc(l.n)}<small>طلبت ${fmt(l.req)} • مفيش نصيب النهارده</small></span></div>`;
  const v=FXL.v[l.n],has=v!=null,dif=has&&v!==a;
  return `<div class="irow fxr ${has?(dif?'dif':'in'):''}"><span class="nm">${esc(l.n)}<small>طلبت ${fmt(l.req)} • نصيبك <b>${fmt(a)}</b> ${esc(l.u||'قطعة')}${recount&&l.loaded!=null&&+l.loaded!==a?` • <b style="color:var(--orange)">كنت كاتب ${fmt(l.loaded)}</b>`:''}</small></span><button type="button" class="fxok" data-act="fx-ok" data-id="${esc(l.n)}" aria-label="حمّلت ${fmt(a)} زي النصيب">✓</button><input class="qin"${KPRO()} enterkeyhint="next" autocomplete="off" data-qn="${esc(l.n)}" value="${has?v:''}" placeholder="${a}" aria-label="اللي حمّلته من ${esc(l.n)}"></div>`;
}
function fxLCount(){const o=fxO();const L=(o&&o.lines||[]).filter(l=>+l.alloc>0);return {all:L.length,done:L.filter(l=>FXL.v[l.n]!=null).length,dif:L.filter(l=>FXL.v[l.n]!=null&&FXL.v[l.n]!==+l.alloc).length}}
function fxLFootTxt(){const k=fxLCount();return `أكّدت ${fmt(k.done)} من ${fmt(k.all)}${k.dif?` • فرق في ${fmt(k.dif)}`:''}`}
function dFxLoad(){
  const o=fxO();if(!o||['اتوزع','إعادة عد'].indexOf(o.status)<0)return dFxView();
  fxLInit(o);const rc=o.status==='إعادة عد',k=fxLCount();
  return `${bar(rc?'إعادة عدّ طلب المصنع':'تحميل طلب المصنع')}
  ${rc?`<div class="warn">المصنع طالب تعيد العد${o.note?`: «${esc(o.note)}»`:''}. عدّ تاني واكتب اللي حمّلته فعلاً</div>`:''}
  <p class="hint" style="margin:0">دوس ✓ لو حمّلت نصيبك بالظبط، ولو حمّلت رقم تاني اكتبه في الخانة</p>
  <button class="btn lime wide" data-act="fx-okall">✓ كله زي النصيب</button>
  <div id="list" class="ilist">${byItems(o.lines||[],l=>l.n).map(l=>fxLRow(l,rc)).join('')}</div>
  <div class="foot"><span id="footcnt">${fxLFootTxt()}</span><button class="btn primary" id="footbtn" data-act="fx-confirm" ${k.done===k.all&&k.all?'':'disabled'}>تأكيد التحميل</button></div>`;
}
function fxLApply(t){
  const n=t.dataset.qn,raw=String(t.value||'').trim(),v=raw===''?null:evalExpr(raw);
  if(v==null)delete FXL.v[n];else FXL.v[n]=v;
  const o=fxO(),l=o&&(o.lines||[]).find(x=>x.n===n),row=t.closest('.irow');
  if(row&&l){row.classList.toggle('in',v!=null&&v===+l.alloc);row.classList.toggle('dif',v!=null&&v!==+l.alloc)}
  const k=fxLCount(),fc=$('#footcnt'),fb=$('#footbtn');
  if(fc)fc.textContent=fxLFootTxt();if(fb)fb.disabled=!(k.done===k.all&&k.all);
}
function loadedTotals(){const t={};(ST.reqs||[]).filter(r=>r.type==='load').forEach(r=>r.lines.forEach(l=>{t[l.n]=r3((t[l.n]||0)+(+l.qty||0))}));return t}
function dUnload(){
  const u=UW;
  if(u.phase==='walk'){
    const n=u.list[u.i],it=IT(n),ld=u.loaded[n],v=u.ret[n];
    return `${bar('التفريغ')}<div class="prog"><div style="width:${u.i/u.list.length*100}%"></div></div>
    <p class="muted c" style="margin:0">الصنف ${fmt(u.i+1)} من ${fmt(u.list.length)} من اللي حمّلته النهارده</p>
    <div class="ucard"><div class="unm">${esc(n)}</div><div class="uld">حمّلت <b>${fmt(ld)}</b> ${unit(it)}</div>
    <label class="fld big"><span>رجعت بكام؟</span><input id="uret"${KPRO()} value="${v??''}" placeholder="اكتب الكمية" autocomplete="off"></label>
    <div class="quick"><button class="chip" data-act="uq" data-v="0">رجع صفر</button><button class="chip" data-act="uq" data-v="all">رجع زي ما هو</button></div>
    <div id="uwarn" class="warn" hidden></div></div>
    <div class="row between"><button class="btn ghost" data-act="uprev" ${u.i?'':'disabled'}>السابق</button><button class="btn orange" data-act="unext">${u.i===u.list.length-1?'خلصت':'التالي'}</button></div>
    <div class="dots">${u.list.map((x,i)=>`<button class="dot ${u.ret[x]!=null?'ok':''} ${i===u.i?'cur':''}" data-act="ujump" data-i="${i}" aria-label="${esc(x)}"></button>`).join('')}</div>`;
  }
  if(u.phase==='ask'){
    return `${bar('التفريغ')}<div class="card ask"><div class="logo big">؟</div><p>خلصت الأصناف اللي حمّلتها.<br>في أصناف رجعت بيها غير اللي حمّلتها؟</p>
    <div class="row" style="justify-content:center"><button class="btn orange" data-act="uask" data-v="yes">أيوه، في</button><button class="btn" data-act="uask" data-v="no">لأ، مفيش</button></div>
    <button class="link" data-act="ujump" data-i="${u.list.length-1}">ارجع للأصناف</button></div>`;
  }
  if(u.phase==='extra'){
    const cnt=Object.keys(u.extra).length;
    return `${bar('أصناف رجعت زيادة')}<p class="muted" style="margin:0">القائمة دي فيها كل الأصناف ما عدا اللي حمّلتها</p>
    <div class="tools"><button class="btn scan" data-act="scan">صوّر الباركود</button><input id="xsearch" class="search" placeholder="دوّر على صنف…" value="${esc(u.search)}"></div>
    <div id="list" class="ilist mode-extra">${itemRows(u.search,u.extra,u.list)}</div>
    <div class="foot"><span id="footcnt">${cnt?fmt(cnt)+' صنف زيادة':'اكتب كمية الصنف اللي رجع'}</span><button class="btn orange" data-act="uphase" data-v="review">خلصت</button></div>`;
  }
  const rows=u.list.map(n=>`<tr><td>${esc(n)}</td><td class="n">${fmt(u.loaded[n])}</td><td class="n">${fmt(u.ret[n])}</td></tr>`).join('')+
    Object.entries(u.extra).map(([n,v])=>`<tr class="extra"><td>${esc(n)}<small>رجع زيادة</small></td><td class="n">—</td><td class="n">${fmt(v.qty)}</td></tr>`).join('');
  return `${bar('مراجعة التفريغ')}<div class="tblw"><table><thead><tr><th>الصنف</th><th>حمّل</th><th>رجع</th></tr></thead><tbody>${rows}</tbody></table></div>
  <div class="row"><button class="btn ghost" data-act="ujump" data-i="0">تعديل</button><button class="btn" data-act="uphase" data-v="extra">أصناف زيادة</button></div>
  <button class="btn orange wide hero" data-act="sendunload">تم التفريغ</button>`;
}
function confirmDel(){try{return confirm('تمسح العملية دي؟')}catch(e){return true}}
function moneyList(kind){
  const L=(ST.money||[]).filter(m=>m.kind===kind);
  return L.length?`<ul class="exl">${L.map(e=>`<li><span>${esc(e.type)}${e.note?` <small>${esc(e.note)}</small>`:''}</span><b>${money(e.amt)}</b><button class="x" data-act="mdel" data-id="${e.id}" aria-label="امسح">×</button></li>`).join('')}</ul>`:`<p class="muted" style="margin:0">${kind==='استلام'?'مستلمتش حاجة لسه':'مفيش مصروفات لسه'}</p>`;
}
function dMoney(){
  const mon=ST.money||[],tot=sum(mon.filter(m=>m.kind==='مصروف').map(m=>m.amt)),rt=sum(mon.filter(m=>m.kind==='استلام').map(m=>m.amt));
  return `${bar('المصروفات والاستلام')}
  <p class="muted" style="margin:0">اكتب أول بأول طول اليوم، وكله بيتحفظ في الشيت</p>
  <section class="card"><h3>الاستلام</h3>${moneyList('استلام')}
    <div class="exadd"><select id="rtype" aria-label="نوع الاستلام">${RECT.map(t=>`<option>${t}</option>`).join('')}</select><input id="ramt" inputmode="decimal" placeholder="المبلغ" aria-label="المبلغ"><input id="rnote" placeholder="من مين؟ (اختياري)" aria-label="ملاحظة" style="grid-column:1/-1"><button class="btn" data-act="recadd">أضف استلام</button></div>
    <div class="sumline recl"><span>إجمالي الاستلام</span><b>${money(rt)}</b></div></section>
  <section class="card"><h3>المصروفات</h3>${moneyList('مصروف')}
    <div class="exadd"><select id="etype" aria-label="نوع المصروف">${EXP.map(t=>`<option>${t}</option>`).join('')}</select><input id="eamt" inputmode="decimal" placeholder="المبلغ" aria-label="المبلغ"><input id="enote" placeholder="ملاحظة (اختياري)" aria-label="ملاحظة" style="grid-column:1/-1"><button class="btn" data-act="exadd">أضف المصروف</button></div>
    <div class="sumline"><span>إجمالي المصروفات</span><b>${money(tot)}</b></div></section>
  <button class="btn primary wide hero" data-act="go" data-to="home">تمام، ارجع للرئيسية</button>`;
}
function siCounts(){const L=DV.si.list;return {shown:L.filter(x=>x.show).length,all:L.length}}
function siFiltered(){const q=norm(enDigits(DV.si.q||'').trim());return DV.si.list.map((x,i)=>Object.assign({i},x)).filter(x=>(!q||norm(x.n).includes(q)||norm(x.c||'').includes(q)||(x.bc&&x.bc.includes(q)))&&(DV.si.f==='all'||(DV.si.f==='on'?x.show:!x.show)))}
function siRows(){
  const L=siFiltered();if(!L.length)return '<p class="muted c" style="padding:16px">مفيش أصناف هنا</p>';
  let h='',cat=null;
  L.forEach(x=>{if((x.c||'')!==cat){cat=x.c||'';h+=`<div class="sicat">${esc(cat||'من غير تصنيف')}</div>`}
    h+=`<label class="sirow${x.show?' on':''}"><span class="nm">${esc(x.n)}<small>${esc(x.u||'')}${x.bc?' • '+esc(x.bc):''}</small></span><input type="checkbox" class="sw" data-si="${x.i}" ${x.show?'checked':''} aria-label="يظهر ${esc(x.n)}"></label>`});
  return h;
}
function siHead(){const k=siCounts();return `ظاهر <b>${fmt(k.shown)}</b> من ${fmt(k.all)} صنف${DV.si.dirty?' • <span style="color:var(--orange)">فيه تعديلات مش محفوظة</span>':''}`}
function dShopItems(){
  const si=DV.si||(DV.si={pw:'',list:null,q:'',f:'all',dirty:false});
  if(!si.list)return `${bar('أصناف '+esc(ST.shop))}<section class="card"><p style="margin:0">الصفحة دي بتحدد الأصناف اللي بتظهر في التحميل لكل مناديب <b>${esc(ST.shop)}</b>. محتاجة باسورد الأصناف.</p>
    <label class="fld"><span>باسورد الأصناف</span><input id="sipw" type="password" inputmode="numeric" autocomplete="one-time-code"></label>
    <button class="btn primary wide" data-act="si-open">افتح الأصناف</button></section>`;
  return `${bar('أصناف '+esc(ST.shop))}<div class="card" style="gap:10px"><div id="sihead">${siHead()}</div>
    <input id="siq" class="search" placeholder="دوّر على صنف أو تصنيف…" value="${esc(si.q)}">
    <div class="quick">${[['all','الكل'],['on','الظاهر'],['off','المخفي']].map(([k,l])=>`<button class="chip${si.f===k?' on':''}" data-act="si-f" data-v="${k}">${l}</button>`).join('')}<span style="flex:1"></span><button class="chip" data-act="si-all" data-v="1">اظهر اللي قدامك</button><button class="chip" data-act="si-all" data-v="0">اخفي اللي قدامك</button></div></div>
    <div id="silist" class="ilist">${siRows()}</div>
    <div class="foot"><span>بيتطبق على كل مناديب المحل</span><button class="btn primary" data-act="si-save">حفظ</button></div>`;
}
function lastLoad(){const l=(ST.reqs||[]).filter(r=>r.type==='load');return l.length?l.reduce((a,b)=>(+b.no>+a.no?b:a)):null}
function dThanks(){
  const L=DV.thanks!=='unload';
  return `<div class="card ask thx ${L?'l':'u'}"><div class="logo big">✓</div><h1>شكراً يا ${esc(ST.me.name)}</h1><p>${L?'التحميل وصل للدعم، وصورة السيستم هتوصلك أول ما تترفع':'التفريغ وصل للدعم'}</p>${L&&lastLoad()?`<button class="btn wide prbtn" data-act="print" data-id="${lastLoad().id}">🖨️ اطبع التحميل</button>`:''}<button class="btn primary wide" data-act="go" data-to="home">تمام</button></div>`;
}
/* ===== العمليات زي الكاشير: مصروف / إيراد / تحويل محفظة ===== */
const OPK={'مصروف':{cls:'orange',ic:'out',t:'مصروف',types:()=>EXP},'استلام':{cls:'lime',ic:'in',t:'إيراد',types:()=>RECT},'تحويل':{cls:'purple',ic:'phone',t:'تحويل محفظة',types:()=>(ST.wallets||[]).map(w=>w.l)}};

/* شارة لكل محفظة (لون وأيقونة واسم) - بتظهر في اختيار المحفظة وفي عمليات النهارده والملخص */
const WIC={
  bolt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10 6h4"/><circle cx="12" cy="13" r="3"/></svg>',
  bank:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 12 4l9 6"/><path d="M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/></svg>'
};
const WBRANDS=[
  {re:/انستا|إنستا|insta/i,c:'#6A2C91',ic:'bolt'},
  {re:/فودافون|vodafone/i,c:'#E60000',ic:'phone'},
  {re:/اتصالات|etisalat/i,c:'#0FA14B',ic:'phone'},
  {re:/اورنج|أورنج|اورانج|orange/i,c:'#FF7900',ic:'phone'},
  {re:/وي باي|we ?pay/i,c:'#4B2A85',ic:'phone'},
  {re:/بنك|bank/i,c:'#1F4E8C',ic:'bank'}
];
function wBrand(l){return WBRANDS.find(b=>b.re.test(String(l||'')))||{c:'#5E6B7D',ic:'phone'}}
function wBadge(l,big){const b=wBrand(l);return `<span class="wb${big?' big':''}" style="background:${b.c}">${WIC[b.ic]}</span>`}
function walletName(k){const w=(ST.wallets||[]).find(x=>x.k===k);return w?w.l:k}
function opTotals(){
  const mon=ST.money||[],wal={};
  mon.filter(m=>m.kind==='تحويل').forEach(m=>{const k=m.wallet||m.type;(wal[k]=wal[k]||{l:m.type||walletName(k),amt:0,n:0});wal[k].amt=r3(wal[k].amt+m.amt);wal[k].n++});
  return {rec:sum(mon.filter(m=>m.kind==='استلام').map(m=>m.amt)),exp:sum(mon.filter(m=>m.kind==='مصروف').map(m=>m.amt)),tr:sum(mon.filter(m=>m.kind==='تحويل').map(m=>m.amt)),wal:Object.values(wal)};
}
function opsTiles(){
  const mon=ST.money||[],k=opTotals(),hasW=(ST.wallets||[]).length>0;
  const cnt=kind=>mon.filter(m=>m.kind===kind).length;
  const op=(kind,sub)=>`<button class="pop opt ${OPK[kind].cls}" data-act="op-open" data-k="${kind}"><span class="ic">${ICON[OPK[kind].ic]}</span><span class="plus">+</span><b>${OPK[kind].t}</b><small>${sub}</small></button>`;
  let h=`<div class="ops ${hasW?'three':''}">
    ${op('مصروف',cnt('مصروف')?`صرفت ${money(k.exp)}`:'لسه مفيش النهارده')}
    ${op('استلام',cnt('استلام')?`استلمت ${money(k.rec)}`:'عهدة، فكة، تحصيل')}
    ${hasW?op('تحويل',cnt('تحويل')?`${fmt(cnt('تحويل'))} تحويل • ${money(k.tr)}`:'من عميل، بالصورة'):''}
  </div>`;
  return h;
}
function opsList(){
  const mon=ST.money||[],k=opTotals();
  let h='';
  const list=[...mon].sort((a,b)=>String(b.t).localeCompare(String(a.t)));
  h+=`<section class="card" id="opsl"><h3>عمليات النهارده</h3>${list.length?`<ul class="opl">${list.map(m=>`<li>${m.kind==='تحويل'?wBadge(m.type,true):`<span class="oc ${OPK[m.kind]?OPK[m.kind].cls:''}">${ICON[OPK[m.kind]?OPK[m.kind].ic:'wallet']}</span>`}<span class="ot"><b>${esc(m.kind==='تحويل'?m.type:m.type)}</b><small>${OPK[m.kind]?OPK[m.kind].t:esc(m.kind)} • ${fmtT(m.t)}${m.note?' • '+esc(m.note):''}</small></span>${m.img?`<img class="othumb" data-img="${m.img}" data-act="zoomshot" data-id="${m.img}" alt="الصورة">`:''}<b class="oa ${m.kind==='مصروف'?'neg':''}">${m.kind==='مصروف'?'-':'+'}${money(m.amt)}</b><button class="x" data-act="mdel" data-id="${m.id}" aria-label="امسح العملية">×</button></li>`).join('')}</ul>`:'<p class="muted" style="margin:0">لسه مسجلتش أي عملية</p>'}</section>`;
  h+=`<section class="card"><h3>ملخص النهارده</h3><div class="bals"><div class="bal lime"><small>الإيرادات</small><b>${money(k.rec)}</b></div><div class="bal orange"><small>المصروفات</small><b>${money(k.exp)}</b></div>${k.wal.map(w=>`<div class="bal purple" style="background:${wBrand(w.l).c};color:#fff"><small>${wBadge(w.l)}${esc(w.l)}</small><b>${money(w.amt)}</b><small>${fmt(w.n)} تحويل</small></div>`).join('')}</div></section>`;
  return h;
}
// أسماء العملاء: كل اسم اتكتب في «تحويل محفظة» من سواقين نفس الفرع بيظهر كاقتراح
function custLoad(){
  if(CUST.list||CUST.busy)return;CUST.busy=true;
  post('customers',{}).then(r=>{CUST.list=r.list||[];const b=$('#opsug');if(b&&UI.op)b.innerHTML=custSug(UI.op.note)}).catch(()=>{}).finally(()=>{CUST.busy=false});
}
function custSug(q){
  const L=CUST.list||[],nq=norm(String(q||'').trim());
  if(!nq)return '';
  const hits=L.filter(n=>norm(n).includes(nq)&&norm(n)!==nq).slice(0,6);
  return hits.map(n=>`<button class="chip" data-act="op-cust" data-v="${esc(n)}">${esc(n)}</button>`).join('');
}
function custRemember(n){n=String(n||'').replace(/\s+/g,' ').trim();if(!n||!CUST.list)return;if(!CUST.list.some(x=>norm(x)===norm(n)))CUST.list.unshift(n)}
function opPanel(){
  const o=UI.op,K=OPK[o.kind],types=K.types(),isT=o.kind==='تحويل';
  return `<div class="scrim" data-act="op-close"></div><div class="panel" role="dialog" aria-label="${K.t}"><div class="grab"></div><div class="row between"><h3>${K.t}</h3><button class="btn ghost" data-act="op-close">إلغاء</button></div>
    <div class="fld"><span>${isT?'المحفظة':'النوع'}</span><div class="quick start">${types.map(t=>`<button class="chip${isT?' wchip':''}${o.type===t?' on':''}" data-act="op-type" data-v="${esc(t)}">${isT?wBadge(t):''}${esc(t)}</button>`).join('')}</div></div>
    <label class="fld big"><span>المبلغ</span><input id="opamt" inputmode="decimal" placeholder="0" value="${esc(o.amt)}"></label>
    <label class="fld"><span>${isT?'اسم العميل (اختياري)':o.kind==='استلام'?'من مين؟ (اختياري)':'ملاحظة (اختياري)'}</span><input id="opnote" value="${esc(o.note)}" autocomplete="off"${isT?' placeholder="اكتب أول حرفين وهتطلعلك الأسماء"':''}></label>
    ${isT?`<div id="opsug" class="quick start">${custSug(o.note)}</div>`:''}
    <div class="fld"><span>${isT?'صورة التحويل (لازم)':'صورة الإيصال (اختياري)'}</span>
      ${o.img?`<div class="opimg"><img src="${o.img}" alt="الصورة"><button class="btn ghost" data-act="op-noimg">شيل الصورة</button></div>`:`<label class="btn wide opcam"><input type="file" id="opfile" accept="image/*" capture="environment" hidden>📷 ${isT?'صوّر التحويل':'صوّر الإيصال'}</label><label class="oppick"><input type="file" id="opfile2" accept="image/*" hidden>${isT?'أو اختار سكرين شوت من الموبايل':'أو اختار صورة من الموبايل'}</label>`}</div>
    <button class="btn primary wide" data-act="op-save">حفظ</button></div>`;
}
function dClose(){
  const k=opTotals();
  return `${bar('تسليم الوردية')}
  <section class="card">
    <dl style="grid-template-columns:1fr 1fr"><div><dt>استلمت</dt><dd>${money(k.rec)}</dd></div><div><dt>صرفت</dt><dd>${money(k.exp)}</dd></div>
    ${k.wal.map(w=>`<div><dt>${esc(w.l)}</dt><dd>${money(w.amt)}</dd></div>`).join('')}</dl>
    ${k.wal.length?'<small class="muted">التحويلات بتتحسب لوحدها من عمليات «تحويل محفظة» بصورها</small>':''}
    <button class="link" data-act="go" data-to="home" style="align-self:flex-start">عدّل العمليات من الرئيسية</button>
    <label class="fld"><span>سلّمت كام كاش؟</span><input id="cout" inputmode="decimal" placeholder="0"></label>
  </section>
  <button class="btn primary wide hero" data-act="closeshift">سلّم</button>`;
}
function trackHTML(r){const i=SIDX[r.status],tm=[r.t,r.recvT,r.upT,r.doneT];return `<div class="track">${TRACK[r.type].map((s,k)=>`<span class="${k<=i?'on':''}">${s}${k<=i&&tm[k]?`<small>${fmtT(tm[k])}</small>`:''}</span>`).join('')}</div>`}
const rvNeed=r=>!!(r&&r.shot&&(!r.drv||r.drv.shot!==r.shot));
function rvCount(){return DV.rv?Object.values(DV.rv.notes).filter(x=>String(x||'').trim()).length:0}
function rvBtnTxt(){const n=rvCount();return n?`📝 ابعت الملاحظات للدعم (${fmt(n)})`:'✅ كله تمام - تمت المراجعة'}
function rvBox(r,rvOn){
  if(!r.shot)return '';
  const what=r.type==='load'?'تحميلك':'تفريغك';
  if(rvOn)return `<div class="rvbox"><h3>راجع ${what} على صورة السيستم</h3><p>قارن اللي كتبته بالصورة. لو فيه صنف مش مظبوط دوس 📝 جنبه واكتب ملاحظتك، ولو كله مظبوط دوس «كله تمام»</p><button class="btn primary wide" id="rvsend" data-act="rv-send">${rvBtnTxt()}</button>${DV.rvEdit===r.id?'<button class="seclink" data-act="rv-cancel">إلغاء التعديل</button>':''}</div>`;
  const d=r.drv,n=Object.keys(d.notes||{}).length;
  return `<div class="rvdone ${d.ok?'ok':'warn'}"><span>${d.ok?'✅ راجعت '+what+' وكله تمام':'📝 بعت ملاحظات على '+fmt(n)+' صنف للدعم'} <small>${fmtT(d.t)}</small></span><button class="seclink" data-act="rv-edit">عدّل</button></div>`;
}
function dReq(){
  const r=reqById(DV.req),isL=r.type==='load',flag=new Set(r.notes.filter(n=>!n.reply).map(n=>n.item));
  // مراجعة المندوب على صورة السيستم: متاحة أول ما الصورة تترفع (ولو الدعم غيّر الصورة يراجع تاني)
  const rvOn=rvNeed(r)||DV.rvEdit===r.id;
  if(rvOn&&(!DV.rv||DV.rv.id!==r.id))DV.rv={id:r.id,notes:Object.assign({},DV.rvEdit===r.id&&r.drv?r.drv.notes:{}),open:null};
  const dn=r.drv&&!rvOn?r.drv.notes||{}:{};
  const mine=(isL?r.lines:r.lines.filter(l=>l.ret>0)).map(l=>{
    const v=rvOn?(DV.rv.notes[l.n]||''):'',op=rvOn&&(DV.rv.open===l.n||v);
    return `<tr class="${flag.has(l.n)?'flag':''} ${v||dn[l.n]?'rvhas':''}"><td>${esc(l.n)}${dn[l.n]?`<small class="rvnote">📝 ${esc(dn[l.n])}</small>`:''}</td><td class="n">${fmt(isL?l.qty:l.ret)}</td>${rvOn?`<td class="rvc"><button class="rvb ${v?'on':''}" data-act="rv-item" data-id="${esc(l.n)}" aria-label="اكتب ملاحظة على ${esc(l.n)}">📝</button></td>`:''}</tr>`+
      (op?`<tr class="rvrow"><td colspan="3"><input class="rvin" data-rv="${esc(l.n)}" value="${esc(v)}" placeholder="ملاحظتك على ${esc(l.n)}" autocomplete="off"></td></tr>`:'');
  }).join('');
  return `${bar((isL?'تحميل':'تفريغ')+' • طلب '+fmt(r.no))}${trackHTML(r)}${isL?`<button class="btn wide prbtn" data-act="print" data-id="${r.id}">🖨️ اطبع التحميل</button>`:''}
  <div class="cmp"><div><h3>اللي كتبته</h3><div class="tblw"><table><thead><tr><th>الصنف</th><th>${isL?'الكمية':'رجع'}</th>${rvOn?'<th></th>':''}</tr></thead><tbody>${mine}</tbody></table></div></div>
  <div><h3>صورة السيستم من الدعم</h3>${r.shot?`<img class="shot" data-img="${r.shot}" data-act="zoomshot" data-id="${r.shot}" alt="صورة السيستم">`+`${r.status==='qa'?'<p class="qanote">🔍 الجودة لسه هتراجع الطلب ده</p>':r.status==='received'&&r.shot?'<p class="qanote">الدعم لسه بيراجع الطلب</p>':''}`:`<div class="ph">مستني الدعم يرفع صورة السيستم</div>`}</div></div>
  ${rvBox(r,rvOn)}
  ${r.notes.length?`<h3>ملاحظات الدعم</h3>`+r.notes.map(n=>`<div class="note"><div class="nhead"><b>${esc(n.by||'الدعم')}</b> على <b>${esc(n.item)}</b><small>${fmtT(n.t)}</small></div><p>${esc(n.text)}</p>
   ${n.reply?`<div class="rep"><span class="pill ${n.reply==='عجز'?'bad':n.reply==='غلط وهراجع'?'warn':'ok'}">ردك: ${esc(n.reply)}</span>${esc(n.rtext)}</div>`
   :`<input id="nr-${n.id}" placeholder="اكتب توضيح (اختياري)"><div class="quick">${REPLIES.map(x=>`<button class="chip" data-act="nreply" data-n="${n.id}" data-v="${x}">${x}</button>`).join('')}</div>`}</div>`).join(''):''}`;
}

/* ===== العجز والزيادة + السجل (بتوع المندوب بس، من غير المبيعات) ===== */
const HIST_DAYS=30;
function histLoad(force){
  const H=DV.hist||(DV.hist={data:null,at:0,err:'',busy:false});
  if(H.busy||(!force&&H.data&&Date.now()-H.at<60000))return;
  H.busy=true;H.err='';
  post('history',{days:HIST_DAYS}).then(r=>{H.data=r.hist;H.at=Date.now()})
    .catch(e=>{H.err=/مش معروفة/.test(e.message)?'الشاشة دي لسه بتتجهز على السيرفر، جرّب كمان شوية':e.message})
    .finally(()=>{H.busy=false;if(['short','hist','hreq'].includes(DV.screen))render()});
}
function histWait(title){
  const H=DV.hist||{};
  if(H.data)return '';
  return `${bar(title)}<section class="card c">${H.err?`<p>${esc(H.err)}</p><button class="btn primary wide" data-act="hist-retry">حاول تاني</button>`:'<p class="muted">بيحمّل…</p>'}</section>`;
}
const histReq=()=>DV.hist&&DV.hist.data&&DV.hist.data.reqs.find(r=>r.id===DV.hreq);
function diffTag(c){return c.pending||c.diff==null?'<span class="pill warn">تحت المراجعة</span>':c.diff===0?'<span class="pill ok">مظبوط ✓</span>':c.diff<0?`<span class="pill bad">عجز ${money(-c.diff)}</span>`:`<span class="pill ok">زيادة ${money(c.diff)}</span>`}
function dShort(){
  const w=histWait('العجز والزيادة');if(w)return w;
  const H=DV.hist.data,tot=H.shortTotal||0;
  const cl=[...H.closings].sort((a,b)=>(b.date+' '+b.t).localeCompare(a.date+' '+a.t));
  const sh=[...H.short].reverse();
  return `${bar('العجز والزيادة')}
  <section class="card c shtot ${tot>0?'has':''}"><small>العجز المسجل عليك</small><b>${tot>0?money(tot):'مفيش عجز ✓'}</b><small>${tot>0?'من مراجعة المحاسب لتسليماتك':'كل تسليماتك اللي اتراجعت مظبوطة'}</small></section>
  <h3>تسليماتك آخر ${fmt(H.days)} يوم</h3>
  <div class="reqs">${cl.length?cl.map(c=>`<div class="rq"><span class="tchip mi">🚚</span><span><b>${fmtD(c.date)}</b><small>${esc(c.truck)} • سلّمت ${fmtT(c.t)}</small></span>${diffTag(c)}</div>`).join(''):'<p class="muted">مفيش تسليمات في الفترة دي</p>'}</div>
  ${sh.length?`<h3>العجز المسجل</h3><div class="reqs">${sh.map(s=>`<div class="rq"><span class="tchip mi">⚖️</span><span><b>${money(s.amount)}</b><small>${fmtD(s.date)}${s.note?' • '+esc(s.note):''}</small></span><span class="pill ${s.status==='مؤكد'?'bad':'warn'}">${s.status==='مؤكد'?'مؤكد':'قيد التأكيد'}</span></div>`).join('')}</div>`:''}
  <p class="muted" style="text-align:center;font-size:.85rem">لو عندك اعتراض على أي رقم كلّم المحاسب</p>`;
}
function dHist(){
  const w=histWait('السجل');if(w)return w;
  const H=DV.hist.data,by={};
  H.reqs.forEach(r=>{(by[r.date]=by[r.date]||[]).push(r)});
  const days=Object.keys(by).sort().reverse();
  return `${bar('السجل')}<p class="muted" style="margin:0">تحميلاتك وتفريغاتك آخر ${fmt(H.days)} يوم</p>
  ${days.length?days.map(d=>`<h3>${fmtD(d)}</h3><div class="reqs">${by[d].sort((a,b)=>String(a.t).localeCompare(String(b.t))).map(r=>`<button class="rq" data-act="hist-req" data-id="${r.id}"><span class="tchip ${r.type}">${r.type==='load'?'تحميل':'تفريغ'}</span><span><b>طلب ${fmt(r.no)}</b><small>${fmtT(r.t)} • ${fmt(r.lines.length)} صنف${r.notes?' • فيه ملاحظات':''}</small></span><span class="pill st-${r.status}">${ST_LBL[r.type][r.status]}</span></button>`).join('')}</div>`).join(''):'<section class="card c"><p class="muted">مفيش طلبات في الفترة دي</p></section>'}`;
}
function dHReq(){
  const r=histReq(),isL=r.type==='load';
  const rows=(isL?r.lines:r.lines.filter(l=>l.ret>0)).map(l=>`<tr><td>${esc(l.n)}</td><td class="n">${fmt(isL?l.qty:l.ret)}</td></tr>`).join('');
  return `${bar((isL?'تحميل':'تفريغ')+' • طلب '+fmt(r.no),'hist')}<p class="muted" style="margin:0">${fmtD(r.date)} • ${fmtT(r.t)} • ${esc(r.truck)}</p>${trackHTML(r)}
  <div class="cmp"><div><h3>اللي كتبته</h3><div class="tblw"><table><thead><tr><th>الصنف</th><th>${isL?'الكمية':'رجع'}</th></tr></thead><tbody>${rows||`<tr><td colspan="2" class="muted">مفيش أصناف رجعت</td></tr>`}</tbody></table></div></div>
  <div><h3>صورة السيستم من الدعم</h3>${r.shot?`<img class="shot" data-img="${r.shot}" data-act="zoomshot" data-id="${r.shot}" alt="صورة السيستم">`+`${r.status==='qa'?'<p class="qanote">🔍 الجودة لسه هتراجع الطلب ده</p>':r.status==='received'&&r.shot?'<p class="qanote">الدعم لسه بيراجع الطلب</p>':''}`:`<div class="ph">${r.status==='done'?'مفيش صورة':'لسه الدعم ماخلصش الطلب ده'}</div>`}</div></div>`;
}

/* شاشة الكمية */
const sheetStore=mode=>mode==='load'?CART:UW.extra;
function openSheet(n,mode){kpClose();const cur=sheetStore(mode)[n],it=IT(n);DV.sheet={n,mode,qty:cur?cur.qty:(it.w?0:1),pieces:cur&&cur.pieces?[...cur.pieces]:[]};drawSheet()}
function drawSheet(){
  const el=$('#sheet');if(!DV.sheet){el.hidden=true;el.innerHTML='';return}
  const sh=DV.sheet,it=IT(sh.n),has=sheetStore(sh.mode)[sh.n];
  const body=it.w?`<div class="pieces">${sh.pieces.map((p,i)=>`<span class="pc">${fmt(p)} كجم<button data-act="sp-del" data-i="${i}" aria-label="شيل القطعة">×</button></span>`).join('')||'<span class="muted">الصنف ده بالوزن: ضيف كل قطعة بوزنها</span>'}</div>
    <div class="row"><input id="spiece" inputmode="decimal" placeholder="وزن القطعة بالكيلو" autocomplete="off"><button class="btn" data-act="sp-add">أضف قطعة</button></div>
    <div class="total">الإجمالي: <b>${fmt(sum(sh.pieces))} كجم</b></div>`
    :`<div class="stepper"><button data-act="sq" data-d="1" aria-label="زيادة">+</button><input id="sqty" inputmode="decimal" value="${sh.qty}" aria-label="الكمية"><button data-act="sq" data-d="-1" aria-label="نقص">−</button></div><div class="muted c">كرتونة</div>`;
  el.innerHTML=`<div class="scrim" data-act="sheet-close"></div><div class="panel" role="dialog" aria-label="${esc(it.n)}"><div class="grab"></div>
  <h3>${esc(it.n)}</h3>${it.bc?`<div class="bc">${esc(it.bc)}</div>`:''}${sh.mode==='extra'?'<div class="pill warn" style="align-self:flex-start">مرتجع زيادة</div>':''}${body}
  <div class="row end">${has?'<button class="btn danger" data-act="sheet-del">شيل الصنف</button>':''}<button class="btn ghost" data-act="sheet-close">إلغاء</button><button class="btn ${sh.mode==='load'?'primary':'orange'}" data-act="sheet-save">حفظ</button></div></div>`;
  el.hidden=false;const f=el.querySelector(it.w?'#spiece':'#sqty');if(f)setTimeout(()=>f.focus(),30);
}

/* ===== الدعم ===== */
function supportView(){
  const all=[...(ST.sreqs||[])].reverse(),list=all.filter(r=>SP.filter==='all'||r.status===SP.filter);
  if(!SP.sel||!all.find(r=>r.id===SP.sel))SP.sel=(all.find(r=>r.status!=='done')||all[0]||{}).id;
  const cN=all.filter(r=>r.status==='sent').length,cR=all.filter(r=>r.status==='received').length,cNo=all.reduce((a,r)=>a+r.notes.filter(n=>!n.reply).length,0);
  const st=(l,v,c)=>`<div class="stat ${c}"><b>${fmt(v)}</b><small>${l}</small></div>`;
  return `<div class="wide"><div class="shead"><div><h1>داشبورد الدعم</h1><p class="muted">التحميل والتفريغ • ${today()}</p></div><div class="stats">${st('طلبات جديدة',cN,'new')}${st('قيد الشغل',cR,'recv')}${st('ملاحظات مستنية رد',cNo,'note')}</div></div>
  <div class="sup"><aside class="slist"><div class="filters">${[['all','الكل'],['sent','جديد'],['received','قيد الشغل'],['done','خلص']].map(([k,l])=>`<button class="${SP.filter===k?'on':''}" data-act="sfilter" data-v="${k}">${l}</button>`).join('')}<button data-act="refresh">تحديث</button></div>
  ${list.map(r=>`<button class="srow ${r.id===SP.sel?'on':''}" data-act="ssel" data-id="${r.id}"><span class="tchip ${r.type}">${r.type==='load'?'تحميل':'تفريغ'}</span><span class="who"><b>${esc(r.driver)}</b><small>${esc(r.truck)} • ${fmtD(r.date)} ${fmtT(r.t)} • ${fmt(r.lines.length)} صنف</small></span><span class="pill st-${r.status}">${ST_LBL[r.type][r.status]}</span></button>`).join('')||'<p class="muted" style="padding:14px;margin:0">مفيش طلبات هنا</p>'}</aside>
  <section class="sdet">${SP.sel?sDetail(reqById(SP.sel)):'<p class="muted">لسه مفيش طلبات</p>'}</section></div></div>`;
}
function sDetail(r){
  const isL=r.type==='load';
  let act='';
  if(r.status==='sent')act=`<div class="actions"><p style="margin:0">طلب جديد من <b>${esc(r.driver)}</b>. استلمه عشان المندوب يعرف إنك شغال عليه.</p><button class="btn primary" data-act="s-recv">استلام الطلب</button></div>`;
  else if(r.status==='received')act=`<div class="actions"><b>ارفع صورة من السيستم بنفس ترتيب الجدول</b><span class="muted">استلمه ${esc(r.recvBy||'')} الساعة ${fmtT(r.recvT)}</span>
    <div class="row"><label class="btn"><input type="file" id="shotfile" accept="image/*" hidden>${r.shot?'غيّر الصورة':'ارفع صورة السيستم'}</label>${r.shot?`<img data-img="${r.shot}" data-act="zoomshot" data-id="${r.shot}" alt="صورة السيستم" style="cursor:zoom-in">`:''}</div>
    <button class="btn primary" data-act="s-done">${isL?'تم رفع الكمية':'تم التفريغ'}</button></div>`;
  else act=`<div class="actions"><div class="row"><span class="pill ok">${ST_LBL[r.type].done} الساعة ${fmtT(r.doneT)}</span><span class="muted">المندوب شايف الصورة جنب اللي كتبه</span></div>${r.shot?`<div class="row"><img data-img="${r.shot}" data-act="zoomshot" data-id="${r.shot}" alt="صورة السيستم" style="cursor:zoom-in"></div>`:''}</div>`;
  const cols=isL?4:6;
  const nb=l=>{const has=r.notes.some(n=>n.item===l.n);return `<button class="nbtn ${has?'has':''}" data-act="s-noteopen" data-id="${esc(l.n)}">${has?'فيه ملاحظة':'ملاحظة'}</button>`};
  const nrow=l=>SP.noteFor===l.n?`<tr class="nrow"><td colspan="${cols}"><div class="row"><input id="snote" placeholder="اكتب الملاحظة للمندوب على ${esc(l.n)}"><button class="btn primary" data-act="s-note">ابعت</button><button class="btn ghost" data-act="s-notecancel">إلغاء</button></div></td></tr>`:'';
  const body=r.lines.map((l,i)=>isL
    ?`<tr><td class="n">${fmt(i+1)}</td><td>${esc(l.n)}${piecesTxt(l.pieces)}</td><td class="n"><b>${fmt(l.qty)}</b> <small style="display:inline">${unit(IT(l.n))}</small></td><td>${nb(l)}</td></tr>${nrow(l)}`
    :`<tr class="${l.extra?'extra':''}"><td class="n">${fmt(i+1)}</td><td>${esc(l.n)}${l.extra?'<small>رجع زيادة</small>':''}</td><td class="n">${l.extra?'—':fmt(l.loaded)}</td><td class="n"><b>${fmt(l.ret)}</b></td><td class="n sold">${l.extra?'—':fmt(r3(l.loaded-l.ret))}</td><td>${nb(l)}</td></tr>${nrow(l)}`).join('');
  return `<div class="dhead"><div class="row"><span class="tchip ${r.type}">${isL?'تحميل':'تفريغ'}</span><span class="pill st-${r.status}">${ST_LBL[r.type][r.status]}</span></div>
  <h2>${esc(r.driver)} • ${esc(r.truck)} <small>طلب ${fmt(r.no)}</small></h2></div>${trackHTML(r)}${act}
  <div class="row between"><h3>${isL?'شيت التحميل':'شيت التفريغ'}</h3><div class="row"><button class="btn" data-act="s-copy">نسخ للإكسل</button><button class="btn" data-act="s-dl">تنزيل Excel</button></div></div>
  <div class="tblw"><table><thead><tr><th>م</th><th>الصنف</th>${isL?'<th>الكمية</th>':'<th>حمّل</th><th>رجع</th><th>اتباع</th>'}<th></th></tr></thead><tbody>${body}</tbody></table></div>
  <textarea id="tsv" class="tsv" hidden readonly aria-label="الجدول للنسخ"></textarea>
  ${r.notes.length?`<h3>سجل الملاحظات</h3>`+r.notes.map(n=>`<div class="note"><div class="nhead"><b>${esc(n.item)}</b><small>${esc(n.by)} • ${fmtT(n.t)}</small></div><p>${esc(n.text)}</p><div class="rep">${n.reply?`<span class="pill ${n.reply==='عجز'?'bad':n.reply==='غلط وهراجع'?'warn':'ok'}">رد المندوب: ${esc(n.reply)}</span>${esc(n.rtext)}`:'<span class="pill warn">مستني رد المندوب</span>'}</div></div>`).join(''):''}`;
}
function tableOf(r){
  const isL=r.type==='load';
  return [isL?['الصنف','الكمية']:['الصنف','حمل','رجع','اتباع'],...r.lines.map(l=>isL?[l.n,l.qty]:[l.n,l.extra?'':l.loaded,l.ret,l.extra?'':r3(l.loaded-l.ret)])];
}

/* ===== المحاسب ===== */
function calc(c){const s=num(AC.sys[c.id]!=null?AC.sys[c.id]:c.sys);if(s==null)return {exp:null,diff:null};const exp=r3(c.cashIn+s-c.exp);return {exp,diff:r3(c.cashOut-exp)}}
function diffPill(d){return d==null?'—':d===0?'<span class="pill ok">مظبوط</span>':d>0?`<span class="pill warn">زيادة ${money(d)}</span>`:`<span class="pill bad">عجز ${money(-d)}</span>`}
function calcHTML(c){const k=calc(c);return `<div><span>المفروض يسلّم</span><b>${k.exp==null?'اكتب المبيعات الأول':money(k.exp)}</b></div><div><span>الفرق</span>${diffPill(k.diff)}</div>`}
function accView(){
  const cl=ST.closings||[],pend=cl.filter(c=>c.status==='مستني'),done=cl.filter(c=>c.status!=='مستني');
  const sh=ST.short||[],byName={};sh.filter(s=>s.status!=='ملغي').forEach(s=>byName[s.name]=r3((byName[s.name]||0)+s.amount));
  const A=ST.acc||{inSum:0,closed:false};
  return `<div class="wide"><div class="shead"><div><h1>داشبورد المحاسبين</h1><p class="muted">تسليمات المناديب • ${today()}</p></div><button class="btn" data-act="refresh">تحديث</button></div>
  <h2 class="sec">تسليمات مستنية مراجعة</h2>
  <div class="cgrid">${pend.map(c=>{const rec=c.lines.filter(x=>x.kind==='استلام'),ex=c.lines.filter(x=>x.kind==='مصروف');return `<article class="ccard"><header><b>${esc(c.driver)}</b><small>${esc(c.truck)} • ${fmtD(c.date)} • ${fmtT(c.t)}</small></header>
    <dl><div><dt>استلم</dt><dd>${money(c.cashIn)}</dd></div><div><dt>المصروفات</dt><dd>${money(c.exp)}</dd></div><div><dt>سلّم</dt><dd>${money(c.cashOut)}</dd></div></dl>
    ${rec.length?`<details><summary>تفاصيل الاستلام (${fmt(rec.length)})</summary><ul>${rec.map(e=>`<li>${esc(e.type)}: ${money(e.amt)}${e.note?' • '+esc(e.note):''}</li>`).join('')}</ul></details>`:''}
    <details><summary>تفاصيل المصروفات (${fmt(ex.length)})</summary><ul>${ex.map(e=>`<li>${esc(e.type)}: ${money(e.amt)}${e.note?' • '+esc(e.note):''}</li>`).join('')||'<li>مفيش</li>'}</ul></details>
    <label class="fld"><span>مبيعات العربية من السيستم</span><input id="sys-${c.id}" data-sys="${c.id}" inputmode="decimal" value="${esc(AC.sys[c.id]??c.sys)}" placeholder="اكتب المبيعات"></label>
    <div class="calc" id="calc-${c.id}">${calcHTML(c)}</div>
    <button class="btn primary wide" data-act="a-ok" data-id="${c.id}">تأكيد التسليم</button></article>`}).join('')||'<p class="muted">مفيش تسليمات مستنية</p>'}</div>
  ${done.length?`<h2 class="sec">اتراجعت النهارده</h2><div class="tblw"><table><thead><tr><th>المندوب</th><th>استلم</th><th>مصروفات</th><th>سلّم</th><th>المبيعات</th><th>النتيجة</th></tr></thead><tbody>${done.map(c=>`<tr><td>${esc(c.driver)}</td><td class="n">${money(c.cashIn)}</td><td class="n">${money(c.exp)}</td><td class="n">${money(c.cashOut)}</td><td class="n">${money(c.sys)}</td><td>${diffPill(c.diff)}</td></tr>`).join('')}</tbody></table></div>`:''}
  <div class="report"><div class="rhead"><span class="logo">م</span><div><b>مدقق</b><small>تقرير العجز</small></div><div class="tot">${Object.entries(byName).map(([n,a])=>`<span class="pill bad">${esc(n)}: ${money(a)}</span>`).join('')}</div></div>
   <div style="overflow-x:auto"><table><thead><tr><th>الاسم</th><th>التاريخ</th><th>المبلغ</th><th>البيان</th><th>الحالة</th></tr></thead><tbody>${sh.map(s=>`<tr><td><b>${esc(s.name)}</b></td><td class="n">${fmtD(s.date)}</td><td class="n"><b>${money(s.amount)}</b></td><td>${esc(s.note)}</td><td>${s.status==='مؤكد'?'<span class="pill ok">مؤكد</span>':`<button class="btn" data-act="a-shconf" data-id="${s.id}">تأكيد العجز</button>`}</td></tr>`).join('')||'<tr><td colspan="5" class="muted">مفيش عجز</td></tr>'}</tbody></table></div></div>
  <section class="card"><h3>وردية المحاسب</h3>${A.closed?`<p style="margin:0">ورديتك اتقفلت النهارده. ${diffPill(A.diff)}</p>`:`
    <dl><div><dt>استلم من المناديب</dt><dd>${money(A.inSum)}</dd></div><div><dt>المصروفات</dt><dd id="aexpv">${money(num(AC.aexp)||0)}</dd></div><div><dt>الفرق</dt><dd id="adiff">${diffPill(num(AC.aout)==null?null:r3(num(AC.aout)-(A.inSum-(num(AC.aexp)||0))))}</dd></div></dl>
    <div class="exadd"><label class="fld"><span>مصروفات المحاسب</span><input id="aexp" data-acc="aexp" inputmode="decimal" value="${esc(AC.aexp||'')}" placeholder="0"></label><label class="fld"><span>سلّم للإدارة</span><input id="aout" data-acc="aout" inputmode="decimal" value="${esc(AC.aout||'')}" placeholder="0"></label></div>
    <button class="btn primary" data-act="a-close">قفل وردية المحاسب</button>`}</section></div>`;
}

/* ===== الباركود بالصورة ===== */
async function decodeBarcode(file){
  if('BarcodeDetector' in window){
    try{const bd=new BarcodeDetector();const bmp=await createImageBitmap(file);const r=await bd.detect(bmp);if(r&&r[0])return r[0].rawValue}catch(e){}
  }
  if(window.ZXing){
    const url=URL.createObjectURL(file);
    try{const rd=new ZXing.BrowserMultiFormatReader();const res=await rd.decodeFromImageUrl(url);return res.getText()}catch(e){}finally{URL.revokeObjectURL(url)}
  }
  return null;
}
async function onScanFile(file){
  toast('بقرا الباركود…');
  const code=await decodeBarcode(file);
  if(!code){toast('مقدرتش أقرا الباركود، قرّب الكاميرا وصوّر تاني');return}
  const extra=DV.screen==='unload';
  const it=ITEMS().find(x=>(x.bc&&x.bc===code)||(x.bc2&&x.bc2===code));
  if(!it){toast('الباركود '+code+' مش متسجل في شيت الأصناف');if(extra){UW.search=code}else DV.search=code;render();return}
  if(extra&&UW.list.includes(it.n)){toast('الصنف ده من اللي حمّلتهم، اكتبه في التفريغ العادي');return}
  openSheet(it.n,extra?'extra':'load');
}

/* ===== الأوامر ===== */
const A={
  tab:b=>{TAB=b.dataset.tab;DV.sheet=null;drawSheet();window.scrollTo(0,0)},
  login:()=>{
    const name=$('#lname').value.trim(),pin=enDigits($('#pin').value.trim());
    if(!name||!pin){toast('اكتب الاسم والرقم السري');return false}
    REMEMBER=true;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
    CRED={name,pin};LASTNAME=REMEMBER?name:'';try{if(REMEMBER)localStorage.setItem('mdq-lu-last',name);else localStorage.removeItem('mdq-lu-last')}catch(e){}
    act('login').then(ok=>{if(ok){credSave();LOCKED=false;loadLocal();DV.screen='home';render();toast('أهلاً يا '+ST.me.name)}else{CRED=null;ST=null;render()}});
    return false;
  },
  logout:()=>{UI.set=false;UI.pin=false;UI.print=null;kpClose();try{const b=bioGet();if(b)localStorage.removeItem('mdq-lu-bio')}catch(e){}LOCKED=false;LOCKPIN=false;CRED=null;ST=null;credClear();DV.screen='home';TAB=null},
  refresh:()=>{act('state',{},'اتحدّث');return false},
  go:b=>{DV.screen=b.dataset.to;window.scrollTo(0,0)},
  why:b=>toast(b.dataset.why),
  startday:()=>{act('startDay',{},'بدأت اليوم، بالتوفيق');return false},
  newload:()=>{DV.screen='load';DV.search=''},
  'fx-new':()=>{const o=fxO();UI.fxcx=false;if(o&&o.status!=='طلب'){toast('المصنع بدأ يوزّع، والطلب اتقفل');return}
    if(o){FXC={};(o.lines||[]).forEach(l=>{FXC[l.n]={qty:+l.req}})}
    DV.search='';DV.screen='fxorder';window.scrollTo(0,0);saveLocal()},
  'fx-view':()=>{UI.fxcx=false;DV.screen='fxview';window.scrollTo(0,0)},
  'fx-load':()=>{const w=fxWhy();if(w){toast(w);return false}DV.screen='fxload';window.scrollTo(0,0)},
  'fx-cancel':()=>{if(!UI.fxcx){UI.fxcx=true;clearTimeout(UI.fxcxT);UI.fxcxT=setTimeout(()=>{UI.fxcx=false;if(DV.screen==='home')render()},4000);return}
    UI.fxcx=false;act('fxOrderCancel',{},'الطلب اتلغى');return false},
  'fx-send':()=>{
    const e=byItems(Object.entries(FXC),x=>x[0]);if(!e.length){toast('اكتب كمية لصنف واحد على الأقل');return false}
    const bad=e.find(([n,v])=>Math.round(v.qty)!==v.qty);if(bad){toast('الكميات بالقطعة - «'+bad[0]+'» فيها كسر');return false}
    const edit=!!fxO();
    act('fxOrderSave',{lines:e.map(([n,v])=>({n,u:fxU(n),req:v.qty}))},edit?'الطلب اتعدّل':'الطلب وصل للمصنع، وتقدر تعدّله لحد ما يبدأ يوزّع').then(ok=>{if(ok){FXC={};DV.search='';saveLocal();DV.screen='home';NAV=[];window.scrollTo(0,0);render()}});return false},
  'fx-ok':b=>{const n=b.dataset.id,o=fxO(),l=o&&(o.lines||[]).find(x=>x.n===n);if(!l)return false;const el=[...document.querySelectorAll('.qin')].find(x=>x.dataset.qn===n);if(el){el.value=String(+l.alloc);fxLApply(el)}return false},
  'fx-okall':()=>{const o=fxO();if(!o)return false;(o.lines||[]).forEach(l=>{if(+l.alloc>0&&FXL.v[l.n]==null)FXL.v[l.n]=+l.alloc});kpClose()},
  'fx-confirm':()=>{
    const o=fxO();if(!o)return false;const L=(o.lines||[]).filter(l=>+l.alloc>0);
    const miss=L.find(l=>FXL.v[l.n]==null);if(miss){toast('أكّد «'+miss.n+'» الأول');return false}
    const bad=L.find(l=>Math.round(FXL.v[l.n])!==FXL.v[l.n]);if(bad){toast('الكميات بالقطعة - «'+bad.n+'» فيها كسر');return false}
    const dif=L.filter(l=>FXL.v[l.n]!==+l.alloc).length;kpClose();
    act('fxLoadConfirm',{lines:L.map(l=>({n:l.n,loaded:FXL.v[l.n]}))}).then(ok=>{if(!ok)return;FXL={k:'',v:{}};
      if(dif){DV.screen='home';NAV=[];toast('فيه فرق في '+fmt(dif)+' صنف، واتبعت للمصنع يراجعه')}else{DV.screen='thanks';DV.thanks='load'}
      window.scrollTo(0,0);render()});return false},
  'go-unload':()=>{
    if(!UW||UW.day!==ST.day.id){const t=loadedTotals();UW={day:ST.day.id,list:byItems(Object.keys(t),n=>n),loaded:t,i:0,ret:{},phase:'walk',extra:{},search:'',warned:{}}}
    else{const t=loadedTotals();UW.loaded=t;Object.keys(t).forEach(n=>{if(!UW.list.includes(n))UW.list.push(n)})}
    saveLocal();DV.screen='unload'},
  'go-close':()=>{DV.screen='close';window.scrollTo(0,0)},
  'go-money':()=>{DV.screen='money';window.scrollTo(0,0)},
  'go-shopitems':()=>{DV.si=null;DV.screen='shopitems';window.scrollTo(0,0)},
  'set-shopitems':()=>{UI.set=false;DV.si=null;DV.screen='shopitems';window.scrollTo(0,0)},
  'go-short':()=>{DV.screen='short';histLoad();window.scrollTo(0,0)},
  'go-hist':()=>{DV.screen='hist';histLoad();window.scrollTo(0,0)},
  'go-ops':()=>{const e=$('#opsl');if(e)e.scrollIntoView({behavior:'smooth',block:'start'});else toast('لسه مفيش عمليات النهارده');return false},
  'hist-req':b=>{DV.hreq=b.dataset.id;DV.screen='hreq';window.scrollTo(0,0)},
  'hist-retry':()=>{histLoad(true)},
  'si-open':()=>{const pw=enDigits(($('#sipw')||{}).value||'').trim();if(!pw){toast('اكتب باسورد الأصناف');return false}
    if(BUSY)return false;BUSY=true;busyOn('shopItems');
    post('shopItems',{pw}).then(r=>{DV.si={pw,list:r.list,q:'',f:'all',dirty:false};render()}).catch(e=>toast(e.message)).finally(()=>{BUSY=false;busyOff()});return false},
  'si-f':b=>{DV.si.f=b.dataset.v},
  'si-all':b=>{const on=b.dataset.v==='1';siFiltered().forEach(x=>{DV.si.list[x.i].show=on});DV.si.dirty=true},
  'si-save':()=>{const hidden=DV.si.list.filter(x=>!x.show).map(x=>x.n);act('shopItemsSet',{pw:DV.si.pw,hidden},'اتحفظت أصناف المحل').then(ok=>{if(ok){DV.si=null;DV.screen='home';render()}});return false},
  openreq:b=>{DV.req=b.dataset.id;DV.screen='req';window.scrollTo(0,0)},
  pick:b=>{openSheet(b.dataset.id,DV.screen==='load'?'load':'extra');return false},
  'pick-edit':b=>{openSheet(b.dataset.id,'load');return false},
  scan:()=>{const f=$('#scanfile');f.value='';f.click();return false},
  sq:b=>{const i=$('#sqty');const v=Math.max(0,(num(i.value)||0)+(+b.dataset.d));i.value=v;DV.sheet.qty=v;return false},
  'sp-add':()=>{const v=num($('#spiece').value);if(v==null||v<=0){toast('اكتب وزن القطعة');return false}DV.sheet.pieces.push(v);drawSheet();return false},
  'sp-del':b=>{DV.sheet.pieces.splice(+b.dataset.i,1);drawSheet();return false},
  'sheet-close':()=>{DV.sheet=null;drawSheet();return false},
  'sheet-del':()=>{delete sheetStore(DV.sheet.mode)[DV.sheet.n];DV.sheet=null;drawSheet();saveLocal()},
  'sheet-save':()=>{
    const sh=DV.sheet,it=IT(sh.n);let q;
    if(it.w){const pend=num(($('#spiece')||{}).value);if(pend)sh.pieces.push(pend);q=sum(sh.pieces)}else q=num($('#sqty').value);
    if(!q||q<=0){toast(it.w?'ضيف قطعة واحدة على الأقل':'اكتب كمية أكبر من صفر');return false}
    sheetStore(sh.mode)[sh.n]={qty:q,pieces:it.w?sh.pieces:null};DV.sheet=null;drawSheet();saveLocal()},
  sendload:()=>{
    const lines=byItems(Object.entries(CART),x=>x[0]).map(([n,v])=>({n,u:unit(IT(n)),qty:v.qty,pieces:v.pieces}));
    act('sendLoad',{lines}).then(ok=>{if(ok){CART={};DV.search='';saveLocal();DV.screen='thanks';DV.thanks='load';window.scrollTo(0,0);render()}});return false},
  uq:b=>{const n=UW.list[UW.i];$('#uret').value=b.dataset.v==='all'?UW.loaded[n]:0;return A.unext()},
  unext:()=>{
    const u=UW,n=u.list[u.i],v=evalExpr($('#uret').value);
    if(v==null||v<0){toast('اكتب الكمية الراجعة، ولو مفيش اكتب صفر');return false}
    if(v>u.loaded[n]&&!u.warned[n]){u.warned[n]=1;const w=$('#uwarn');w.textContent='الراجع أكبر من اللي حمّلته. اتأكد ودوس تاني لو الرقم صح';w.hidden=false;return false}
    u.ret[n]=v;
    const nx=u.list.findIndex((x,i)=>i>u.i&&u.ret[x]==null);
    if(u.i<u.list.length-1)u.i=nx>-1?nx:u.i+1;
    else{const miss=u.list.findIndex(x=>u.ret[x]==null);if(miss>-1){u.i=miss;toast('فاضل أصناف لسه ما كتبتش رجوعها')}else u.phase='ask'}
    saveLocal()},
  uprev:()=>{UW.i=Math.max(0,UW.i-1);saveLocal()},
  ujump:b=>{UW.i=+b.dataset.i;UW.phase='walk';saveLocal()},
  uask:b=>{UW.phase=b.dataset.v==='yes'?'extra':'review';saveLocal()},
  uphase:b=>{UW.phase=b.dataset.v;saveLocal();window.scrollTo(0,0)},
  sendunload:()=>{
    const u=UW;
    const lines=[...u.list.map(n=>({n,u:unit(IT(n)),loaded:u.loaded[n],ret:u.ret[n],extra:false})),...Object.entries(u.extra).map(([n,v])=>({n,u:unit(IT(n)),loaded:0,ret:v.qty,extra:true}))];
    act('sendUnload',{lines}).then(ok=>{if(ok){UW=null;saveLocal();DV.screen='thanks';DV.thanks='unload';window.scrollTo(0,0);render()}});return false},
  recadd:()=>{const a=num($('#ramt').value);if(!a||a<=0){toast('اكتب المبلغ اللي استلمته');return false}act('moneyAdd',{kind:'استلام',type:$('#rtype').value,amt:a,note:$('#rnote').value.trim()},'اتسجل الاستلام');return false},
  exadd:()=>{const a=num($('#eamt').value);if(!a||a<=0){toast('اكتب مبلغ المصروف');return false}act('moneyAdd',{kind:'مصروف',type:$('#etype').value,amt:a,note:$('#enote').value.trim()},'اتسجل المصروف');return false},
  mdel:b=>{if(!confirmDel())return false;act('moneyDel',{id:b.dataset.id},'اتمسح');return false},
  'op-open':b=>{UI.op={kind:b.dataset.k,type:'',amt:'',note:'',img:null};const ts=OPK[UI.op.kind].types();if(ts.length===1)UI.op.type=ts[0];if(UI.op.kind==='تحويل')custLoad()},
  'op-cust':b=>{if(UI.op)UI.op.note=b.dataset.v},
  'op-close':()=>{UI.op=null},
  'op-type':b=>{UI.op.type=b.dataset.v},
  'op-noimg':()=>{UI.op.img=null},
  'op-save':()=>{const o=UI.op;if(!o)return false;
    const a=num(o.amt);
    if(!o.type){toast(o.kind==='تحويل'?'اختار المحفظة':'اختار النوع');return false}
    if(!a||a<=0){toast('اكتب المبلغ');return false}
    if(o.kind==='تحويل'&&!o.img){toast('صوّر التحويل الأول');return false}
    const d={kind:o.kind,type:o.type,amt:a,note:String(o.note||'').trim(),img:o.img||''};
    if(o.kind==='تحويل'){const w=(ST.wallets||[]).find(x=>x.l===o.type);d.wallet=w?w.k:''}
    act('moneyAdd',d,o.kind==='تحويل'?'اتسجل التحويل':o.kind==='مصروف'?'اتسجل المصروف':'اتسجل الإيراد').then(ok=>{if(ok){if(o.kind==='تحويل')custRemember(d.note);UI.op=null;render()}});return false},
  closeshift:()=>{const out=num($('#cout').value);if(out==null){toast('اكتب المبلغ اللي سلّمته');return false}
    act('closeShift',{out}).then(ok=>{if(ok){DV.screen='home';toast('اتسلّمت الوردية ووصلت للمحاسب');render()}});return false},
  nreply:b=>{const t=($('#nr-'+b.dataset.n)||{}).value||'';act('reply',{id:b.dataset.n,v:b.dataset.v,text:t.trim()},'الرد وصل للدعم');return false},
  zoomshot:b=>{DV.zoom=b.dataset.id},
  'rv-item':b=>{const n=b.dataset.id;if(!DV.rv)return false;DV.rv.open=DV.rv.open===n?null:n;render();setTimeout(()=>{const i=[...document.querySelectorAll('.rvin')].find(x=>x.dataset.rv===n);if(i)i.focus()},30);return false},
  'rv-edit':()=>{const r=reqById(DV.req);if(!r)return false;DV.rvEdit=r.id;DV.rv=null},
  'rv-cancel':()=>{DV.rvEdit=null;DV.rv=null},
  'rv-send':()=>{const r=reqById(DV.req);if(!r||!DV.rv)return false;const notes={};Object.entries(DV.rv.notes).forEach(([n,t])=>{t=String(t||'').trim();if(t)notes[n]=t});
    const has=Object.keys(notes).length;
    act('fxDrvReview',{id:r.id,notes},has?'الملاحظات وصلت للدعم':'تمام، الدعم عرف إنك راجعت وكله مظبوط').then(ok=>{if(ok){DV.rvEdit=null;DV.rv=null;render()}});return false},
  unzoom:()=>{DV.zoom=null},
  sfilter:b=>{SP.filter=b.dataset.v},
  ssel:b=>{SP.sel=b.dataset.id;SP.noteFor=null},
  's-recv':()=>{act('s_recv',{id:SP.sel},'استلمت الطلب، والمندوب اتبلّغ');return false},
  's-done':()=>{act('s_done',{id:SP.sel},'اتقفل الطلب، والصورة راحت للمندوب');return false},
  's-noteopen':b=>{SP.noteFor=b.dataset.id;setTimeout(()=>{const i=$('#snote');if(i)i.focus()},30)},
  's-notecancel':()=>{SP.noteFor=null},
  's-note':()=>{const t=$('#snote').value.trim();if(!t){toast('اكتب الملاحظة');return false}const item=SP.noteFor;act('s_note',{id:SP.sel,item,text:t},'الملاحظة اتبعتت للمندوب').then(ok=>{if(ok){SP.noteFor=null;render()}});return false},
  's-copy':()=>{const t=tableOf(reqById(SP.sel)).map(r=>r.join('\t')).join('\n');const fb=()=>{const a=$('#tsv');a.value=t;a.hidden=false;a.select();toast('علّم النص واعمل نسخ')};
    try{navigator.clipboard.writeText(t).then(()=>toast('اتنسخ، الصقه في إكسل'),fb)}catch(e){fb()}return false},
  's-dl':()=>{const r=reqById(SP.sel);const csv='﻿'+tableOf(r).map(row=>row.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\r\n');
    try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=`${r.type==='load'?'تحميل':'تفريغ'} ${r.driver} طلب ${r.no}.csv`;document.body.appendChild(a);a.click();a.remove()}catch(e){toast('التنزيل مش شغال هنا، استخدم «نسخ للإكسل»')}return false},
  'a-ok':b=>{const c=(ST.closings||[]).find(x=>x.id===b.dataset.id);const s=num(AC.sys[c.id]!=null?AC.sys[c.id]:c.sys);if(s==null){toast('اكتب مبيعات العربية من السيستم الأول');return false}
    act('a_ok',{id:c.id,sys:s},'اتأكد التسليم').then(ok=>{if(ok)delete AC.sys[c.id]});return false},
  'a-shconf':b=>{act('a_shconf',{id:b.dataset.id},'العجز اتأكد');return false},
  'a-close':()=>{const out=num(AC.aout);if(out==null){toast('اكتب المبلغ اللي سلّمته للإدارة');return false}act('a_close',{exp:num(AC.aexp)||0,out},'اتقفلت وردية المحاسب');return false},
  settings:()=>{if(LOCKED){toast('افتح التطبيق الأول');return false}kpClose();UI.set=true;bioCan().then(v=>{BIOOK=v;if(UI.set)drawOverlays()})},
  bioopen:()=>{if(LOCKPIN)return false;bioUnlock();return false},
  snd:b=>{SND=b.dataset.v==='on';try{localStorage.setItem('mdq-lu-snd',SND?'on':'off')}catch(e){}},
  lockpinshow:e=>{LOCKPIN=true;setTimeout(()=>{const i=$('#lockpin');if(i)i.focus()},50)},
  lockpin:()=>{const v=enDigits(($('#lockpin')||{}).value||'').trim();if(v!==String(CRED.pin)){toast('الرقم السري غلط');return false}LOCKED=false;LOCKPIN=false},
  bioon:()=>{bioEnable();return false},
  biooff:()=>{try{localStorage.removeItem('mdq-lu-bio')}catch(e){}toast('اتقفل الدخول بالبصمة')},
  prm:b=>{PRM=b.dataset.v;prSave()},
  prw:b=>{PRW=+b.dataset.v;PRPREV='';prSave()},
  prforget:()=>{PR.dev=null;PR.ch=null;PRID='';PRNAME='';prSave();toast('هتختار البرنتر أول ما تطبع')},
  print:b=>{kpClose();UI.print=b.dataset.id;PRPREV='';PR.msg=''},
  prclose:()=>{if(PR.busy)return false;UI.print=null},
  prgo:()=>{prPrint(false);return false},
  prpick:()=>{prPrint(true);return false},
  prshare:()=>{prShare();return false},
  pinopen:()=>{UI.set=false;UI.pin=true;setTimeout(()=>{const i=$('#pin0');if(i)i.focus()},60)},
  pinclose:()=>{UI.pin=false},
  pinsave:()=>{
    const a=enDigits($('#pin0').value).trim(),b1=enDigits($('#pin1').value).trim(),b2=enDigits($('#pin2').value).trim();
    if(a!==String(CRED.pin)){toast('الرقم السري الحالي غلط');return false}
    if(!/^\d{4,8}$/.test(b1)){toast('الرقم الجديد لازم يبقى أرقام بس، من 4 لـ 8 أرقام');return false}
    if(b1!==b2){toast('الرقم الجديد مش زي اللي كتبته تاني');return false}
    if(b1===a){toast('الرقم الجديد زي القديم - اختار رقم تاني');return false}
    act('setPin',{pin:b1}).then(ok=>{if(ok){CRED={name:CRED.name,pin:b1};credSave();UI.pin=false;toast('اتغيّر الرقم السري ✅');render()}});return false},
  closeset:()=>{UI.set=false},
  kpmode:b=>{KPM=b.dataset.v;try{localStorage.setItem('mdq-lu-kp',KPM)}catch(e){}kpClose();toast(kpOn()?'هتكتب بلوحة أرقام التطبيق':'هتكتب بكيبورد الموبايل')},
  skins:()=>{UI.set=false;UI.skins=true},
  closeskins:()=>{UI.skins=false},
  share:()=>{UI.set=false;UI.skins=false;UI.share=true},
  closeshare:()=>{UI.share=false},
  sharecopy:()=>{const ok=()=>toast('اتنسخ اللينك');const old=()=>{const t=document.createElement('textarea');t.value=SHARE_URL;document.body.appendChild(t);t.select();let r=false;try{r=document.execCommand('copy')}catch(e){}t.remove();r?ok():toast('ما عرفناش ننسخ - علّم على اللينك وانسخه بإيدك')};
    try{navigator.clipboard.writeText(SHARE_URL).then(ok,old)}catch(e){old()}return false},
  sharesend:()=>{const txt='ده تطبيق مدقق للتحميل والتفريغ - افتحه وادخل بالاسم والرقم السري بتوعك:';
    if(navigator.share){navigator.share({title:'مدقق • التحميل والتفريغ',text:txt,url:SHARE_URL}).catch(()=>{})}
    else{location.href='https://wa.me/?text='+encodeURIComponent(txt+'\n'+SHARE_URL)}return false},
  skinpick:b=>{SKIN=b.dataset.id;try{localStorage.setItem('modaqqeq-skin',SKIN)}catch(e){}applySkin();toast('الثيم: '+SKINS.find(k=>k.id===SKIN).n)}
};

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
  const f=A[b.dataset.act];if(!f)return;
  if(f(b)!==false)render();
});

/* ===== طباعة التحميل على برنتر بلوتوث =====
   الورقة بتترسم كصورة (علشان العربي يطلع مظبوط على أي برنتر حراري) وبتتبعت بأوامر ESC/POS.
   الطريقة: بلوتوث مباشر من كروم (Web Bluetooth) أو تطبيق RawBT للبرنترات اللي ما بيظهروش في كروم. */
let PRM='ble',PRW=58,PRID='',PRNAME='';
try{PRM=localStorage.getItem('mdq-lu-prm')||'ble';PRW=+localStorage.getItem('mdq-lu-prw')||58;PRID=localStorage.getItem('mdq-lu-prid')||'';PRNAME=localStorage.getItem('mdq-lu-prname')||''}catch(e){}
const PR={dev:null,ch:null,busy:false,msg:''};
const PR_SVCS=['000018f0-0000-1000-8000-00805f9b34fb','e7810a71-73ae-499d-8c15-faa9aef0c3f2','49535343-fe7d-4ae5-8fa9-9fafd205e455','0000ff00-0000-1000-8000-00805f9b34fb','0000ffe0-0000-1000-8000-00805f9b34fb','0000fee7-0000-1000-8000-00805f9b34fb','0000ae30-0000-1000-8000-00805f9b34fb','0000af30-0000-1000-8000-00805f9b34fb','0000ff12-0000-1000-8000-00805f9b34fb'];
const prSave=()=>{try{localStorage.setItem('mdq-lu-prm',PRM);localStorage.setItem('mdq-lu-prw',String(PRW));localStorage.setItem('mdq-lu-prid',PRID);localStorage.setItem('mdq-lu-prname',PRNAME)}catch(e){}};
let PRLOGO=null;
function prLogo(){return PRLOGO||(PRLOGO=fetch('../icon-192.png').then(r=>r.ok?r.blob():null).then(b=>b?createImageBitmap(b):null).catch(()=>null))}
function prWrap(ctx,t,w){const out=[];let line='';String(t).split(/\s+/).forEach(wd=>{const tr=line?line+' '+wd:wd;if(ctx.measureText(tr).width<=w||!line)line=tr;else{out.push(line);line=wd}});if(line)out.push(line);return out}
// رسم الورقة
async function prCanvas(r){
  try{await document.fonts.ready}catch(e){}
  const W=PRW===80?576:384,P=10,F='"IBM Plex Sans Arabic",Tahoma,sans-serif',S=W/384;
  const c=document.createElement('canvas');c.width=W;c.height=4000;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,W,c.height);x.fillStyle='#000';x.direction='rtl';x.textBaseline='top';
  let y=6;const logo=await prLogo();
  if(logo){const L=Math.round(70*S);x.drawImage(logo,(W-L)/2,y,L,L);y+=L+4}
  const ctr=(t,sz,wt)=>{x.font=`${wt||700} ${Math.round(sz*S)}px ${F}`;x.textAlign='center';x.fillText(t,W/2,y);y+=Math.round(sz*S*1.35)};
  ctr('مدقق • التحميل والتفريغ',20,700);
  ctr((r.type==='load'?'تحميل':'تفريغ')+' رقم '+r.no,30,700);
  const line=(th)=>{x.fillRect(P,y,W-2*P,th||2);y+=(th||2)+8};
  line();
  const kv=(k,v)=>{x.font=`500 ${Math.round(20*S)}px ${F}`;x.textAlign='right';x.fillText(k,W-P,y);x.font=`700 ${Math.round(20*S)}px ${F}`;x.textAlign='left';x.fillText(String(v||'—'),P,y);y+=Math.round(28*S)};
  kv('المحل',ST.shop||ST.me.shop||'');kv('المندوب',ST.me.name);kv('العربية',ST.me.truck);kv('التاريخ',(r.date||'')+' '+(r.t||''));
  line();
  x.font=`700 ${Math.round(21*S)}px ${F}`;x.textAlign='right';x.fillText('الصنف',W-P,y);x.textAlign='left';x.fillText('الكمية',P,y);y+=Math.round(30*S);line(1);
  const qW=Math.round(120*S);
  const rows=r.type==='load'?r.lines.map(l=>({n:l.n,q:l.qty,u:l.u||unit(IT(l.n))})):r.lines.filter(l=>l.ret>0).map(l=>({n:l.n,q:l.ret,u:l.u||unit(IT(l.n))}));
  rows.forEach(o=>{
    x.font=`600 ${Math.round(22*S)}px ${F}`;x.textAlign='right';
    const ls=prWrap(x,o.n,W-2*P-qW-8);const y0=y;ls.forEach(t=>{x.fillText(t,W-P,y);y+=Math.round(29*S)});
    x.font=`700 ${Math.round(24*S)}px ${F}`;x.textAlign='left';x.direction='ltr';x.fillText(String(o.q),P,y0);x.direction='rtl';
    x.font=`500 ${Math.round(16*S)}px ${F}`;x.textAlign='left';x.fillText(o.u||'',P+x.measureText(String(o.q)).width+Math.round(30*S),y0+Math.round(6*S));
    y+=4;x.fillRect(P,y,W-2*P,1);y+=8;
  });
  y+=4;ctr('عدد الأصناف: '+rows.length,22,700);
  y+=Math.round(18*S);x.font=`500 ${Math.round(19*S)}px ${F}`;x.textAlign='right';x.fillText('توقيع المندوب: ....................',W-P,y);y+=Math.round(40*S);
  const out=document.createElement('canvas');out.width=W;out.height=Math.ceil((y+10)/8)*8;out.getContext('2d').drawImage(c,0,0);return out;
}
// تحويل الصورة لأوامر ESC/POS (أبيض وأسود)
function prBytes(cv){
  const W=cv.width,H=cv.height,d=cv.getContext('2d').getImageData(0,0,W,H).data,bw=W/8,parts=[[0x1B,0x40]];
  for(let y0=0;y0<H;y0+=240){
    const h=Math.min(240,H-y0),buf=new Uint8Array(8+bw*h);buf.set([0x1D,0x76,0x30,0,bw&255,bw>>8,h&255,h>>8]);
    for(let y=0;y<h;y++)for(let xb=0;xb<bw;xb++){let b=0;for(let k=0;k<8;k++){const i=((y0+y)*W+xb*8+k)*4;if((d[i]*.3+d[i+1]*.59+d[i+2]*.11)<150&&d[i+3]>100)b|=0x80>>k}buf[8+y*bw+xb]=b}
    parts.push(buf);
  }
  parts.push([0x1B,0x64,4]);
  const len=parts.reduce((a,p)=>a+p.length,0),all=new Uint8Array(len);let o=0;parts.forEach(p=>{all.set(p,o);o+=p.length});return all;
}
async function prConnect(pick){
  if(!navigator.bluetooth)throw new Error(/iPhone|iPad/.test(navigator.userAgent)?'الآيفون مش بيدعم الطباعة بالبلوتوث من المتصفح - استخدم «شارك كصورة» واطبعها من تطبيق البرنتر':'المتصفح ده مش بيدعم البلوتوث - افتح التطبيق من كروم، أو غيّر طريقة الطباعة لـ RawBT من الإعدادات');
  let dev=pick?null:PR.dev;
  if(!dev&&!pick&&PRID&&navigator.bluetooth.getDevices){try{dev=(await navigator.bluetooth.getDevices()).find(d=>d.id===PRID)||null}catch(e){}}
  if(!dev){
    try{dev=await navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:PR_SVCS})}
    catch(e){if(e&&e.name==='NotFoundError')throw new Error('ما اخترتش برنتر');throw new Error('مش قادرين نفتح البلوتوث - اتأكد إن البلوتوث والموقع شغالين في الموبايل')}
    PR.ch=null;
  }
  PR.dev=dev;PRID=dev.id;PRNAME=dev.name||'برنتر';prSave();
  if(PR.ch&&dev.gatt.connected)return PR.ch;
  let g;try{g=await dev.gatt.connect()}catch(e){throw new Error('مش قادرين نوصل للبرنتر «'+PRNAME+'» - اتأكد إنه شغال وقريب')}
  let ch=null;
  try{for(const s of await g.getPrimaryServices()){for(const c of await s.getCharacteristics()){if(c.properties.writeWithoutResponse||c.properties.write){ch=c;break}}if(ch)break}}catch(e){}
  if(!ch)throw new Error('البرنتر ده مش بيدعم الطباعة من المتصفح - غيّر طريقة الطباعة لـ RawBT من الإعدادات');
  PR.ch=ch;return ch;
}
async function prSend(ch,bytes){
  const fast=ch.properties.writeWithoutResponse&&ch.writeValueWithoutResponse,n=fast?180:100;
  for(let i=0;i<bytes.length;i+=n){
    const part=bytes.slice(i,i+n);
    if(fast){await ch.writeValueWithoutResponse(part);await new Promise(r=>setTimeout(r,18))}
    else await (ch.writeValueWithResponse?ch.writeValueWithResponse(part):ch.writeValue(part));
  }
}
function prB64(bytes){let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));return btoa(s)}
async function prPrint(pick){
  if(PR.busy)return;const r=reqById(UI.print);if(!r)return;
  PR.busy=true;PR.msg='بيجهز الورقة…';drawOverlays();
  try{
    const bytes=prBytes(await prCanvas(r));
    if(PRM==='rawbt'){location.href='intent:base64,'+prB64(bytes)+'#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;';PR.msg='اتبعت لتطبيق RawBT';}
    else{PR.msg='بيوصل للبرنتر…';drawOverlays();const ch=await prConnect(pick);PR.msg='بيطبع على «'+PRNAME+'»…';drawOverlays();await prSend(ch,bytes);PR.msg='';toast('اتطبع ✅')}
  }catch(e){PR.msg='';PR.ch=null;toast(e.message||'الطباعة ما نجحتش، جرّب تاني')}
  finally{PR.busy=false;drawOverlays()}
}
async function prShare(){
  const r=reqById(UI.print);if(!r)return;
  const cv=await prCanvas(r);
  cv.toBlob(async b=>{
    const f=new File([b],(r.type==='load'?'تحميل':'تفريغ')+'-'+r.no+'.png',{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'ورقة '+(r.type==='load'?'التحميل':'التفريغ')});return}}catch(e){if(e&&e.name==='AbortError')return}
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;document.body.appendChild(a);a.click();a.remove();
  },'image/png');
}
async function prPreview(){const r=reqById(UI.print),box=$('#prprev');if(!r||!box)return;const cv=await prCanvas(r);const b=$('#prprev');if(b)b.innerHTML=`<img alt="شكل الورقة" src="${cv.toDataURL('image/png')}">`}


/* ===== زرار الرجوع بتاع الموبايل =====
   كل ضغطة: تقفل لوحة الأرقام أو أي شاشة فوق، وإلا ترجع للصفحة اللي قبلها، لحد الشاشة الرئيسية، ومنها يخرج من التطبيق */
let NAV=[],NAVCUR=null,NAVBACK=false,HPOP_IGNORE=false;
const navOverlay=()=>!!(UI.set||UI.share||UI.skins||UI.pin||UI.print||UI.op||DV.sheet||DV.zoom);
function navSig(){return {screen:DV.screen,req:DV.req,hreq:DV.hreq,hist:DV.hist,tab:TAB,ph:DV.screen==='unload'&&UW?UW.phase:null,ui:DV.screen==='unload'&&UW&&UW.phase==='walk'?UW.i:null}}
function navHome(){const t=ST?tabsFor():[];return DV.screen==='home'&&(!t.length||TAB===t[0])}
function navTrack(){
  if(!ST||(LOCKED&&CRED)){NAV=[];NAVCUR=null;return}
  const s=navSig(),k=JSON.stringify(s);
  if(NAVCUR&&JSON.stringify(NAVCUR)===k)return;
  if(NAVBACK)NAVBACK=false;
  else if(navHome()||s.screen==='thanks')NAV=[];
  else if(NAVCUR)NAV.push(NAVCUR);
  NAVCUR=s;
}
function atRoot(){return !KP&&!navOverlay()&&(!ST||(LOCKED&&CRED)||navHome())}
function syncHist(){try{const need=!atRoot(),has=!!(history.state&&history.state.lu);if(need&&!has)history.pushState({lu:1},'');else if(!need&&has&&!HPOP_IGNORE){HPOP_IGNORE=true;history.back()}}catch(e){}}
function goBack(){
  if(KP){kpClose();return}
  if(UI.print){if(!PR.busy)UI.print=null;drawOverlays();return}
  if(UI.pin){UI.pin=false;drawOverlays();return}
  if(UI.share){UI.share=false;drawOverlays();return}
  if(UI.skins){UI.skins=false;drawOverlays();return}
  if(UI.set){UI.set=false;drawOverlays();return}
  if(UI.op){UI.op=null;drawOverlays();return}
  if(DV.zoom){DV.zoom=null;render();return}
  if(DV.sheet){DV.sheet=null;drawSheet();return}
  if(!ST||(LOCKED&&CRED))return;
  const p=NAV.pop();
  if(p&&p.screen!=='thanks'){DV.screen=p.screen;DV.req=p.req;DV.hreq=p.hreq;DV.hist=p.hist;TAB=p.tab;if(p.screen==='unload'&&UW&&p.ph){UW.phase=p.ph;if(p.ui!=null)UW.i=p.ui}}
  else{DV.screen='home';const t=tabsFor();if(t.length)TAB=t[0];NAV=[]}
  NAVBACK=true;window.scrollTo(0,0);render();
}
window.addEventListener('popstate',()=>{if(HPOP_IGNORE){HPOP_IGNORE=false;return}goBack();syncHist()});

/* ===== خانة الكمية: تحفظ الرقم (أو ناتج الحساب) في التحميل أو الزيادة ===== */
function qinApply(t){
  if(DV.screen==='fxload'){fxLApply(t);return}
  const fo=DV.screen==='fxorder',store=DV.screen==='load'?CART:fo?FXC:UW&&UW.extra;if(!store)return;
  const n=t.dataset.qn,v=evalExpr(t.value);
  if(v!=null&&v>0){const old=store[n];store[n]={qty:v,pieces:old&&old.pieces&&r3(sum(old.pieces))===v?old.pieces:null}}else delete store[n];
  const row=t.closest('.irow');if(row)row.classList.toggle('in',!!store[n]);
  const cnt=Object.keys(store).length,fc=$('#footcnt'),fb=$('#footbtn');
  if(fc)fc.textContent=fo?(cnt?fmt(cnt)+' صنف في الطلب':'لسه مفيش أصناف'):DV.screen==='load'?(cnt?fmt(cnt)+' صنف في التحميل':'لسه مفيش أصناف'):(cnt?fmt(cnt)+' صنف زيادة':'اكتب كمية الصنف اللي رجع');
  if(fb)fb.disabled=!cnt;
  clearTimeout(saveLocal.t);saveLocal.t=setTimeout(saveLocal,400);
}
/* ===== لوحة أرقام التطبيق (نفس فكرة لوحة الجرد في التطبيق المجمع) ===== */
function kpEl(){if(!KP)return null;if(KP.u)return $('#uret');const all=[...document.querySelectorAll('.qin')];if(KP.i!=null&&all[KP.i]&&all[KP.i].dataset.qn===KP.q)return all[KP.i];const j=all.findIndex(x=>x.dataset.qn===KP.q);if(j<0)return null;KP.i=j;return all[j]}
function kpDraw(){
  const box=$('#kp'),el=kpEl();if(!KP||!el){box.hidden=true;box.innerHTML='';return}
  const s=el.value,res=isExpr(s)?evalExpr(s):null;
  const name=KP.u?UW.list[UW.i]:KP.q;
  const k=(lbl,v,c)=>`<button type="button" class="${c||''}" data-k="${v}">${lbl}</button>`;
  box.innerHTML=`<div class="kpin"><div class="kphead"><span class="kpnm">${esc(name||'')}</span><span class="kpval">${esc(s||'0')}${res!=null?` <b>= ${res}</b>`:''}</span></div><div class="kpg">
  ${k('مسح','back','red')}${k('3','3')}${k('2','2')}${k('1','1')}
  ${k('×','×','op')}${k('6','6')}${k('5','5')}${k('4','4')}
  ${k('+','+','op')}${k('9','9')}${k('8','8')}${k('7','7')}
  ${k('.','.','op')}${k('0','0')}<button type="button" class="ent" data-k="next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5v7a3 3 0 0 1-3 3H5"/><path d="m9 11-4 4 4 4"/></svg>${KP.u&&UW.i===UW.list.length-1?'خلصت':'التالي'}</button>
  ${k('C','clear','red')}${k('رجوع','close','red')}</div></div>`;
  box.hidden=false;
  document.querySelector('main').style.paddingBottom=(box.offsetHeight+24)+'px';
}
function kpOpen(spec){
  document.querySelectorAll('.kpon').forEach(x=>x.classList.remove('kpon'));
  try{const a=document.activeElement;if(a&&a.blur&&a!==document.body)a.blur()}catch(e){}
  KP=Object.assign({fresh:true},spec);const el=kpEl();if(!el){kpClose();return}
  el.classList.add('kpon');document.body.classList.add('kpopen');kpDraw();syncHist();
  setTimeout(()=>{try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}},30);
}
function kpFinish(el){if(!el||!isExpr(el.value))return;const v=evalExpr(el.value);el.value=v==null?'':String(v);if(el.classList.contains('qin'))qinApply(el)}
function kpClose(){
  const el=kpEl();kpFinish(el);if(el)el.classList.remove('kpon');
  KP=null;document.body.classList.remove('kpopen');const box=$('#kp');box.hidden=true;box.innerHTML='';
  const m=document.querySelector('main');if(m)m.style.paddingBottom='';
  if(typeof syncHist==='function')syncHist();
}
// بعد أي رسم للشاشة: نرجّع تلوين الخانة المفتوحة، ولو الخانة اختفت نقفل اللوحة
function kpSync(){if(!KP)return;if(!kpOn()){kpClose();return}const el=kpEl();if(!el){kpClose();return}el.classList.add('kpon');document.body.classList.add('kpopen');kpDraw()}
function kpKey(k){
  const el=kpEl();if(!el){kpClose();return}
  if(k==='close'){kpClose();return}
  if(k==='next'){kpNext();return}
  let s=el.value||'';
  if(k==='back')s=s.slice(0,-1);
  else if(k==='clear')s='';
  else if(k==='×'||k==='+'){if(!s||/[×+.]$/.test(s))return;s+=k}
  else if(k==='.'){const last=s.split(/[×+]/).pop();if(KP.fresh){s='0.'}else{if(last.includes('.'))return;s+=last===''?'0.':'.'}}
  else{if(KP.fresh)s='';if(s.length>=24)return;s+=k}
  KP.fresh=false;el.value=s;
  if(el.classList.contains('qin'))qinApply(el);
  kpDraw();
}
function kpNext(){
  const el=kpEl();if(!el){kpClose();return}
  kpFinish(el);
  if(KP.u){
    if(A.unext()===false){kpDraw();return}
    render();
    if(DV.screen==='unload'&&UW&&UW.phase==='walk'&&$('#uret'))kpOpen({u:1});else kpClose();
    return;
  }
  const all=[...document.querySelectorAll('.qin')];let i=all.indexOf(el)+1;
  while(all[i]&&all[i].dataset.qn===el.dataset.qn)i++;
  if(all[i])kpOpen({q:all[i].dataset.qn,i});else{kpClose();toast('ده آخر صنف في القايمة')}
}
// اللوحة بتشتغل بالضغط (من غير ما الخانة تفقد التحديد)
$('#kp').addEventListener('pointerdown',e=>{if(e.target.closest('[data-k]'))e.preventDefault()});
$('#kp').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}kpKey(b.dataset.k)});
document.addEventListener('mousedown',e=>{const t=e.target;if(kpOn()&&t&&t.readOnly&&(t.classList.contains('qin')||t.id==='uret'))e.preventDefault()},true);
// الضغط على خانة كمية بيفتح اللوحة، والضغط على خانة تانية (زي البحث) بيقفلها
document.addEventListener('click',e=>{
  if(!kpOn())return;const t=e.target;
  if(t.classList&&t.classList.contains('qin')){kpOpen({q:t.dataset.qn,i:[...document.querySelectorAll('.qin')].indexOf(t)});return}
  if(t.id==='uret'){kpOpen({u:1});return}
},true);
document.addEventListener('focusin',e=>{const t=e.target;if(KP&&/^(INPUT|TEXTAREA)$/.test(t.tagName)&&!t.readOnly)kpClose()});
document.addEventListener('input',e=>{
  const t=e.target;
  if(UI.op&&(t.id==='opamt'||t.id==='opnote')){UI.op[t.id==='opamt'?'amt':'note']=t.value;if(t.id==='opnote'){const b=$('#opsug');if(b)b.innerHTML=custSug(t.value)}return}
  if(t.classList&&t.classList.contains('qin')){
    qinApply(t);return}
  if(t.classList&&t.classList.contains('rvin')&&DV.rv){DV.rv.notes[t.dataset.rv]=t.value;const b=$('#rvsend');if(b)b.textContent=rvBtnTxt();const btn=[...document.querySelectorAll('.rvb')].find(x=>x.dataset.id===t.dataset.rv);if(btn)btn.classList.toggle('on',!!t.value.trim());return}
  if(t.id==='siq'){DV.si.q=t.value;$('#silist').innerHTML=siRows();return}
  if(t.id==='lsearch'){DV.search=t.value;$('#list').innerHTML=itemRows(DV.search,CART)}
  else if(t.id==='fsearch'){DV.search=t.value;$('#list').innerHTML=itemRows(DV.search,FXC,null,true)}
  else if(t.id==='xsearch'){UW.search=t.value;$('#list').innerHTML=itemRows(UW.search,UW.extra,UW.list)}
  else if(t.dataset.sys){AC.sys[t.dataset.sys]=t.value;const c=ST.closings.find(x=>x.id===t.dataset.sys);$('#calc-'+c.id).innerHTML=calcHTML(c)}
  else if(t.dataset.acc){AC[t.dataset.acc]=t.value;const o=num(AC.aout),ex=num(AC.aexp)||0;$('#aexpv').innerHTML=money(ex);$('#adiff').innerHTML=diffPill(o==null?null:r3(o-(ST.acc.inSum-ex)))}
  else if(t.id==='sqty'&&DV.sheet){DV.sheet.qty=num(t.value)||0}
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;const t=e.target;
  if(t.classList&&t.classList.contains('qin')){e.preventDefault();const all=[...document.querySelectorAll('.qin')],i=all.indexOf(t);if(all[i+1])all[i+1].focus();else t.blur();return}
  if(t.id==='uret'){e.preventDefault();if(A.unext()!==false)render()}
  else if(t.id==='spiece'){e.preventDefault();A['sp-add']()}
  else if(t.id==='snote'){e.preventDefault();A['s-note']()}
  else if(t.id==='pin'){e.preventDefault();A.login()}
  else if(t.id==='lsearch'||t.id==='xsearch'){const v=enDigits(t.value.trim());const it=ITEMS().find(x=>(x.bc&&x.bc===v)||(x.bc2&&x.bc2===v));if(it){e.preventDefault();openSheet(it.n,t.id==='lsearch'?'load':'extra')}}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.si!=null&&DV.si){DV.si.list[+t.dataset.si].show=t.checked;DV.si.dirty=true;t.closest('.sirow').classList.toggle('on',t.checked);const h=$('#sihead');if(h)h.innerHTML=siHead();return}if(!t.files||!t.files[0])return;
  if(t.id==='scanfile')onScanFile(t.files[0]);
  else if((t.id==='opfile'||t.id==='opfile2')&&UI.op)downscale(t.files[0],1200,img=>{if(UI.op){UI.op.img=img;render()}});
  else if(t.id==='avfile')downscale(t.files[0],300,img=>act('photo',{img},'الصورة اتحطت'));
  else if(t.id==='shotfile')downscale(t.files[0],1200,img=>act('s_shot',{id:SP.sel,img},'الصورة اترفعت'));
});

/* ===== النت ===== */
function drawNet(){
  const el=$('#net'),c=navigator.connection,on=navigator.onLine,v=c&&typeof c.downlink==='number'&&c.downlink>0?c.downlink:null;
  let cls,txt;
  if(!on){cls='bad';txt='مفيش نت • استنى لما يرجع قبل ما تبعت'}
  else if(v==null){cls='ok';txt='متصل بالنت'}
  else if(v<1){cls='bad';txt=`النت ضعيف • ${fmt(v)} ميجا`}
  else if(v<3){cls='warn';txt=`النت متوسط • ${fmt(v)} ميجا`}
  else{cls='ok';txt=`النت كويس • ${fmt(v)} ميجا`}
  el.className='net '+cls;el.innerHTML=WIFI+'<span>'+txt+'</span>';
}
addEventListener('online',drawNet);addEventListener('offline',drawNet);
try{navigator.connection&&navigator.connection.addEventListener('change',drawNet)}catch(e){}

/* ===== الانترو (كل مرة التطبيق يتفتح) + صوت متركّب في المتصفح (من غير ملفات) ===== */
let SND=true;try{SND=localStorage.getItem('mdq-lu-snd')!=='off'}catch(e){}
let IAC=null;

// صوت متركّب بالكامل في المتصفح (من غير ملفات): موتور داخل وبيهدي، فرامل، وزمارة
function inNoise(){const ac=IAC;const n=ac.sampleRate*1.5,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b}
function inEngine(t){const ac=IAC;
  const out=ac.createGain();out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(.55,t+.15);out.gain.setValueAtTime(.55,t+.9);out.gain.linearRampToValueAtTime(0,t+1.6);
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(900,t);lp.frequency.linearRampToValueAtTime(350,t+1.4);lp.Q.value=4;
  const shaper=ac.createWaveShaper(),c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;c[i]=Math.tanh(3*x)}shaper.curve=c;
  lp.connect(shaper).connect(out).connect(ac.destination);
  // دقات الموتور: مذبذبين منشار + تضمين سريع
  [[1,.5],[2.01,.3],[.5,.6]].forEach(([m,v])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(95*m,t);o.frequency.exponentialRampToValueAtTime(140*m,t+.35);o.frequency.exponentialRampToValueAtTime(48*m,t+1.4);g.gain.value=v;o.connect(g).connect(lp);o.start(t);o.stop(t+1.7)});
  const lfo=ac.createOscillator(),lg=ac.createGain();lfo.type='square';lfo.frequency.setValueAtTime(34,t);lfo.frequency.linearRampToValueAtTime(16,t+1.4);lg.gain.value=.35;lfo.connect(lg).connect(out.gain);lfo.start(t);lfo.stop(t+1.7);
  // هدير (نويز واطي)
  const nz=ac.createBufferSource();nz.buffer=inNoise();const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=160;bp.Q.value=.8;const ng=ac.createGain();ng.gain.value=.5;nz.connect(bp).connect(ng).connect(lp);nz.start(t);nz.stop(t+1.6);
}
function inBrakes(t){const ac=IAC;
  const nz=ac.createBufferSource();nz.buffer=inNoise();const hp=ac.createBiquadFilter();hp.type='bandpass';hp.frequency.value=2600;hp.Q.value=6;
  const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.05);g.gain.exponentialRampToValueAtTime(.01,t+.55);
  nz.connect(hp).connect(g).connect(ac.destination);nz.start(t);nz.stop(t+.6);
  const o=ac.createOscillator(),og=ac.createGain(),v=ac.createOscillator(),vg=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(2300,t);o.frequency.linearRampToValueAtTime(1900,t+.5);v.frequency.value=28;vg.gain.value=90;v.connect(vg).connect(o.frequency);
  og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(.06,t+.04);og.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(og).connect(ac.destination);o.start(t);v.start(t);o.stop(t+.55);v.stop(t+.55);
}
function inHorn(t){const ac=IAC;
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;lp.connect(ac.destination);
  [0,.3].forEach(d=>{[311,370,466].forEach(f=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.26,t+d+.02);g.gain.setValueAtTime(.26,t+d+.2);g.gain.linearRampToValueAtTime(0,t+d+.25);o.connect(g).connect(lp);o.start(t+d);o.stop(t+d+.27)})});
}

// الموبايل ممكن يمنع الصوت لحد ما حد يلمس الشاشة: بنحاول، ولو اتمنع الانترو بيكمّل من غير صوت
function inSounds(fromMs){
  try{IAC=IAC||new (window.AudioContext||window.webkitAudioContext)();
    const go=()=>{if(IAC.state!=='running')return;const f=(fromMs||0)/1000,t=IAC.currentTime+.02-f;if(f<.2)inEngine(t);if(f<1.18)inBrakes(t+1.18);if(f<1.7)inHorn(t+1.7)};
    const p=IAC.resume();if(p&&p.then)p.then(go,()=>{});else go()}catch(e){}
}
const SVG_SND_ON='<svg viewBox="0 0 24 24" fill="none" stroke="#1D2330" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const SVG_SND_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="#1D2330" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 6 6M22 9l-6 6"/></svg>';
(function intro(){
  const el=$('#intro');if(!el)return;
  const btn=$('#insnd'),t0=Date.now();let done=false;
  const draw=()=>{btn.innerHTML=SND?SVG_SND_ON:SVG_SND_OFF};draw();
  const end=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>el.remove(),400)};
  btn.addEventListener('click',e=>{e.stopPropagation();SND=!SND;try{localStorage.setItem('mdq-lu-snd',SND?'on':'off')}catch(_){}draw();if(SND)inSounds(Date.now()-t0);else if(IAC)IAC.suspend()});
  el.addEventListener('click',end);
  el.classList.add('go');if(SND)inSounds(0);
  setTimeout(end,3300);
})();

setInterval(drawNet,5000);

/* ===== تحديث تلقائي كل 20 ثانية ===== */
function snap(){if(!ST)return {};return {notes:ST.me.role==='مندوب'?pendingNotes().length:0,done:(ST.reqs||[]).filter(r=>r.status==='done').length,shots:(ST.reqs||[]).filter(r=>r.shot).length,newReq:(ST.sreqs||[]).filter(r=>r.status==='sent').length,pend:(ST.closings||[]).filter(c=>c.status==='مستني').length,fx:ST.fx&&ST.fx.order?ST.fx.order.status:''}}
const typing=()=>{const a=document.activeElement;return a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.id!=='scanfile'};
async function poll(){
  if(BUSY||!CRED||!ST||document.hidden)return;
  const b=snap();
  try{await call('state')}catch(e){return}
  const a=snap();
  if(a.notes>b.notes){toast('الدعم بعتلك ملاحظة');buzz()}
  else if(a.shots>b.shots){toast('الدعم رفع صورة السيستم - راجع طلبك عليها');buzz()}
  else if(a.done>b.done){toast('الجودة اعتمدت الطلب ✅');buzz()}
  else if(a.newReq>b.newReq){toast('وصل طلب جديد');buzz()}
  else if(a.pend>b.pend){toast('وصل تسليم جديد');buzz()}
  else if(a.fx!==b.fx&&a.fx==='اتوزع'){toast('🏭 نصيبك من المصنع جاهز');buzz()}
  else if(a.fx!==b.fx&&a.fx==='إعادة عد'){toast('🏭 المصنع طالب تعيد العد');buzz()}
  else if(a.fx!==b.fx&&b.fx==='مستني المصنع'&&!a.fx){toast('🏭 المصنع وافق، والتحميل راح للدعم');buzz()}
  if(!typing()&&!DV.sheet&&!UI.skins&&!UI.share&&!UI.set&&!UI.pin&&!UI.print&&!UI.op&&!KP)render();
}
setInterval(poll,20000);

/* ===== البداية ===== */
applySkin();drawNet();
if(CRED&&bioGet()){LOCKED=true;setTimeout(bioAuto,100)}
if(CRED){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
if(CRED){$('#view').innerHTML='<div class="phone"><p class="muted c" style="padding-top:40px">بيحمّل…</p></div>';loadLocal();(function boot(){call('state').then(()=>render()).catch(e=>{if(/الرقم السري غلط|متوقف/.test(e.message)){CRED=null;ST=null;credClear();render();toast(e.message)}else{$('#view').innerHTML='<div class="phone"><div class="card c" style="margin-top:30px"><p>'+esc(e.message)+'</p><button class="btn primary" id="retry">حاول تاني</button></div></div>';$('#retry').onclick=()=>{$('#view').innerHTML='<div class="phone"><p class="muted c" style="padding-top:40px">بيحمّل…</p></div>';boot()}}})})()}
else render();
