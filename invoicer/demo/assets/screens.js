/* The screens. Everything the owner makes is saved on this computer (see saveNow). Only Claude requests leave it. */
const App=(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const kept=k=>BOOT.filter(d=>d.kind===k).map(d=>JSON.parse(d.json)).sort((a,b)=>idNo(a)-idNo(b)),idNo=o=>+String(o.id).replace(/\D/g,''),conf=(BOOT.find(d=>d.kind==='app')&&JSON.parse(BOOT.find(d=>d.kind==='app').json))||{};
let lastId=0;const uid=()=>lastId=Math.max(Date.now(),lastId+1);
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],day=d=>`${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;
/* reads 5 Oct 2026, 5. Oktober 2026, 05.10.2026 and 2026-10-05; anything else is no date */
const readDay=s=>{let m=/^(\d{4})-(\d\d?)-(\d\d?)$/.exec(s=String(s).trim());if(m)return new Date(m[1],m[2]-1,m[3]);if(m=/^(\d\d?)[./](\d\d?)[./](\d{4})$/.exec(s))return new Date(m[3],m[2]-1,m[1]);
  if(m=/^(\d\d?)\.? ([a-zäû]{3})[a-zäû]*\.? (\d{4})$/i.exec(s)){const k=m[2].toLowerCase(),i=MON.findIndex(x=>x.toLowerCase()===({'mär':'mar',mai:'may',okt:'oct',dez:'dec'}[k]||k));if(i>=0)return new Date(m[3],i,m[1])}return null};
const today=()=>day(new Date()),inDays=n=>day(new Date(Date.now()+n*864e5));
/* seals: two that come with the app, the rest made by the owner. done = the money is settled */
const seals=[{id:'paid',word:'Paid',ink:'#1f8a4c',done:true},{id:'pending',word:'Pending',ink:'#b56f00'},...kept('seal')];
const sealOf=id=>seals.find(s=>s.id===id),word=id=>sealOf(id)?.word||'No seal',live=()=>seals.filter(s=>!s.off),own=()=>live().filter(s=>s.own);
const badge=(id,t='span')=>{const s=sealOf(id);return`<${t} class="st ${s?.own?'':id||'none'}" ${s?.own?`style="color:color-mix(in srgb,${s.ink} 78%,#000);background:color-mix(in srgb,${s.ink} 17%,#fff)"`:''}>${esc(word(id))}</${t}>`};
const late=v=>{const d=readDay(v.by);return v.seal==='pending'&&!!d&&+d+864e5<Date.now()};
const me={name:'',street:'',city:'',country:'',email:'',phone:'',days:14,rate:0,tax:0,cur:'€',service:'',start:'',...conf.me};let hasKey=!!conf.hasKey,logoPic=null;
const filled=x=>(x||[]).filter(f=>f.v.trim()).map(f=>(f.k.trim()?f.k.trim()+': ':'')+f.v.trim());
/* bank accounts: any number of them, each with any extra fields the owner adds */
const accounts=kept('account');if(!accounts.length)accounts.push({id:1,name:'',holder:'',bank:'',branch:'',number:'',extra:[]});
/* where things sit on the page; colours and type come from the template */
const LAYS=[['left','Left','Logo left, number right'],['center','Centered','Logo and number in the middle'],['right','Right','Logo right, number left'],['letter','Letter','Address fits a window envelope']];let stdLay=conf.stdLay||'left',stdCol=conf.stdCol||null;
const layIcon=k=>{const b=(x,y,w,h=5,o=.35)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" opacity="${o}"/>`;return`<svg viewBox="0 0 60 76" aria-hidden="true">${{left:b(7,8,18,8,1)+b(41,8,12)+b(7,25,16)+b(27,25,16),center:b(20,7,20,8,1)+b(24,18,12,4)+b(7,29,16)+b(27,29,16),right:b(35,8,18,8,1)+b(7,8,12)+b(37,25,16)+b(17,25,16),letter:b(7,6,16,6,1)+b(41,6,12)+b(7,20,24,14,.6)+b(39,22,14)+b(39,29,14)}[k]}${b(7,42,46,4)}${b(7,49,46,2,.2)}${b(33,55,20,7,.6)}${k==='center'?b(21,67,18,4):k==='right'?b(37,67,16,4):b(7,67,16,4)}</svg>`};
let mainAcc=conf.mainAcc||accounts[0].id;const accOf=id=>accounts.find(a=>a.id===id)||accounts.find(a=>a.id===mainAcc)||accounts[0];
const accName=a=>a.name||a.bank||'New account';
const payTo=a=>({name:a.holder,text:[[a.bank,a.branch].filter(Boolean).join(', '),a.number&&'Account '+a.number,...filled(a.extra)].filter(Boolean).join('\n')});
const customers=kept('customer').reverse();
const LAB={title:'Invoice',from:'From',to:'To',issued:'Issued',by:'Due by',c0:'Service',c1:'Hours',c2:'Rate',c3:'Total',sub:'Subtotal',tax:'Tax',all:'Total',pay:'Pay to'};
const person=c=>c?{name:c.name,text:[c.person,c.street,c.city,c.country,c.email,c.phone,c.vat&&'VAT ID '+c.vat,...filled(c.extra)].filter(Boolean).join('\n')}:{name:'',text:''};
const make=(no,cid,lines,seal,issued,by,tpl='plain')=>({id:uid(),no,cid,to:person(customers.find(c=>c.id===cid)),from:{name:me.name,text:[me.street,me.city,me.country,me.email,me.phone].filter(Boolean).join('\n')},acc:mainAcc,lay:stdLay,col:stdCol&&{...stdCol},pay:payTo(accOf(mainAcc)),lines,seal,issued,by,tax:+me.tax||0,cur:me.cur,tpl,lab:{...LAB}});
const L=(item,qty,rate)=>({item,qty,rate});
const invoices=kept('invoice').reverse();
/* only for the little pages on the template and layout cards while there is no invoice yet */
const sample=()=>invoices[0]||{...make('0001',0,[L('Your work',10,me.rate||50)],null,today(),inDays(me.days)),to:{name:'Your customer',text:'Street\nCity'}};
const A='"Albert Sans",sans-serif',B='"Bricolage Grotesque",sans-serif';
const templates=[{id:'plain',name:'Machine',head:'plain',a:'#c1ff72',i:'#0d0d0c',p:'#fdfcf8',f:A,d:B},{id:'block',name:'Portfolio',head:'block',a:'#c1ff72',i:'#0d0d0c',p:'#f3f0e8',f:A,d:B},{id:'classic',name:'Classic',head:'classic',a:'#dfe2e6',i:'#14171a',p:'#ffffff',f:'"Avenir Next",Avenir,"Segoe UI",sans-serif',d:'inherit'}];
let std=conf.std||'plain';templates.push(...kept('template'));if(!templates.some(t=>t.id===std))std='plain';
/* a template brings its own colours; an invoice can carry its own instead: a main, i text, p paper */
const tplOf=v=>({...(templates.find(t=>t.id===v.tpl)||templates[0]),...(v.col||{})});
const TINT={a:['Main color',['#c1ff72','#1f7a4a','#1b2f5e','#2f6bff','#ff8a3d','#ff9ec4','#22241f']],i:['Text',['#0d0d0c','#14203f','#12301f','#3a2416','#3b1f4a']],p:['Paper',['#fdfcf8','#ffffff','#f3f0e8','#eff6ea','#eef3fa']]};
const colors=t=>Object.entries(TINT).map(([k,[n,l]])=>`<div class="cr"><span>${n}</span><div>${l.map(c=>`<button data-col="${k}${c}" style="background:${c}" aria-label="${n} ${c}"></button>`).join('')}<label class="any" title="Any color"><input type="color" data-anycol="${k}" value="${t[k]}" aria-label="${n}, any color"></label></div></div>`).join('')+'<p class="er" role="alert"></p><button class="b sm" data-colreset>Use the template\'s colors</button>';
const markCols=(box,t)=>{if(!box)return;$$('[data-col]',box).forEach(b=>b.setAttribute('aria-pressed',b.dataset.col.slice(1)===t[b.dataset.col[0]]));$$('.any',box).forEach(l=>{const i=$('input',l),k=i.dataset.anycol,own=!TINT[k][1].includes(t[k]);l.classList.toggle('on',own);l.style.background=own?t[k]:'';if(document.activeElement!==i)i.value=t[k]});
  const x=lum(t.i),y=lum(t.p);$('.er',box).textContent=(Math.max(x,y)+.05)/(Math.min(x,y)+.05)<4.5?'This text is hard to read on this paper.':''};
const stdLook=()=>({...(templates.find(t=>t.id===std)||templates[0]),...(stdCol||{})});
function setCol(k,c){if(here==='edit'){cur.col={...(cur.col||{}),[k]:c};draw()}else{stdCol={...(stdCol||{}),[k]:c};layRow()}}
const n2=(v,c='€')=>c+' '+(+v||0).toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:2});
const sub=v=>v.lines.reduce((s,l)=>s+Math.round((+l.qty||0)*(+l.rate||0)*100)/100,0),total=v=>sub(v)*(1+(+v.tax||0)/100);
const num=s=>{s=(/-?\d[\d.,'’ ]*/.exec(String(s))||[''])[0].replace(/['’ ]/g,'');if(/,\d{1,2}$/.test(s))s=s.replace(/\./g,'').replace(',','.');return parseFloat(s.replace(/,/g,''))||0};
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},onto=h=>lum(h)>.2?'#0d0d0c':'#ffffff';

/* ---------- the invoice ---------- */
function paper(v,{edit=false,t=tplOf(v)}={}){
  const e=(path,val,ph='')=>edit?`<span contenteditable="plaintext-only" spellcheck="false" data-p="${path}" data-ph="${ph}">${esc(val)}</span>`:esc(val);
  const many=(path,val,ph)=>edit?`<span contenteditable="plaintext-only" spellcheck="false" data-p="${path}" data-ph="${ph}" style="white-space:pre-line">${esc(val)}</span>`:`<span style="white-space:pre-line">${esc(val)}</span>`;
  const l=k=>`<span class="lab">${e('lab.'+k,v.lab[k])}</span>`,on=onto(t.a),flat=t.head==='block'&&on!=='#ffffff';
  const ink=t.head==='block'?on:t.i,dot=flat||t.head==='block'?on:t.head==='classic'?'#8fdc33':lum(t.a)>.85?t.i:t.a;
  return `<div class="paper" style="--a:${t.a};--i:${t.i};--p:${t.p};--on:${on};--f:${esc(t.f)};--d:${esc(t.d)}"><div class="in h-${t.head} ${lum(t.p)<.25?'night':''} l-${v.lay||'left'}">
  <header>${me.logo?`<img class="lg" src="${me.logo.src}" alt="${esc(me.name)}">`:!me.mark?`<div class="wm" style="color:${ink}">${esc(me.name||'Your name')}</div>`:`<svg viewBox="0 0 2997.4 972" role="img" aria-label="sajaath"><g transform="translate(-23.6 808) scale(1 -1)" fill="${ink}">${SAJAATH.map(d=>`<path d="${d}"/>`).join('')}</g><rect x="954.9" width="240" height="240" fill="${dot}"/></svg>`}
   <div class="r"><div class="num">${e('no',v.no)}</div>${l('title')}</div></header>
  <div class="meta"><div class="mf">${l('from')}<br><strong>${e('from.name',v.from.name,'Your name')}</strong><br>${many('from.text',v.from.text,'Your address')}</div><div class="mt"><span class="ret">${esc([v.from.name,...v.from.text.split('\n').slice(0,3)].filter(Boolean).join(' · '))}</span>${l('to')}<br><strong>${e('to.name',v.to.name,'Choose a customer')}</strong><br>${many('to.text',v.to.text,'Address')}</div>
   <div class="d">${l('issued')}<b>${e('issued',v.issued)}</b>${l('by')}<b>${e('by',v.by)}</b></div></div>
  <table><tr>${[0,1,2,3].map(i=>`<th>${e('lab.c'+i,v.lab['c'+i])}</th>`).join('')}</tr>${v.lines.map((x,i)=>`<tr><td>${e(`lines.${i}.item`,x.item,'What did you do?')}</td><td>${e(`lines.${i}.qty`,x.qty,'0')}</td><td>${e(`lines.${i}.rate`,edit||x.rate?n2(x.rate,v.cur):'')}</td><td><span data-line="${i}">${n2(x.qty*x.rate,v.cur)}</span>${edit&&v.lines.length>1?`<button class="x" data-del="${i}" aria-label="Remove this line">✕</button>`:''}</td></tr>`).join('')}</table>
  ${edit?'<button class="add" data-add>+ Add a line</button>':''}
  <div class="tot"><div>${l('sub')}<span data-t="sub">${n2(sub(v),v.cur)}</span></div><div><span>${l('tax')} ${e('tax',(+v.tax||0)+'%')}</span><span data-t="tax">${n2(total(v)-sub(v),v.cur)}</span></div><div class="all"><span>${e('lab.all',v.lab.all)}</span><b data-t="all">${n2(total(v),v.cur)}</b></div></div>
  <div class="pay">${l('pay')}<br><strong>${e('pay.name',v.pay.name,'Account holder')}</strong><br>${many('pay.text',v.pay.text,'Bank and account')}</div>
  ${v.seal&&window.Home?`<img class="ink" alt="Seal: ${esc(word(v.seal))}" src="${Home.sealInk(v.seal,v.no,v.sealed)}">`:''}</div></div>`}

/* ---------- moving between screens ---------- */
const root=()=>$('#screens');let here=null,cur=null,from=null;
const icon=i=>`<svg class="i"><use href="#${i}"/></svg>`,backB=`<button class="b" data-x="back">${icon('left')}Back</button>`,shut=`<button class="close" data-x="back" aria-label="Close">${icon('shut')}</button>`;
/* an invoice with nothing on it does not stay in the list */
function tidy(to){if(here!=='edit'||to==='edit'||to==='Mail'||!cur||cur.draft||cur.to.name||cur.lines.some(l=>l.item||+l.qty))return;const i=invoices.indexOf(cur);if(i<0)return;invoices.splice(i,1);if(shown===cur)shown=invoices[0]||null;touch()}
function put(html,name){tidy(name);here=name;root().innerHTML=html;document.body.classList.add('away');document.body.classList.toggle('inedit',name==='edit');$$('.key').forEach(k=>k.classList.toggle('on',k.dataset.next===({edit:'Invoices',Mail:'Invoices'}[name]||name)));for(const s of['.foot','#plus','#tags'])$(s).inert=true;setTimeout(()=>here&&Home.pause(true),480);const p=$('[data-x=back]',root());p&&p.focus({preventScroll:true,focusVisible:false})}
function home(){tidy();const c=Home.composing();here=null;Home.pause(false);document.body.classList.remove('away','inedit');for(const s of['.foot','#plus','#tags','.bar'])$(s).inert=false;$$('.key').forEach(k=>k.classList.remove('on'));root().innerHTML='';if(c)Home.back();else Home.sync();touch()}
function back(){if(here==='edit'){keep();tidy();if(from==='Invoices')return list();return home()}if(here==='Mail')return edit(cur);home()}
const VIEW={Find:find,Invoices:()=>list(),Customers:()=>people(),Templates:()=>looks(),Settings:setup,Welcome:()=>welcome()};
const go=n=>{if(here==='edit')keep();if(Home.composing()){Home.back();Home.finish()}Home.finish();if(here===n&&n!=='Find')return home();VIEW[n]?.()};

/* ---------- invoices ---------- */
let filter='all';
function list(){
  const f=invoices.filter(v=>filter==='all'||(v.seal||'none')===filter),c=k=>invoices.filter(v=>v.seal===k).length;
  put(`<section class="panel"><div class="head"><h2>Invoices <small>${esc([n2(App.due(),me.cur),App.dueMore()].filter(Boolean).join(' '))} to come in</small></h2><button class="b go" data-x="new">New invoice</button>${shut}</div>
  <div class="chips">${[['all','All '+invoices.length],...live().map(s=>[s.id,esc(s.word)+' '+c(s.id)]),['none','No seal '+c(null)]].map(([k,t])=>`<button data-filter="${k}" aria-pressed="${filter===k}">${t}</button>`).join('')}</div>
  ${f.map(v=>`<div class="row" data-open="${v.id}" role="button" tabindex="0"><span class="no">${esc(v.no)}</span><span><b>${esc(v.to.name||'No customer yet')}</b><small>${esc(v.lines[0]?.item||'No lines yet')}. Due ${esc(v.by)}</small></span>${badge(v.seal)}<span class="sum">${n2(total(v),v.cur)}</span><button class="b sm" data-mail="${v.id}">Mail</button></div>`).join('')||`<p class="none-yet">${invoices.length?'No invoices with this seal.':'No invoices yet. Your first one starts with the button above.'}</p>`}</section>`,'Invoices')}

/* ---------- editor ---------- */
/* one after the highest number that is written like the newest invoice: 0027, or 2026-014 */
const next=()=>{if(me.start&&!invoices.some(v=>v.no===me.start))return me.start;const m=/^(.*?)(\d+)$/.exec(invoices[0]?.no||''),p=m?m[1]:'',w=m?m[2].length:4,used=invoices.map(v=>v.no).filter(n=>n.startsWith(p)&&/^\d+$/.test(n.slice(p.length))).map(n=>+n.slice(p.length));return p+String(Math.max(0,...used)+1).padStart(w,'0')};
const fresh=()=>({...make(next(),0,[L('','',me.rate||'')],null,today(),inDays(me.days),std),draft:true});
const keep=()=>{if(cur?.draft&&(cur.to.name||cur.lines.some(l=>l.item||+l.qty))){delete cur.draft;if(cur.no===me.start)me.start='';invoices.unshift(cur);shown=cur}};
function edit(v,isNew){
  if(here!=='Mail')from=here;cur=v;if(!v.draft)shown=v;
  put(`<div class="ed"><div class="edtop"><button class="pill" data-x="back">${icon('left')}Back</button><span>Click any words on the page to change them</span></div><div class="desk" id="desk"></div>
  <aside class="tools" data-tab="details"><div class="tabs" role="group" aria-label="Tools"><button data-tabto="details" aria-pressed="true">Details</button><button data-tabto="design" aria-pressed="false">Design</button></div>
   <label class="on-details"><h3>Customer</h3><select class="sel" id="cust"><option value="0">Choose a customer</option>${customers.map(c=>`<option value="${c.id}" ${c.id===v.cid?'selected':''}>${esc(c.name)}</option>`).join('')}<option value="new">Add a new customer</option></select></label>
   <label class="on-details"><h3>Pay into</h3><select class="sel" id="acc">${accounts.map(a=>`<option value="${a.id}" ${a.id===v.acc?'selected':''}>${esc(accName(a))}${a.number?', '+esc(a.number.length>4?'…'+a.number.slice(-4):a.number):''}</option>`).join('')}<option value="new">Add a bank account</option></select></label>
   <div class="on-details"><h3>Seal</h3><div class="sl" id="sl"></div></div>
   <div class="on-design"><h3>Template</h3><div class="tl">${templates.map(t=>`<button data-t="${t.id}"><i style="background:linear-gradient(${t.head==='block'?`${t.a} 30%,${t.p} 30% 86%,${t.i} 86%`:t.head==='classic'?`${t.p} 46%,${t.a} 46% 56%,${t.p} 56%`:`${t.p} 24%,${t.i} 24% 26%,${t.p} 26% 62%,${t.a} 62% 78%,${t.p} 78%`})"></i>${esc(t.name)}</button>`).join('')}</div></div>
   <div class="on-design"><h3>Layout</h3><div class="lays">${LAYS.map(([k,n])=>`<button data-lay="${k}" aria-label="${n}" title="${n}">${layIcon(k)}</button>`).join('')}</div></div>
   <div class="on-design"><h3>Colors</h3><div id="ecols">${colors(tplOf(v))}</div></div>
   <form id="tell" class="on-details"><h3>Ask Claude</h3><div class="mini"><input id="tellq" aria-label="Ask Claude to change this invoice" placeholder="Change it to 40 hours" autocomplete="off"><button class="b">Ask</button></div><div class="told" id="told" role="status"></div></form>
   <label class="on-details"><h3>Currency</h3><input class="sel" id="ecur" value="${esc(v.cur)}" maxlength="6" list="curs" autocomplete="off">${CURS}</label>
   <div class="on-details duo"><button class="b" data-x="copyinv">Make a copy</button><button class="b rmv" data-x="delinv">Delete</button></div>
   <div class="end"><button class="b go" data-x="mail">Write the mail</button><button class="b" data-x="pdf">Save as PDF</button></div>
  </aside></div>`,'edit');$('#desk').classList.add('first');draw();setTimeout(()=>$('#desk')?.classList.remove('first'),750);if(isNew)$('#cust').focus({focusVisible:false})}
function sealButtons(){$('#sl').innerHTML=live().concat(sealOf(cur.seal)?.off?sealOf(cur.seal):[]).map(s=>`<button data-s="${s.id}" style="color:${s.ink}"><span>${esc(s.word)}</span></button>`).join('')+'<button class="no" data-s="none"><span>No seal</span></button><button class="mk" data-x="mkseal">+ Make a seal</button>'}
function draw(hit){sealButtons();markCols($('#ecols'),tplOf(cur));$('#desk').innerHTML=paper(cur,{edit:true});if(hit)$('#desk .ink')?.classList.add('hit');$$('.sl button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===(cur.seal||'none')));$$('.tl button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===cur.tpl));$$('.lays button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lay===(cur.lay||'left')))}
function typed(e){const p=e.dataset.p.split('.'),k=p.pop(),o=p.reduce((a,b)=>a[b],cur),s=e.innerText.replace(/\n$/,'');
  o[k]=['qty','rate','tax'].includes(k)&&p[0]!=='lab'?num(s):s;
  const k0=$('#desk');$$('[data-line]',k0).forEach(x=>{const l=cur.lines[x.dataset.line];x.textContent=n2(l.qty*l.rate,cur.cur)});$('[data-t=sub]',k0).textContent=n2(sub(cur),cur.cur);$('[data-t=tax]',k0).textContent=n2(total(cur)-sub(cur),cur.cur);$('[data-t=all]',k0).textContent=n2(total(cur),cur.cur)}
/* ---------- Claude ---------- */
const CURS='<datalist id="curs">'+['€','$','£','CHF','Rs','LKR','INR','AED'].map(c=>`<option value="${c}">`).join('')+'</datalist>';
/* null when it did not work out; the reason is already on screen */
async function claude(task,input,form){if(!hasKey){go('Settings');Home.say('Add your Claude API key first.',4500);$('#key')?.focus();return null}
  if(form?.classList.contains('thinking'))return null;form?.classList.add('thinking');
  try{return await Native.call('claude',{task,input:{...input,today:today()}})}catch(e){Home.say(String(e),6500);return null}finally{form?.classList.remove('thinking')}}
const hex=(c,or)=>/^#[0-9a-f]{6}$/i.test(c)?c.toLowerCase():or,easy=(i,p)=>{const x=lum(i),y=lum(p);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=4.5?i:onto(p)};
/* what Claude gets to see of an invoice: no bank details and nothing about the owner's address */
const forClaude=v=>{const t=tplOf(v);return{no:v.no,issued:v.issued,due:v.by,customer_id:v.cid||0,to_name:v.to.name,to_text:v.to.text,lines:v.lines.map(l=>({item:l.item,qty:+l.qty||0,rate:+l.rate||0})),tax_percent:+v.tax||0,currency:v.cur,labels:v.lab,layout:v.lay||'left',colors:{main:t.a,text:t.i,paper:t.p}}};
function takeIn(v,r){const t=tplOf(v),c=customers.find(c=>c.id===r.customer_id);
  if(c){if(c.id!==v.cid){v.cid=c.id;v.to=person(c)}else v.to={name:r.to_name||v.to.name,text:r.to_text||v.to.text}}else{v.cid=0;v.to={name:r.to_name,text:r.to_text}}
  v.no=r.no||v.no;v.issued=r.issued;v.by=r.due;v.tax=+r.tax_percent||0;v.cur=r.currency||v.cur;v.lab={...v.lab,...r.labels};v.lay=r.layout;
  v.lines=r.lines.map(l=>L(l.item,l.qty||'',l.rate||''));if(!v.lines.length)v.lines=[L('','',me.rate||'')];
  const n={a:hex(r.colors.main,t.a),i:hex(r.colors.text,t.i),p:hex(r.colors.paper,t.p)};if(n.a!==t.a||n.i!==t.i||n.p!==t.p)v.col={...n,i:easy(n.i,n.p)}}
async function tell(q){const v=cur,before=structuredClone(v),told=$('#told');if(told)told.textContent='';
  const r=await claude('invoice',{request:q,invoice:forClaude(v),customers:customers.map(c=>({id:c.id,name:c.name,contact:c.person})),usual_rate:+me.rate||0,usual_service:me.service,days_to_pay:+me.days||0},$('#tell'));
  if(!r)return false;takeIn(v,r);touch();if(cur!==v||here!=='edit')return true;
  $('#cust').value=customers.some(c=>c.id===v.cid)?v.cid:0;$('#ecur').value=v.cur;draw();
  const d=$('#told');d.innerHTML=`<span>${esc(r.reply)}</span><button type="button" class="b">Undo</button>`;
  $('button',d).onclick=()=>{for(const k of Object.keys(v))if(!['id','draft'].includes(k))delete v[k];const{id,draft,...old}=before;Object.assign(v,old);$('#cust').value=v.cid||0;$('#ecur').value=v.cur;d.textContent='';draw();touch()};return true}

/* ---------- are you sure ---------- */
const sure=(title,text,yes)=>new Promise(ok=>{const d=document.createElement('dialog');d.className='mks sure';d.innerHTML=`<form method="dialog"><div class="mh"><h2>${esc(title)}</h2></div><p>${esc(text)}</p><div class="duo"><button class="b" value="no">Cancel</button><button class="b rmv" value="yes">${esc(yes)}</button></div></form>`;document.body.append(d);d.onclose=()=>{ok(d.returnValue==='yes');d.remove()};d.showModal()});

/* ---------- saving: only what changed goes to the database, shortly after it changed ---------- */
let saved=new Map(BOOT.map(d=>[d.kind+'\n'+d.id,d.json])),timer=0,busySaving=null,frozen=false;
const everything=()=>{const m=new Map(),put=(k,o,id=o.id)=>m.set(k+'\n'+id,JSON.stringify(o));put('app',{me,std,stdLay,stdCol,mainAcc,hasKey},'me');accounts.forEach(a=>put('account',a));customers.forEach(c=>put('customer',c));invoices.forEach(v=>put('invoice',v));seals.filter(s=>s.own).forEach(s=>put('seal',s));templates.filter(t=>t.own).forEach(t=>put('template',t));return m};
async function saveNow(){clearTimeout(timer);timer=0;if(frozen)return;if(busySaving){await busySaving;return saveNow()}if(here==='edit')keep();
  const m=everything(),split=k=>{const i=k.indexOf('\n');return{kind:k.slice(0,i),id:k.slice(i+1)}},put=[...m].filter(([k,j])=>saved.get(k)!==j).map(([k,json])=>({...split(k),json})),del=[...saved.keys()].filter(k=>!m.has(k)).map(split);
  if(!put.length&&!del.length)return;busySaving=Native.call('save',{put,del}).then(()=>{saved=m},e=>{Home.say('Your last change could not be saved: '+e,9000);timer=setTimeout(saveNow,5000)});await busySaving;busySaving=null}
const touch=()=>{timer||=setTimeout(saveNow,250)};

/* ---------- make a seal ---------- */
const INKS=[['Red','#d8382a'],['Blue','#2f6fde'],['Purple','#7a3fd0'],['Teal','#0f7f83'],['Pink','#c92f7a'],['Black','#22241f']];
function makeSeal(done){let ink=INKS[0][1];const d=document.createElement('dialog');d.className='mks';
  const list=()=>own().length?`<h3>Your seals</h3>${own().map(s=>`<div class="os">${badge(s.id)}<span class="dim">${s.done?'Settled':'Still to come in'}</span><button type="button" class="b sm" data-rm="${s.id}">Remove</button></div>`).join('')}`:'';
  d.innerHTML=`<form><div class="mh"><h2>Make a seal</h2><button type="button" class="close" aria-label="Close">${icon('shut')}</button></div>
  <div class="pv"><img alt="Preview of your seal"></div>
  <label class="f"><span>Words on the seal</span><input id="sw" maxlength="18" placeholder="Cancelled" autocomplete="off" required></label>
  <div class="f"><span>Ink</span><div class="inks" role="group" aria-label="Ink">${INKS.map(([n,c],i)=>`<button type="button" data-ink="${c}" aria-label="${n}" aria-pressed="${!i}" style="background:${c}"></button>`).join('')}</div></div>
  <label class="ck"><input type="checkbox" id="sd"> Take the invoice out of "To come in"</label>
  <p class="er" role="alert"></p><button class="b go">Add and use this seal</button><div id="osl">${list()}</div></form>`;
  document.body.append(d);const show=()=>$('.pv img',d).src=Home.sealInk({word:($('#sw').value.trim()||'Cancelled').toUpperCase(),ink},(cur&&here==='edit'?cur:shown)?.no||'0001');
  d.addEventListener('close',()=>d.remove());
  d.onclick=e=>{const k=e.target.closest('[data-ink]'),r=e.target.closest('[data-rm]');if(e.target===d||e.target.closest('.close'))return d.close();
    if(k){ink=k.dataset.ink;$$('[data-ink]',d).forEach(b=>b.setAttribute('aria-pressed',b===k));show()}
    if(r){const s=sealOf(r.dataset.rm);s.off=true;touch();$('#osl').innerHTML=list();if(here==='edit')sealButtons();else Home.sync()}};
  $('#sw').oninput=()=>{$('.er',d).textContent='';show()};
  $('form',d).onsubmit=e=>{e.preventDefault();const w=$('#sw').value.trim();if(!w)return $('#sw').focus();if(live().some(s=>s.word.toLowerCase()===w.toLowerCase()))return $('.er',d).textContent='You already have a seal with these words.';
    const s={id:'s'+uid(),word:w,ink,done:$('#sd').checked,own:true};seals.push(s);d.close();done(s.id)};
  show();d.showModal();$('#sw').focus()}

/* ---------- mail ---------- */
const TONE={Friendly:v=>[`Invoice ${v.no} from ${me.name}`,`Hi ${hi(v)},\n\nI hope you are doing well. Please find invoice ${v.no} attached: ${n2(total(v),v.cur)} for ${what(v)}.\n\nIt is due by ${v.by}. If anything is unclear, just reply to this mail.\n\nThank you for working with me.\n\nBest regards\n${me.name}`],
 Short:v=>[`Invoice ${v.no}`,`Hi ${hi(v)},\n\nInvoice ${v.no} for ${n2(total(v),v.cur)} is attached, due by ${v.by}.\n\nThanks\n${me.name}`],
 Deutsch:v=>[`Rechnung ${v.no} von ${me.name}`,`Hallo ${hi(v)},\n\nanbei sende ich dir die Rechnung ${v.no} über ${n2(total(v),v.cur)}. Sie ist fällig bis ${v.by}.\n\nBei Fragen melde dich gerne.\n\nVielen Dank und viele Grüße\n${me.name}`],
 Reminder:v=>[`Reminder: invoice ${v.no}`,`Hi ${hi(v)},\n\nA quick reminder that invoice ${v.no} for ${n2(total(v),v.cur)} was due by ${v.by}. I have attached it again.\n\nIf you have already paid it, please ignore this mail.\n\nBest regards\n${me.name}`]};
const hi=v=>(customers.find(c=>c.id===v.cid)?.person||'there').split(' ')[0],what=v=>{const l=v.lines[0];return(v.lab.c1==='Hours'&&+l.qty?`${l.qty} hours of `:'')+(l.item||'my work')+(v.lines.length>1?' and more':'')};
const mailTo=(v,c)=>c?.email||(/[^\s@]+@[^\s@]+\.[^\s@]+/.exec(v.to.text)||[''])[0];
function mail(v,tone){cur=v;keep();if(!v.draft)shown=v;tone||=late(v)?'Reminder':'Friendly';const[s,b]=TONE[tone](v),c=customers.find(c=>c.id===v.cid);
  put(`<section class="panel"><div class="head">${backB}<h2>Mail for invoice ${esc(v.no)}</h2><button class="b" data-x="copy">Copy the text</button><button class="b go" data-x="send">Open in mail app</button></div>
  <div class="mail"><div><div class="chips">${Object.keys(TONE).map(k=>`<button data-tone="${k}" aria-pressed="${k===tone}">${k}</button>`).join('')}</div>
  <label class="f"><span>To</span><input id="mto" value="${esc(mailTo(v,c))}"></label><label class="f"><span>Subject</span><input id="msub" value="${esc(s)}"></label><label class="f"><span>Message</span><textarea id="mbody" rows="13">${esc(b)}</textarea></label>
  <form class="mini" id="mtell"><input id="mtellq" aria-label="Ask Claude to change the mail" placeholder="Ask Claude: make it warmer, mention the next project" autocomplete="off"><button class="b">Rewrite</button></form></div>
  <div class="clip">${paper(v)}<p>${esc(pdfName(v))}.pdf</p><p class="dim" style="font-weight:500;margin-top:2px">Goes with the mail</p></div></div></section>`,'Mail')}

/* ---------- customers ---------- */
let pick=0;const field=(o,k,t,x='')=>`<label class="f"><span>${t}</span><input data-k="${k}" value="${esc(o[k])}" ${x}></label>`;
function people(id=pick){pick=id;const c=customers.find(c=>c.id===id)||customers[0];if(!c)return put(`<section class="panel"><div class="head"><h2>Customers</h2><button class="b go" data-x="addc">Add a customer</button>${shut}</div><p class="none-yet">No customers yet. Add one and it can go on every invoice.</p></section>`,'Customers');pick=c.id;const own=invoices.filter(v=>v.cid===c.id);
  put(`<section class="panel"><div class="head"><h2>Customers</h2><button class="b go" data-x="addc">Add a customer</button>${shut}</div>
  <div class="split"><div>${customers.map(p=>`<button class="who" data-c="${p.id}" aria-current="${p===c}"><b>${esc(p.name||'New customer')}</b><span class="dim">${esc(p.person||'No contact yet')}</span></button>`).join('')}</div>
  <div id="cform">${field(c,'name','Company')}<div class="two">${field(c,'person','Contact person')}${field(c,'vat','VAT ID')}${field(c,'email','Email')}${field(c,'phone','Phone')}</div>${field(c,'street','Street')}<div class="two">${field(c,'city','Postcode and city')}${field(c,'country','Country')}</div>
  <div id="cx"></div>
  <p class="dim" style="margin:4px 0 16px">${own.length} ${own.length===1?'invoice':'invoices'}, ${esc(sums(own))} in total. Changes save as you type.</p><button class="b go" data-x="newfor">New invoice for this customer</button> <button class="b rmv" data-x="delc">Remove this customer</button></div></div></section>`,'Customers');
  c.extra||=[];const cx=()=>$('#cx').innerHTML=extras(c.extra,['Customer number','Order number','Tax number','Registration number','Cost centre','Website'])+'<button class="b" data-xadd style="margin-bottom:14px">+ Add a field</button>';cx();
  $('#cx').onclick=e=>{const d=e.target.closest('[data-xdel]');if(d){c.extra.splice(+d.dataset.xdel,1);cx()}else if(e.target.closest('[data-xadd]')){c.extra.push({k:'',v:''});cx();$$('#cx [data-xk]').at(-1).focus()}};
  $('#cform').oninput=e=>{const{k,xk,xv}=e.target.dataset;if(xk)return c.extra[xk].k=e.target.value;if(xv)return c.extra[xv].v=e.target.value;c[k]=e.target.value;const w=$('[aria-current=true]',root());$('b',w).textContent=c.name||'New customer';$('span',w).textContent=c.person||'No contact yet'}}

/* ---------- templates ---------- */
function looks(fresh,ask=''){const v=sample();
  put(`<section class="panel"><div class="head"><h2>Templates</h2>${shut}</div>
  <form class="make" id="mk"><input id="mkq" value="${esc(ask)}" aria-label="Describe a new template" placeholder="Describe a style, like: navy and white, serif, very simple" maxlength="600" autocomplete="off"><button class="b go">Create with Claude</button></form>
  <div class="grid">${templates.map(t=>`<div class="tw"><button class="tpl ${t.id===fresh?'new':''}" data-std="${t.id}" aria-pressed="${t.id===std}">${paper({...v,seal:null},{t})}<strong>${esc(t.name)}</strong><span class="dim">${t.id===std?'Used for new invoices':'Use for new invoices'}</span></button>${t.own?`<button class="b sm" data-tdel="${t.id}">Remove</button>`:''}</div>`).join('')}</div></section>`,'Templates');if(ask)$('#mkq').focus()}
const FACE={albert:A,bricolage:B,helvetica:'"Helvetica Neue",Helvetica,Arial,sans-serif',avenir:'"Avenir Next",Avenir,"Segoe UI",sans-serif',georgia:'Georgia,serif',palatino:'Palatino,"Palatino Linotype",serif',mono:'Menlo,Consolas,monospace'};
async function create(q){const r=await claude('template',{request:q,existing_templates:templates.map(t=>({name:t.name,head:t.head,main:t.a,text:t.i,paper:t.p}))},$('#mk'));if(!r)return;
  const p=hex(r.colors.paper,'#ffffff'),t={id:'t'+uid(),own:true,name:r.name.slice(0,26)||'New',head:r.head,a:hex(r.colors.main,'#c1ff72'),i:easy(hex(r.colors.text,'#0d0d0c'),p),p,f:FACE[r.text_font]||A,d:FACE[r.display_font]||B};
  templates.push(t);touch();if(here!=='Templates')return Home.say(`Your template ${t.name} is ready under Templates.`,4500);looks(t.id);$('.tpl.new').scrollIntoView({block:'nearest'});Home.say(`${t.name} is ready. Click it to use it for new invoices.`,4500)}

/* ---------- settings ---------- */
function setup(){const g=(k,t,x)=>field(me,k,t,x);
  put(`<section class="panel"><div class="head"><h2>Settings</h2>${shut}</div><div id="mine">
  <div class="set"><div><h3>Claude</h3><p>Writes mails, fills invoices and makes templates.</p></div><div id="krow"></div></div>
  <div class="set"><div><h3>Your logo</h3><p>Shown on the printer and on every invoice.</p></div><div id="lrow"></div></div>
  <div class="set"><div><h3>Invoice layout</h3><p>Used for new invoices. You can change it on any single invoice too.</p></div><div id="lays" class="lgrid"></div></div>
  <div class="set"><div><h3>Invoice colors</h3><p>Used for new invoices. The pages above show them.</p></div><div id="cols" class="wide">${colors(stdLook())}</div></div>
  <div class="set"><div><h3>Your details</h3><p>Shown under From on every new invoice.</p></div><div>${g('name','Name')}<div class="two">${g('email','Email')}${g('phone','Phone')}${g('street','Street')}${g('city','Postcode and city')}</div>${g('country','Country')}</div></div>
  <div class="set"><div><h3>Bank accounts</h3><p>Where customers pay you. Choose one on each invoice.</p></div><div id="accs"></div></div>
  <div class="set"><div><h3>New invoices</h3><p>Filled in for you every time.</p></div><div>${g('service','What you usually do','placeholder="Web design"')}<div class="two">${g('rate','Hourly rate','inputmode="decimal"')}${g('days','Days to pay','inputmode="numeric"')}${g('cur','Currency','maxlength="6" list="curs"')}${g('tax','Tax in %','inputmode="decimal"')}<label class="f"><span>Next invoice number</span><input data-k="start" value="${esc(next())}"></label></div>${CURS}</div></div>
  <div class="set"><div><h3>Your data</h3><p>Everything stays on this computer.</p></div><div><div class="inline"><button class="b" data-x="backup">Save a backup file</button><button class="b" data-x="restore">Open a backup file</button></div><p class="dim" style="margin-bottom:12px">The app also keeps a copy of each of the last 14 days you used it. Your API key is never in a backup.</p></div></div></div></section>`,'Settings');keyRow();
  logoRow();layRow();accRow();$('#mine').oninput=e=>{const k=e.target.dataset.k;if(k)me[k]=['rate','days','tax'].includes(k)?num(e.target.value):k==='start'||k==='cur'?e.target.value.trim():e.target.value}}
function keyRow(){$('#krow').innerHTML=hasKey?`<div class="keyok"><b>Claude is connected.</b><button class="b sm" data-x="nokey">Remove the key</button></div><p class="dim" style="margin-bottom:12px">The key is in your computer's own password store. When you ask Claude something, the invoice or mail you are working on goes to Anthropic. Your bank details do not.</p>`
  :`<form id="keyf"><div class="inline"><label class="f"><span>API key</span><input id="key" type="password" placeholder="sk-ant-" autocomplete="off" spellcheck="false"></label><button class="b">Connect</button></div></form><p class="dim" style="margin-bottom:12px">Make a key at platform.claude.com and paste it here. It is kept in your computer's own password store, never in a file. Each request costs a little on your Claude account.</p>`}
async function connect(k){const f=$('#keyf');if(f.classList.contains('thinking'))return;f.classList.add('thinking');try{await Native.call('key_set',{value:k});hasKey=true;touch();if($('#krow'))keyRow();Home.say('Claude is connected.')}catch(e){Home.say(String(e),6500)}finally{f.classList.remove('thinking')}}

/* ---------- the very first start ---------- */
function welcome(){const a=accounts[0],g=(k,t,x)=>field(me,k,t,x),f=(k,t)=>`<label class="f"><span>${t}</span><input data-ak="${k}" value="${esc(a[k])}"></label>`;
  put(`<section class="panel"><div class="head"><h2>Welcome to Invoicer</h2><button class="b" data-x="restore">Open a backup file</button>${shut}</div><div class="hello" id="hi"><p class="lead">These details go on your invoices. You can change them later in Settings.</p>
  ${g('name','Your name or company')}<div class="two">${g('email','Email')}${g('phone','Phone')}${g('street','Street')}${g('city','Postcode and city')}${g('country','Country')}${g('cur','Currency','maxlength="6" list="curs"')}</div>${CURS}
  <div class="two">${f('holder','Account holder')}${f('bank','Bank')}${f('number','Account number or IBAN')}${f('branch','Branch or BIC')}</div><button class="b go" data-x="start">Start</button></div></section>`,'Welcome');
  $('#hi').oninput=e=>{const{k,ak}=e.target.dataset;if(k)me[k]=e.target.value;if(ak)a[ak]=e.target.value};$('[data-k=name]').focus()}
let greeted=false;const hello=()=>{if(greeted)return;greeted=true;if(!me.name&&!invoices.length&&!here)welcome()};

const extras=(x,names)=>`${x.length?'<div class="xh"><span>Field name</span><span>Details</span></div>':''}${x.map((f,i)=>`<div class="xr"><input data-xk="${i}" value="${esc(f.k)}" list="xnames" aria-label="Field name" placeholder="${names[0]}"><input data-xv="${i}" value="${esc(f.v)}" aria-label="Details"><button class="close" data-xdel="${i}" aria-label="Remove this field">${icon('shut')}</button></div>`).join('')}<datalist id="xnames">${names.map(n=>`<option value="${n}">`).join('')}</datalist>`;
function layRow(){$('#lays').innerHTML=LAYS.map(([k,n,d])=>`<button class="tpl" data-stdlay="${k}" aria-pressed="${k===stdLay}">${paper({...sample(),seal:null,lay:k},{t:stdLook()})}<strong>${n}</strong><span class="dim">${d}</span></button>`).join('');markCols($('#cols'),stdLook())}
let openAcc=mainAcc;
function accRow(){const a=accOf(openAcc),main=a.id===mainAcc;openAcc=a.id;const f=(k,t,x='')=>`<label class="f"><span>${t}</span><input data-ak="${k}" value="${esc(a[k])}" ${x}></label>`;
  $('#accs').innerHTML=`<div class="chips acs">${accounts.map(b=>`<button data-acc="${b.id}" aria-pressed="${b===a}">${esc(accName(b))}</button>`).join('')}<button data-accadd>+ Add an account</button></div>
  <div class="two">${f('name','Name for this account','placeholder="Euro account"')}${f('holder','Account holder')}${f('bank','Bank')}${f('branch','Branch')}</div>${f('number','Account number')}
  ${extras(a.extra,['SWIFT / BIC','IBAN','Branch code','Routing number','Bank address','Payment reference'])}
  <div class="inline ab"><button class="b" data-xadd>+ Add a field</button>${main?'<span class="dim">Used for new invoices</span>':'<button class="b" data-accmain>Use for new invoices</button>'}${accounts.length>1?'<button class="b rm" data-accdel>Remove this account</button>':''}</div>`}
function addAcc(){const id=uid();accounts.push({id,name:'',holder:me.name,bank:'',branch:'',number:'',extra:[]});openAcc=id;accRow();$('#accs').scrollIntoView({block:'center'});$('[data-ak=name]').focus()}
function accClick(e){const a=accOf(openAcc),t=k=>e.target.closest('[data-'+k+']'),d=t('acc');
  if(d)openAcc=+d.dataset.acc;else if(t('accadd'))return addAcc();else if(t('xadd')){a.extra.push({k:'',v:''});accRow();return $$('[data-xk]').at(-1).focus()}
  else if(t('xdel'))a.extra.splice(+t('xdel').dataset.xdel,1);else if(t('accmain'))mainAcc=a.id;else if(t('accdel')){accounts.splice(accounts.indexOf(a),1);if(mainAcc===a.id)mainAcc=accounts[0].id;openAcc=mainAcc}else return;accRow()}
function accInput(e){const a=accOf(openAcc),{ak,xk,xv}=e.target.dataset,v=e.target.value;if(ak)a[ak]=v;else if(xk)a.extra[xk].k=v;else if(xv)a.extra[xv].v=v;$('.acs [aria-pressed=true]').textContent=accName(a)}
function logoRow(msg='PNG, JPG or SVG. A dark logo on a clear background looks best.'){
  $('#lrow').innerHTML=`<div class="lrow"><div class="lbox">${me.logo||me.mark?`<img src="${me.logo?me.logo.src:'assets/sajaath-logo-primary-light.svg'}" alt="Current logo">`:`<div class="wm">${esc(me.name||'Your name')}</div>`}</div><div><div class="inline"><button class="b go" data-x="logo">Choose a logo</button>${me.logo?'<button class="b" data-x="nologo">Remove it</button>':''}</div><p class="dim" role="status">${esc(msg)}</p></div></div><input type="file" id="lfile" accept="image/png,image/jpeg,image/svg+xml,image/webp" hidden>`;
  $('#lfile').onchange=e=>{const f=e.target.files[0];if(f)readLogo(f)}}
/* any picture becomes a plain PNG with its empty edges cut off, so it sits right everywhere */
async function readLogo(f){try{
  const src=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)}),im=new Image();im.src=src;await im.decode();
  const W=im.naturalWidth||600,H=im.naturalHeight||200,k=1400/Math.max(W,H),c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,c.width,c.height);
  const d=g.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1,l=0,n=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4;if(d[i+3]>12){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;l+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];n++}}
  if(!n)throw 0;const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,-x0,-y0);
  me.logo={src:o.toDataURL()};logoPic=o;Home.brand();layRow();touch();logoRow(l/n>215?'Saved, but this logo is very light and hard to see on white paper. Try a darker one.':'Saved. It is on the printer and your invoices now.')}
  catch{logoRow('That file could not be opened as a picture. Try a PNG, JPG or SVG.')}}

/* ---------- find ---------- */
function find(){put(`<div class="find" role="dialog" aria-label="Find"><input id="fq" placeholder="Find an invoice or a customer" aria-label="Find an invoice or a customer" autocomplete="off"><div id="fr"></div></div>`,'Find');
  const f=()=>{const q=$('#fq').value.trim().toLowerCase(),i=invoices.filter(v=>(v.no+v.to.name+v.lines.map(l=>l.item)+word(v.seal)).toLowerCase().includes(q)).slice(0,5),c=customers.filter(c=>(c.name+c.person+c.email).toLowerCase().includes(q)).slice(0,4);
   $('#fr').innerHTML=i.map(v=>`<button data-open="${v.id}"><b>${esc(v.no)}, ${esc(v.to.name||'No customer yet')}</b><span class="dim">${n2(total(v),v.cur)}</span></button>`).join('')+c.map(c=>`<button data-c="${c.id}"><b>${esc(c.name)}</b><span class="dim">Customer</span></button>`).join('')||'<p class="none-yet">Nothing found.</p>';$('#fr button')?.classList.add('first')};
  $('#fq').oninput=f;$('#fq').onkeydown=e=>{if(e.key==='Enter')$('#fr button')?.click()};f();$('#fq').focus()}

/* puts the invoice on the hidden print page, ready for the PDF */
async function onPaper(v){let p=$('#printout');if(!p){p=document.createElement('div');p.id='printout';document.body.append(p)}p.innerHTML=paper(v);await document.fonts.ready;await Promise.all($$('img',p).map(i=>i.decode().catch(()=>{})));pages(p)}
/* a long invoice goes over more pages: nothing is cut in half, and every page keeps a margin */
function pages(p){p.classList.add('measure');const b=$('.in',p),box=b.getBoundingClientRect(),top=box.top,H=box.width*297/210,gap=H*.055,at=e=>{const r=e.getBoundingClientRect();return[r.top-top,r.bottom-top]};
  let end=H;const push=(e,by)=>{if(e.tagName==='TR'){const s=document.createElement('tr');s.innerHTML=`<td colspan="4" style="height:${by}px;padding:0;border:0"></td>`;e.before(s)}else e.style.marginTop=parseFloat(getComputedStyle(e).marginTop)+by+'px'};
  for(const e of[...$$('tr',b),$('.tot',b)]){const[y,z]=at(e);if(z>end-gap&&y>gap){push(e,end+gap-y);end+=H}}
  const pay=$('.pay',b).getBoundingClientRect();if($('.tot',b).getBoundingClientRect().bottom-top+pay.height>end)end+=H;
  b.style.minHeight=end-1+'px';p.classList.remove('measure')}
const pdfName=v=>`${v.lab.title||'Invoice'} ${v.no}`.trim();let making=false;
async function pdf(){if(making)return;making=true;try{const v=cur;saveNow();await onPaper(v);if(await Native.call('pdf',{name:pdfName(v)})){Home.say('Saved. Here it is in Finder.');Native.call('reveal')}}catch(e){Home.say(String(e),6000)}finally{making=false}}
async function send(){if(making)return;making=true;try{const v=cur,to=$('#mto').value.trim(),subject=$('#msub').value,body=$('#mbody').value;Home.say('Opening your mail app.');await onPaper(v);
  if(await Native.call('mail',{name:pdfName(v),to,subject,body}))Home.say('The mail is open with the PDF attached. Check it and press send.',4500);
  else{await navigator.clipboard.writeText(subject+'\n\n'+body).catch(()=>{});await Native.call('reveal');Home.say('No mail app is set up on this computer. The text is copied and the PDF is open in Finder.',8000)}}catch(e){Home.say(String(e),6000)}finally{making=false}}
async function rewrite(q){const v=cur,c=customers.find(c=>c.id===v.cid),b=$('#mbody'),s=$('#msub'),r=await claude('mail',{request:q,current:{subject:s.value,body:b.value},owner:me.name,customer:{name:v.to.name,contact:c?.person||''},invoice:{no:v.no,total:n2(total(v),v.cur),issued:v.issued,due:v.by,overdue:late(v),lines:v.lines}},$('#mtell'));
  if(r&&b.isConnected){s.value=r.subject;b.value=r.body;$('#mtellq').value=''}}
const byId=n=>invoices.find(v=>v.id===+n),byNo=n=>invoices.find(v=>v.no===n);
const ACT={back,send,mkseal:()=>makeSeal(id=>{cur.seal=id;cur.sealed=today();draw(true);touch()}),logo:()=>$('#lfile').click(),nologo:()=>{me.logo=null;logoPic=null;Home.brand();logoRow('Your logo was taken off.');layRow()},mail:()=>mail(cur),pdf,new:()=>edit(fresh(),true),start:home,
 addc:()=>{const id=uid();customers.unshift({id,name:'',person:'',street:'',city:'',country:'',email:'',phone:'',vat:''});people(id);$('[data-k=name]').focus()},
 delc:async()=>{const c=customers.find(c=>c.id===pick);if(!c||!await sure('Remove this customer?',`${c.name||'This customer'} leaves your list. Invoices you already made stay as they are.`,'Remove'))return;customers.splice(customers.indexOf(c),1);touch();people()},
 newfor:()=>{const c=customers.find(c=>c.id===pick),v=fresh();v.cid=c.id;v.to=person(c);edit(v)},
 copyinv:()=>{keep();const v=structuredClone(cur);Object.assign(v,{id:uid(),no:next(),issued:today(),by:inDays(me.days),seal:null});delete v.sealed;delete v.draft;invoices.unshift(v);shown=v;touch();edit(v);Home.say(`This is the copy, number ${v.no}.`)},
 delinv:async()=>{const v=cur;if(v.draft){cur=null;return home()}if(!await sure('Delete this invoice?',`Invoice ${v.no} for ${v.to.name||'no customer'} will be gone.`,'Delete'))return;invoices.splice(invoices.indexOf(v),1);cur=null;if(shown===v)shown=invoices[0]||null;touch();if(from==='Invoices')list();else home()},
 nokey:async()=>{if(!await sure('Remove the key?','Claude stops working in this app until you add a key again.','Remove'))return;try{await Native.call('key_remove');hasKey=false;touch();keyRow()}catch(e){Home.say(String(e),6000)}},
 backup:async()=>{try{await saveNow();if(await Native.call('backup_save',{day:isoDay()}))Home.say('Your backup is saved.')}catch(e){Home.say(String(e),6000)}},
 restore:async()=>{if((invoices.length||customers.length)&&!await sure('Open a backup file?','It replaces everything in the app now. A copy of what you have is kept first.','Choose the file'))return;try{await saveNow();frozen=true;if(await Native.call('backup_open'))return location.reload();frozen=false}catch(e){frozen=false;Home.say(String(e),6000)}},
 copy:()=>{const s=$('#msub').value+'\n\n'+$('#mbody').value;(navigator.clipboard?.writeText(s)||Promise.reject()).then(()=>Home.say('Copied.'),()=>{$('#mbody').select();Home.say('Press Cmd+C to copy.')})}};
{const r=root();for(const e of['input','change','click','focusout'])document.addEventListener(e,touch);addEventListener('blur',saveNow);document.addEventListener('visibilitychange',saveNow);
 document.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea,[contenteditable]'))e.preventDefault()});
 r.addEventListener('click',e=>{const g=k=>e.target.closest(`[data-${k}]`)?.dataset[k];let k;
  if(e.target===r&&here!=='Welcome')return back();if(e.target.closest('#accs'))return accClick(e);
  if(k=g('mail'))return mail(byId(k));if(k=g('tdel'))return delTpl(k);if(k=g('x'))return ACT[k]();if(k=g('open'))return edit(byId(k));if(k=g('c'))return people(+k);if(k=g('filter')){filter=k;return list()}if(k=g('tone'))return mail(cur,k);if(k=g('std')){std=k;return looks()}
  if(k=g('tabto')){$('.tools').dataset.tab=k;$$('[data-tabto]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tabto===k));return}
  if(k=g('col'))return setCol(k[0],k.slice(1));if(e.target.closest('[data-colreset]')){if(here==='edit'){cur.col=null;return draw()}stdCol=null;return layRow()}
  if(k=g('lay')){cur.lay=k;return draw()}if(k=g('stdlay')){stdLay=k;return layRow()}
  if(k=g('s')){cur.seal=k==='none'?null:k;cur.sealed=today();return draw(true)}if(e.target.closest('.tl')&&(k=g('t'))){cur.tpl=k;cur.col=null;return draw()}
  if(k=g('del')){cur.lines.splice(+k,1);return draw()}if(e.target.closest('[data-add]')){cur.lines.push(L('','',me.rate||''));draw();$(`[data-p="lines.${cur.lines.length-1}.item"]`).focus()}});
 r.addEventListener('input',e=>{if(e.target.dataset.anycol)return setCol(e.target.dataset.anycol,e.target.value);if(e.target.closest('#accs'))return accInput(e);if(e.target.dataset?.p)typed(e.target)});
 r.addEventListener('focusout',e=>{const p=e.target.dataset?.p;if(!p)return;if(/rate$/.test(p))e.target.textContent=n2(cur.lines[p.split('.')[1]].rate,cur.cur);if(p==='tax')e.target.textContent=cur.tax+'%';if(p==='no'&&invoices.some(v=>v!==cur&&v.no===cur.no))Home.say(`Another invoice already has the number ${cur.no}.`,5000)});
 r.addEventListener('change',e=>{if(e.target.id==='ecur'){cur.cur=e.target.value.trim()||me.cur;return draw()}if(e.target.id==='acc'){if(e.target.value==='new'){keep();if(Home.composing()){Home.back();Home.finish()}setup();return addAcc()}const a=accOf(+e.target.value);cur.acc=a.id;cur.pay=payTo(a);return draw()}
  if(e.target.id!=='cust')return;if(e.target.value==='new'){keep();return ACT.addc()}cur.cid=+e.target.value;cur.to=person(customers.find(c=>c.id===cur.cid));draw()});
 r.addEventListener('submit',e=>{e.preventDefault();const i=$('input',e.target),q=i.value.trim();if(!q)return i.focus();if(e.target.id==='mk')return create(q);if(e.target.id==='keyf')return connect(q);if(e.target.id==='tell')return tell(q).then(ok=>{if(ok)i.value=''});if(e.target.id==='mtell')rewrite(q)});
 addEventListener('keydown',e=>{if(e.key==='Meta'||e.key==='Control')saveNow();if($('dialog[open]'))return;if(here==='edit'&&e.key==='Enter'&&/^(no|issued|by|tax|lab|lines|.*name)/.test(e.target.dataset?.p||'')){e.preventDefault();e.target.blur()}
  if(e.key==='Enter'&&e.target.classList?.contains('row'))e.target.click();if(e.key==='Escape'&&here){if(e.target.isContentEditable)return e.target.blur();back()}
  if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();if(here==='edit')keep();if(here!=='Find')go('Find')}
  if(e.metaKey||e.ctrlKey){if(e.key===','){e.preventDefault();if(here!=='Settings')go('Settings')}if(e.key==='n'){e.preventDefault();if(here==='edit')keep();if(here)edit(fresh(),true);else{Home.finish();Home.compose()}}if(e.key==='p'&&(here==='edit'||here==='Mail')){e.preventDefault();pdf()}}})}
async function delTpl(id){const t=templates.find(t=>t.id===id);if(!t||!await sure('Remove this template?',`Invoices that use ${t.name} keep their colors and change to the Machine template.`,'Remove'))return;for(const v of invoices)if(v.tpl===id){v.col={a:t.a,i:t.i,p:t.p,...v.col};v.tpl='plain'}templates.splice(templates.indexOf(t),1);if(std===id)std='plain';touch();looks()}
/* what the machine on the home screen shows: the newest invoice */
let shown=invoices[0]||null;
const face=()=>{if(!shown)return{no:next(),issued:today(),by:inDays(me.days),to:['Your first customer'],item:'Your work',qty:'',rate:'',total:n2(0,me.cur),seal:null,sealed:null,lay:stdLay,look:stdLook(),pay:App.payNow(),lab:{...LAB},blank:true};const v=shown,l=v.lines[0],t=v.to.text.split('\n');return{no:v.no,issued:v.issued,by:v.by,to:[v.to.name.replace(/ \(.*/,'')||'No customer yet',...t.slice(0,3)],item:(l.item||'No lines yet').slice(0,30)+(v.lines.length>1?` +${v.lines.length-1}`:''),qty:String(l.qty||''),rate:n2(l.rate,v.cur),total:n2(total(v),v.cur),blank:false,lab:v.lab,seal:v.seal,sealed:v.sealed,lay:v.lay,look:tplOf(v),pay:[v.pay.name,...v.pay.text.split('\n')]}};
const owed=()=>{const m={};for(const v of invoices)if(!sealOf(v.seal)?.done)m[v.cur]=(m[v.cur]||0)+total(v);return m};
const sums=l=>{const m={};l.forEach(v=>m[v.cur]=(m[v.cur]||0)+total(v));return Object.entries(m).map(([c,x])=>n2(x,c)).join(' + ')||n2(0,me.cur)};
/* one sentence on the home screen: Claude decides what it is about, then the right screen does it */
async function ask(q,form){q=q.trim();if(!q){$('#q').focus();return false}
  const r=await claude('route',{request:q,invoices:invoices.slice(0,60).map(v=>({no:v.no,customer:v.to.name,total:n2(total(v),v.cur),due:v.by,overdue:late(v),seal:v.seal||'none'})),customers:customers.map(c=>c.name),seals:live().map(s=>({id:s.id,words:s.word,settled:!!s.done}))},form);
  if(!r)return false;if(here)return true;const v=byNo(r.invoice_no),need=()=>{Home.say(r.reply||'Which invoice do you mean?',5500);return false};
  if(r.action==='new_invoice'){edit(fresh());tell(q);return true}
  if(r.action==='make_template'){looks(null,q);create(q);return true}
  if(r.action==='nothing'||!v)return need();
  if(r.action==='change_invoice'){edit(v);tell(q)}else if(r.action==='write_mail'){mail(v);rewrite(q)}else if(r.action==='open_invoice')edit(v);
  else if(r.action==='set_seal'){if(r.seal_id!=='none'&&!live().some(s=>s.id===r.seal_id))return need();shown=v;v.seal=r.seal_id==='none'?null:r.seal_id;v.sealed=today();touch();Home.sync();Home.say(r.reply,4500)}return true}
if(me.logo){const i=new Image();i.onload=()=>{logoPic=document.createElement('canvas');logoPic.width=i.naturalWidth;logoPic.height=i.naturalHeight;logoPic.getContext('2d').drawImage(i,0,0);if(window.Home){Home.brand();if(!here)Home.sync()}};i.src=me.logo.src}
return{onPaper,lay:()=>stdLay,look:stdLook,onto,payNow:()=>{const p=payTo(accOf(mainAcc));return[p.name,...p.text.split('\n')]},makeSeal,own,seal:id=>{const s=sealOf(id);return s&&{...s,word:s.word}},ownRows:st=>own().map(s=>`<button data-own="${s.id}" aria-current="${s.id===st}"><i style="background:${s.ink}"></i>${esc(s.word)}</button>`).join('')+'<button class="more">Make or remove a seal</button>',logo:()=>logoPic,mark:()=>!!me.mark,name:()=>me.name||'Your name',first:()=>me.name.split(' ')[0]||'there',words:()=>({...LAB}),inDays:()=>inDays(me.days),money:v=>n2(v,me.cur),hello,hints:()=>[customers[0]?`Invoice ${customers[0].name.replace(/ \(.*/,'')} for 12 hours`:'Invoice Example Studio for 12 hours',invoices[0]?`Write the mail for invoice ${invoices[0].no}`:'Make my first invoice','Make a template in navy with a serif font'],go,edit,fresh,next,face,ask,today,due:()=>owed()[me.cur]||0,dueMore:()=>Object.entries(owed()).filter(([c])=>c!==me.cur).map(([c,x])=>'+ '+n2(x,c)).join(' '),setSeal:s=>{if(shown.seal===s)return shown.sealed;shown.seal=s;shown.sealed=today();$('#duemore').textContent=App.dueMore();touch();return shown.sealed},saveNow,all:()=>invoices,at:()=>invoices.indexOf(shown),show:i=>shown=invoices[i],rows:()=>invoices.slice(0,7).map((v,i)=>`<button data-i="${i}" aria-current="${v===shown}"><b>${esc(v.no)}</b><span>${esc(v.to.name||'No customer yet')}</span>${badge(v.seal,'em')}</button>`).join('')+'<button class="more">See all invoices</button>'}
})();
