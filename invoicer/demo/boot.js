/* Opens the owner's data first, then starts the screens. */
const Native={call:(cmd,args={})=>window.__TAURI__.core.invoke(cmd,args)};
let BOOT=[];
const isoDay=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
(async()=>{
  try{BOOT=await Native.call('load',{day:isoDay()});
    for(const src of['assets/screens.js','home.js'])await new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(src+' did not load');document.body.append(s)})}
  catch(e){const d=document.createElement('div');d.className='fatal';d.innerHTML='<h2>Your data could not be opened</h2><p>Nothing was changed. Close Invoicer and open it again.</p><p></p>';d.lastChild.textContent=String(e);document.body.append(d)}
})();
