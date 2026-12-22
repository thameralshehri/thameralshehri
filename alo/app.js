/* وصلك الرد · المشهد مرسوم مسبقا، والجوال شاشة HTML حقيقية مركبة على زوايا الجوال في كل إطار */
(()=>{'use strict';
const $=s=>document.querySelector(s),app=$('#app'),scr=$('#scr'),bg=$('#bg'),fg=$('#fg'),B=bg.getContext('2d'),F=fg.getContext('2d'),cap=$('#cap'),cta=$('#cta'),skip=$('#skip');
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('reply-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('reply-'+k,JSON.stringify(v))}catch{}}};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),cl=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
let g='m',ch='call',name='',S=null,run=0,seq=null,W=0,H=0,D=1,mode='';
const T=t=>gx(t,g),esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');

/* ---------- صور ---------- */
const imgs={};
function pic(src){return imgs[src]??=new Promise((ok,no)=>{let n=0;const go=()=>{const i=new Image();i.decoding='async';i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ok(i));i.onerror=()=>++n<3?setTimeout(go,700*n):(delete imgs[src],no(new Error(src)));i.src=src+(n?'?r='+n:'')};go()})}
const plates={};async function plate(k){const [a,b]=await Promise.all([pic(`img/${k}.webp`),pic(`img/${k}-b.webp`)]);return plates[k]={a,b}}
const seqs={};
function loadSeq(g){return seqs[g]??=(async()=>{const m=await(await fetch(`img/${g}/m.json`)).json();const fr=new Array(m.f.length);let i=0;
  const w=async()=>{while(i<fr.length){const k=i++;fr[k]=await pic(`img/${g}/${String(k).padStart(2,'0')}.webp`)}};
  const [hold,rest]=await Promise.all([pic(`img/${g}/hold.webp`),pic(`img/${g}/rest.webp`),w(),w(),w(),w(),w(),w()]);return{m,fr,hold,rest}})().catch(e=>{delete seqs[g];throw e})}

/* ---------- كاميرا ورسم ---------- */
const cam={z:1,x:.5,y:.4},to={...cam};let camA=null,px=0,py=0,mx=0,my=0,cur='sun',nxt=null,mix=0,blur=0,fi=-1,bob=0,dirty=true,shake=0;
function size(){W=app.clientWidth;H=app.clientHeight;D=Math.min(devicePixelRatio||1,2);for(const c of[bg,fg]){c.width=Math.round(W*D);c.height=Math.round(H*D)}if(mode==='held')Object.assign(cam,heldCam())}
addEventListener('resize',size);
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
function view(){const s=Math.max(W,H)*cam.z*1.015;let x=W/2-(cam.x+px*.014)*s,y=H/2-(cam.y+py*.010+bob)*s;return{s,x:cl(x,W-s,0),y:cl(y,H-s,0)}}
function move(p,ms){const f={z:cam.z,x:cam.x,y:cam.y,b:blur},t0=performance.now();ms=RM?1:ms;return new Promise(r=>{camA=n=>{const t=cl((n-t0)/ms,0,1),k=io(t);cam.z=f.z*Math.pow(p.z/f.z,k);cam.x=lerp(f.x,p.x,k);cam.y=lerp(f.y,p.y,k);if('b'in p)blur=lerp(f.b,p.b,k);if(t===1){camA=null;r()}}})}
const homeCam=()=>W>H?{z:1,x:.5,y:.36,b:0}:{z:1.0,x:.5,y:.5,b:0};
function quadOf(i){return seq.m.f[i].c}
const ctr=q=>[(q[0]+q[2]+q[4]+q[6])/4,(q[1]+q[3]+q[5]+q[7])/4];
function ringCam(){const c=ctr(quadOf(0));return{z:W>H?1.35:1.55,x:c[0],y:c[1]-(W>H?.05:.07),b:0}}
function heldCam(){const q=quadOf(seq.m.f.length-1),c=ctr(q),qh=Math.hypot(q[6]-q[0],q[7]-q[1]),qw=Math.hypot(q[2]-q[0],q[3]-q[1]),b=Math.max(W,H)*1.015;return{z:Math.max(1,Math.min(H*.90/(qh*b),W*.80/(qw*b))),x:c[0],y:c[1],b:1}}
/* دخان المبخرة وغبار الضوء */
const puff=document.createElement('canvas');puff.width=puff.height=64;{const c=puff.getContext('2d'),q=c.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,236,214,.5)');q.addColorStop(1,'rgba(255,236,214,0)');c.fillStyle=q;c.fillRect(0,0,64,64)}
const dust=Array.from({length:26},(_,i)=>({x:.3+.42*((i*.618)%1),y:.2+.5*((i*.381+.2)%1),s:.4+((i*.77)%1),p:i*1.7}));
function drawImg(c,im,v){c.drawImage(im,v.x*D,v.y*D,v.s*D,v.s*D)}
let last=0;
function tick(n){requestAnimationFrame(tick);if(document.hidden)return;camA&&camA(n);const dt=Math.min(50,n-last);last=n;
  px+=(mx-px)*.05;py+=(my-py)*.05;bob=RM||mode==='held'?0:Math.sin(n/1900)*.0022;const v=view(),P=plates[cur];if(!P)return;
  B.globalAlpha=1;drawImg(B,blur>.995?P.b:P.a,v);if(nxt&&plates[nxt]){B.globalAlpha=mix;drawImg(B,plates[nxt].a,v)}
  if(blur>.01&&blur<=.995){B.globalAlpha=blur;drawImg(B,P.b,v)}
  if(!RM&&blur<.9){const a=(1-blur);for(let i=0;i<9;i++){const t=((n/5200+i/9)%1),x=.5237+Math.sin(t*5+n/2600+i)*.010*t,y=.548-t*.17,r=(.006+t*.030);B.globalAlpha=a*.42*Math.sin(Math.PI*Math.min(1,t*1.15))*(t<.87?1:0);B.drawImage(puff,(v.x+(x-r/2)*v.s)*D,(v.y+(y-r)*v.s)*D,r*v.s*D,r*2.1*v.s*D)}
    if(cur!=='night')for(const d of dust){const x=d.x+Math.sin(n/7000+d.p)*.03,y=d.y+Math.cos(n/9000+d.p)*.02,r=.0016*d.s*v.s*D;B.globalAlpha=a*.35*(.5+.5*Math.sin(n/1300+d.p));B.fillStyle='#ffe6b8';B.beginPath();B.arc((v.x+x*v.s)*D,(v.y+y*v.s)*D,r,0,7);B.fill()}}
  B.globalAlpha=1;
  F.clearRect(0,0,fg.width,fg.height);
  if(seq&&fi>=0){const L=seq.m.f.length-1,m=seq.m.f[fi],im=fi===L?seq.hold:fi===0?seq.rest:seq.fr[fi],b=fi===L?seq.m.hold:fi===0?seq.m.rest:m.b,j=shake?Math.sin(n*.33)*.0011*shake:0;
    F.drawImage(im,(v.x+(b[0]+j)*v.s)*D,(v.y+b[1]*v.s)*D,b[2]*v.s*D,b[3]*v.s*D);place(m.c,v,j)}
}
/* تركيب شاشة HTML على أربع زوايا */
function place(q,v,j){const p=[];for(let i=0;i<4;i++)p.push(v.x+(q[i*2]+j)*v.s,v.y+q[i*2+1]*v.s);
  const[x0,y0,x1,y1,x2,y2,x3,y3]=p,dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,de=dx1*dy2-dx2*dy1;
  if(Math.abs(de)<1e-6){scr.style.visibility='hidden';return}
  const G=(sx*dy2-dx2*sy)/de,K=(dx1*sy-sx*dy1)/de,w=390,h=841;
  const a=(x1-x0+G*x1)/w,b=(x3-x0+K*x3)/h,d=(y1-y0+G*y1)/w,e=(y3-y0+K*y3)/h;
  scr.style.transform=`matrix3d(${[a,d,0,G/w,b,e,0,K/h,0,0,1,0,x0,y0,0,1].map(n=>+n.toFixed(7)).join()})`;scr.style.visibility=(fi>seq.m.n[1]&&fi<=seq.m.n[2])?'hidden':'visible'}
async function play(a,b,fps){const t0=performance.now(),n=Math.abs(b-a),d=Math.sign(b-a);if(RM){fi=b;return}return new Promise(r=>{const f=t=>{const k=cl(Math.floor((t-t0)/1000*fps),0,n);fi=a+d*k;k<n?requestAnimationFrame(f):r()};requestAnimationFrame(f)})}

/* ---------- صوت ---------- */
const VO=new Audio();VO.preload='auto';VO.setAttribute('playsinline','');
let AC=null,out=null,muted=store.get('mute',false),ringT=null,VT=null;
function audio(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();out=AC.createGain();out.gain.value=muted?0:.8;out.connect(AC.destination);room()}if(AC.state!=='running')AC.resume().catch(()=>{})}
function room(){const b=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.985+(Math.random()*2-1)*.015;d[i]=l*Math.min(1,i/4000,(d.length-i)/4000)}const s=AC.createBufferSource(),q=AC.createGain();s.buffer=b;s.loop=true;q.gain.value=.22;s.connect(q).connect(out);s.start()}
function tone(f,t,d,v,type='sine',f2){if(!AC)return;const o=AC.createOscillator(),q=AC.createGain(),s=AC.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);f2&&o.frequency.exponentialRampToValueAtTime(f2,s+d);q.gain.setValueAtTime(0,s);q.gain.linearRampToValueAtTime(v,s+.006);q.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(q).connect(out);o.start(s);o.stop(s+d+.02)}
function hiss(d,v,f){if(!AC)return;const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/x.length);const s=AC.createBufferSource(),q=AC.createGain(),l=AC.createBiquadFilter();s.buffer=b;l.type='bandpass';l.frequency.value=f;q.gain.value=v;s.connect(l).connect(q).connect(out);s.start()}
const mar=(f,t)=>{tone(f,t,.5,.16);tone(f*4,t,.12,.035)};
function buzz(d){for(let i=0;i<d*24;i++)tone(150+(i%2)*14,i/24,.05,.075,'triangle')}
function ringOnce(){[523,659,784,659,880,784].forEach((f,i)=>mar(f,i*.17));buzz(.9);shake=1;setTimeout(()=>shake=0,950)}
function ringOn(){ringOff();ringOnce();ringT=setInterval(ringOnce,2300)}function ringOff(){clearInterval(ringT);ringT=null;shake=0}
const ding=()=>{mar(784,0);mar(1175,.13);buzz(.3);shake=1;setTimeout(()=>shake=0,350)},tap=()=>tone(1500,0,.04,.05);
function setMute(m){muted=m;store.set('mute',m);$('#mute').setAttribute('aria-pressed',m);$('#mute').setAttribute('aria-label',m?'تشغيل الصوت':'كتم الصوت');if(out)out.gain.value=m?0:.8;VO.muted=m}
$('#mute').onclick=()=>{audio();setMute(!muted)};setMute(muted);
document.addEventListener('visibilitychange',()=>{if(document.hidden){VO.paused||VO.ended||(VO.pause(),VO._p=1);AC&&AC.suspend().catch(()=>{})}else{AC&&AC.resume().catch(()=>{});VO._p&&(VO._p=0,VO.play().catch(()=>{}))}});

/* ---------- شاشات الجوال ---------- */
const PH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11 11 0 003.6.6 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z"/></svg>';
const clock={sun:'5:52',night:'8:24'};
const bar=()=>`<div class="sb"><span>${clock[cur]||'5:52'}</span><u></u><i></i></div>`,hb='<div class="home"></div>';
function show(h,live){scr.innerHTML=h;scr.inert=!live}
/* شاشة رئيسية بأيقونات خاصة بالتجربة */
const IC=(c,p)=>`<svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" rx="16" fill="${c[0]}"/><g fill="none" stroke="${c[1]}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${p}</g></svg>`;
const c1=['#8f2a28','#ffe9c9'],c2=['#f1dfbe','#6d1f1e'],c3=['#17493f','#f3d49b'],c4=['#c68a3c','#2a1709'],c5=['#2b1a14','#efc987'];
const APPS=[['التقويم',c2,'<path d="M15 19h30v27H15zM15 27h30M23 14v8M37 14v8M24 36h12"/>'],['الصور',c3,'<path d="M13 44l12-15 8 9 6-6 8 12zM39 22h.1" />'],['الخرائط',c4,'<path d="M30 47c9-10 13-15 13-21a13 13 0 10-26 0c0 6 4 11 13 21zM30 26h.1"/>'],['الساعة',c5,'<circle cx="30" cy="30" r="15"/><path d="M30 21v9l6 5"/>'],
['الملاحظات',c1,'<path d="M19 14h22v32H19zM25 23h10M25 30h10M25 37h6"/>'],['الطقس',c4,'<circle cx="30" cy="30" r="7"/><path d="M30 15v3M30 42v3M15 30h3M42 30h3M20 20l2 2M38 38l2 2M40 20l-2 2M22 38l-2 2"/>'],['الصلاة',c3,'<path d="M15 46V33h24v13zM18 33c0-7 5-8 9-12 4 4 9 5 9 12M27 21v-4M45 46V21l-3 3M23 46v-4a4 4 0 018 0v4"/>'],['المفضلة',c2,'<path d="M30 15l4.5 9.5 10.5 1.3-7.7 7.2 2 10.3L30 38l-9.3 5.3 2-10.3-7.7-7.2 10.5-1.3z"/>'],
['قهوتي',c5,'<path d="M17 24h22v9a11 11 0 01-22 0zM39 26h3a4 4 0 010 9h-4M24 13v5M32 13v5"/>'],['رياضة',c1,'<path d="M15 30h30M20 21v18M40 21v18M15 26v8M45 26v8"/>'],['ملفاتي',c4,'<path d="M14 20h12l4 4h16v20H14z"/>'],['الإعدادات',c3,'<path d="M15 22h16M41 22h4M15 38h4M29 38h16"/><circle cx="36" cy="22" r="4.5"/><circle cx="24" cy="38" r="4.5"/>'],
['المتجر',c2,'<path d="M17 23h26l-2 23H19zM24 23v-3a6 6 0 0112 0v3"/>'],['الموسيقى',c5,'<path d="M24 40V18l18-4v22"/><circle cx="20" cy="40" r="4"/><circle cx="38" cy="36" r="4"/>'],['القرآن',c3,'<path d="M30 21c-4-3-9-4-15-4v24c6 0 11 1 15 4 4-3 9-4 15-4V17c-6 0-11 1-15 4zM30 21v24"/>'],['المحفظة',c1,'<path d="M14 20h28v6M14 20v24h32V26H14M39 35h.1"/>']];
const DOCK=[['الهاتف',c3,'<path d="M20 15l6 2 2 8-4 3a22 22 0 008 8l3-4 8 2 2 6c0 3-3 5-6 5-12 0-24-12-24-24 0-3 2-6 5-6z"/>'],['الإيميل',c1,'<path d="M13 19h34v23H13zM13 20l17 13 17-13"/>'],['الرسائل',c2,'<path d="M14 17h32v22H29l-9 8v-8h-6z"/>'],['الكاميرا',c5,'<path d="M13 21h9l3-5h10l3 5h9v23H13z"/><circle cx="30" cy="32" r="7"/>']];
const ico=([n,c,p],b)=>`<span class="ap">${b?'<em>1</em>':''}${IC(c,p)}<small>${n}</small></span>`;
const homeScr=(n={t:S.head,mail:1})=>`<div class="wall hm">${bar()}<div class="gr">${APPS.map((a,i)=>`<button type="button" data-a="${i}">${ico(a)}</button>`).join('')}</div><div class="dk">${DOCK.map((a,i)=>`<button type="button" ${i===1?'id="mailapp"':`data-a="d${i}"`}>${ico(a,i===1&&n.mail)}</button>`).join('')}</div>${n.t?`<button class="ntf ban" type="button" ${n.mail?'id="open"':''}>${n.mail?IC(c1,DOCK[1][2]):IC(c2,DOCK[2][2])}<span><b>ثامر الشهري</b><span>${T(n.t)}</span></span></button>`:''}${hb}</div>`;
/* لو ضغط تطبيق ثاني والنتيجة تنتظره */
const JOKE={8:'القهوة بعدين، شف{|ي} وش وصلك',9:'التمرين يستنى، النتيجة لا',5:'الجو حلو، افتح{|ي} الإيميل',13:'خل{|ي} الأغنية بعد النتيجة',3:'مر عليك ثلاث أيام، باقي ثواني',4:'لا تكتب{|ين} شي، اقرا{|ي} الإيميل أول',15:'المحفظة لها علاقة بالنتيجة، افتح{|ي} الإيميل',12:'مو وقت تسوق',1:'الصور موجودة، النتيجة أهم',0:'موعدك الحين مع الإيميل',d0:'ثامر ما يبي اتصال، افتح{|ي} الإيميل',d3:'صورة للذكرى بعد ما تقرا{|ين} الرد',d2:'النتيجة في الإيميل'};
scr.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;tap();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');toast(T(JOKE[b.dataset.a]||'النتيجة تنتظرك في الإيميل'))});
const lock=n=>`<div class="wall lock">${bar()}<div class="clk">${clock[cur]||'5:52'}</div><div class="dt">الثلاثاء</div>${n?`<button class="ntf" type="button" id="open"><svg viewBox="0 0 50 50"><rect width="50" height="50" rx="13" fill="#8f2a28"/><path d="M11 16h28v19H11zM11 17l14 10 14-10" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg><span><b>ثامر الشهري</b><span>${T(S.head)}</span></span></button>`:''}${hb}</div>`;
const incoming=k=>`<div class="wall ring">${bar()}<div class="av">ث</div><h3>ثامر الشهري</h3><p>${k?'يتصل بك مرة ثانية':'يتصل بك'}</p><div class="acts"><button type="button" class="y" id="yes"><i>${PH}</i>رد</button><button type="button" class="n" id="no"><i>${PH}</i>رفض</button></div>${hb}</div>`;
const live=()=>`<div class="wall ring live">${bar()}<div class="av">ث</div><h3>ثامر الشهري</h3><p id="tm">00:00</p><div class="wav">${'<i></i>'.repeat(15)}</div><div class="sub" aria-live="polite"><span id="sub"></span></div><div class="pk" id="pk"></div><button type="button" class="hang" id="hang" aria-label="إنهاء المكالمة">${PH}</button>${hb}</div>`;
const pdf=()=>S.id==='offer'||S.id==='fresh';
const mail=sum=>`<div class="mail">${bar()}<div class="mh"><button type="button" id="mback" aria-label="رجوع للبريد"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>البريد الوارد</button></div><div class="mb" tabindex="0"><h3>${T(S.head)}</h3><div class="fr"><div class="a">ث</div><div><b>ثامر الشهري</b><small>${name?'إلى '+esc(name):'إلي'}</small></div><time>${clock[cur]||'5:52'}</time></div><p>${name?`أهلا ${esc(name)}،`:'أهلا بك،'}</p>${sum?'<p>مثل ما وعدتك في المكالمة، هذا كلامنا مكتوب.</p>':''}<p>${T(S.lead)}</p><p>${T(S.why)}</p><p>${S.kind==='no'||S.kind==='wait'?'وللأمانة، ':''}${T(S.good)}</p><p>${T(S.next)}</p>${pdf()?`<button type="button" class="att" id="att"><i>PDF</i><span>العرض الوظيفي<small>240 ك.ب</small></span></button>`:''}<p class="sg">تحياتي،<br>ثامر الشهري<br><small>أخصائي استقطاب</small></p><div id="thr"></div></div><div class="mt"><button type="button" id="del"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5"/></svg>حذف</button><button type="button" id="rep"><svg viewBox="0 0 24 24"><path d="M14 7l6 5-6 5v-3.500c-5 0-8 1-10 4 0-5 4-8 10-8z"/></svg>رد</button><button type="button" id="done"><svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>تم</button></div>${hb}</div>`.replace('3.500c','3.5c').replace('12.500l4.500 4.500L19 7.500','12.5l4.5 4.5L19 7.5');
const REP={yes:[['موافق{|ة}، ومتحمس{|ة} أبدأ','حياك معنا. بيوصلك كل شي تحتاجه قبل يوم المباشرة.'],['أحتاج وقت أفكر','حقك. خذ{|ي} راحتك لين الخميس، ولو احتجت{|ي} مكالمة أنا موجود.'],['ممكن نتكلم عن الراتب؟','أكيد. بتصل عليك بكرة الساعة 11 ونمشي على العرض بند بند.']],
no:[['شكرا على وضوحك','العفو، هذا حقك. الله يوفقك، وأتمنى نلتقي في شاغر ثاني.'],['وش أطور في نفسي؟',null],['أشوف القرار غير منصف','من حقك تعترض{|ين}. اكتب{|ي} لي النقطة اللي تشوفها، وأرجع للفريق وأرد عليك قبل الخميس.']]};
REP.wait=REP.no;REP.next=[['مناسب لي الموعد','ممتاز، ثبت الموعد. بيوصلك الرابط قبلها بيوم.'],['ممكن موعد ثاني؟','أكيد. {عطني|عطيني} وقتين يناسبونك وأرتبها مع المدير.'],['وش أجهز للمقابلة؟',null]];
/* يرجع done أو del */
function readMail(sum){show(mail(sum),true);return new Promise(r=>{const mb=$('.mb');$('#done').onclick=$('#mback').onclick=()=>{tap();r('done')};$('#del').onclick=()=>{tap();hiss(.25,.12,2600);$('.mail').classList.add('gone');setTimeout(()=>r('del'),RM?0:420)};
  if($('#att'))$('#att').onclick=()=>toast('العرض تخيلي، والفرحة حقيقية');
  $('#rep').onclick=()=>{tap();if($('.qs')){mb.scrollTo({top:1e5,behavior:'smooth'});return}const L=(S.id==='redirect'?REP.next:REP[S.kind]);$('#thr').insertAdjacentHTML('beforeend',`<div class="qs">${L.map((q,i)=>`<button type="button" data-q="${i}">${T(q[0])}</button>`).join('')}</div>`);mb.scrollTo({top:1e5,behavior:'smooth'});
    document.querySelectorAll('[data-q]').forEach(b=>b.onclick=async()=>{const q=L[b.dataset.q];tap();acts.rep=T(q[0]);$('.qs').remove();$('#rep').disabled=true;const th=$('#thr');th.insertAdjacentHTML('beforeend',`<div class="me">${T(q[0])}</div>`);mb.scrollTo({top:1e5,behavior:'smooth'});hiss(.3,.10,1800);await wait(1300);if(!th.isConnected)return;th.insertAdjacentHTML('beforeend','<div class="ty"><i></i><i></i><i></i></div>');mb.scrollTo({top:1e5,behavior:'smooth'});await wait(1700);if(!th.isConnected)return;$('.ty').remove();mar(784,0);th.insertAdjacentHTML('beforeend',`<div class="he"><b>ثامر الشهري</b>${T(q[1]||S.grow)}</div>`);mb.scrollTo({top:1e5,behavior:'smooth'})})}})}
let acts={};
const click=id=>new Promise(r=>{$(id).onclick=()=>{tap();r()}});

/* ---------- السيناريو العشوائي: ما يتكرر إلا بعد ما تشوفها كلها ---------- */
function draw(){let bag=store.get('bag',[]).filter(i=>SCENES.some(s=>s.id===i));if(!bag.length){bag=SCENES.map(s=>s.id);for(let i=bag.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}const l=store.get('last','');if(bag.at(-1)===l)bag.unshift(bag.pop())}
  const id=bag.pop();store.set('bag',bag);store.set('last',id);const seen=[...new Set([...store.get('seen',[]),id])];store.set('seen',seen);return SCENES.find(s=>s.id===id)}
const caption=(b,s)=>{cap.children[0].textContent=b;cap.children[1].textContent=s;cap.classList.add('v')};
async function fade(k,ms){if(k===cur)return;nxt=k;const t0=performance.now();await new Promise(r=>{const f=t=>{mix=cl((t-t0)/ms,0,1);mix<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});cur=k;nxt=null;mix=0}
class Stop extends Error{}
/* الصوت: عنصر واحد ينفتح مع اللمسة، وكل المقاطع تنزل قبل المكالمة */
const blobs={};
fetch('voice/t.json?v=6').then(r=>r.ok?r.json():null).then(j=>VT=j).catch(()=>{});
const loadV=n=>blobs[n]??=VT&&VT[n]?fetch(`voice/${n}.mp3?v=6`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b)).catch(()=>{delete blobs[n];return null}):Promise.resolve(null);
function unlock(){VO.muted=true;VO.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';const p=VO.play();p&&p.then(()=>VO.pause()).catch(()=>{});for(const k in blobs)blobs[k].then(v=>v===null&&delete blobs[k])}
/* يشغل مقطع ويمشي الكلام معه. اذا ما فيه صوت او علق يكمل بالنص. يرجع رقم الجملة اللي وقف عندها */
async function say(n,L,sub,stop,from=0){const u=await Promise.race([loadV(n),wait(4000).then(()=>null)]);let at=from,off=false;stop.then(()=>off=true);await 0;if(off)return at;
  if(u){VO.pause();VO.src=u;VO.muted=muted;const Q=VT[n];const ok=await Promise.race([VO.play().then(()=>true,()=>false),wait(2500).then(()=>false)]);
    if(ok&&!off){if(from&&Q[from])try{VO.currentTime=Q[from]}catch{}sub(L[from]);let tm;const r=await Promise.race([stop.then(()=>'stop'),new Promise(r=>{let last=-1,still=0;VO.onended=()=>r('end');VO.onerror=()=>r('bad');tm=setInterval(()=>{const c=VO.currentTime;if(document.hidden)return;let i=at;while(i<L.length-1&&c>=Q[i+1]-.1)i++;if(i!==at)sub(L[at=i]);if(VO.ended||VO.duration&&c>=VO.duration-.05)return r('end');still=c===last?still+1:0;last=c;if(still>25)r('bad')},100)})]);clearInterval(tm);VO.onended=VO.onerror=null;VO.pause();if(r!=='bad')return at}
    if(off)return at}
  for(let i=at;i<L.length&&!off;i++){sub(L[at=i]);await Promise.race([stop,wait(Math.max(1900,L[i].length*78))])}return at}

async function start(){const me=++run,ok=()=>{if(me!==run)throw new Stop()};audio();ringOff();VO.pause()
  try{
    S=draw();acts={hang:0,del:0,no:0};name=$('#nm').value.trim();document.activeElement?.blur();
    app.className='is-run';$('#home').hidden=$('#end').hidden=true;mode='';fi=-1;scr.style.visibility='hidden';
    const end=Math.random()<.62?'sun':'night';
    if(!seq||seq.g!==g||!plates.day||!plates.night){const t=setTimeout(()=>$('#load').hidden=false,250);try{const[q]=await Promise.all([loadSeq(g),plate('day'),plate('night'),plate('sun')]);seq=q;seq.g=g}finally{clearTimeout(t);$('#load').hidden=true}ok()}
    if(ch==='call'){unlock();loadV(`${S.id}-${g}`);for(const k in ANS)loadV(`${k}-${g}`)}
    show(lock(false));fi=0;
    /* أيام الانتظار */
    let sk=false;const skp=new Promise(r=>skip.onclick=()=>{sk=true;tap();r()});skip.hidden=false;const w=ms=>Promise.race([wait(ms),skp]);
    move(homeCam(),1400);
    for(const[k,b,s]of[['day','يوم المقابلة',T('خلصت{|ي} مقابلتك، وقالوا: بنرد عليك')],['night','اليوم الأول',T('كل شوي تشيك{|ين} على الجوال')],['day','اليوم الثاني','ما وصل شي'],[end,'اليوم الثالث',end==='sun'?'وقت المغرب':'بعد العشاء']]){
      if(sk&&k!==end)continue;const f=fade(k,sk?500:900);cap.classList.remove('v');await w(sk?0:350);if(!sk)caption(b,s);await f;await w(1500);ok()}
    if(cur!==end)await fade(end,500);ok();
    skip.hidden=true;cap.classList.remove('v');fg.style.filter=end==='night'?'brightness(.86) saturate(.95)':'';
    move(ringCam(),1500);await wait(500);ok();
    if(ch==='call'){show(incoming());ringOn();cta.textContent=T('{ارفع|ارفعي} الجوال')}else{show(lock(true));ding();ringT=setInterval(ding,5000);cta.textContent=T('{ارفع|ارفعي} الجوال')}
    cta.hidden=false;cta.focus({preventScroll:true});await new Promise(r=>{cta.onclick=bg.onclick=()=>r()});bg.onclick=null;ok();cta.hidden=true;tap();
    /* اليد */
    if(ch!=='call')ringOff();const n=seq.m.n;hiss(.5,.10,900);
    const c=move({...homeCam(),z:1.12,y:W>H?.55:.56},900);await play(1,n[2],24);hiss(.35,.12,1400);const c2=move(heldCam(),900);await play(n[2]+1,n[3],24);await Promise.all([c,c2]);mode='held';fi=n[3];ok();
    const sms=async t=>{show(homeScr({t}),true);ding();await wait(3600);ok()};let talked=false;
    if(ch==='call'){let from=0;
      for(let k=0;;k++){show(incoming(k),true);if(k)ringOn();$('#yes').focus({preventScroll:true});
        const a=await Promise.race([click('#yes').then(()=>'yes'),click('#no').then(()=>'no'),wait(24000).then(()=>'miss')]);ok();ringOff();
        if(a!=='yes'){acts.no++;await sms(a==='no'?'شكلك مشغول{|ة}، ما راح أطول عليك. كتبت لك النتيجة في إيميل.':'ما لحقت عليك. كتبت لك النتيجة في إيميل.');break}
        const r=await call(ok,from,k);if(r===true){talked=true;break}
        acts.hang++;from=r;if(acts.hang>1){await sms('واضح إن الوقت مو مناسب، ولا يهمك. أرسلت لك كل شي بالإيميل.');break}
        show(homeScr({}),true);await wait(2100);ok()}
      show(homeScr(),true);ding()}
    else{await wait(300);ok();show(homeScr(),true);ding()}
    for(;;){$('#open').focus({preventScroll:true});await Promise.race([click('#open'),click('#mailapp')]);ok();ringOff();const r=await readMail(talked);ok();if(r==='done')break;
      acts.del++;if(acts.del>1){show(homeScr({}),true);toast('انحذف نهائي');await wait(1500);ok();break}
      show(homeScr({}),true);toast('انحذف الإيميل');await wait(2000);ok();await sms('أرسلت لك النتيجة قبل شوي. لو ما لقيتها شف{|ي} المحذوفات، أحيانا تروح هناك بالغلط.');show(homeScr(),true);ding()}
    /* النهاية */
    mode='';scr.inert=true;show(lock(false));move({...homeCam(),b:.0},1100);await play(n[3],n[2]+1,28);fi=-1;scr.style.visibility='hidden';ok();finish();
  }catch(e){if(e instanceof Stop)return;console.error(e);ringOff();$('#load').hidden=skip.hidden=cta.hidden=true;toHome();toast('صار خطأ في التحميل، جرب مرة ثانية')}
}
async function call(ok,from=0,again=0){show(live(),true);let hang=false,talk=false;const t0=Date.now(),clk=()=>{const s=(Date.now()-t0)/1000|0;return String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},tm=setInterval(()=>{const e=$('#tm');if(e)e.textContent=clk()},500);
  const bars=[...scr.querySelectorAll('.wav i')],wv=setInterval(()=>bars.forEach((b,i)=>b.style.height=(talk&&!RM?8+Math.random()*34*Math.sin((i+1)/16*Math.PI):8)+'px'),120);
  const hp=new Promise(r=>$('#hang').onclick=()=>{hang=true;r()}),sub=(l,me)=>{const s=document.createElement('span');s.id='sub';if(me)s.className='meq';s.textContent=l;$('#sub').replaceWith(s)};
  const line=async k=>{talk=true;const a=await say(`${k}-${g}`,[T(ANS[k].r)],sub,hp);talk=false;return a},L=S.call.map(T);let at=from;
  try{if(again)await line('back');ok();
    if(!hang){talk=true;at=await say(`${S.id}-${g}`,L,sub,hp,from);talk=false;ok()}
    if(hang&&at<L.length-1)return at;
    if(!hang){/* دور الشخص يتكلم */
      const pk=$('#pk');pk.innerHTML=PICK[S.kind].map(k=>`<button type="button" data-k="${k}">${T(ANS[k].t)}</button>`).join('');$('.ring.live').classList.add('ask');
      const ch=new Promise(r=>pk.querySelectorAll('button').forEach(b=>b.onclick=()=>{tap();r(b.dataset.k)}));
      let k=await Promise.race([ch,hp,wait(9000).then(()=>'hello')]);ok();
      if(k==='hello'){await line('hello');ok();k=await Promise.race([ch,hp,wait(7000).then(()=>'gone')]);ok()}
      pk.innerHTML='';$('.ring.live')?.classList.remove('ask');
      if(k&&!hang){if(ANS[k].t){acts.said=T(ANS[k].t);sub(acts.said,1);await Promise.race([hp,wait(1500)]);ok()}if(!hang)await line(k);ok()}}
    clearInterval(tm);const e=clk();tone(480,0,.16,.1);tone(480,.24,.16,.1);talk=false;sub('انتهت المكالمة');$('#hang').style.visibility='hidden';$('#tm').textContent=e;await wait(1300);ok();return true
  }finally{clearInterval(tm);clearInterval(wv);VO.pause()}}
function finish(){app.className='is-end';$('#endtag').textContent=`${T(S.job)}، ${S.tag}`;$('#p1').textContent=T('وصلك خلال ثلاث أيام، وما {احتجت|احتجتي} تسأل{|ين}');$('#p2').textContent=T(S.why);$('#p3').textContent=T(S.good);$('#p4').textContent=T(S.next);
  const f=g==='f'?'ي':'',odd=acts.hang>1?`قفلت${f} في وجهه مرتين، ومع كذا وصلك الرد. `:acts.del>1?`حذفت${f} الإيميل مرتين، ومع كذا وصلك الرد. `:acts.hang?`قفلت${f} الخط ورجع يتصل. `:acts.no?`ما رديت${f} على المكالمة، والرد وصلك مكتوب. `:'';const n=store.get('seen',[]).length;$('#cnt').textContent=odd+(n>=SCENES.length?'شفت كل الردود، وكل مرشح يستاهل واحد منها.':`شفت${g==='f'?'ي':''} ${n} من ${SCENES.length} ردود. كل مرة يوصلك رد مختلف.`);$('#end').hidden=false;$('#end').scrollTop=0;$('#again').focus({preventScroll:true})}
function toHome(){run++;ringOff();app.className='is-home';$('#home').hidden=false;$('#end').hidden=true;$('#s1').hidden=false;$('#s2').hidden=true;fi=-1;scr.style.visibility='hidden';mode='';cap.classList.remove('v')}
let tt;function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('v');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('v'),2200)}
async function clip(s){try{await navigator.clipboard.writeText(s);return true}catch{const a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();let r=false;try{r=document.execCommand('copy')}catch{}a.remove();return r}}
/* ---------- أزرار ---------- */
document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{g=b.dataset.g;audio();tap();loadSeq(g).catch(()=>{});plate('day').catch(()=>{});plate('night').catch(()=>{});$('#q2').textContent=T('كيف {تحب|تحبين} يوصلك الرد؟');$('#s1').hidden=true;$('#s2').hidden=false;$('#s2 .card').focus({preventScroll:true})});
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ch=b.dataset.c;tap();start()});
$('#back').onclick=()=>{$('#s1').hidden=false;$('#s2').hidden=true};
$('#nm').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('#again').onclick=()=>{tap();start()};
$('#copy').onclick=async()=>{const t=`الموضوع: ${T(S.head)}\n\nأهلا [اسم المرشح]،\n\n${T(S.lead)}\n\nسبب القرار: ${T(S.why)}\n\nأقوى شي عندك: ${T(S.good)}\n\nشي يقويك أكثر: ${T(S.grow)}\n\nالخطوة الجاية: ${T(S.next)}\n\nشكرا على وقتك وثقتك.\n[اسمك]`;toast(await clip(t)?'انتسخ القالب، عدل عليه وأرسله':'ما قدرنا ننسخ من هذا المتصفح')};
$('#share').onclick=async()=>{const u='https://alo.thameralshehri.sa/';if(navigator.share){try{await navigator.share({title:'انقبلت ولالا؟',text:'سويت مقابلة وظيفية قبل كم يوم. جوالك يرن الحين. انقبلت ولالا؟',url:u});return}catch(e){if(e.name==='AbortError')return}}toast(await clip(u)?'انتسخ الرابط':u)};
scr.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
size();Object.assign(cam,homeCam());plate('sun').then(()=>{requestAnimationFrame(tick);app.classList.add('rdy')},()=>toast('تعذر تحميل المشهد، حدث الصفحة'));
if(location.hash==='#dbg')window.__r={get s(){return S},set(i){store.set('bag',[i])},cam,get fi(){return fi},set fi(v){fi=v},get seq(){return seq}};
})();
