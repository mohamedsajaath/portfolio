/* ---------- sample data ---------- */
const svc={fold:{name:'Wash and fold',icon:'fold',base:300,more:200},iron:{name:'Wash and iron',icon:'iron',base:450,more:250},dry:{name:'Dry clean',icon:'hanger'}};
const types=[ // extra = added on top of kilos; dry = full price when dry cleaning
 {id:'shirt',name:'Shirt',extra:0,dry:250},{id:'trousers',name:'Trousers',extra:0,dry:300},{id:'saree',name:'Saree',extra:150,dry:500},
 {id:'blanket',name:'Blanket',extra:400,dry:900},{id:'suit',name:'Suit',extra:0,dry:1200},{id:'coat',name:'Coat',extra:0,dry:600}];
let people=[['Nimal Perera','077 400 1200'],['Ayesha Khan','076 555 0101'],['Fathima Rizwan','077 123 4567'],['Kavindu Silva','071 987 6543'],['Ruwan Jayasuriya','070 222 3344'],['Dilshan Fernando','075 808 9090'],['Priya Nathan','070 333 4455'],['Sanduni Wickrama','071 456 7890']].map(([name,phone],id)=>({id,name,phone}));
const shop={name:'Sunrise Laundry',phone:'081 222 3344',cc:'94',msg:'Hello [name], your clothes are ready at [shop].\n\nOrder [order]: [clothes]\nTo pay: [to pay]\n\nThank you!'};
/* DEMO: the phone, another computer and WhatsApp sending are not in version 1.0, so they are taken out of this copy. */
const money={today:8650,week:41200,month:96400};
let nextNo=1055, orders=[];
/* PLAN.md pricing rule: first kg at base, every started kg after that adds `more` */
function kiloPrice(s,kg){if(!(kg>0))return 0;const r=Math.ceil((kg-1e-9)/.5)*.5;return s.base+(r<=1?0:Math.ceil(r-1-1e-9)*s.more)}
function extraKg(kg){const r=Math.ceil((kg-1e-9)/.5)*.5;return r<=1?0:Math.ceil(r-1-1e-9)}
/* everything that can be counted in an order: the shop's list, plus things added only to this order (a curtain, say) */
const items=o=>[...types.filter(t=>!t.gone||o.pcs[t.id]),...(o.own||[])];
const unit=(o,t)=>o.pr&&o.pr[t.id]!=null?o.pr[t.id]:t.price!=null?t.price:o.svc==='dry'?t.dry:t.extra;
function piecePrice(o){return items(o).reduce((n,t)=>n+(o.pcs[t.id]||0)*unit(o,t),0)}
function total(o){return (o.svc&&o.svc!=='dry'?kiloPrice(svc[o.svc],o.kg):0)+piecePrice(o)}
[[1042,2,'iron',3.5,{},'ready',-1,0],[1039,3,'fold',2,{},'ready',-1,1],[1051,1,'fold',1,{},'ready',0,1],[1049,6,'iron',2,{saree:1},'ready',0,500],
 [1047,4,'iron',4,{saree:2,shirt:3},'wash',1,600],[1053,1,'iron',2.5,{},'wash',2,0],[1052,5,'dry',0,{suit:1,coat:1},'wash',3,1],[1048,7,'fold',2.5,{},'wash',1,1],[1054,0,'fold',3,{},'new',2,0]]
 .forEach(([no,who,s,kg,pcs,st,due,paid])=>{const o={no,who,svc:s,kg,pcs,st,due};o.total=total(o);o.paid=paid===1?o.total:paid;orders.push(o)});
orders.find(o=>o.no===1047).note='Iron the sarees on low heat';orders.find(o=>o.no===1049).note='Call before coming';

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
rs=n=>'Rs\u00a0'+Math.round(n).toLocaleString('en-IN');
const kgs=n=>(+n).toLocaleString('en',{maximumFractionDigits:2})+'\u00a0kg', who=o=>people[o.who], owe=o=>Math.max(0,o.total-o.paid);
const init=n=>n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
function day(d){if(d<0)return d===-1?'yesterday':-d+' days ago';if(d===0)return'today';if(d===1)return'tomorrow';const t=dateIn(d);return t.toLocaleDateString('en-GB',d<7?{weekday:'long'}:{weekday:'long',day:'numeric',month:'short'}).replace(',','')}
/* a ready day is kept as days from today in this mockup; the real app saves the date itself */
function dateIn(d){const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate()+d)}
const pcsText=o=>items(o).filter(t=>o.pcs[t.id]).map(t=>o.pcs[t.id]+' '+t.name.toLowerCase()+(o.pcs[t.id]>1&&!/s$/i.test(t.name)?'s':'')).join(', ');
/* WhatsApp message: the owner's own words with the order filled in */
const TOK={name:o=>who(o).name.split(' ')[0],shop:()=>shop.name,order:o=>o.no,clothes:o=>what(o),'to pay':o=>owe(o)?rs(owe(o)):'nothing, all paid'};
const fillMsg=o=>shop.msg.replace(/\[(name|shop|order|clothes|to pay)\]/g,(_,k)=>TOK[k](o));
const what=o=>[svc[o.svc].name,o.svc!=='dry'&&kgs(o.kg),pcsText(o)].filter(Boolean).join(', ');
const washing=()=>orders.filter(o=>o.st==='new'||o.st==='wash').sort((a,b)=>a.due-b.due), ready=()=>orders.filter(o=>o.st==='ready').sort((a,b)=>a.due-b.due);

const P={cal:'<rect x="3.5" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 2.800V7M16 2.800V7"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.7-4.7"/>',tag:'<path d="M3.5 12V5A1.5 1.5 0 0 1 5 3.5h7L20.5 12a1.6 1.6 0 0 1 0 2.2l-6.3 6.3a1.6 1.6 0 0 1-2.2 0z"/><path d="M8 8h.01"/>',sliders:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',next:'<path d="m9 5 7 7-7 7"/>',chart:'<path d="M4 20.500h16M6.500 17v-5M12 17V5M17.500 17V9"/>',chat:'<path d="M4 20l1.3-4.2A8 8 0 1 1 8.6 19z"/>',shirt:'<path d="M8.5 3.5 3 6.5l2 4 2.2-1V20.500h9.600V9.500l2.200 1 2-4-5.500-3a3.500 3.500 0 0 1-7 0z"/>',copy:'<path d="M12 3v12M7.500 10.500 12 15l4.500-4.500M4 17v3.500h16V17"/>',note:'<path d="M5 3.500h14v12l-5 5H5zM14 20.500v-5h5M8.500 8.500h7M8.500 12h4"/>',dice:'<path d="M4 11a8 8 0 0 1 14-4.500L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.500L4 15M4 20v-5h5"/>',print:'<path d="M7 8V3.5h10V8M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v6.5H7z"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`, pic=n=>`<img src="assets/${n}.webp" alt="">`, face=t=>t.emoji?`<span class="emo" aria-hidden="true">${t.emoji}</span>`:pic(t.id), noteLine=o=>o.note?`<div class="note">${ic('note')}<span>${esc(o.note)}</span></div>`:'';
const cash=n=>'<small class="rs">Rs</small>'+Math.round(n).toLocaleString('en-IN');

/* ---------- the 3D scene ---------- */
/* corners of the glass opening and the display in each view, measured by the 3D program (0..1 of the picture) */
const MARK={"home":{"glass":[[0.45762,0.45034],[0.61797,0.43708],[0.61635,0.7477],[0.45823,0.7762]],"display":[[0.58079,0.22796],[0.63471,0.22705],[0.63442,0.2773],[0.5806,0.27906]]},"order":{"glass":[[0.09412,0.41371],[0.38284,0.41433],[0.3819,0.93304],[0.09504,0.9232]],"display":[[0.31239,0.06999],[0.41479,0.06801],[0.4146,0.15115],[0.31232,0.1526]]}};
/* DEMO: on a phone (under 1000 pixels the demo is hidden behind a note) no film is fetched or played either */
const calm=()=>matchMedia('(prefers-reduced-motion:reduce),(max-width:999px)').matches, scene=$('#scene');
/* lay a flat element on four corners in true perspective, drawn close to its real size so it stays sharp */
function lay(el,pts,w,h,W,H){
 const z=Math.max(.05,(pts[1][0]-pts[0][0])*W/w*1.12);el.style.setProperty('--z',z);w*=z;h*=z;el.style.width=w+'px';el.style.height=h+'px';
 const [a,b,c,e]=pts.map(([x,y])=>[x*W,y*H]), dx1=b[0]-c[0],dx2=e[0]-c[0],dx3=a[0]-b[0]+c[0]-e[0],dy1=b[1]-c[1],dy2=e[1]-c[1],dy3=a[1]-b[1]+c[1]-e[1],D=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/D,i=(dx1*dy3-dx3*dy1)/D;
 const m=[b[0]-a[0]+g*b[0],e[0]-a[0]+i*e[0],a[0],b[1]-a[1]+g*b[1],e[1]-a[1]+i*e[1],a[1],g,i];
 el.style.transform=`matrix3d(${[m[0]/w,m[3]/w,0,m[6]/w,m[1]/h,m[4]/h,0,m[7]/h,0,0,1,0,m[2],m[5],0,1].join()})`;
}
let shot='';
function place(still){
 /* DEMO: the app stands under the demo bar, so its height is the height of its own box, not of the window */
 const innerHeight=$('#app').clientHeight||window.innerHeight;
 const W=Math.max(innerWidth,innerHeight*16/9),H=W*9/16,min=innerWidth-W, pw=Math.max(540,Math.min(760,innerWidth*.485)), edge=W*.497;
 const x=view==='order'?Math.max(min,Math.min(0,innerWidth-pw-32-edge)):min/2;
 document.documentElement.style.setProperty('--pw',Math.min(pw,innerWidth-32-Math.max(0,edge+x-60))+'px');
 scene.classList.toggle('still',!!still||calm()); scene.style.width=W+'px';scene.style.height=H+'px';scene.style.transform=`translate(${x}px,${(innerHeight-H)/2}px)`;
 for(const k of['home','order']){lay($('#g-'+k),MARK[k].glass,1000,1000,W,H);lay($('#l-'+k),MARK[k].display,1080,490,W,H)}
}
const vid=n=>$('#v-'+n);
function show(id){scene.querySelectorAll('video,img').forEach(e=>e.classList.toggle('show',e.id===id||(id.startsWith('v-')&&e.id==='still-'+(/order|back/.test(id)?'order':'home')&&id!=='v-intro')));scene.querySelectorAll('video').forEach(e=>{if(e.id!==id)e.pause()})}
function labels(k){for(const n of['home','order']){$('#g-'+n).classList.toggle('in',n===k);$('#l-'+n).classList.toggle('in',n===k)}}
let run=0;
/* play one clip, then settle into the endless loop of the view it leads to */
function film(clip,loop,from){
 const me=++run; labels('');
 const settle=()=>{if(me!==run)return;const v=vid(loop);const on=()=>{if(me===run){show('v-'+loop);labels(loop);document.body.classList.remove('opening')}};
  if(calm()){show('still-'+loop);labels(loop);document.body.classList.remove('opening');return}
  v.currentTime=from||0;v.playbackRate=1;v.play().then(()=>v.requestVideoFrameCallback?v.requestVideoFrameCallback(on):on()).catch(()=>{if(me===run){show('still-'+loop);labels(loop);document.body.classList.remove('opening')}})};
 if(!clip||calm())return settle();
 const c=vid(clip);c.currentTime=0;c.onended=settle;c.play().then(()=>{if(me===run)show('v-'+clip)}).catch(settle);
}
/* called after every change of screen */
function doorState(){
 const to=view==='order'?'order':'home';
 if(to!==shot){const first=shot==='';shot=to;place(first);
  if(first)film(to==='home'&&view==='home'&&!location.hash?'intro':null,to);
  else film(to==='order'?'go':'back',to,to==='order'?1.5:0);}
 const h=vid('home');if(view!=='order'&&h.classList.contains('show'))view==='home'?h.play().catch(()=>{}):h.pause();
 const n=new Date();$('#l-home>div').textContent=(n.getHours()%12||12)+':'+String(n.getMinutes()).padStart(2,'0');
 if(view!=='order')return;
 const t=saved?saved.total:total(d),who=d.who!=null?people[d.who].name:'',c=count();
 $('#l-order>div').innerHTML=cash(t);
 const big=saved?'<svg viewBox="0 0 24 24" fill="#fff"><rect x="-1.3" y="-1.3" width="8.96" height="2.6" rx="1.3" transform="translate(5 12.5) rotate(45)"/><rect x="-1.3" y="-1.3" width="16.03" height="2.6" rx="1.3" transform="translate(9.5 17) rotate(-45)"/></svg>':step<3||!d.svc?'':d.svc==='dry'?(c?`<strong class="num">${c}</strong>`:''):`<strong class="num">${d.kg||0}</strong>`;
 const sub=saved||step<3||!d.svc?esc(who):d.svc==='dry'?(c?(c===1?'piece':'pieces'):''):'kg', key=big+sub, g=$('#g-order');
 if(g.dataset.k!==key){g.dataset.k=key;g.innerHTML=big||sub?`<div class="say3">${big}<span>${sub}</span></div>`:''}
}
const count=()=>Object.values(d.pcs).reduce((a,b)=>a+b,0);
addEventListener('resize',()=>place(true));
setInterval(()=>{if(view==='home')doorState()},20000);
addEventListener('pointerdown',()=>{if(document.body.classList.contains('opening')&&shot==='home')film(null,'home')});

/* ---------- state and drawing ---------- */
let view='home', step=1, slid=false, d=null, q='', adding=false, counting=false, saved=null, lastKey='';
const blank=()=>({who:null,name:'',phone:'',svc:null,kg:1,pcs:{},own:[],pr:{},note:'',due:2,pay:'later',some:''});
/* DEMO, as in 1.0 (rememberFocus): with the keyboard the focus is not lost when a screen is drawn again. It goes back
   to the same button, or to the button in the same row, and a new step starts on its first choice. With the mouse nothing is marked. */
let keys=false;addEventListener('keydown',()=>{keys=true},true);addEventListener('pointerdown',()=>{keys=false},true);
const first=s=>keys?s:null;
function remember(){const el=document.activeElement;if(!keys||!el||el===document.body)return()=>{};
 const a=el.dataset||{},name=el.id?'#'+CSS.escape(el.id):a.a?`[data-a="${CSS.escape(a.a)}"]`+(a.v!==undefined?`[data-v="${CSS.escape(a.v)}"]`:':not([data-v])')+(a.n!==undefined?`[data-n="${CSS.escape(a.n)}"]`:''):'',row=[...document.querySelectorAll('.row,tr')].indexOf(el.closest('.row,tr'));
 return()=>{if(el.isConnected&&document.activeElement===el)return;const rows=document.querySelectorAll('.row,tr'),to=(name&&[...document.querySelectorAll(name)].find(e=>e.getClientRects().length))||(row>=0&&rows.length?rows[Math.min(row,rows.length-1)].querySelector('button'):null);to&&to.focus({preventScroll:true})}}
function nav(){
 const late=ready().filter(o=>o.due<0).length, key=(v,inner,label)=>`<button class="key ${view===v?'on':''}" ${view===v?'aria-current="page" ':''}data-a="go" data-v="${v}"><span class="num">${inner}</span>${label}</button>`;
 $('#panel').innerHTML=`<div class="brand"><b>LaundroCare</b><span>${esc(shop.name)}</span></div><nav class="keys">${key('find',ic('search'),'Find')}${key('wash',washing().length,'To wash')}${key('ready',ready().length,'Ready'+(late?`<em>${late} late</em>`:''))}${key('prices',ic('tag'),'Prices')}</nav><div class="right"><button class="read" data-a="go" data-v="money"><span>Earned today</span><b class="num">${cash(money.today)}</b></button></div>`;
}
function draw(focus){
 const inOrder=view==='order', k=[view,step,adding,counting,!!saved].join(), fresh=k!==lastKey, same=lastKey.split(',')[0]===view, refocus=remember(); lastKey=k;
 const op=document.body.classList.contains('opening')&&!shot&&view==='home'&&!location.hash;
 document.body.className=(view==='home'?'home':inOrder?'ordering':'listing')+(op||(document.body.classList.contains('opening')&&shot==='home'&&view==='home')?' opening':'');
 nav(); scene.inert=!inOrder&&view!=='home'; // DEMO, as in 1.0: the plus button under a list can not be reached with the Tab key
 const sc=$('.scroll'),y=sc&&same?sc.scrollTop:0;
 $('#stage').innerHTML=inOrder?orderView(fresh):views[view]();
 if(same&&$('.sheet')){$('.sheet').classList.add('calm');$('.scroll').scrollTop=y}
 if(inOrder)live();else doorState(); place(false); slid=inOrder;
 const f=focus&&$(focus); if(f){f.focus({preventScroll:true});if(f.select&&f.tagName==='INPUT')f.select()}else refocus()
}
const listTop=(t,to='home')=>`<header><button class="big" data-a="go" data-v="${to}">${ic('back')}Back</button><h1>${t}</h1></header>`;
const views={
 home:()=>`<div class="foot"><img class="by" src="assets/sajaath-logo-white.svg" alt="Made by Sajaath"><button data-a="go" data-v="settings">${ic('sliders')}Settings</button></div>`,
 wash:()=>`<section class="sheet">${listTop('Clothes to wash')}<div class="scroll">${washing().map(o=>`<div class="row">${pic(svc[o.svc].icon)}<div class="t"><b>${esc(who(o).name)}</b><span class="pill ${o.st==='new'?'':'now'}">${o.st==='new'?'Waiting':'Washing now'}</span><small>${what(o)}. Needed ${day(o.due)}.</small>${noteLine(o)}</div>${o.st==='new'?`<button class="big" data-a="move" data-v="${o.no}">Start washing</button>`:`<button class="big go" data-a="move" data-v="${o.no}">${ic('check')}It is ready</button>`}</div>`).join('')||'<p class="empty">Nothing to wash right now.</p>'}</div></section>`,
 ready:()=>`<section class="sheet">${listTop('Ready to hand over')}<div class="scroll">${ready().map(o=>`<div class="row">${pic(svc[o.svc].icon)}<div class="t"><b>${esc(who(o).name)}</b>${o.due<0?'<span class="pill late">Late</span>':''}<small>${esc(who(o).phone)}. ${what(o)}.</small>${noteLine(o)}</div><div class="amt ${owe(o)?'owe':'ok'} num">${owe(o)?rs(owe(o))+' to pay':'Paid'}</div><button class="big go" data-a="hand" data-v="${o.no}">Hand over</button></div>`).join('')||'<p class="empty">No clothes are waiting for pickup.</p>'}</div></section>`,
 find:()=>`<section class="sheet">${listTop('Find a customer')}<input class="field x-find" id="q" autocomplete="off" aria-label="Name or phone number" placeholder="Type a name or phone number" value="${esc(q)}"><div class="scroll" id="res">${findRows()}</div></section>`,
 money:()=>{const ow=orders.filter(o=>owe(o));return`<section class="sheet">${listTop('Money')}<div class="scroll"><div class="figs num"><div>Earned today<b>${cash(money.today)}</b></div><div>Last 7 days<b>${cash(money.week)}</b></div><div>This month<b>${cash(money.month)}</b></div></div><h2 class="sub num">Still to collect: ${rs(ow.reduce((n,o)=>n+owe(o),0))}</h2>${ow.map(o=>`<div class="row">${pic(svc[o.svc].icon)}<div class="t"><b>${esc(who(o).name)}</b><small>${esc(who(o).phone)}. Order ${o.no}.</small></div><div class="amt owe num">${rs(owe(o))}</div><button class="big" data-a="paid" data-v="${o.no}">They paid</button></div>`).join('')||'<p class="empty">Everyone has paid.</p>'}</div></section>`},
 prices:()=>`<section class="sheet">${listTop('Prices')}<div class="scroll">${['fold','iron'].map(k=>`<div class="price">${pic(svc[k].icon)}<div><h2>${svc[k].name}</h2><div class="say">First 1 kg is Rs <input class="num" inputmode="numeric" aria-label="${svc[k].name}, first kilo price" data-p="${k}.base" value="${svc[k].base}"> and each extra kg is Rs <input class="num" inputmode="numeric" aria-label="${svc[k].name}, extra kilo price" data-p="${k}.more" value="${svc[k].more}"></div><div class="eg num" id="eg-${k}">${eg(k)}</div></div></div>`).join('')}<table class="pt"><tr><th>Clothes</th><th>Extra when washing (Rs)</th><th>Dry clean (Rs)</th><th></th></tr>${types.map((t,i)=>t.gone?'':`<tr><td>${face(t)}${esc(t.name)}</td><td><input class="num" inputmode="numeric" aria-label="${esc(t.name)}, extra" data-p="t${i}.extra" value="${t.extra}"></td><td><input class="num" inputmode="numeric" aria-label="${esc(t.name)}, dry clean" data-p="t${i}.dry" value="${t.dry}"></td><td class="x-right"><button class="big x-remove" data-a="deltype" data-v="${i}" aria-label="Remove ${esc(t.name)}">Remove</button></td></tr>`).join('')}</table><button class="big x-mt14" data-a="newtype">${ic('plus')}Add clothes to the list</button></div></section>`,
settings:()=>{const go=(i,h,s,v,l)=>`<div class="row"><span class="tile">${ic(i)}</span><div class="t"><b>${h}</b><small>${s}</small></div><button class="big" data-a="${v==='copy'?'soon':'go'}" data-v="${v==='copy'?'Safe copies work in the app on your computer':v}">${l}</button></div>`;
  return`<section class="sheet">${listTop('Settings')}<div class="scroll"><div class="f2 x-shop"><label class="lab">Shop name<input class="field" data-shop="name" autocomplete="off" maxlength="60" value="${esc(shop.name)}"></label><label class="lab">Shop phone<input class="field" data-shop="phone" inputmode="tel" autocomplete="off" maxlength="25" value="${esc(shop.phone)}"></label></div>${go('chat','WhatsApp message','The message customers get when clothes are ready','message','Change')}${go('shirt','Clothes and prices','Add your own clothes, such as curtains, and set prices','prices','Open')}${go('chart','Monthly report','See and download your sales for any month','report','Open')}${go('copy','Keep a safe copy','Copy all your data to a USB drive or folder','copy','Make a copy')}</div></section>`},
 report:()=>{const R=report(rep);return`<section class="sheet">${listTop('Monthly report','settings')}<div class="scroll"><div class="tools"><label class="lab">Month<select class="field" id="rep">${Array.from({length:12},(_,i)=>`<option value="${i}" ${i===rep?'selected':''}>${monthName(i)}</option>`).join('')}</select></label><button class="big go" data-a="csv">${ic('copy')}Download for Excel</button><button class="big" data-a="soon" data-v="Printing works in the app on your computer">${ic('print')}Print</button></div><div class="figs num"><div>Earned<b>${cash(R.earned)}</b></div><div>Orders<b>${R.orders}</b></div><div>Kilos<b>${R.kilos}</b></div></div><table class="rep num"><tr><th>Day</th><th>Orders</th><th>Kilos</th><th>Earned</th></tr>${R.days.map(x=>`<tr><td>${x.label}</td><td>${x.orders}</td><td>${x.kilos}</td><td>${rs(x.earned)}</td></tr>`).join('')}</table></div></section>`},
 message:()=>`<section class="sheet">${listTop('WhatsApp message','settings')}<div class="scroll"><div class="cols"><div class="stack"><label class="lab">Message to the customer<textarea class="field" id="msg" rows="8" maxlength="1000">${esc(shop.msg)}</textarea></label><div><p class="x-mb10">Add to the message:</p><div class="chips">${[['name','Customer name'],['clothes','Clothes'],['to pay','Money to pay'],['order','Order number'],['shop','Shop name']].map(([k,l])=>`<button data-a="tok" data-v="${k}">${l}</button>`).join('')}</div></div><label class="lab x-w260">Country number<span class="pr x-cc">+<input id="cc" class="num x-left" inputmode="numeric" autocomplete="off" maxlength="5" value="${esc(shop.cc)}"></span></label></div><div class="stack"><b>The customer will see</b><div class="chat"><p id="pv">${esc(fillMsg(sample()))}</p></div></div></div></div></section>`,
};
const sample=()=>ready()[0]||orders[0];
/* monthly report. SAMPLE figures: the real app adds up the saved payments of each day */
let rep=0; const monthAt=i=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth()-i,1)}, monthName=i=>monthAt(i).toLocaleDateString('en',{month:'long',year:'numeric'});
function report(i){const m=monthAt(i),now=new Date(),last=i?new Date(m.getFullYear(),m.getMonth()+1,0).getDate():now.getDate(),sum=i?118000+((i*7919)%9)*4300:money.month,w=[];
 for(let x=1;x<=last;x++)w.push(new Date(m.getFullYear(),m.getMonth(),x).getDay()===0?.3:.8+((x*37+i*11)%10)/14);
 let left=i?sum:Math.max(0,sum-money.today);const W=(i?w:w.slice(0,-1)).reduce((a,b)=>a+b,0),days=w.map((k,x)=>{const lastOne=x===w.length-1;let e=!i&&lastOne?money.today:Math.round(sum0()*k/W/50)*50;function sum0(){return i?sum:sum-money.today}
  if((i&&lastOne)||(!i&&x===w.length-2))e=left;if(i||!lastOne)left-=e;const dt=new Date(m.getFullYear(),m.getMonth(),x+1),o=Math.max(1,Math.round(e/620));return{date:[dt.getFullYear(),String(dt.getMonth()+1).padStart(2,'0'),String(x+1).padStart(2,'0')].join('-'),label:dt.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),orders:o,kilos:Math.round(o*2.6),earned:e}});
 const S=k=>days.reduce((a,b)=>a+b[k],0);return{days,earned:S('earned'),orders:S('orders'),kilos:S('kilos')}}
const eg=k=>`1 kg is ${rs(kiloPrice(svc[k],1))}. 2 kg is ${rs(kiloPrice(svc[k],2))}. 3 kg is ${rs(kiloPrice(svc[k],3))}. 5 kg is ${rs(kiloPrice(svc[k],5))}.`;
function match(){const t=q.trim().toLowerCase(),n=t.replace(/\D/g,'');return people.filter(p=>!t||p.name.toLowerCase().includes(t)||(n&&p.phone.replace(/\D/g,'').includes(n)))}
function findRows(){return match().map(p=>{const os=orders.filter(o=>o.who===p.id&&o.st!=='done'),due=orders.filter(o=>o.who===p.id).reduce((n,o)=>n+owe(o),0),r=os.filter(o=>o.st==='ready').length,w=os.length-r;return`<div class="row"><div class="t"><b>${esc(p.name)}</b>${r?`<span class="pill good">${r} ready</span>`:''}${w?`<span class="pill">${w} to wash</span>`:''}<small>${esc(p.phone)}</small></div>${due?`<div class="amt owe num">${rs(due)} to pay</div>`:''}<button class="big" data-a="newfor" data-v="${p.id}">New order</button></div>`}).join('')||'<p class="empty">No customer found. Check the spelling or number.</p>'}


/* ---------- order: one question at a time ---------- */
function personRows(){const m=match().slice(0,3),t=q.trim();return`<div class="people"><button class="pick" data-a="addnew"><span class="add">${ic('plus')}</span><b>${t&&!m.length?`Add “${esc(t)}” as a new customer`:'New customer'}</b></button>${m.map(p=>`<button class="pick" data-a="who" data-v="${p.id}"><span><b>${esc(p.name)}</b><small class="num">${esc(p.phone)}</small></span>${ic('next')}</button>`).join('')}</div>`}
const back=(a='back')=>`<button class="big" data-a="${a}">${ic('back')}Back</button>`, next=(a,l,i='')=>`<button class="big go" id="next" data-a="${a}">${i}${l}</button>`;
function pieces(){const dry=d.svc==='dry';return`<div class="lines"><div class="ln hd"><span></span><span></span><span>${dry?'Price each':'Extra each'}</span><span>How many</span></div>${items(d).map(t=>{const n=d.pcs[t.id]||0,nm=esc(t.name);return`<div class="ln ${n?'has':''}" data-id="${t.id}">${face(t)}<b>${nm}</b><label class="pr">Rs<input class="num" inputmode="numeric" data-pr="${t.id}" aria-label="${nm}, ${dry?'price':'extra price'} for each" value="${unit(d,t)}"></label><div class="cnt"><button data-a="pc" data-v="${t.id}" data-n="-1" aria-label="One less ${nm}">${ic('minus')}</button><span class="num">${n}</span><button data-a="pc" data-v="${t.id}" data-n="1" aria-label="One more ${nm}">${ic('plus')}</button></div></div>`}).join('')}<button class="addln" data-a="other">${ic('plus')}Add other clothes</button></div>`}
const cap=s=>s[0].toUpperCase()+s.slice(1);
function orderView(fresh){
 let h='',b='',n='';
 if(saved){const o=saved;h='Saved';b=`<div class="bill num"><div><span>Order</span><b>${o.no}</b></div><div><span>${what(o)}</span><b>${rs(o.total)}</b></div><div><span>Ready</span><b>${cap(day(o.due))}</b></div><div><span>To pay at pickup</span><b>${owe(o)?rs(owe(o)):'Nothing, all paid'}</b></div>${o.note?`<div><span>Note</span><b class="x-right">${esc(o.note)}</b></div>`:''}</div>`;n=`<div class="after"><button class="nextbig" id="next" data-a="new"><i>${ic('plus')}</i><span><b>Add next order</b><small>For the next customer in the line</small></span></button><div><button class="big" data-a="soon" data-v="Printing works in the app on your computer">${ic('print')}Print receipt</button><button class="big" data-a="finish">Finish</button></div></div>`}
 else if(step===1&&adding){h='New customer';b=`<label class="lab">Name<input class="field" id="nname" autocomplete="off" value="${esc(d.name)}"></label><label class="lab">Phone number<input class="field num" id="nphone" inputmode="tel" autocomplete="off" value="${esc(d.phone)}"></label>`;n=back('unadd')+next('savewho','Next')}
 else if(step===1){h='Whose clothes are these?';b=`<input class="field" id="q" autocomplete="off" aria-label="Name or phone number" placeholder="Type a name or phone number" value="${esc(q)}"><div id="res">${personRows()}</div>`}
 else if(step===2){h='What should we do?';b=`<div class="svcs">${Object.entries(svc).map(([k,s])=>`<button class="svc" data-a="svc" data-v="${k}"><span class="pic">${pic(s.icon)}</span><b>${s.name}</b><small class="num">${k==='dry'?'Price for<br>each piece':`First kg ${rs(s.base)},<br>then ${rs(s.more)} a kg`}</small></button>`).join('')}</div>`;n=back()}
 else if(step===3&&(d.svc==='dry'||counting)){h=d.svc==='dry'?'Which clothes?':'Count the clothes';b=pieces();n=back(d.svc==='dry'?'back':'uncount')+next(d.svc==='dry'?'next':'uncount',d.svc==='dry'?'Next':'Done')}
 else if(step===3){const c=pcsText(d);h='How many kilos?';b=`<div class="dial"><svg class="w" id="dial" viewBox="-290 -326 580 272" role="slider" tabindex="0" aria-label="Kilos dial" aria-valuemin="0" aria-valuemax="99"></svg><div class="mid"><button class="round" data-a="kg" data-n="-.5" aria-label="Half a kilo less">${ic('minus')}</button><label><input id="kg" class="num" inputmode="decimal" aria-label="Kilos" value="${d.kg}">kg</label><button class="round" data-a="kg" data-n=".5" aria-label="Half a kilo more">${ic('plus')}</button></div></div><div class="people"><button class="pick count" data-a="count"><span class="pile">${c?items(d).filter(t=>d.pcs[t.id]).slice(0,3).map(face).join(''):pic('shirt')+pic('saree')}</span><span><b>${c?cap(c):'Count the clothes too'}</b><small>${c?'Press to change':'Only if you want to'}</small></span>${ic('next')}</button></div>`;n=back()+next('next','Next')}
 else{const x=extraKg(d.kg),s=svc[d.svc],pp=piecePrice(d);h='Almost done';
  b=`<div class="bill num">${d.svc!=='dry'?`<div><span>First 1 kg</span><b>${rs(s.base)}</b></div>${x?`<div><span>${x} kg more</span><b>${rs(x*s.more)}</b></div>`:''}`:''}${pp?`<div><span>${cap(pcsText(d))}</span><b>${rs(pp)}</b></div>`:''}</div><div class="q">When will it be ready?</div><div class="when"><div class="seg">${[1,2,3].map(n=>`<button class="${d.due===n?'on':''}" aria-pressed="${d.due===n}" data-a="due" data-v="${n}">${cap(day(n))}</button>`).join('')}</div>${(o=>`<button class="calb num ${o?'on':''}" data-a="cal" aria-label="${o?'Ready '+day(d.due)+'. Change the date':'Pick another date'}">${ic('cal')}${o?d.due?dateIn(d.due).toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'Today':'Date'}</button>`)(d.due<1||d.due>3)}</div><div class="q">Did they pay?</div><div class="seg">${[['later','Pay later'],['all','Paid all'],['some','Paid some']].map(([v,l])=>`<button class="${d.pay===v?'on':''}" aria-pressed="${d.pay===v}" data-a="pay" data-v="${v}">${l}</button>`).join('')}</div>${d.pay==='some'?`<input class="field num" id="some" inputmode="numeric" aria-label="How much did they pay, in rupees" placeholder="How much did they pay?" value="${esc(d.some)}"><div class="left num" id="left"></div>`:''}<input class="field" id="note" aria-label="Note" autocomplete="off" maxlength="200" placeholder="Add a note, for example: take care of the white shirt" value="${esc(d.note)}">`;n=back()+next('save','Save order',ic('check'))}
 const names=['Customer','Wash',d.svc==='dry'?'Clothes':'Kilos','Pay'];
 return`<section class="ask ${slid?(fresh?'enter':''):'slide'} ${saved?'done':''}"><div class="bar"><button class="cancel" data-a="cancel" aria-label="${saved?'Home':'Cancel this order'}">${ic('x')}</button><div class="steps" role="img" aria-label="${saved?'Saved':`Step ${step} of 4`}">${names.map((n,i)=>`<div class="${saved||i+1<step?'ok':i+1===step?'now':''}">${n}</div>`).join('')}</div><div class="sum" aria-live="polite"><span>Price</span><b class="num" id="lcd"></b></div></div><h1>${h}</h1><div class="body">${b}</div>${n?`<div class="nav">${n}</div>`:''}</section>`}
/* update price, drum and buttons without redrawing inputs */
function live(){
 $('#lcd').innerHTML=cash(saved?saved.total:total(d)); doorState();
 dialGo();
 const lf=$('#left');if(lf)lf.textContent='Left to pay: '+rs(Math.max(0,total(d)-(+d.some||0)));
 const kg=$('#kg');if(kg)kg.style.width=(Math.max(1,kg.value.length)*.6+.12)+'em';
 const nx=$('#next'); if(nx&&step===3)nx.disabled=d.svc==='dry'?!count():!(d.kg>0);
}
function celebrate(){const v=vid('order');v.playbackRate=2.6;setTimeout(()=>v.playbackRate=1,2600)}
/* the dial: a wheel of kilos turning under a fixed mark; 13 degrees is one kilo */
const DEG=13; let pos=1,turn=null,raf=0;
function dialDraw(){const g=$('#dial');if(!g)return;let h='<defs><linearGradient id="dg" gradientUnits="userSpaceOnUse" x1="-262" x2="262" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="M-231 -152A276 276 0 0 1 231 -152" fill="none" stroke="url(#dg)" stroke-width="72"/>';
 for(let v=Math.max(0,Math.ceil((pos-4.4)*2)/2);v<=Math.min(99,pos+4.4);v+=.5){const a=(v-pos)*DEG*Math.PI/180,s=Math.sin(a),c=Math.cos(a),o=Math.max(.12,1-Math.abs(v-pos)/5),whole=v%1===0,on=Math.abs(v-pos)<.26;
  h+=`<line x1="${s*308}" y1="${-c*308}" x2="${s*(whole?290:298)}" y2="${-c*(whole?290:298)}" stroke="#fff" stroke-width="${whole?3:2}" opacity="${o}"/>`;if(whole)h+=`<text x="${s*264}" y="${-c*264}" opacity="${on?1:o*.85}" ${on?'class="on"':''}>${v}</text>`}
 g.innerHTML=h+'<path d="M-10 -325h20L0 -309z" fill="#4da0ff"/>';g.setAttribute('aria-valuenow',d.kg);g.setAttribute('aria-valuetext',d.kg+' kilos')}
function dialGo(){if(!$('#dial'))return;cancelAnimationFrame(raf);if(turn)return dialDraw();const tick=()=>{const e=(d.kg||0)-pos;pos=Math.abs(e)<.01||calm()?d.kg||0:pos+e*.24;dialDraw();if(pos!==(d.kg||0))raf=requestAnimationFrame(tick)};tick()}
function dialAng(e){const r=$('#dial').getBoundingClientRect(),k=580/r.width;return Math.atan2((e.clientX-r.left)*k-290,326-(e.clientY-r.top)*k)*180/Math.PI}
document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('#dial');if(!g)return;e.preventDefault();g.classList.add('mouse');g.focus({preventScroll:true});g.setPointerCapture(e.pointerId);turn={a:dialAng(e),from:d.kg||0,moved:false}});
document.addEventListener('pointermove',e=>{if(!turn)return;const da=dialAng(e)-turn.a;if(Math.abs(da)>1.2)turn.moved=true;if(turn.moved){pos=Math.max(0,Math.min(99,turn.from-da/DEG));const v=Math.round(pos*2)/2;if(v!==d.kg)setKg(v);else dialDraw()}});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>{if(!turn)return;const u=turn;turn=null;if(!u.moved&&n==='pointerup')setKg(Math.round((pos+u.a/DEG)*2)/2);else dialGo()});
let roll=0;document.addEventListener('wheel',e=>{if(!(e.target.closest&&e.target.closest('.dial')))return;e.preventDefault();roll+=e.deltaY+e.deltaX;const s=Math.trunc(roll/45);if(s){roll-=s*45;setKg(Math.round((d.kg||0)*2)/2+s*.5)}},{passive:false});
document.addEventListener('keydown',e=>{if(!(e.target.id==='dial'||e.target.id==='kg'))return;const s={ArrowUp:.5,ArrowDown:-.5,PageUp:1,PageDown:-1}[e.key]||(e.target.id==='dial'&&{ArrowRight:.5,ArrowLeft:-.5}[e.key]);if(s){$('#dial').classList.remove('mouse');e.preventDefault();setKg((d.kg||0)+s)}});
/* clothes that are not in the list: a picture is picked for you and can be changed */
const EMO=['👗','🧣','🧦','🩳','👘','🧤','🧸','🎒','🧢','🎽','👒','🧺','👜','🎀'], HINT=[[/curtain|blind/,'🪟'],[/bed|sheet|pillow|mattress/,'🛏️'],[/sock/,'🧦'],[/short/,'🩳'],[/dress|gown|frock/,'👗'],[/cap|hat/,'🧢'],[/scarf|shawl/,'🧣'],[/glove/,'🧤'],[/bag/,'🎒'],[/toy|teddy/,'🧸'],[/towel|cloth|napkin/,'🧺'],[/tie/,'👔'],[/shoe/,'👟'],[/kimono|robe|sarong/,'👘'],[/jersey|vest/,'🎽']];
let nw=null; const anyEmo=x=>{const l=EMO.filter(e=>e!==x);return l[Math.floor(Math.random()*l.length)]};
/* calendar: cm is the month shown, counted from this month */
let cm=0;
function calDraw(){const n=new Date(),m=new Date(n.getFullYear(),n.getMonth()+cm,1),len=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),first=Math.round((m-dateIn(0))/864e5);
 $('#dlg').innerHTML=`<h2>Pick the ready day</h2><div class="mon"><button data-a="calm" data-v="-1" aria-label="Month before" ${cm<1?'disabled':''}>${ic('back')}</button><b aria-live="polite">${m.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</b><button data-a="calm" data-v="1" aria-label="Next month" ${cm>10?'disabled':''}>${ic('back')}</button></div><div class="days num">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>`<span>${x}</span>`).join('')}${Array.from({length:len},(_,i)=>{const k=first+i;return`<button class="${k===0?'now ':''}${k===d.due?'on ':''}${i?'':'c'+(m.getDay()+1)}" ${k<0?'disabled':`data-a="calday" data-v="${k}"`} ${k===d.due?'aria-pressed="true"':''} aria-label="${dateIn(k).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}${k===0?', today':''}">${i+1}</button>`}).join('')}</div><div class="ops x-mt18"><button class="big" data-a="shut">Go back</button></div>`}
function newForm(list){nw={list,emoji:anyEmo(),n:1,picked:false};const D=$('#dlg');D.className='form';const dry=d&&d.svc==='dry';
 D.innerHTML=`<h2>${list?'Add clothes to the list':'Add other clothes'}</h2><div class="fs"><div class="face"><button class="swap" data-a="swap" aria-label="Change picture"><span id="nemo">${nw.emoji}</span>Change</button><label class="lab">Name<input class="field" id="cname" autocomplete="off" maxlength="30" placeholder="For example: Curtain"></label></div><div class="f2">${list?'<label class="lab">Washing (Rs)<input class="field num" id="c1" inputmode="numeric" value="0"></label><label class="lab">Dry clean (Rs)<input class="field num" id="c2" inputmode="numeric" value="0"></label>':`<label class="lab">${dry?'Price each (Rs)':'Extra each (Rs)'}<input class="field num" id="c1" inputmode="numeric" value="0"></label><div class="lab x-many">How many<div class="cnt lg"><button data-a="nwn" data-n="-1" aria-label="One less">${ic('minus')}</button><span class="num" id="nn">1</span><button data-a="nwn" data-n="1" aria-label="One more">${ic('plus')}</button></div></div>`}</div></div><div class="ops x-two"><button class="big" data-a="shut">Go back</button><button class="big go" id="cadd" data-a="addnew2">Add</button></div>`;D.showModal();$('#cname').focus()}
function setKg(v){d.kg=Math.max(0,Math.min(99,Math.round(v*100)/100));$('#kg').value=d.kg;live()}
let undoFn=null,tt;
function toast(msg,undo){undoFn=undo;$('#toast').innerHTML=`<span>${esc(msg)}</span>${undo?'<button data-a="undo">Undo</button>':'<button data-a="hush">OK</button>'}`;$('#toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('#toast').hidden=true,7000)}
function snap(){const o=JSON.stringify(orders),m={...money};return()=>{orders=JSON.parse(o);Object.assign(money,m);draw()}}
function earn(n){money.today+=n;money.week+=n;money.month+=n}
const byNo=v=>orders.find(o=>o.no===+v);
function ask(title,text,ops){$('#dlg').className='';$('#dlg').innerHTML=`<h2>${title}</h2><p>${text}</p><div class="ops">${ops}</div>`;$('#dlg').showModal()}
function start(id){d=blank();step=1;q='';adding=counting=false;saved=null;view='order';if(id!=null){d.who=id;step=2}draw(id==null?'#q':first('.svc'))}
/* DEMO, as in 1.0: a new customer is kept only together with the order. Stopping, or going back to the first question, takes them out again. */
const unsaved=()=>{if(d&&d.fresh&&d.who===people.length-1&&!orders.some(o=>o.who===d.who)){people.pop();d.who=null}if(d)d.fresh=false};
const act={
 go(v){view=v;q='';draw(v==='find'?'#q':null)},
 door(){if(view==='home')start()}, new(){start()}, newfor(v){start(+v)}, finish(){view='home';saved=null;draw()},
 cancel(){if(saved||(step===1&&!adding))return act.finish();ask('Stop this order?','Nothing will be saved.',`<button class="big go" data-a="shut">Keep going</button><button class="big" data-a="drop">Yes, stop</button>`)},
 drop(){$('#dlg').close();unsaved();act.finish()}, shut(){$('#dlg').close()},
 who(v){d.who=+v;step=2;draw(first('.svc'))},
 addnew(){const t=q.trim(),m=match().length;adding=true;d.name=!m&&!/^[\d\s+-]+$/.test(t)?t:'';d.phone=/^[\d\s+-]+$/.test(t)?t:'';draw(d.name?'#nphone':'#nname')},
 unadd(){adding=false;draw('#q')},
 savewho(){const n=$('#nname').value.trim(),p=$('#nphone').value.trim();if(!n){$('#nname').focus();return toast('Please type the name')}people.push({id:people.length,name:n,phone:p||'No phone number'});d.who=people.length-1;d.fresh=true;adding=false;step=2;draw(first('.svc'))},
 svc(v){if((v==='dry')!==(d.svc==='dry')){d.pcs={};d.own=[];d.pr={}}d.svc=v;step=3;counting=false;draw(v==='dry'?first('.cnt [data-n="1"]'):'#kg')},
 kg(_,n){setKg((d.kg||0)+ +n)}, setkg(v){setKg(+v)},
 other(){newForm(false)}, newtype(){newForm(true)}, swap(){nw.picked=true;nw.emoji=anyEmo(nw.emoji);$('#nemo').textContent=nw.emoji}, nwn(_,n){nw.n=Math.max(1,nw.n+ +n);$('#nn').textContent=nw.n},
 addnew2(){const name=$('#cname').value.trim(),p=+$('#c1').value.replace(/\D/g,'')||0;if(!name){$('#cname').focus();return}
  if(nw.list){types.push({id:'t'+Date.now(),name:cap(name),emoji:nw.emoji,extra:p,dry:+$('#c2').value.replace(/\D/g,'')||0});$('#dlg').close();draw();$('.scroll').scrollTop=1e5;return toast(cap(name)+' added to the list')}
  const id='x'+(d.own.length+1);d.own.push({id,name:cap(name),emoji:nw.emoji,price:p});d.pcs[id]=nw.n;$('#dlg').close();$('.ask .body').innerHTML=pieces();$('.ask .body').scrollTop=1e5;live()},
 deltype(i){const t=types[+i];t.gone=true;draw();toast(t.name+' removed from the list',()=>{t.gone=false;draw()})},
 tok(k){const m=$('#msg'),s='['+k+']';m.setRangeText(s,m.selectionStart,m.selectionEnd,'end');m.focus();m.dispatchEvent(new Event('input',{bubbles:true}))},
 csv(){const R=report(rep),q=v=>'"'+String(v).replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")+'"',L=[[shop.name+' - '+monthName(rep)+' (sample data)'],['Date','Orders','Kilos','Earned (Rs)'],...R.days.map(x=>[x.date,x.orders,x.kilos,x.earned]),['Total',R.orders,R.kilos,R.earned]];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+L.map(l=>l.map(v=>typeof v==='number'?v:q(v)).join(',')).join('\r\n')],{type:'text/csv'}));a.download='LaundroCare '+monthName(rep)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Report downloaded')},
 count(){counting=true;draw(first('.cnt [data-n="1"]'))}, uncount(){counting=false;draw(first('#next'))},
 pc(v,n){const y=$('.ask .body').scrollTop;d.pcs[v]=Math.max(0,(d.pcs[v]||0)+ +n);if(!d.pcs[v])delete d.pcs[v];const sel=`[data-a=pc][data-v=${v}][data-n="${n}"]`;$('.ask .body').innerHTML=pieces();$('.ask .body').scrollTop=y;$(sel).focus({preventScroll:true});live()},
 /* as in 1.0, back from the second question to a customer who was typed goes back to what was typed */
 back(){step--;if(step===1){adding=!!d.fresh;unsaved();if(!adding)q=''}draw(step===1?(adding?'#nname':'#q'):step===2?first(`.svc[data-v="${d.svc}"]`):first('#next'))}, next(){step++;draw(first('.when .on'))},
 cal(){const t=dateIn(d.due),n=new Date();cm=(t.getFullYear()-n.getFullYear())*12+t.getMonth()-n.getMonth();$('#dlg').className='form';calDraw();$('#dlg').showModal();const f=$('.days .on');f&&f.focus()},
 calm(v){cm+=+v;calDraw();const b=$(`.mon [data-v="${v}"]`);(b.disabled?$('.days button:not(:disabled)'):b).focus()}, calday(v){d.due=+v;$('#dlg').close();draw(d.due>0&&d.due<4?`[data-a=due][data-v="${v}"]`:'.calb')},
 due(v){d.due=+v;draw(`[data-a=due][data-v="${v}"]`)}, pay(v){d.pay=v;draw(v==='some'?'#some':`[data-a=pay][data-v=${v}]`)},
 save(){const t=total(d);let p=d.pay==='all'?t:d.pay==='some'?+d.some:0;if(d.pay==='some'&&!(p>0&&p<=t)){$('#some').focus();return toast('Type an amount from 1 to '+Math.round(t))}
  saved={no:nextNo++,who:d.who,svc:d.svc,kg:d.kg,pcs:d.pcs,own:d.own.filter(t=>d.pcs[t.id]),pr:d.pr,note:d.note.trim(),st:'new',due:d.due,total:t,paid:p};orders.push(saved);earn(p);draw('#next');celebrate()},
 move(v){const u=snap(),o=byNo(v);o.st=o.st==='new'?'wash':'ready';draw();toast(who(o).name+(o.st==='wash'?': washing started':': ready to hand over'),u)},
 hand(v){const o=byNo(v);if(owe(o))ask(`Did ${esc(who(o).name)} pay ${rs(owe(o))}?`,'Then give the clothes.',`<button class="big go" data-a="give" data-v="${v}" data-n="1">Yes, they paid</button><button class="big" data-a="give" data-v="${v}" data-n="0">No, they will pay later</button><button class="big" data-a="shut">Go back</button>`);else act.give(v,0)},
 give(v,n){if($('#dlg').open)$('#dlg').close();const u=snap(),o=byNo(v);if(+n){earn(owe(o));o.paid=o.total}o.st='done';draw();toast('Handed over to '+who(o).name,u)},
 paid(v){const u=snap(),o=byNo(v),a=owe(o);earn(a);o.paid=o.total;draw();toast(who(o).name+' paid '+rs(a),u)},
 undo(){$('#toast').hidden=true;undoFn&&undoFn()}, hush(){$('#toast').hidden=true}, soon(v){toast(v)}
};
/* DEMO, as in 1.0: many people double-click everything, and press Enter twice as well. The second press would press
   whatever the next screen has in the same place (a payment, a second step), so it is left out. Buttons meant to be pressed many times in a row are not. */
const QUICK=new Set(['kg','pc','nwn','calm','swap','tok']);let lastK='',keyAt=-1e9,keyTwice=false;
addEventListener('keydown',e=>{if(e.repeat)return;const p=!e.isComposing&&e.keyCode!==229&&(e.key==='Enter'||(e.key===' '&&!e.target.matches('input,textarea')));keyTwice=p&&e.timeStamp-keyAt<400;keyAt=p?e.timeStamp:-1e9},true);
for(const n of['pointerdown','input'])addEventListener(n,()=>{keyAt=-1e9},true);
const keyedTwice=t=>keyTwice&&t-keyAt<400;
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]'),k=b?[b.dataset.a,b.dataset.v,b.dataset.n].join():'';
 const again=(e.detail>1||(e.isTrusted&&e.detail===0&&keyedTwice(e.timeStamp)))&&!(b&&QUICK.has(b.dataset.a)&&k===lastK);lastK=k;
 if(b&&!b.disabled&&!again){if(b.dataset.a!=='undo')$('#toast').hidden=true;act[b.dataset.a](b.dataset.v,b.dataset.n)}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='q'){q=t.value;$('#res').innerHTML=view==='find'?findRows():personRows()}
 else if(t.id==='kg'){d.kg=Math.max(0,Math.min(99,parseFloat(t.value.replace(',','.'))||0));live()}
 else if(t.id==='some'){$('#toast').hidden=true;d.some=t.value.replace(/\D/g,'');live()}
 else if(t.id==='note')d.note=t.value;
 else if(t.id==='cname'){const h=HINT.find(([r])=>r.test(t.value.toLowerCase()));if(h&&!nw.picked)$('#nemo').textContent=nw.emoji=h[1]}
 else if(t.id==='msg'){shop.msg=t.value;$('#pv').textContent=fillMsg(sample())}
 else if(t.id==='cc')shop.cc=t.value.replace(/\D/g,'');
 else if(t.dataset.pr){const id=t.dataset.pr,v=+t.value.replace(/\D/g,'')||0;d.pr[id]=v;if(v&&!d.pcs[id]){d.pcs[id]=1;const l=t.closest('.ln');l.classList.add('has');l.querySelector('.cnt span').textContent=1}live()}
 else if(t.id==='nname')d.name=t.value; else if(t.id==='nphone')d.phone=t.value;
 else if(t.dataset.shop)shop[t.dataset.shop]=t.value;
 else if(t.dataset.p){const[k,f]=t.dataset.p.split('.'),v=Math.max(0,parseInt(t.value)||0);(svc[k]||types[+k.slice(1)])[f]=v;if(svc[k])$('#eg-'+k).textContent=eg(k)}});
document.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!k||!e.target.matches('[data-a=calday]'))return;e.preventDefault();const b=$(`[data-a=calday][data-v="${+e.target.dataset.v+k}"]`);b&&b.focus()});
document.addEventListener('change',e=>{if(e.target.id==='rep'){rep=+e.target.value;draw('#rep')}});
/* DEMO: preventDefault, so that the same Enter does not also press the button that takes the focus (Save order, then "Add next order") */
/* DEMO, as in 1.0: a word being chosen in an input method is typing, holding a key down is one press, and a quick second Enter is left out */
document.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if((e.key==='Enter'||e.key==='Escape')&&e.repeat)return e.preventDefault();
 if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();if(keyTwice)return;if($('#dlg').open){const a=$('#cadd');a&&a.click();return}if(view==='order'&&step===1&&!adding){const f=$(match().length?'#res [data-a=who]':'#res button');q.trim()&&f&&f.click()}else{const n=$('#next');n&&!n.disabled&&n.click()}}
 /* as in 1.0, preventDefault: or the same Escape would also close the "Stop this order?" question it has just opened */
 if(e.key==='Escape'&&!$('#dlg').open&&view!=='home'){e.preventDefault();if(view==='order')act.cancel();else act.go('home')}});
const h=location.hash.replace(/^#\/?/,'');if(h==='new')start();else{if(Object.prototype.hasOwnProperty.call(views,h))view=h;draw()}
