/* The room of the Invoicer app as a stage: desk, wall, morning sun, printer, stamps and paper, the same scene as in the
   app. Every frame follows from the plain numbers in Stage.state, so scrolling back plays everything backwards.
   Needs js/vendor/three.min.js and js/logo.js. */
(function(){
'use strict';
const state={x:0,y:0,z:0,tx:0,ty:0,tz:0,off:0,sun:1,print:1,press:1,seal:0,look:0,fill:3};
/* off stays 0: the page moves the subject to the side the words leave free */
const at0=(x,y,z,tx,ty,tz,more)=>Object.assign({x,y,z,tx,ty,tz,off:0,sun:1,print:1,press:1,seal:0,look:0,fill:3},more);
const shots={
  hero:at0(-1.1,4.2,18.2,.9,2.5,0),
  about:at0(-8.4,4.8,14.2,.5,2.55,0,{sun:.92}),
  make:at0(-1.2,3.7,13.2,0,3.0,0,{print:.45,press:0,fill:1}),
  screens:at0(3.5,5.6,27.5,1,3.05,0,{sun:.45}),
  seals:at0(3.4,3,11.6,4.6,1.35,.4,{press:0}),
  look:at0(0,4.1,11,0,3.75,-.4,{seal:1}),
  claude:at0(5.9,2,9.3,.25,1.15,.6,{sun:.38,seal:1}),
  safe:at0(4.4,4.4,16,-1.2,2.25,.1,{sun:.55,seal:1}),
  download:at0(0,3.4,19,0,2.45,0,{seal:1})
};
const stops={
  make:[{print:.45,press:0,fill:1},{print:1,fill:2,x:-.6,y:3.9,z:12.6,ty:3.35},{press:1,fill:3,x:.9,y:3.9,z:12.6,ty:3.2},{x:.3,y:6.4,z:10.1,ty:3.8}],
  seals:[{press:0},{seal:0,press:1,x:-9.6,y:4.6,z:15.6,tx:1.9,ty:2.6,tz:0},{seal:1,press:1},{seal:2,press:1}],
  look:[{look:0},{look:1},{look:2},{look:3}]
};
Object.assign(state,shots.hero);

const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=v=>v<.5?2*v*v:1-2*(1-v)*(1-v);
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
let api=null;

function build(el,lite){
const T=THREE;

/* ---------- what is printed: an invented invoice, four designs, three seals ---------- */
const NO='0042',ISSUED='1 Dec 2026',DUE='15 Dec 2026',NAME='Nora Lind',ZERO='€ 0.00',TOTAL='€ 1,080.00',PAY=[NAME,'Example Bank','Account 0000 1234'],
  TO=['Hillside Coffee','Mara Quinn','12 Harbour Street','Galway'];
const LOOKS=[{a:'#c1ff72',i:'#0d0d0c',p:'#fdfcf8',lay:'left'},{block:true,a:'#c1ff72',i:'#0d0d0c',p:'#f3f0e8',lay:'left'},
  {block:true,a:'#1f3566',i:'#14203f',p:'#fdfcf8',lay:'center'},{a:'#f28c3a',i:'#2c1a10',p:'#fbf0da',lay:'right'}];
const SEALS=[{id:'pending',word:'Pending',ink:'#b56f00'},{id:'paid',word:'Paid',ink:'#1f8a4c'},{id:'own',word:'Thank you',ink:'#2f6fde'}];
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},onto=h=>lum(h)>.2?'#0d0d0c':'#ffffff';
function logo(c,x,y,w,ink,dot){const k=w/2997.4;c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=dot;c.fillRect(954.9,0,240,240);c.translate(-23.6,808);c.scale(1,-1);c.fillStyle=ink;SAJAATH.forEach(d=>c.fill(new Path2D(d)));c.restore()}
const PW=1240,PH=1754,SEAL={x:385,y:1165,turn:.17};
const page=canvas(PW,PH),pc=page.getContext('2d');
let nowInk='#0d0d0c';const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
function txt(s,x,y,font,col=nowInk,al='left',ls='0px',max){pc.font=font;pc.fillStyle=col;pc.textAlign=al;pc.letterSpacing=ls;pc.fillText(s,x,y,max)}
function paint(k0,fill,seal){
  const A='"Albert Sans"',B='"Bricolage Grotesque"',I=k0.i,Q=k0.p,block=k0.block,mute=mix(I,Q,.3),pale=mix(I,Q,.58),soft=mix(I,Q,.17),boxC=block?I:k0.a,boxT=block?Q:onto(k0.a),topC=block?onto(k0.a):I;nowInk=I;
  const mid=k0.lay==='center',flip=k0.lay==='right',who=fill>0,work=fill>1,days=fill>2;
  pc.fillStyle=Q;pc.fillRect(0,0,PW,PH);if(block){pc.fillStyle=k0.a;pc.fillRect(0,0,PW,340)}
  /* the invented logo: a round mark, then the name */
  pc.font=`800 72px ${B}`;pc.letterSpacing='-3px';const nameW=pc.measureText(NAME).width,markW=86,room=18,x0=mid?620-(markW+room+nameW)/2:flip?PW-90-markW-room-nameW:90,y0=mid?160:180;
  pc.save();pc.translate(x0,y0-68);pc.scale(markW/56,markW/56);pc.translate(-2,-2);pc.fillStyle=topC;pc.beginPath();pc.arc(30,30,28,0,Math.PI*2);pc.fill();
  pc.strokeStyle=block?k0.a:Q;pc.lineWidth=6;pc.lineCap=pc.lineJoin='round';pc.stroke(new Path2D('M19 43V18l22 25V18'));pc.restore();
  txt(NAME,x0+markW+room,y0,`800 72px ${B}`,topC,'left','-3px');
  if(mid)txt(NO,620,296,`800 92px ${B}`,topC,'center','-4px',900);else{txt(NO,flip?84:PW-90,205,`800 150px ${B}`,topC,flip?'left':'right','-8px',480);txt('Invoice',flip?92:PW-94,262,`600 38px ${A}`,block?topC:mute,flip?'left':'right')}
  if(!block){pc.fillStyle=I;pc.fillRect(90,335,PW-180,5)}
  const tx=flip?PW-90:90,ta=flip?'right':'left',dl=flip?90:800,dv=flip?450:PW-90;
  txt('To',tx,412,`600 34px ${A}`,mute,ta);txt(who?TO[0]:'Choose a customer',tx,466,`750 42px ${A}`,who?I:pale,ta,'-1px',660);
  if(who)TO.slice(1).forEach((l,i)=>txt(l,tx,514+i*45,`600 34px ${A}`,soft,ta,'0px',660));
  txt('Issued',dl,412,`600 34px ${A}`,mute);txt(days?ISSUED:'Choose a day',dv,412,`700 32px ${A}`,days?I:pale,'right');
  txt('Due by',dl,466,`600 34px ${A}`,mute);txt(days?DUE:'Choose a day',dv,466,`700 32px ${A}`,days?I:pale,'right');
  pc.fillStyle=mix(Q,I,.07);pc.beginPath();pc.roundRect(90,690,PW-180,74,14);pc.fill();
  txt('Service',116,738,`700 33px ${A}`,mute);txt('Hours',725,738,`700 33px ${A}`,mute,'right');txt('Rate',895,738,`700 33px ${A}`,mute,'right');txt('Total',PW-116,738,`700 33px ${A}`,mute,'right');
  txt(work?'Online shop setup':'Add your first line',116,838,`700 36px ${A}`,work?I:pale,'left','0px',540);
  if(work){txt('24',725,838,`600 37px ${A}`,I,'right');txt('€ 45.00',895,838,`600 37px ${A}`,I,'right','0px',165);txt(TOTAL,PW-116,838,`700 35px ${A}`,I,'right','0px',200)}
  pc.fillStyle=mix(Q,I,.16);pc.fillRect(90,892,PW-180,2);
  pc.fillStyle=boxC;pc.beginPath();pc.roundRect(690,960,PW-780,200,22);pc.fill();
  txt('Total',724,1018,`600 32px ${A}`,boxT);txt(work?TOTAL:ZERO,PW-122,1120,`800 88px ${B}`,boxT,'right','-4px',400);
  txt('Pay to',90,1375,`600 34px ${A}`,mute);txt(PAY[0],90,1424,`700 35px ${A}`);PAY.slice(1).forEach((l,i)=>txt(l,90,1470+i*44,`600 34px ${A}`,soft));
  if(seal)stampInk(seal,NO,DUE);
  if(paperTex)paperTex.needsUpdate=true;
}
/* a real ink seal: double frame, date, worn edges */
const grain=canvas(620,260);{const g=grain.getContext('2d');let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='#000';for(let i=0;i<900;i++){g.globalAlpha=r()*.75;g.beginPath();g.arc(r()*620,r()*260,r()*r()*3.4,0,7);g.fill()}for(let i=0;i<26;i++){g.globalAlpha=.12+r()*.2;g.fillRect(r()*620,r()*260,40+r()*120,1+r()*2)}}
function sealInk(s,no,date){
  const k=canvas(620,260),c=k.getContext('2d');c.strokeStyle=c.fillStyle=s.ink;
  c.lineWidth=13;c.beginPath();c.roundRect(20,20,580,220,26);c.stroke();c.lineWidth=4;c.beginPath();c.roundRect(39,39,542,182,14);c.stroke();
  c.textAlign='center';c.letterSpacing='2px';let z=132;do{c.font=`800 ${--z}px "Bricolage Grotesque"`}while(c.measureText(s.word.toUpperCase()).width>490);
  c.fillText(s.word.toUpperCase(),310,116+z*.36);c.font='700 27px "Albert Sans"';c.letterSpacing='1px';c.fillText(date+'  ·  No. '+no,310,205,490);
  c.globalCompositeOperation='destination-out';c.drawImage(grain,0,0);return k}
function stampInk(s,no,date){const k=sealInk(s,no,date);
  pc.save();pc.globalAlpha=.9;pc.globalCompositeOperation=parseInt(nowInk.slice(3,5),16)>150?'source-over':'multiply';pc.translate(SEAL.x,SEAL.y);pc.rotate(-SEAL.turn);pc.drawImage(k,-290,-122,580,243);pc.restore();
}
const lcd=canvas(640,226),lc=lcd.getContext('2d');let lcdTex;
function show(a,b){lc.fillStyle='#10140d';lc.fillRect(0,0,640,256);lc.fillStyle='#8fae6b';lc.font='600 50px "Albert Sans"';lc.fillText(a,36,78,568);lc.fillStyle='#c1ff72';lc.font='700 92px "Albert Sans"';lc.letterSpacing='-2px';lc.fillText(b,34,180,572);lc.letterSpacing='0px';lc.fillStyle='rgba(8,11,6,.2)';for(let i=0;i<640;i+=4)lc.fillRect(i,0,1,256);for(let i=0;i<256;i+=4)lc.fillRect(0,i,640,1);if(lcdTex)lcdTex.needsUpdate=true}
let paperTex;

/* ---------- the room ---------- */
const R=new T.WebGLRenderer({canvas:el,antialias:true});R.setPixelRatio(lite?1:Math.min(devicePixelRatio||1,1.5));
R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1;
/* only the window lets light in: beyond the shadow maps, and where the wall passes the plane of the window, it is dark */
T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace(/(float getShadow\([^{]*\{\s*float shadow = )1\.0;/,'$10.0;').replace('bool frustumTest = inFrustum &&','bool frustumTest = inFrustum && shadowCoord.z >= 0.145 &&');
const scene=new T.Scene(),cam=new T.PerspectiveCamera(27,1,.1,80);
function light(){const pm=new T.PMREMGenerator(R),e=new T.Scene(),pl=(c,k,w,h,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,0,0);e.add(o)};
  e.add(new T.Mesh(new T.BoxGeometry(24,16,24),new T.MeshBasicMaterial({color:'#56655a',side:T.BackSide})));
  pl('#fff2dc',9,3.2,5,-7,5,7);pl('#fff2dc',9,3.2,5,-3.4,5.4,8.6);pl('#dfeaf2',2.2,9,3,2,7.8,1);pl('#c9d6c4',1.5,3,8,11,2,3);pl('#6f7f70',1,22,22,0,-7.5,0);
  scene.environment=pm.fromScene(e,.012).texture;pm.dispose()}
light();
const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.6,...o});
const add=(g,m,x=0,y=0,z=0,p=scene)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(w,h,d,r=.05)=>new T.RoundedBoxGeometry(w,h,d,6,r);
/* grain: moulded plastic, plaster and paper are never perfectly smooth */
function noise(n,soft,seed){const c=canvas(n,n),g=c.getContext('2d'),d=g.createImageData(n,n);let q=seed;for(let i=0;i<n*n;i++){q=q*16807%2147483647;const v=q/2147483647*255;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}g.putImageData(d,0,0);
  if(soft){const o=canvas(n,n),h=o.getContext('2d');h.filter='blur('+soft+'px) contrast(2.4)';for(const x of[-n,0,n])for(const y of[-n,0,n])h.drawImage(c,x,y);return o}return c}
const tex=(c,rx,ry)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
const fine=noise(256,1.1,11),rough=noise(512,2.6,29);
const wall=add(new T.PlaneGeometry(60,30),mat('#6d8272',{roughness:.95,bumpMap:tex(rough,20,10),bumpScale:.3}),0,10,-3.6);wall.castShadow=false;
const desk=add(new T.PlaneGeometry(60,30),mat('#7a8c7c',{roughness:.6,bumpMap:tex(rough,22,11),bumpScale:.35,roughnessMap:tex(noise(512,9,5),5,3)}),0,0,8);desk.rotation.x=-Math.PI/2;desk.castShadow=false;
/* four suns a little apart make one soft sun: shadows blur with distance, as in a real room */
const suns=(lite?[[-.2,.16],[.2,-.16]]:[[-.3,.1],[.1,.32],[.3,-.13],[-.08,-.3]]).map(o=>{const l=new T.DirectionalLight('#fff5e4',1);l.off=o;l.castShadow=true;l.shadow.mapSize.setScalar(lite?1024:2048);
  Object.assign(l.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:50});l.shadow.bias=-.0006;l.shadow.normalBias=.035;l.shadow.radius=5.5;scene.add(l,l.target);return l});
const SUN=new T.Vector3(-9,11,13);
/* the window: a frame between the sun and the desk */
const hole=new T.Shape([[-30,-30],[30,-30],[30,30],[-30,30]].map(p=>new T.Vector2(...p)));
for(const x of[-4.6,2.1]){const h=new T.Path();h.moveTo(x,-4.6);h.lineTo(x+6.1,-4.6);h.lineTo(x+6.1,5.6);h.lineTo(x,5.6);h.closePath();hole.holes.push(h)}
const win=new T.Mesh(new T.ShapeGeometry(hole),new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false,depthWrite:false}));win.castShadow=true;scene.add(win);
const sky=new T.HemisphereLight('#dfe9f2','#75806a',.75);scene.add(sky);
const DAY=new T.Color('#fff5e4'),EVENING=new T.Color('#ffd6a0');
function setSun(a){const d=SUN.clone().applyAxisAngle(new T.Vector3(0,1,0),(1-a)*-.75);suns.forEach(l=>{l.position.copy(d);l.position.x+=l.off[0];l.position.y+=l.off[1];l.intensity=1.02*a*4/suns.length;l.color.lerpColors(EVENING,DAY,a)});win.position.copy(d).multiplyScalar(.62).add(new T.Vector3(.6,1.2,0));win.lookAt(d.multiplyScalar(3));sky.intensity=.18+.62*a;scene.environmentIntensity=.16+.5*a}

/* the dark touch where a thing meets the desk */
const sc=canvas(256,256),sg=sc.getContext('2d');sg.filter='blur(22px)';sg.fillStyle='#0a100a';sg.fillRect(52,52,152,152);const scT=new T.CanvasTexture(sc);
const touch=(p,x,z,w,d,o)=>{const e=new T.Mesh(new T.PlaneGeometry(w*1.68,d*1.68),new T.MeshBasicMaterial({map:scT,transparent:true,opacity:o,depthWrite:false}));e.rotation.x=-Math.PI/2;e.position.set(x,.006,z);p.add(e);return e};

/* the machine */
const M=new T.Group();scene.add(M);
const grainy={bumpMap:tex(fine,2.2,2.2),bumpScale:.2};
const shell=mat('#dfdfda',{roughness:.43,...grainy}),fascia=mat('#cdcdc7',{roughness:.55,...grainy}),dark=mat('#191b17',{roughness:.5,...grainy}),gap=mat('#0b0c0a',{roughness:.95}),
  rubber=mat('#1d1f1c',{roughness:.82,...grainy}),steel=mat('#c9ccc8',{roughness:.24,metalness:1}),brass=mat('#c79a4b',{roughness:.27,metalness:1}),
  lime=new T.MeshPhysicalMaterial({color:'#aef04f',roughness:.36,clearcoat:.35,clearcoatRoughness:.3,emissive:'#7fd01f',emissiveIntensity:.1,bumpMap:grainy.bumpMap,bumpScale:.3});
const BW=4.7,BH=1.52,BD=2.3,SLOT={y:BH+.02,z:-.28};
/* a moulded part: a side profile [z,y,corner radius] pulled across the width, edges rounded */
function mould(pts,w,e=.07){const s=new T.Shape(),n=pts.length,V2=(p,q,d)=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y);return[p[0]+x/l*d,p[1]+y/l*d]};
  pts.forEach((p,i)=>{const A=V2(p,pts[(i+n-1)%n],p[2]),B=V2(p,pts[(i+1)%n],p[2]);i?s.lineTo(...A):s.moveTo(...A);s.quadraticCurveTo(p[0],p[1],...B)});s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:w-e*2,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelOffset:-e,bevelSegments:7,curveSegments:22});g.translate(0,0,-(w-e*2)/2);g.rotateY(-Math.PI/2);g.scale(1,1,1);return T.toCreasedNormals(g,.62)}
const part=(pts,w,m,x=0,e)=>{const o=add(mould(pts,w,e),m,x,0,0,M);return o};
/* base, dark shadow gap, then the lid in three pieces: paper channel and two end housings */
part([[-1.15,.1,.1],[1.15,.1,.12],[1.02,1.03,.05],[-1.15,1.03,.05]],BW,shell);
part([[-1.1,.9,.02],[.98,.9,.02],[.965,1.2,.02],[-1.1,1.2,.02]],BW-.12,gap,0,.03);
part([[-1.15,1.075,.04],[1.012,1.075,.045],[.93,1.5,.3],[.2,1.63,.1],[.13,1.46,.03],[-.43,1.46,.03],[-.47,1.8,.07],[-1.15,1.66,.16]],3.62,shell,0,.03);
for(const k of[-1,1])part([[-1.15,1.075,.04],[1.012,1.075,.045],[.93,1.52,.32],[.16,1.93,.34],[-.62,1.9,.3],[-1.15,1.64,.2]],.53,shell,k*2.085,.075);
add(box(3.5,.3,.5,.02),gap,0,1.36,-.15,M);
for(const x of[-1.85,1.85])for(const z of[-.8,.82])add(new T.CylinderGeometry(.17,.2,.12,32),rubber,x,.06,z,M);
touch(M,0,.05,BW,BD,.86);
/* cooling slits on the lid, left of the button */
for(let i=0;i<9;i++){const v=add(box(.035,.012,.3,.005),gap,.98+i*.085,1.574,.52,M);v.rotation.x=.178;v.castShadow=false}
/* roller: rubber on a steel shaft, turned by ribbed knobs */
const roll=new T.Group();roll.position.set(0,BH+.17,SLOT.z+.2);M.add(roll);
for(const[rad,len,m]of[[.15,3.3,rubber],[.156,.1,steel],[.05,5.02,steel]]){const o=add(new T.CylinderGeometry(rad,rad,len,48),m,0,0,0,roll);o.rotation.z=Math.PI/2;if(len===.1){o.position.x=-1.68;const p=o.clone();p.position.x=1.68;roll.add(p)}}
const rib=new T.Shape();for(let i=0;i<=144;i++){const q=i/144*Math.PI*2,R0=.215+.0085*Math.cos(q*36);rib[i?'lineTo':'moveTo'](Math.cos(q)*R0,Math.sin(q)*R0)}
const ribG=new T.ExtrudeGeometry(rib,{depth:.15,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:4});ribG.translate(0,0,-.075);ribG.rotateY(Math.PI/2);
const knobs=[-1,1].map(k=>{const g=new T.Group();g.position.set(k*2.5,BH+.17,SLOT.z+.2);M.add(g);add(ribG,dark,0,0,0,g);const c=add(new T.CylinderGeometry(.13,.13,.02,40),steel,k*.098,0,0,g);c.rotation.z=Math.PI/2;return g});
/* paper rest behind the sheet, and the cable */
const rest=add(box(3.34,.95,.045,.02),new T.MeshPhysicalMaterial({color:'#2a2e28',roughness:.3,clearcoat:.6}),0,2.12,-.44,M);rest.rotation.x=-.075;
{const c=new T.CatmullRomCurve3([[1.5,.4,-1.1],[1.75,.3,-1.45],[2.3,.06,-1.75],[3.3,.05,-1.5],[4.7,.05,-1.95],[6.6,.05,-1.55],[10,.05,-2.3],[16,.05,-1.7],[24,.05,-2.2]].map(p=>new T.Vector3(...p)));add(new T.TubeGeometry(c,260,.05,14),rubber,0,0,0,scene)}

/* the front leans back a little: fascia, display, name, button */
const F=new T.Group();F.position.set(0,.1,BD/2);F.rotation.x=-.1395;M.add(F);
add(box(4.306,.746,.03,.014),gap,0,.475,-.011,F);add(box(4.28,.72,.05,.024),fascia,0,.475,.001,F);
const FZ=.03;
add(box(1.66,.6,.05,.02),gap,-1.22,.475,FZ-.004,F);
lcdTex=new T.CanvasTexture(lcd);lcdTex.colorSpace=T.SRGBColorSpace;lcdTex.anisotropy=8;
const scr=add(new T.PlaneGeometry(1.42,.5),new T.MeshBasicMaterial({map:lcdTex,toneMapped:false}),-1.22,.475,FZ+.023,F);scr.castShadow=false;
const glass=add(box(1.62,.56,.03,.014),new T.MeshPhysicalMaterial({color:'#000000',roughness:.07,transparent:true,opacity:.16,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:2.2,specularIntensity:1}),-1.22,.475,FZ+.034,F);glass.castShadow=false;
/* the window mirrored in the display glass */
{const c=canvas(512,180),g=c.getContext('2d');g.filter='blur(3px)';for(const[x,w,o]of[[300,86,.2],[402,44,.12]]){const l=g.createLinearGradient(0,0,0,180);l.addColorStop(0,`rgba(235,245,235,${o})`);l.addColorStop(1,'rgba(235,245,235,.02)');g.fillStyle=l;g.beginPath();g.moveTo(x+60,-5);g.lineTo(x+60+w,-5);g.lineTo(x+w-10,185);g.lineTo(x-10,185);g.fill()}
const m=add(new T.PlaneGeometry(1.6,.54),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false}),-1.22,.475,FZ+.051,F);m.castShadow=false}
/* soft shade where the lid overhangs the front, and where the lid meets the roller */
{const c=canvas(256,64),g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,64);l.addColorStop(0,'rgba(20,22,14,.5)');l.addColorStop(.35,'rgba(20,22,14,.16)');l.addColorStop(1,'rgba(20,22,14,0)');g.fillStyle=l;g.fillRect(0,0,256,64);g.globalCompositeOperation='destination-in';const e=g.createLinearGradient(0,0,256,0);e.addColorStop(0,'transparent');e.addColorStop(.09,'#000');e.addColorStop(.91,'#000');e.addColorStop(1,'transparent');g.fillStyle=e;g.fillRect(0,0,256,64);const t=new T.CanvasTexture(c);
const m=add(new T.PlaneGeometry(BW-.06,.24),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),0,.78,.028,F);m.castShadow=false}
const lg=canvas(900,300);logo(lg.getContext('2d'),4,4,890,'#22241f','#8fdc33');const lgT=new T.CanvasTexture(lg);lgT.colorSpace=T.SRGBColorSpace;lgT.anisotropy=8;
const badge=add(new T.PlaneGeometry(.5,.167),new T.MeshStandardMaterial({map:lgT,transparent:true,roughness:.5}),.36,.475,FZ+.004,F);badge.castShadow=false;
add(box(.8,.68,.04,.018),gap,1.62,.475,FZ-.008,F);add(box(.76,.64,.03,.014),dark,1.62,.475,FZ+.004,F);
const btn=new T.Group();btn.position.set(1.62,.475,FZ+.05);F.add(btn);add(box(.68,.56,.12,.022),lime,0,0,0,btn);
for(const q of[0,1]){const b=add(box(q?.062:.3,q?.3:.062,.012,.005),dark,0,0,.0585,btn);b.castShadow=false}

/* the paper: a strip that leaves the roller and leans back */
const PL=4.24,PWD=3,N=44,pg=new T.PlaneGeometry(PWD,PL,1,N);
paperTex=new T.CanvasTexture(page);paperTex.colorSpace=T.SRGBColorSpace;paperTex.anisotropy=R.capabilities.getMaxAnisotropy();
const paper=new T.Mesh(pg,new T.MeshStandardMaterial({map:paperTex,side:T.DoubleSide,roughness:.93,envMapIntensity:.9,bumpMap:tex(fine,5,7),bumpScale:.25}));paper.castShadow=paper.receiveShadow=true;paper.frustumCulled=false;M.add(paper);
const feed={out:0,push:0},OUT=3.98,LINES=11;let clock=0;
const at=l=>{/* point and slope at l above the roller */let y=0,z=0,th=0,n=24;for(let i=0;i<n;i++){const q=l*(i+.5)/n;th=.05+.012*q*q+feed.push*q*.045+Math.sin(clock*1.1+q*.9)*.0035*q;y+=Math.cos(th)*l/n;z-=Math.sin(th)*l/n}return{y:SLOT.y+.06+y,z:SLOT.z+z,th}};
function bend(){const p=pg.attributes.position;for(let r=0;r<=N;r++){const l=feed.out-PL*r/N,q=l>0?at(l):{y:SLOT.y+.06+Math.max(l,-.3),z:SLOT.z};for(let c=0;c<2;c++)p.setXYZ(r*2+c,(c-.5)*PWD,q.y,q.z)}p.needsUpdate=true;pg.computeVertexNormals()}

/* three stamps */
const prof=[[0,0],[.27,0],[.29,.05],[.27,.1],[.12,.2],[.105,.42],[.13,.56],[.23,.7],[.255,.84],[.21,.97],[.1,1.04],[0,1.05]].map(p=>new T.Vector2(...p));
const wood=canvas(512,512);{const g=wood.getContext('2d');g.fillStyle='#5b3319';g.fillRect(0,0,512,512);let q=77;const u=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<420;i++){const x=u()*512,w=.5+u()*2.6;g.strokeStyle=u()<.5?`rgba(28,13,5,${.1+u()*.3})`:`rgba(172,108,58,${.06+u()*.2})`;g.lineWidth=w;g.beginPath();g.moveTo(x,-5);g.bezierCurveTo(x+u()*26-13,170,x+u()*26-13,340,x+u()*14-7,517);g.stroke()}}
const woodT=tex(wood,3,1);woodT.colorSpace=T.SRGBColorSpace;const woodM=new T.MeshPhysicalMaterial({map:woodT,roughness:.4,clearcoat:.55,clearcoatRoughness:.22});
const handle=new T.LatheGeometry(new T.SplineCurve(prof).getPoints(70),64);
const stamps={};[['paid','#1f8a4c'],['pending','#e09a12'],['own','#2f6fde']].forEach(([id,col],i)=>{
  const g=new T.Group();scene.add(g);const c=new T.MeshPhysicalMaterial({color:col,roughness:.34,clearcoat:.4,clearcoatRoughness:.25,bumpMap:grainy.bumpMap,bumpScale:.25});
  add(box(1.02,.08,.5,.02),mat('#2a2a27',{roughness:.9}),0,.04,0,g);add(box(1.1,.26,.58,.06),c,0,.21,0,g);add(handle,woodM,0,.375,0,g);add(new T.CylinderGeometry(.31,.325,.05,56),brass,0,.362,0,g);
  touch(scene,3.55+i*1.42,.75-i*.05,1.1,.6,.62);g.home=new T.Vector3(3.55+i*1.42,0,.75-i*.05);g.position.copy(g.home);g.rotation.y=-.12+i*.1;g.ink=c;g.q0=g.quaternion.clone();stamps[id]=g});
/* finished invoices, held down by the dot from the logo */
const pile=new T.Group();pile.position.set(-4.35,0,.7);scene.add(pile);
for(let i=0;i<7;i++){const s=add(new T.BoxGeometry(1.75,.022,2.4),mat(i%3==1?'#ece9df':'#faf8f2',{roughness:.95}),Math.sin(i*2.3)*.05,.012+i*.024,Math.cos(i*1.7)*.05,pile);s.rotation.y=Math.sin(i*3.1)*.06+.16}
touch(pile,0,0,1.8,2.45,.55);const cube=add(box(.5,.5,.5,.035),lime,.1,.425,.2,pile);cube.rotation.y=.42;
const order=SEALS.map(s=>stamps[s.id]);

/* ---------- from the numbers to the picture ---------- */
const UP=new T.Vector3(0,1,0),L=OUT-PL*SEAL.y/PH,tilt=new T.Quaternion(),flat=new T.Quaternion(),nrm=new T.Vector3(),spot=new T.Vector3();
/* line by line, the way a printer feeds */
function print(p){const k=clamp(p)*LINES,i=Math.floor(k),f=k-i,e=f<.62?1-Math.pow(1-f/.62,3):1;feed.out=p>=1?OUT:OUT*Math.min(1,(i+e)/LINES);
  roll.rotation.x=-feed.out*4;knobs.forEach(n=>n.rotation.x=-feed.out*4);M.position.y=p<1?Math.sin(k*Math.PI*2)*.004:0}
/* one stamp leaves the desk, touches the paper at .5 and goes back */
function press(p,n,full){
  order.forEach(g=>{g.position.copy(g.home);g.quaternion.copy(g.q0);g.scale.setScalar(1)});feed.push=0;if(!full||p<=.03||p>=.97)return;
  const u=(p-.5)/.47;if(u>0)feed.push=u<.06?u/.06:Math.exp(-5*(u-.06))*Math.cos((u-.06)*17)*(1-u);
  const k=p<.5?ease(clamp((p-.03)/.36)):1-ease(clamp((p-.6)/.37)),d=p<.5?1.5-1.485*Math.pow(clamp((p-.39)/.11),3):.015+1.285*(1-Math.pow(1-clamp((p-.53)/.17),2));
  const g=order[n],a=at(L);nrm.set(0,Math.sin(a.th),Math.cos(a.th));spot.set((SEAL.x/PW-.5)*PWD,a.y,a.z).addScaledVector(nrm,d);
  flat.setFromAxisAngle(nrm,SEAL.turn).multiply(tilt.setFromUnitVectors(UP,nrm));
  g.position.lerpVectors(g.home,spot,k);g.position.y+=Math.sin(k*Math.PI)*.9;g.position.z+=Math.sin(k*Math.PI)*1.5;g.quaternion.slerpQuaternions(g.q0,flat,k);g.scale.setScalar(1+.34*k)/* as large as its ink */}

let W=1,H=1,drawn='',said='',before='',tick=0;const lean={x:0,y:0,sx:0,sy:0};
function put(dt){
  const s=state,n=Math.round(clamp(s.seal,0,2)),l=Math.round(clamp(s.look,0,3)),f=Math.round(clamp(s.fill,0,3)),ink=s.press>=.5,page=[l,f,ink?n:'-'].join();
  if(page!==drawn){drawn=page;paint(LOOKS[l],f,ink?SEALS[n]:null)}
  const line=s.print>0&&s.print<1?'p':f?'f'+(f>1):'e';if(line!==said){said=line;line==='p'?show('Printing',NO):line==='e'?show('Invoicer','Press +'):show('Invoice '+NO,f>1?TOTAL:ZERO)}
  print(s.print);press(clamp(s.press),n,s.print>=.999);bend();setSun(clamp(s.sun));
  const e=1-Math.exp(-dt*3.2);lean.sx+=(lean.x-lean.sx)*e;lean.sy+=(lean.y-lean.sy)*e;
  /* a narrow window steps back, as in the app; the pointer moves less when the camera is close */
  const far=Math.max(1,1.62/(W/H)),dx=(s.x-s.tx)*far,dy=(s.y-s.ty)*far,dz=(s.z-s.tz)*far,r=Math.hypot(dx,dy,dz)*.04;
  cam.position.set(s.tx+dx+lean.sx*r,Math.max(.3,s.ty+dy-lean.sy*r*.45),s.tz+dz);cam.lookAt(s.tx+lean.sx*r*.1,s.ty,s.tz);
  cam.setViewOffset(W,H,-s.off*W,0,W,H);
  /* at rest only the sheet sways: its shadow needs no new drawing every frame */
  const now=[s.sun,s.print,s.press,n].join();R.shadowMap.needsUpdate=now!==before||tick++%4===0;before=now;
  R.render(scene,cam)}
function resize(){W=Math.max(1,innerWidth);H=Math.max(1,innerHeight);R.setSize(W,H,false);cam.aspect=W/H;put(0)}

let paused=false,raf=0,last=0;
function loop(t){raf=requestAnimationFrame(loop);const dt=clamp((t-last)/1000,0,.1);last=t;clock+=dt;put(dt)}
function pause(v){paused=!!v;cancelAnimationFrame(raf);if(!paused){last=performance.now();raf=requestAnimationFrame(loop)}}
el.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf)});
el.addEventListener('webglcontextrestored',()=>{light();before='';if(!paused)pause(false)});
resize();
return{resize,pause,pointer(x,y){lean.x=clamp(x,-1,1);lean.y=clamp(y,-1,1)}};
}

let started=null,waiting=false;
window.Stage={state,shots,stops,
  start(el,o={}){return started||(started=(async()=>{
    await Promise.all(['800 72px "Bricolage Grotesque"','600 34px "Albert Sans"'].map(f=>document.fonts.load(f,'Invoice 0042 €')));
    api=build(el,!!o.lite);api.pause(waiting)})())},
  resize(){if(api)api.resize()},
  pause(v){waiting=!!v;if(api)api.pause(v)},
  pointer(x,y){if(api)api.pointer(x,y)}};
})();
