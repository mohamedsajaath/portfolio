{
const T=THREE,$=(s,r=document)=>r.querySelector(s),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sealOf=id=>App.seal(id);
const INV=App.face(),NEW={issued:'Today',by:'',to:['Choose a customer'],item:'Add your first line',qty:'',rate:'',blank:true};

/* ---------- drawing on canvas: logo, invoice, seal, display ---------- */
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function logo(c,x,y,w,ink,dot){const k=w/2997.4;c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=dot;c.fillRect(954.9,0,240,240);c.translate(-23.6,808);c.scale(1,-1);c.fillStyle=ink;SAJAATH.forEach(d=>c.fill(new Path2D(d)));c.restore()}
const PW=1240,PH=1754,SEAL={x:385,y:1165,turn:.17};
const page=canvas(PW,PH),pc=page.getContext('2d');
let nowInk='#0d0d0c';const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
function txt(s,x,y,font,col=nowInk,al='left',ls='0px',max){pc.font=font;pc.fillStyle=col;pc.textAlign=al;pc.letterSpacing=ls;pc.fillText(s,x,y,max)}
function paint(v,seal,wet=1){
  const A='"Albert Sans"',B='"Bricolage Grotesque"',k0=v.look||App.look(),I=k0.i,Q=k0.p,block=k0.head==='block',mute=mix(I,Q,.3),pale=v.blank?mix(I,Q,.58):I,boxC=block?I:k0.a,boxT=block?Q:App.onto(k0.a),topC=block?App.onto(k0.a):I;nowInk=I;
  pc.fillStyle=Q;pc.fillRect(0,0,PW,PH);if(block){pc.fillStyle=k0.a;pc.fillRect(0,0,PW,340)}
  const mid=v.lay==='center',flip=v.lay==='right',own=App.logo();if(own){const k=Math.min(360/own.width,150/own.height);const w=own.width*k;pc.drawImage(own,mid?620-w/2:flip?PW-90-w:90,mid?70:92,w,own.height*k)}else if(App.mark())logo(pc,mid?455:flip?PW-420:90,mid?76:92,330,topC,block?topC:k0.a);else txt(App.name(),mid?620:flip?PW-90:90,mid?160:180,`800 72px ${B}`,topC,mid?'center':flip?'right':'left','-3px',560);
  if(mid)txt(v.no,620,296,`800 92px ${B}`,topC,'center','-4px',900);else txt(v.no,flip?84:PW-90,205,`800 150px ${B}`,topC,flip?'left':'right','-8px',480);
  if(!mid)txt(v.lab.title,flip?92:PW-94,262,`600 38px ${A}`,block?topC:mute,flip?'left':'right');
  pc.fillStyle=I;pc.fillRect(90,335,PW-180,5);
  const tx=flip?PW-90:90,ta=flip?'right':'left',dl=flip?90:800,dv=flip?450:PW-90;
  txt(v.lab.to,tx,412,`600 34px ${A}`,mute,ta);txt(v.to[0],tx,466,`750 42px ${A}`,pale,ta,'-1px',660);
  v.to.slice(1).forEach((l,i)=>txt(l,tx,514+i*45,`600 34px ${A}`,mix(I,Q,.17),ta,'0px',660));
  txt(v.lab.issued,dl,412,`600 34px ${A}`,mute);txt(v.issued,dv,412,`700 32px ${A}`,I,'right');
  txt(v.lab.by,dl,466,`600 34px ${A}`,mute);txt(v.by,dv,466,`700 32px ${A}`,I,'right');
  pc.fillStyle=mix(Q,I,.07);pc.beginPath();pc.roundRect(90,690,PW-180,74,14);pc.fill();
  txt(v.lab.c0,116,738,`700 33px ${A}`,mute);txt(v.lab.c1,760,738,`700 33px ${A}`,mute,'right');txt(v.lab.c2,935,738,`700 33px ${A}`,mute,'right');txt(v.lab.c3,PW-116,738,`700 33px ${A}`,mute,'right');
  txt(v.item,116,838,`700 36px ${A}`,pale,'left','0px',540);txt(v.qty,760,838,`600 37px ${A}`,I,'right');txt(v.rate,935,838,`600 37px ${A}`,I,'right','0px',165);txt(v.blank?'':v.total,PW-116,838,`700 35px ${A}`,I,'right','0px',180);
  pc.fillStyle=mix(Q,I,.16);pc.fillRect(90,892,PW-180,2);
  pc.fillStyle=boxC;pc.beginPath();pc.roundRect(690,960,PW-780,200,22);pc.fill();
  txt(v.lab.all,724,1018,`600 32px ${A}`,boxT);txt(v.total,PW-122,1120,`800 88px ${B}`,boxT,'right','-4px',400);
  const pay=v.pay||App.payNow(),rows=pay.slice(1,5),many=rows.length>2,y0=many?1338:1375,gap=many?36:44;txt(v.lab.pay,90,y0,`600 34px ${A}`,mute);txt(pay[0]||'',90,y0+49,`700 35px ${A}`);
  rows.forEach((l,i)=>txt(l,90,y0+(many?86:95)+i*gap,`600 ${many?30:34}px ${A}`,mix(I,Q,.17)));
  if(seal)stampInk(sealOf(seal),wet,v.no,v.sealed);
  if(paperTex)paperTex.needsUpdate=true;
}
/* a real ink seal: double frame, date, worn edges */
const grain=canvas(620,260);{const g=grain.getContext('2d');let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='#000';for(let i=0;i<900;i++){g.globalAlpha=r()*.75;g.beginPath();g.arc(r()*620,r()*260,r()*r()*3.4,0,7);g.fill()}for(let i=0;i<26;i++){g.globalAlpha=.12+r()*.2;g.fillRect(r()*620,r()*260,40+r()*120,1+r()*2)}}
function sealInk(s,no,date){
  const k=canvas(620,260),c=k.getContext('2d');c.strokeStyle=c.fillStyle=s.ink;
  c.lineWidth=13;c.beginPath();c.roundRect(20,20,580,220,26);c.stroke();c.lineWidth=4;c.beginPath();c.roundRect(39,39,542,182,14);c.stroke();
  c.textAlign='center';c.letterSpacing='2px';let z=132;do{c.font=`800 ${--z}px "Bricolage Grotesque"`}while(c.measureText(s.word.toUpperCase()).width>490);
  c.fillText(s.word.toUpperCase(),310,116+z*.36);c.font='700 27px "Albert Sans"';c.letterSpacing='1px';c.fillText((date||App.today())+'  ·  No. '+no,310,205,490);
  c.globalCompositeOperation='destination-out';c.drawImage(grain,0,0);return k}
function stampInk(s,a,no,date){const k=sealInk(s,no,date);
  pc.save();pc.globalAlpha=.9*a;pc.globalCompositeOperation=parseInt(nowInk.slice(3,5),16)>150?'source-over':'multiply';pc.translate(SEAL.x,SEAL.y);pc.rotate(-SEAL.turn);pc.drawImage(k,-290,-122,580,243);pc.restore();
}
const lcd=canvas(640,226),lc=lcd.getContext('2d');let lcdTex;
function show(a,b){lc.fillStyle='#10140d';lc.fillRect(0,0,640,256);lc.fillStyle='#8fae6b';lc.font='600 50px "Albert Sans"';lc.fillText(a,36,78,568);lc.fillStyle='#c1ff72';lc.font='700 92px "Albert Sans"';lc.letterSpacing='-2px';lc.fillText(b,34,180,572);lc.letterSpacing='0px';lc.fillStyle='rgba(8,11,6,.2)';for(let i=0;i<640;i+=4)lc.fillRect(i,0,1,256);for(let i=0;i<256;i+=4)lc.fillRect(0,i,640,1);if(lcdTex)lcdTex.needsUpdate=true}
let paperTex;

/* ---------- the room ---------- */
const R=new T.WebGLRenderer({canvas:$('#stage'),antialias:true});R.setPixelRatio(Math.min(+0||devicePixelRatio,2));
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(27,1,.1,80);
const pm=new T.PMREMGenerator(R);{const e=new T.Scene(),pl=(c,k,w,h,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,0,0);e.add(o)};
  e.add(new T.Mesh(new T.BoxGeometry(24,16,24),new T.MeshBasicMaterial({color:'#56655a',side:T.BackSide})));
  pl('#fff2dc',9,3.2,5,-7,5,7);pl('#fff2dc',9,3.2,5,-3.4,5.4,8.6);pl('#dfeaf2',2.2,9,3,2,7.8,1);pl('#c9d6c4',1.5,3,8,11,2,3);pl('#6f7f70',1,22,22,0,-7.5,0);
  scene.environment=pm.fromScene(e,.012).texture}scene.environmentIntensity=.42;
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
const suns=[[-.3,.1],[.1,.32],[.3,-.13],[-.08,-.3]].map(o=>{const l=new T.DirectionalLight('#fff5e4',1);l.off=o;l.castShadow=true;l.shadow.mapSize.set(2048,2048);
  Object.assign(l.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:50});l.shadow.bias=-.0006;l.shadow.normalBias=.035;l.shadow.radius=5.5;scene.add(l,l.target);return l});
const SUN=new T.Vector3(-9,11,13);
/* the window: a frame between the sun and the desk */
const hole=new T.Shape([[-30,-30],[30,-30],[30,30],[-30,30]].map(p=>new T.Vector2(...p)));
for(const x of[-4.6,2.1]){const h=new T.Path();h.moveTo(x,-4.6);h.lineTo(x+6.1,-4.6);h.lineTo(x+6.1,5.6);h.lineTo(x,5.6);h.closePath();hole.holes.push(h)}
const win=new T.Mesh(new T.ShapeGeometry(hole),new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false,depthWrite:false}));win.castShadow=true;scene.add(win);
const sky=new T.HemisphereLight('#dfe9f2','#75806a',.75);scene.add(sky);
const look={sun:1};
function setSun(a){const d=SUN.clone().applyAxisAngle(new T.Vector3(0,1,0),(1-a)*-.75);suns.forEach(l=>{l.position.copy(d);l.position.x+=l.off[0];l.position.y+=l.off[1];l.intensity=1.02*a});win.position.copy(d).multiplyScalar(.62).add(new T.Vector3(.6,1.2,0));win.lookAt(d.multiplyScalar(3));sky.intensity=.18+.62*a;scene.environmentIntensity=.16+.5*a}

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
{const c=new T.CatmullRomCurve3([[1.5,.4,-1.1],[1.75,.3,-1.45],[2.3,.06,-1.75],[3.3,.05,-1.5],[4.7,.05,-1.95],[6.6,.05,-1.55],[10,.05,-2.3]].map(p=>new T.Vector3(...p)));add(new T.TubeGeometry(c,140,.05,14),rubber,0,0,0,scene)}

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
/* the owner's logo from Settings, or sajaath */
function brand(){const c=lg.getContext('2d'),o=App.logo();c.clearRect(0,0,900,300);
  if(o){const h=Math.min(.34,.62*o.height/o.width),w=h*o.width/o.height;c.drawImage(o,0,0,900,300);badge.scale.set(w/.5,h/.167,1)}else{logo(c,4,4,890,'#22241f','#8fdc33');badge.scale.set(1,1,1)}
  lgT.needsUpdate=true}
add(box(.8,.68,.04,.018),gap,1.62,.475,FZ-.008,F);add(box(.76,.64,.03,.014),dark,1.62,.475,FZ+.004,F);
const btn=new T.Group();btn.position.set(1.62,.475,FZ+.05);F.add(btn);add(box(.68,.56,.12,.022),lime,0,0,0,btn);
for(const q of[0,1]){const b=add(box(q?.062:.3,q?.3:.062,.012,.005),dark,0,0,.0585,btn);b.castShadow=false}

/* the paper: a strip that leaves the roller and leans back */
const PL=4.24,PWD=3,N=44,pg=new T.PlaneGeometry(PWD,PL,1,N);
paperTex=new T.CanvasTexture(page);paperTex.colorSpace=T.SRGBColorSpace;paperTex.anisotropy=R.capabilities.getMaxAnisotropy();
const paper=new T.Mesh(pg,new T.MeshStandardMaterial({map:paperTex,side:T.DoubleSide,roughness:.93,envMapIntensity:.9,bumpMap:tex(fine,5,7),bumpScale:.25}));paper.castShadow=paper.receiveShadow=true;paper.frustumCulled=false;M.add(paper);
const feed={out:0,push:0,fly:0},OUT=3.98;
const at=l=>{/* point and slope at l above the roller */let y=0,z=0,th=0,n=24;for(let i=0;i<n;i++){const q=l*(i+.5)/n;th=.05+.012*q*q+feed.push*q*.045+Math.sin(clock*1.1+q*.9)*.0035*q;y+=Math.cos(th)*l/n;z-=Math.sin(th)*l/n}return{y:SLOT.y+.06+y,z:SLOT.z+z,th}};
let clock=0;
function bend(){const p=pg.attributes.position;for(let r=0;r<=N;r++){const l=feed.out-PL*r/N,q=l>0?at(l):{y:SLOT.y+.06+Math.max(l,-.3),z:SLOT.z};for(let c=0;c<2;c++)p.setXYZ(r*2+c,(c-.5)*PWD,q.y+feed.fly,q.z)}p.needsUpdate=true;pg.computeVertexNormals()}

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

/* ---------- moving ---------- */
const view={x:-1.5,y:4.2,z:17.2,tx:.72,ty:2.42,tz:0},HOME={...view},m={x:0,y:0,sx:0,sy:0};
const V=new T.Vector3(),W=()=>innerWidth,H=()=>innerHeight;
function px(o,x,y,z){V.set(x,y,z);o.localToWorld(V);V.project(cam);return[(V.x+1)/2*W(),(1-V.y)/2*H()]}
const plus=$('#plus'),tags=[...document.querySelectorAll('.tag')];
function frame(t){
  clock=calm?0:t/1000;m.sx+=(m.x-m.sx)*.05;m.sy+=(m.y-m.sy)*.05;
  const wide=Math.max(1,1.62/(W()/H()));
  cam.position.set(view.x+m.sx*.9,view.y-m.sy*.4,view.z*wide);cam.lookAt(view.tx+m.sx*.1,view.ty,view.tz);cam.updateMatrixWorld();
  if(paused)return requestAnimationFrame(frame);setSun(look.sun);bend();R.render(scene,cam);
  const a=px(btn,-.38,.32,.06),b=px(btn,.38,-.32,.06);plus.style.cssText=`width:${b[0]-a[0]}px;height:${b[1]-a[1]}px;transform:translate(${a[0]}px,${a[1]}px);${plus.dataset.off?'visibility:hidden':''}`;
  tags.forEach(e=>{const s=stamps[e.dataset.seal];V.copy((s||stamps.paid).home);if(!s)V.x-=1.3;V.y=-.02;V.z+=.75;V.project(cam);const x=(V.x+1)/2*W(),y=(1-V.y)/2*H();e.style.transform=`translate(${x}px,${y}px) translate(-50%,0)`;if(e.id==='own')$('#ownlist').style.transform=`translate(${Math.min(x,W()-150)}px,${y-10}px) translate(-50%,-100%)`});
  {const t=at(OUT),l=px(M,-PWD/2,t.y-.02,t.z),r=px(M,PWD/2,SLOT.y+.36,SLOT.z);$('#sheet').style.cssText=`transform:translate(${l[0]}px,${l[1]}px);width:${r[0]-l[0]}px;height:${r[1]-l[1]}px`;$('#pick').style.transform=`translate(${(l[0]+r[0])/2}px,20px) translate(-50%,0)`}
  requestAnimationFrame(frame)}
function size(){R.setSize(W(),H(),false);cam.aspect=W()/H();cam.updateProjectionMatrix();R.render(scene,cam)}addEventListener('resize',size);
addEventListener('pointermove',e=>{if(!calm){m.x=e.clientX/W()*2-1;m.y=e.clientY/H()*2-1}});

let state=null,busy=null;const due={v:0};
const money=v=>App.money(v),label=v=>v.blank?show('Invoicer','Press +'):show(v.lab.title+' '+v.no,v.total);
/* the third stamp is the owner's: it takes the colour and the words of the custom seal in use */
function ownTag(id){const s=(!stamps[id]&&sealOf(id))||App.own().at(-1),on=!!id&&!stamps[id];if(s)stamps.own.ink.color.set(s.ink);const e=$('#own');$('span',e).textContent=on?s.word:s?'Your seals':'Make a seal';$('i',e).style.background=s?s.ink:'#2f6fde'}
const mark=id=>{tags.forEach(e=>e.setAttribute('aria-pressed',e.dataset.seal===(!id?'none':stamps[id]?id:'own')));ownTag(id)};
const turn=v=>{roll.rotation.x=v;knobs.forEach(k=>k.rotation.x=v)};
/* line by line, the way a printer feeds */
function print(tl,at0,v,seal,secs=1.9){
  const n=11,o={k:0};
  tl.add(()=>{paint(v,seal);show('Printing',v.no);feed.fly=0},at0);
  tl.fromTo(o,{k:0},{k:n,duration:secs,ease:'none',onUpdate(){const i=Math.floor(o.k),f=o.k-i,e=f<.62?1-Math.pow(1-f/.62,3):1;feed.out=OUT*Math.min(1,(i+e)/n);turn(-feed.out*4);M.position.y=o.k<n?Math.sin(o.k*Math.PI*2)*.004:0}},at0);
  tl.add(()=>v===NEW?show('Invoice '+v.no,v.total):label(v),at0+secs);return at0+secs}
/* the chosen stamp leaves the desk, presses the paper, goes back */
function press(tl,at0,id){
  const g=stamps[id]||stamps.own,l=OUT-PL*SEAL.y/PH,Y=new T.Vector3(0,1,0),o={k:0,d:1.5};let P,n,q,start;
  tl.add(()=>{const a=at(l);n=new T.Vector3(0,Math.sin(a.th),Math.cos(a.th));P=new T.Vector3((SEAL.x/PW-.5)*PWD,a.y,a.z);q=new T.Quaternion().setFromAxisAngle(n,SEAL.turn).multiply(new T.Quaternion().setFromUnitVectors(Y,n));mark(id)},at0);
  const go=()=>{if(!P)return;const k=o.k,end=P.clone().addScaledVector(n,o.d);g.position.lerpVectors(g.home,end,k);g.position.y+=Math.sin(k*Math.PI)*.9;g.position.z+=Math.sin(k*Math.PI)*1.5;g.quaternion.slerpQuaternions(g.q0,q,k)};
  tl.to(o,{k:1,duration:.75,ease:'power2.inOut',onUpdate:go},at0+.01)
    .to(o,{d:.015,duration:.17,ease:'power3.in',onUpdate:go})
    .add(()=>{INV.sealed=App.setSeal(id);paint(INV,id);state=INV.seal=id;gsap.to(due,{v:App.due(),duration:.8,ease:'power2.out',onUpdate:()=>$('#due').textContent=money(due.v)})})
    .to(feed,{push:1,duration:.07,ease:'power2.out'},'>')
    .to(o,{d:1.3,duration:.4,ease:'power2.out',onUpdate:go},'>.1')
    .to(feed,{push:0,duration:1.1,ease:'elastic.out(1,.35)'},'<')
    .to(o,{k:0,duration:.75,ease:'power2.inOut',onUpdate:go},'<.18')}

function open(){
  busy?.kill();Object.values(stamps).forEach(g=>{g.position.copy(g.home);g.quaternion.copy(g.q0)});
  Object.assign(feed,{out:0,push:0,fly:0});Object.assign(view,HOME);state=null;mark();due.v=0;$('#due').textContent=money(0);$('#duemore').textContent=App.dueMore();document.body.classList.toggle('empty',!App.all().length);show('Good '+(h=>h<12?'morning':h<17?'afternoon':'evening')(new Date().getHours()),App.first());
  const tl=busy=gsap.timeline({onComplete:()=>{busy=null;App.hello()}});
  tl.set('.ui-top',{y:-90,opacity:0}).set('.ui-left',{x:-240,opacity:0}).set('.ui-foot',{y:100,opacity:0}).set('#tags,#plus',{opacity:0});plus.dataset.off='';
  tl.fromTo(look,{sun:0},{sun:1,duration:2.6,ease:'power2.inOut'},0)
    .fromTo(view,{x:-.2,y:1.5,z:9.5,tx:-.2,ty:.95},{...HOME,duration:3.1,ease:'power3.inOut'},.35);
  const e=print(tl,1.5,INV,null,2);
  tl.to('.ui-top',{y:0,opacity:1,duration:.9,ease:'power3.out'},e-.4).to('.ui-left',{x:0,opacity:1,duration:.9,ease:'power3.out'},e-.35).to('.ui-foot',{y:0,opacity:1,duration:.9,ease:'power3.out'},e-.3).to('#tags,#plus',{opacity:1,duration:.5},e-.1);
  INV.seal?press(tl,e+.1,INV.seal):tl.add(count,e+.1);
  if(calm)tl.progress(1)}
const count=()=>gsap.to(due,{v:App.due(),duration:.8,ease:'power2.out',onUpdate:()=>$('#due').textContent=money(due.v)});
/* ink cannot be lifted, so no seal means a clean copy */
function clean(tl){tl.add(()=>{state=null;INV.seal=null;App.setSeal(null);mark();count()},0).to(feed,{fly:7,duration:.6,ease:'power3.in'},0).add(()=>feed.out=0,.7);print(tl,.72,INV,null,1)}
/* choose which invoice is in the machine; the stamps seal that one */
function pick(){const v=App.all(),i=App.at();$('#pnow').innerHTML=`<b></b><span></span><small>${i+1} of ${v.length}</small>`;$('#pnow b').textContent=INV.no;$('#pnow span').textContent=INV.to[0];$('#pprev').disabled=i<1;$('#pnext').disabled=i>=v.length-1}
function choose(i){if(composing||i===App.at()||!App.all()[i])return;busy?.progress(1);App.show(i);Object.assign(INV,App.face());state=INV.seal||null;pick();mark(state);
  const tl=busy=gsap.timeline({onComplete:()=>busy=null});tl.to(feed,{fly:7,duration:.45,ease:'power3.in'},0).add(()=>feed.out=0,.5);print(tl,.52,INV,state,.85);if(calm)tl.progress(1)}
function menu(on){const l=$('#plist');l.hidden=!on;$('#pnow').setAttribute('aria-expanded',on);if(!on)return;l.innerHTML=App.rows();$('[aria-current=true]',l)?.focus({focusVisible:false})}
$('#pprev').onclick=()=>{menu(false);choose(App.at()-1)};$('#pnext').onclick=()=>{menu(false);choose(App.at()+1)};$('#pnow').onclick=()=>menu($('#plist').hidden);
$('#plist').onclick=e=>{const b=e.target.closest('button');if(!b)return;menu(false);b.dataset.i?choose(+b.dataset.i):App.go('Invoices')};
$('#sheet').onclick=()=>{busy?.progress(1);const v=App.all()[App.at()];v?App.edit(v):compose()};
addEventListener('pointerdown',e=>{if(!e.target.closest('#pick'))menu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false);if(document.body.classList.contains('away')||/INPUT|TEXTAREA/.test(e.target.tagName)||!$('#plist').hidden)return;if(e.key==='ArrowRight')choose(App.at()+1);if(e.key==='ArrowLeft')choose(App.at()-1)});
function seal(id){if(id==='none')id=null;if(busy||id===state||composing||!App.all().length)return;busy=gsap.timeline({onComplete:()=>busy=null});id?press(busy,0,id):clean(busy);if(calm)busy.progress(1)}

let composing=false,paused=false;
function compose(){
  if(composing)return;busy?.progress(1);composing=true;NEW.no=App.next();NEW.pay=App.payNow();NEW.lay=App.lay();NEW.look=App.look();NEW.by=App.inDays();NEW.lab=App.words();NEW.total=App.money(0);
  const tl=busy=gsap.timeline({onComplete:()=>busy=null});
  tl.to(btn.position,{z:FZ+.012,duration:.09}).to(btn.position,{z:FZ+.05,duration:.4,ease:'back.out(3)'})
    .to('.ui-foot',{y:100,opacity:0,duration:.5,ease:'power2.in'},.05).to('#tags',{autoAlpha:0,duration:.3},.05)
    .to(feed,{fly:7,duration:.65,ease:'power3.in'},.12).add(()=>feed.out=0,.8);
  plus.dataset.off=1;const e=print(tl,.82,NEW,null,1.25);
  tl.to(view,{x:-.35,y:4.1,z:11.4,tx:0,ty:3.62,duration:1.7,ease:'power3.inOut'},.95).add(()=>App.edit(App.fresh(),true),e+.75);
  if(calm)tl.progress(1)}
function sync(){Object.assign(INV,App.face());pick();state=INV.seal||null;mark(state);due.v=App.due();$('#due').textContent=money(due.v);$('#duemore').textContent=App.dueMore();document.body.classList.toggle('empty',!App.all().length);if(!composing&&!busy){paint(INV,state);label(INV)}}
function back(){
  busy?.progress(1);sync();const tl=busy=gsap.timeline({onComplete:()=>{busy=null;composing=false}});
  tl.to(view,{...HOME,duration:1.4,ease:'power3.inOut'},0).to(feed,{fly:7,duration:.6,ease:'power3.in'},.1).add(()=>feed.out=0,.72);
  print(tl,.75,INV,state,.9);delete plus.dataset.off;
  tl.to('.ui-top,.ui-foot',{y:0,opacity:1,duration:.7,ease:'power3.out'},1).to('#tags',{autoAlpha:1,duration:.4},1.2);if(calm)tl.progress(1)}

let hush;function say(s,ms=2600){const e=$('#say');e.textContent=s;e.classList.add('on');clearTimeout(hush);hush=setTimeout(()=>e.classList.remove('on'),ms)}
tags.forEach(e=>e.onclick=()=>e.id==='own'?owns($('#ownlist').hidden):(owns(false),seal(e.dataset.seal)));
function owns(on){const l=$('#ownlist');if(on&&!App.own().length)return create();l.hidden=!on;if(on){l.innerHTML=App.ownRows(state);$('button',l).focus({focusVisible:false})}}
function create(){busy?.progress(1);App.makeSeal(id=>seal(id))}
$('#ownlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;owns(false);b.dataset.own?seal(b.dataset.own):create()};
addEventListener('pointerdown',e=>{if(!e.target.closest('#own,#ownlist'))owns(false)});addEventListener('keydown',e=>{if(e.key==='Escape')owns(false)});plus.onclick=compose;$('#again').onclick=()=>{composing=false;open()};
document.querySelectorAll('[data-next]').forEach(e=>e.onclick=()=>App.go(e.dataset.next));
$('#ask').onsubmit=async e=>{e.preventDefault();Home.finish();if(await App.ask($('#q').value,e.target))$('#q').value=''};
window.Home={say,sync,brand,compose,back,sealInk:(id,no,date)=>sealInk(typeof id==='string'?sealOf(id):id,no,date).toDataURL(),pause:v=>paused=v,composing:()=>composing,finish:()=>busy?.progress(1)};
/* the ask box types what Claude can do */
const LINES=App.hints();
const q=$('#q');if(calm)q.placeholder=LINES[0];else{let i=0,n=0,d=1;(function type(){const s=LINES[i];n+=d;q.placeholder=s.slice(0,Math.max(n,0));let w=d>0?55:22;if(d>0&&n>=s.length){d=-1;w=2600}else if(d<0&&n<=0){d=1;i=(i+1)%LINES.length;w=350}setTimeout(type,w)})()}

FONTS.catch(e=>console.error('Font did not load',e)).then(()=>{size();paint(INV);pick();open();
  requestAnimationFrame(frame)});
}
