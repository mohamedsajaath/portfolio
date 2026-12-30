/* The demo: stands in for the part of Invoicer that only the installed app has.
   Sample data lives in memory. Nothing is written anywhere and nothing is sent. */
(()=>{
const LAB={title:'Invoice',from:'From',to:'To',issued:'Issued',by:'Due by',c0:'Service',c1:'Hours',c2:'Rate',c3:'Total',sub:'Subtotal',tax:'Tax',all:'Total',pay:'Pay to'};
const doc=(kind,id,o)=>({kind,id:String(id),json:JSON.stringify(o)});
const me={name:'Nora Lind',street:'18 Mill Lane',city:'Galway',country:'Ireland',email:'nora@example.com',phone:'',days:14,rate:45,tax:0,cur:'€',service:'Web design',start:''};
const bank={id:1,name:'Main account',holder:'Nora Lind',bank:'Example Bank',branch:'',number:'0000 1234 5678',extra:[]};
const customers=[
  {id:1,name:'Bergmann & Co',person:'Tom Bergmann',street:'Musterweg 2',city:'10115 Berlin',country:'Germany',email:'tom@example.com',phone:'',vat:'',extra:[]},
  {id:2,name:'Studio Ostra',person:'Ines Ostra',street:'Example Street 4',city:'Lisbon',country:'Portugal',email:'ines@example.com',phone:'',vat:'',extra:[]},
  {id:3,name:'Hillside Coffee',person:'Mara Quinn',street:'12 Harbour Street',city:'Galway',country:'Ireland',email:'mara@example.com',phone:'',vat:'',extra:[]}];
const from={name:me.name,text:[me.street,me.city,me.country,me.email].join('\n')},pay={name:bank.holder,text:bank.bank+'\nAccount '+bank.number};
const invoice=(id,no,cid,lines,issued,by,seal,sealed,tpl,lay,col=null)=>{const c=customers.find(c=>c.id===cid);
  return doc('invoice',id,{id,no,cid,to:{name:c.name,text:[c.person,c.street,c.city,c.country,c.email].join('\n')},from,acc:1,lay,col,pay,lines:lines.map(([item,qty])=>({item,qty,rate:me.rate})),seal,sealed,issued,by,tax:0,cur:me.cur,tpl,lab:LAB})};
const DOCS=[
  doc('app','me',{me,std:'plain',stdLay:'left',stdCol:null,mainAcc:1,hasKey:true}),doc('account',1,bank),...customers.map(c=>doc('customer',c.id,c)),
  doc('seal','s1',{id:'s1',word:'Thank you',ink:'#2f6fde',done:true,own:true}),
  invoice(37,'0037',1,[['Website texts',10]],'14 Sep 2026','28 Sep 2026','paid','25 Sep 2026','classic','letter'),
  invoice(38,'0038',2,[['Portfolio website',32]],'2 Oct 2026','16 Oct 2026','paid','14 Oct 2026','block','left'),
  invoice(39,'0039',3,[['Menu page',8],['Photo editing',3]],'19 Oct 2026','2 Nov 2026','paid','30 Oct 2026','plain','center'),
  invoice(40,'0040',1,[['Landing page',18]],'2 Nov 2026','16 Nov 2026','s1','12 Nov 2026','plain','right',{a:'#1b2f5e',i:'#14203f',p:'#ffffff'}),
  invoice(41,'0041',2,[['Newsletter design',12]],'16 Nov 2026','30 Nov 2026',null,null,'block','center',{a:'#ff9ec4',i:'#0d0d0c',p:'#fdfcf8'}),
  invoice(42,'0042',3,[['Online shop setup',24]],'1 Dec 2026','15 Dec 2026','pending','1 Dec 2026','plain','left')];

/* the app waits here while the window is too narrow for it */
const roomy=matchMedia('(min-width:1000px)'),wideEnough=()=>new Promise(ok=>{if(roomy.matches)return ok();const f=()=>{if(roomy.matches){roomy.removeEventListener('change',f);ok()}};roomy.addEventListener('change',f)});
const CLAUDE='Claude works in the installed app, with your own API key.';
const DO={
  load:async()=>{await wideEnough();return DOCS},
  save:async()=>{},
  key_remove:async()=>true,
  key_set:async()=>{throw CLAUDE+' Please do not enter a key here.'},
  claude:async()=>{throw CLAUDE},
  pdf:async()=>{throw'The installed app saves this invoice as a PDF.'},
  mail:async()=>{throw'The installed app opens this in your mail app, with the PDF attached.'},
  reveal:async()=>{},
  backup_save:async()=>{throw'The installed app saves a backup file of your data.'},
  backup_open:async()=>{throw'The installed app opens your backup file here.'}};
window.__TAURI__={core:{invoke:(cmd,args)=>DO[cmd]?DO[cmd](args):Promise.reject('This works in the installed app.')}};

const add=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;document.body.append(e)};
add('aside','demo-note','<p>Demo with sample data. Nothing is saved.</p><a href="../index.html">Back to the page</a>');
add('div','demo-small','<img src="assets/invoicer-icon.svg" alt="" width="64" height="64"><h1>The demo needs a computer</h1><p>Invoicer is made for a big screen. Open this page on a computer, or make this window wider.</p><a href="../index.html">Back to the page</a>');
})();
