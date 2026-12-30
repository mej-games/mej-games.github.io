// The camp as a website: walk as a sheep, visit places, kick a ball, stay out of the dark wood.
import {T,U,S,root,G,P,M,D,sm,mix,cl,carga,brillo} from './motor.js';
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,abs,hypot,atan2,floor,random,exp}=Math,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,tactil=matchMedia('(pointer:coarse)').matches;
const mem={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const ITCH='https://mej-games.itch.io/no-signal',V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=n=>floor(random()*n);
const espera=ms=>new Promise(r=>setTimeout(r,ms));
// ---------- sound ----------
const snd=(()=>{let c,on=true,ma;const b={},lp={};const N=['music','fire','flame','match','step1','step2','step3','bee1','bee2','bee3','pop','whoosh','kick','win','howl','growl','boom','knock','ding','tick','no'];
 return{abre(){if(c)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;c=new C();ma=c.createGain();ma.connect(c.destination);ma.gain.value=on?1:0;for(const n of N)fetch(`snd/${n}.mp3`).then(r=>r.arrayBuffer()).then(a=>c.decodeAudioData(a)).then(a=>{b[n]=a;if(lp[n])this.bucle(n,lp[n].v)}).catch(()=>{})},
 toca(n,v=.5,r=1){if(!c||!b[n]||!on)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b[n];s.playbackRate.value=r;g.gain.value=v;s.connect(g);g.connect(ma);s.start()},
 bucle(n,v){const q=lp[n]??={};q.v=v;if(!c||!b[n])return;if(!q.g){const s=c.createBufferSource();s.buffer=b[n];s.loop=true;q.g=c.createGain();q.g.gain.value=0;s.connect(q.g);q.g.connect(ma);s.start()}q.g.gain.setTargetAtTime(v,c.currentTime,.25)},
 get on(){return on},pon(v){on=v;if(ma)ma.gain.value=v?1:0},duerme(v){if(c)v?c.suspend():c.resume()}}})();
document.addEventListener('visibilitychange',()=>snd.duerme(document.hidden));
// ---------- texts of the board ----------
const TXT={Sheep:`<h2>If you are a sheep</h2><ul><li>Do 18 hands-on missions. Go fishing, mine crystals, fix the bus engine.</li><li>Fill the signal bar before the flock runs out.</li><li>Found lost wool? Report it. Ring the bell to call a vote.</li><li>Vote around the campfire. Everyone sees your vote.</li><li>Got eaten? Come back as a ghost and chase lost wool.</li></ul><h3>How sheep win</h3><p>Finish the missions, or shear every wolf.</p>`,
Wolf:`<h2>If you are the wolf</h2><ul><li>You look like any other sheep. Smile. Fake your missions.</li><li>Turn off the lights, kill the fire or cut the signal.</li><li>Eat a sheep when nobody is looking.</li><li>If they vote for you, the shears come out and your wool comes off in front of everyone.</li></ul><h3>How wolves win</h3><p>Eat the flock, or keep the signal down.</p>`,
Game:`<h2>The game</h2><dl><dt>Name</dt><dd>No Signal</dd><dt>Studio</dt><dd>MEJ Games, a small indie team</dd><dt>Release</dt><dd>March 5, 2027</dd><dt>Demo</dt><dd>Planned for February 11, 2027</dd><dt>Platform</dt><dd>PC (Windows), on itch.io</dd><dt>Price</dt><dd>Free. Wool is earned by playing</dd><dt>Players</dt><dd>5 to 12 online with a room code. Bots fill the empty spots</dd><dt>Language</dt><dd>English</dd></dl><p>Press and creators: you can use the trailer, logo and pictures from this page to talk about the game.</p>`,
About:`<h2>About this</h2><p>The game is in development, so things may change.</p><p>No Signal was designed by a small indie team and built with the help of AI tools. AI was used for code, 3D models, some sounds, text, the cover art, the icon and the player banners. This page was made with AI too.</p><p>The camp you are walking in uses the game's own models.</p>`};
const facts=()=>[...document.querySelectorAll('#pa dl dt')].map(d=>d.textContent+': '+d.nextElementSibling.textContent).join('\n');
// ---------- start: load, then wait for a tap ----------
const lista=['Gathering wood','Waking up the sheep','Hiding the wolf','Hanging the lanterns'];
let W,C,Lo;
const sinWebgl=()=>{$('in').remove();const d=document.createElement('div');d.id='fa';d.innerHTML=`<section><img src="img/logo.webp" alt="No Signal"><p>Your browser cannot show the 3D camp, so here is everything on one page.</p><p><a class="p o" target="_blank" rel="noopener" href="${ITCH}">See it on itch.io</a></p></section><section><video controls src="img/trailer.mp4" poster="img/poster.webp"></video></section>`+Object.values(TXT).map(t=>`<section>${t}</section>`).join('');document.body.append(d)};
let ren;try{ren=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'})}catch{sinWebgl()}
if(ren)arranca().catch(e=>{console.error(e);$('ls').textContent='The camp did not load';$('lt').textContent='Check your connection and reload the page'});
async function arranca(){
 const TOT=5602802;await carga('campo.json',n=>{const k=min(1,n/TOT);$('bi').style.width=k*92+'%';$('lt').textContent=lista[min(3,floor(k*4))]});
 await document.fonts.load('40px LO').catch(()=>{});W=await import('./mundo.js');C=await import('./cuerpo.js');Lo=await import('./lobo.js');monta();$('bi').style.width='100%';
 $('in').classList.add('ok');$('li').disabled=false;$('br').hidden=true;$('ls').textContent=tactil?'Tap to light the campfire':'Click to light the campfire';$('lt').textContent='The site has sound';
 $('in').onclick=enciende;carga('ropa.json').then(()=>{ropaLista=true;viste(yo,ropa);NPC.forEach((o,i)=>viste(o,RN[i]))}).catch(()=>{})}
// ---------- characters ----------
const COL=[['Red',0xe8465a],['Blue',0x3a8de0],['Green',0x56c25a],['Yellow',0xffc53a],['Purple',0xb06ae0],['Orange',0xff8a3a],['Pink',0xff8fc4],['Teal',0x3fd0c9],['White',0xf4f4f4],['Brown',0x8a5a34],['Lime',0xb8f03a],['Midnight',0x4a4f66]];
const RO={h:[['Scout Hat','scout'],['Pirate Hat','s_pirata'],['Chef Hat','s_chef'],['Duck on Board','s_patito'],['Hothead','s_fuego'],['Mushroom Cap','s_champi'],['Spinning Antenna','s_antena'],['Tiny Road Trip','s_bus'],['Devil Horns','s_diablo'],['Top Hat','s_copa']],g:[['Nothing',''],['Eye Patch','g_parche'],['Fancy Moustache','g_bigote'],['Clown Face','g_payaso'],['Snorkel','g_buceo'],['Monocle','g_monoculo'],['Giant Specs','g_gigantes'],['Donut Crumbs','g_donut']],t:[['Just Wool',''],['Pirate Captain','t_pirata'],['Chef','t_chef'],['Duck Suit','t_patito'],['Farmer','t_granjero'],['Totally a Wolf','t_lobo'],['Snow Jacket','t_nieve'],['Party Dress','t_vestido'],['Pixel Wool','t_pixel'],['Color Blocks','t_bicolor']]};
let ropaLista=false,ropa={h:0,g:0,t:0,c:3};try{const j=JSON.parse(mem.get('ns-ropa')||'null');if(j)for(const k in ropa)if(Number.isInteger(j[k]))ropa[k]=cl(j[k],0,(RO[k]||COL).length-1)}catch{}
const RN=[{h:3,g:0,t:3,c:5},{h:1,g:1,t:1,c:0},{h:0,g:2,t:0,c:7},{h:9,g:5,t:7,c:4}],RP={h:6,g:6,t:6,c:10};
function viste(o,r){const k=new T.Color(COL[r.c][1]);for(const q of[o.pan,...o.pun.children,o.moch[1],o.gorro[1]])q.material.uniforms.t.value.copy(k);const h=ropaLista?RO.h[r.h][1]:'scout',g=ropaLista?RO.g[r.g][1]:'',t=ropaLista?RO.t[r.t][1]:'';o.tr=t;
 for(const q of o.gorro)q.visible=h==='scout';(o.sH||[]).forEach(q=>{q.removeFromParent();q.material.dispose()});o.sH=[];o.asp=null;if(h!=='scout'){o.sH.push(P(h,o.som));if(h==='s_bus')o.sH.push(o.asp=P('s_bus_asp',o.som));if(h==='s_antena')o.asp=o.sH[0]}
 o.sG?.removeFromParent();o.sG=g?P(g,o.cue):null;o.vest({traje:t})}
let yo,NPC=[],POR_,lobo,ojos,luzYo,luzLobo,bal,cam,pant,video,marcador,reloj;
const me={x:-1.7,z:-3.1,g:158,v:0,fa:0,fc:0,meta:null,ruta:[],pel:0,feliz:0,baa:0,sien:null},cp=V3(0,1.2,-7),ct=V3(0,1.6,0);let fov=46;
let modo='intro',foco=null,f0=0,t=0,tInicio=0,peligro=0,pil=0;
function monta(){
 ren.outputColorSpace=T.SRGBColorSpace;ren.setClearColor(0x050a18);cam=new T.PerspectiveCamera(46,1,.1,420);
 yo=new C.Cuerpo(root,0xffffff,{});viste(yo,ropa);
 W.ASI.forEach((a,i)=>{const o=new C.Cuerpo(root,0xffffff,{},true);viste(o,RN[i]);o.g.position.set(a.x,0,a.z);o.g.rotation.y=a.g*D;NPC.push(o)});
 POR_=new C.Cuerpo(root,0xffffff,{},true);NPC.push(POR_);RN.push(RP);viste(POR_,RP);POR_.x=W.POR.x-.45;POR_.z=W.POR.z;
 lobo=Lo.Lobo(0);lobo.g.visible=false;ojos=[-1,1].map(s=>brillo(root,0,-9,0,.5,0xffb010,.9));luzYo=W.luz(0,1,0,6,[2,1.25,.55],0);luzYo.fija=1;luzLobo=W.luz(0,1,0,5,[1.25,.62,.42],0);luzLobo.fija=1;
 bal=(()=>{const o=W.obra(),g=new T.Group();root.add(g);const q=G(g);o.bola(0,0,0,.23,0xf6f1e4);const ph=(1+Math.sqrt(5))/2;for(const a of[-1,1])for(const b of[-ph,ph])for(const v of[[0,a,b],[a,b,0],[b,0,a]]){const l=hypot(...v),e=v.map(x=>x/l*.205);o.bola(...e,.062,0x2b2430)}o.fin(q);const s=new T.Mesh(new T.CircleGeometry(.26,20),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.4,depthWrite:false,side:T.DoubleSide}));s.rotation.x=PI/2;s.position.y=.015;root.add(s);return{g,q,s,x:9.4,y:.23,z:-8.2,vx:0,vy:0,vz:0,n:0}})();
 // cinema screen
 video=document.createElement('video');video.src='img/trailer.mp4';video.preload='none';video.playsInline=true;video.setAttribute('playsinline','');video.crossOrigin='anonymous';
 const po=new T.TextureLoader().load('img/poster.webp');po.colorSpace=T.SRGBColorSpace;const vt=new T.VideoTexture(video);vt.colorSpace=T.SRGBColorSpace;const c=W.CINE;pant=new T.Mesh(new T.PlaneGeometry(c.w,c.h),new T.MeshBasicMaterial({map:po}));pant.position.set(c.x,c.y,-c.z);pant.rotation.y=PI-c.f*D;S.add(pant);pant.userData={po,vt};
 const pinta=p=>{pant.material.map=p?vt:po;pant.material.needsUpdate=true;$('pl').textContent=p?'Pause':'Play the trailer'};video.onplaying=()=>pinta(true);video.onpause=()=>{$('pl').textContent='Play the trailer'};video.onended=()=>{video.currentTime=0;pinta(false)};
 // countdown on the bus stop
 const F='LO,"Arial Black"';reloj=W.lamina(2.55,1.12,9.6,1.58,4.0,180,(x,w,h,d)=>{x.fillStyle='#2a1710';x.fillRect(0,0,w,h);x.textAlign='center';x.fillStyle='#ffc45c';x.font=`${h*.19}px ${F}`;x.fillText(d?'THE BUS LEAVES IN':'THE BUS IS HERE',w/2,h*.24);if(!d){x.font=`${h*.5}px ${F}`;x.fillText('OUT NOW',w/2,h*.75);return}d.forEach((n,i)=>{const X=w*(.14+.24*i);x.fillStyle='#4a2c18';x.fillRect(X-w*.105,h*.33,w*.21,h*.4);x.fillStyle='#fff1d2';x.font=`${h*.36}px ${F}`;x.fillText(String(n).padStart(i?2:1,'0'),X,h*.665);x.font=`${h*.13}px ${F}`;x.fillStyle='#d9b98a';x.fillText(['days','hours','min','sec'][i],X,h*.9)})},256);
 // papers on the notice board
 const pap=(w,h,dx,y,rz,fn)=>{const a=W.TAB.f*D,l=W.lamina(w,h,W.TAB.x+cos(a)*dx+sin(a)*.12,y,W.TAB.z-sin(a)*dx+cos(a)*.12,W.TAB.f,(x,W_,H_)=>{x.fillStyle='#f6e7c6';x.fillRect(0,0,W_,H_);x.textAlign='center';fn(x,W_,H_);x.fillStyle='#d92f3a';x.beginPath();x.arc(W_/2,H_*.055,H_*.035,0,7);x.fill()},200);l.m.rotation.z=rz;l.re();return l};
 const ti=(x,s,W_,y,z,c='#3b2114')=>{x.fillStyle=c;x.font=`${z}px ${F}`;x.fillText(s,W_/2,y)};
 pap(1.0,1.45,1.15,1.95,.04,(x,w,h)=>{ti(x,'SHEEP',w,h*.2,h*.12,'#2f7d45');ti(x,'do missions',w,h*.36,h*.075);ti(x,'ring the bell',w,h*.49,h*.075);ti(x,'vote',w,h*.62,h*.075);ti(x,'trust nobody',w,h*.82,h*.08,'#a53d10')});
 pap(1.0,1.45,-1.15,1.93,-.05,(x,w,h)=>{ti(x,'WOLF',w,h*.2,h*.13,'#d92f3a');ti(x,'smile',w,h*.36,h*.075);ti(x,'break things',w,h*.49,h*.075);ti(x,'get hungry',w,h*.62,h*.075);x.fillStyle='#1a0d06';for(const s of[-1,1]){x.fillStyle='#ffb300';x.beginPath();x.ellipse(w/2+s*w*.16,h*.82,w*.1,h*.045,s*.25,0,7);x.fill();x.fillStyle='#1a0d06';x.fillRect(w/2+s*w*.16-w*.013,h*.78,w*.026,h*.08)}});
 pap(1.05,.78,0,2.32,-.03,(x,w,h)=>{ti(x,'HOW TO PLAY',w,h*.42,h*.2);ti(x,'5 to 12 players',w,h*.72,h*.16,'#a53d10')});pap(.9,.6,.03,1.4,.05,(x,w,h)=>{ti(x,'LOST: my signal',w,h*.45,h*.17);ti(x,'if found, scream',w,h*.75,h*.15,'#a53d10')});
 marcador=W.lamina(1.6,.6,W.POR.x+.6,2.55,W.POR.z+2.55,196,(x,w,h,n)=>{x.fillStyle='#2a1710';x.fillRect(0,0,w,h);x.textAlign='center';x.fillStyle='#ffc45c';x.font=`${h*.6}px ${F}`;x.fillText(`GOALS ${n}`,w/2,h*.72)},160);marcador.re(0);
 mide();addEventListener('resize',mide);if(cam.aspect<1){me.x=-1.15;me.z=-2.75}ren.setAnimationLoop(paso)}
function mide(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(min(devicePixelRatio,tactil?1.5:2)*cal);ren.setSize(w,h,false);cam.aspect=w/h}
let cal=1,lento=0;
// ---------- light the fire ----------
async function enciende(){
 if(modo!=='intro')return;modo='prende';$('in').onclick=null;snd.abre();video.muted=true;video.play().then(()=>{video.pause();video.currentTime=0;pant.material.map=pant.userData.po;pant.material.needsUpdate=true;video.muted=false}).catch(()=>{video.muted=false});
 $('ls').textContent='';$('lt').textContent='';await espera(250);snd.toca('match',.8);await espera(calm?100:650);tInicio=t;snd.toca('flame',.8);snd.toca('whoosh',.35,.8);$('in').classList.add('f');snd.bucle('fire',.4);snd.bucle('music',.28);modo='titulo';await espera(calm?0:900);$('lg').classList.add('on');await espera(calm?600:2700);if(modo==='titulo')empieza()}
function empieza(){modo='anda';$('lg').classList.add('mini');$('lg').onclick=()=>va('fire');$('dk').classList.remove('no');$('up').classList.remove('no');setTimeout(()=>$('in').remove(),1500);if(!mem.get('ns-visto'))pista(tactil?'Tap the ground to walk. Hold to keep going.':'Walk with WASD or click the ground. Space says baa.',9000)}
let pT;function pista(s,ms=4000){$('ti').textContent=s;$('ti').style.opacity=1;clearTimeout(pT);pT=setTimeout(()=>$('ti').style.opacity=0,ms)}
let gT;function grita(s,ms=1700){$('to').textContent=s;$('to').classList.add('on');clearTimeout(gT);gT=setTimeout(()=>$('to').classList.remove('on'),ms)}
// ---------- places ----------
const LUG={cinema:{b:'Sit and watch the trailer',cp:[-10.3,2.5,2.2],ct:[-12.4,2.75,12.2],fv:44,barra:1,sien:[-9.9,7.9,-20]},bus:{b:'Check the departure',cp:[8.2,1.9,-2.0],ct:[10.2,1.75,4.5],fv:44},cabin:{b:'Dress up',cp:[9.6,1.35,8.3],ct:[9.6,.95,12.2],fv:34},board:{b:'Read the board',cp:[-13.15,1.95,-11.1],ct:[-13.85,1.9,-6.3],fv:40},gate:{b:'Knock',cp:[-1.5,1.35,19.8],ct:[-1.5,3.35,28.2],fv:50}};
const cerca=()=>{for(const k in LUG){const s=W.SITIO[k];if(hypot(me.x-s.x,me.z-s.z)<(k==='gate'?2.4:2.1))return k}return null};
function va(k,abre=true){if(modo==='titulo')empieza();if(modo!=='anda')return;cierra();$('dk').classList.remove('op');const s=k==='goal'?{x:6.6,z:-8.2}:W.SITIO[k],r=[];
 // go around the campfire instead of through it
 const an=(x,z)=>atan2(x,z);if(hypot(me.x-s.x,me.z-s.z)>5&&linea(me.x,me.z,s.x,s.z)<4.3){const a=an(me.x,me.z);let d=an(s.x,s.z)-a;d=atan2(sin(d),cos(d));const n=max(1,Math.ceil(abs(d)/.6));for(let i=0;i<=n;i++){const q=a+d*i/n;r.push([sin(q)*4.5,cos(q)*4.5])}}
 r.push([s.x,s.z]);me.ruta=r;me.meta=null;me.abre=abre&&LUG[k]&&k!=='gate'?k:null;me.corre=1;me.atasco=0}
const linea=(x,z,a,b)=>{const dx=a-x,dz=b-z,q=cl(-(x*dx+z*dz)/(dx*dx+dz*dz));return hypot(x+dx*q,z+dz*q)};
function abre(k){if(foco)cierra();if(k==='gate'){llama();return}foco=k;f0=t;me.ruta=[];me.meta=null;me.abre=null;snd.toca('pop',.5);const L=LUG[k];$('pr').hidden=true;$('dk').classList.add('no');$('ti').style.opacity=0;
 if(L.barra){$('ci').hidden=false;me.sien=L.sien;ve(true);return}const p=$('pa');p.innerHTML='<button class="x" aria-label="Close">X</button><div id="pc"></div>';p.querySelector('.x').onclick=()=>cierra();p.classList.remove('no');p.scrollTop=0;PAN[k]($('pc'));if(k==='board'){me.x=-16.1;me.z=-7.9;me.g=48}else if(k==='bus'){me.x=7.5;me.z=2.7;me.g=52}}
function cierra(){if(!foco)return;if(foco==='cinema'){video.pause();me.sien=null;const s=W.SITIO.cinema;me.x=s.x;me.z=s.z}foco=null;$('ci').hidden=true;$('pa').classList.add('no');$('dk').classList.remove('no');clearInterval(cT)}
let cT;
const queda=()=>{let s=floor((new Date(2027,2,5)-new Date())/1000);return s<=0?null:[floor(s/86400),floor(s/3600)%24,floor(s/60)%60,s%60]};
const PAN={
 bus(p){p.innerHTML='<h2>Next bus: March 5, 2027</h2><p>That night No Signal comes out on PC, free. Get on with up to 12 people. One of them already packed the shears.</p><div id="cd"></div><p>A demo is planned for February 11.</p><div class="bt"><a class="p o" target="_blank" rel="noopener" href="'+ITCH+'">Save it on itch.io</a></div>';const f=()=>{const q=queda();$('cd').innerHTML=q?q.map((n,i)=>`<div><b>${n}</b>${['days','hours','min','sec'][i]}</div>`).join(''):'<p>Out now</p>'};f();cT=setInterval(f,1000)},
 board(p){const ks=Object.keys(TXT);p.innerHTML=`<div class="tb">${ks.map((k,i)=>`<button class="p" data-k="${k}" aria-pressed="${!i}">${k}</button>`).join('')}</div><div id="px"></div>`;const f=k=>{$('px').innerHTML=TXT[k]+(k==='Game'?'<div class="bt"><button class="p o" id="cq">Copy the facts</button></div>':'');p.querySelectorAll('.tb button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));snd.toca('tick',.6);if($('cq'))$('cq').onclick=async()=>{try{await navigator.clipboard.writeText(facts());$('cq').textContent='Copied'}catch{$('cq').textContent='Select the text to copy it'}}};p.querySelector('.tb').onclick=e=>e.target.dataset.k&&f(e.target.dataset.k);f(ks[0])},
 cabin(p){const L={h:'Hat',g:'Face',t:'Outfit'};p.innerHTML='<h2>Dress your sheep</h2><p>Your sheep keeps the clothes on while you walk around. The game has dozens more, and wool is earned by playing.</p>'+Object.keys(L).map(k=>`<div class="rw"><button data-k="${k}" data-d="-1" aria-label="Previous ${L[k]}">&lt;</button><span><small>${L[k]}</small><b id="n${k}" style="font-weight:400"></b></span><button data-k="${k}" data-d="1" aria-label="Next ${L[k]}">&gt;</button></div>`).join('')+'<div id="co">'+COL.map((c,i)=>`<button class="sw" data-c="${i}" aria-label="${c[0]} scarf" style="background:#${c[1].toString(16).padStart(6,'0')}"></button>`).join('')+'</div><div class="bt"><button class="p o" id="az">Surprise me</button><button class="p" id="fi">Looks great</button></div>';
  const f=()=>{for(const k in L)$('n'+k).textContent=RO[k][ropa[k]][0];p.querySelectorAll('.sw').forEach((b,i)=>b.setAttribute('aria-pressed',i===ropa.c));viste(yo,ropa);mem.set('ns-ropa',JSON.stringify(ropa));me.bote=t};f();
  p.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k){const k=b.dataset.k,n=RO[k].length;ropa[k]=(ropa[k]+ +b.dataset.d+n)%n;snd.toca('pop',.5,.9+random()*.3);f()}else if(b.dataset.c){ropa.c=+b.dataset.c;snd.toca('pop',.5);f()}else if(b.id==='fi'){me.feliz=1.6;cierra()}else{let i=0;const g=()=>{if(foco!=='cabin')return;for(const k in ropa)ropa[k]=R((RO[k]||COL).length);snd.toca('pop',.35,.8+i*.08);f();if(++i<(calm?1:7))setTimeout(g,60+i*26);else{me.feliz=1.6;snd.toca('ding',.4)}};g()}}}};
// the gate never opens
let toc=0;async function llama(){if(toc)return;toc=1;foco='gate';f0=t;me.ruta=[];$('pr').hidden=true;$('dk').classList.add('no');me.g=0;await espera(700);for(let i=0;i<3;i++){snd.toca('knock',.8,.55);me.toc=t;await espera(420)}await espera(900);W.LPU[2].k=2.4;snd.toca('growl',.22,.45);grita('Something moved behind the door',2300);await espera(2600);W.LPU[2].k=.8;pista('It is locked. The moss says it has been for a very long time.',4500);await espera(500);if(foco==='gate')cierra();toc=0}
function ve(si){if(si){video.play().catch(()=>{});snd.bucle('music',0);snd.bucle('fire',.08)}else video.pause()}
$('pl').onclick=()=>ve(video.paused);$('cx').onclick=()=>cierra();
$('fu').onclick=()=>{const f=video.requestFullscreen||video.webkitEnterFullscreen;const alt=()=>{video.className='big';video.controls=true;document.body.append(video);const b=document.createElement('button');b.id='vx';b.className='p';b.textContent='Close';b.onclick=()=>{b.remove();video.remove()};document.body.append(b)};alt();ve(true)};
$('so').onclick=()=>{const v=!snd.on;snd.pon(v);video.muted=!v;$('so').textContent=v?'Sound on':'Sound off';$('so').setAttribute('aria-pressed',v)};
$('dk').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='ir')$('dk').classList.toggle('op');else va(b.dataset.s)};
$('pr').onclick=()=>{const k=cerca();if(k)abre(k)};
// ---------- input ----------
const tec={};addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if((k==='enter'||k===' ')&&modo==='intro'&&$('in')?.onclick){enciende();return}if(k==='escape'){$('vx')?$('vx').click():cierra();return}if(e.target.closest?.('#pa,#dk,#up,#ci'))return;if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){tec[k]=1;e.preventDefault();if(modo==='titulo')empieza();if(modo==='anda'&&foco!=='gate')cierra()}else if((k==='e'||k==='enter')&&modo==='anda'&&!foco){const c=cerca();if(c){e.preventDefault();abre(c)}}else if(k===' '&&modo==='anda'&&!foco){e.preventDefault();bala()}});
addEventListener('keyup',e=>delete tec[e.key.toLowerCase()]);addEventListener('blur',()=>{for(const k in tec)delete tec[k]});
let dedo=null;const ray=new T.Raycaster(),suelo=new T.Plane(V3(0,1,0),0),pu=V3();const rayo=e=>{ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);return ray.ray.intersectPlane(suelo,pu)?[pu.x,-pu.z]:null};
const OBJ=[['board',-13.9,1.9,-6.3,2],['cinema',-12.6,3,12.2,3.4],['bus',9.6,1.6,4.1,1.6],['bus',14.4,1.8,6.6,2.8],['cabin',9.7,1.5,14.6,2.8],['gate',-1.5,2.4,28.2,2.6]];
$('gl').addEventListener('pointerdown',e=>{$('gl').focus({preventScroll:true});if(modo==='titulo'){empieza();return}if(modo!=='anda'||foco==='gate')return;if(foco){cierra();return}$('dk').classList.remove('op');const q=rayo(e);const b=yo.g.getWorldPosition(V3());b.y+=.7;if(ray.ray.distanceToPoint(b)<.55){bala();return}
 let m=null,md=99;for(const[k,x,y,z,r]of OBJ){const p=V3(x,y,-z);if(ray.ray.distanceToPoint(p)<r&&p.distanceTo(cam.position)<min(md,24)&&hypot(me.x-x,me.z-z)<15){md=p.distanceTo(cam.position);m=k}}if(m){if(m==='gate'&&cerca()==='gate')abre('gate');else va(m);return}
 if(q){dedo={x:e.clientX,y:e.clientY,t};me.meta=q;me.ruta=[];me.abre=null;marca(q)}});
addEventListener('pointermove',e=>{if(dedo&&(e.buttons||tactil)){dedo.x=e.clientX;dedo.y=e.clientY}});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>dedo=null);
let anillo;function marca(q){if(!anillo){anillo=new T.Mesh(new T.RingGeometry(.2,.28,28),new T.MeshBasicMaterial({color:0xffe0a0,transparent:true,depthWrite:false,side:T.DoubleSide}));anillo.rotation.x=PI/2;root.add(anillo)}anillo.position.set(q[0],W.alto(...q)+.04,q[1]);anillo.userData.t=t}
let ultB=-9;function bala(){if(t-ultB<.45)return;ultB=t;me.baa=.6;snd.toca('bee'+(1+R(3)),.5,.95+random()*.15);NPC.forEach((o,i)=>{setTimeout(()=>{o.salta=t;if(i<3)snd.toca('bee'+(1+i%3),.18,1.05+i*.12)},350+i*170)})}
// ---------- the dark wood ----------
const LB={on:0,x:0,z:0,g:0,fa:0,v:0,t:0};const oscuro=(x,z)=>x<-20.2||hypot(x,z)>27&&!(abs(x+1.5)<5&&z>0);
function pasoLobo(dt){
 const o=oscuro(me.x,me.z)&&!foco&&!me.pel;peligro=mix(peligro,o||LB.on?1:0,1-exp(-dt*1.6));if(o)LB.t+=dt;else if(!LB.on)LB.t=0;W.luna.abre(LB.on?1:sm(.3,.9,peligro));
 if(o&&!LB.on&&LB.t>.8){LB.on=1;LB.t=0;const a=atan2(me.x,me.z);LB.x=me.x+sin(a)*5;LB.z=me.z+7.5+cos(a)*2;LB.v=0;snd.toca('growl',.7,.8);grita('RUN',1300)}
 if(LB.on===1){LB.t+=dt;const dx=me.x-LB.x,dz=me.z-LB.z,d=hypot(dx,dz);LB.v=LB.t<1.1?0:min(4.7,2.6+(LB.t-1.1)*.45);LB.g=atan2(dx,dz);const p={x:LB.x+dx/d*LB.v*dt,z:LB.z+dz/d*LB.v*dt};W.empuja(p,.35);LB.x=p.x;LB.z=p.z;LB.fa+=LB.v*dt/2.4;if(!oscuro(me.x,me.z)&&d>1.3){LB.on=2;LB.t=0;snd.toca('howl',.4)}else if(d<1.05)atrapa()}
 else if(LB.on===2){LB.t+=dt;if(LB.t>4){LB.on=0;LB.t=0}}
 const v=LB.on>0;lobo.g.visible=v;luzLobo.k=v&&LB.on!==3?1:0;luzLobo.x=LB.x+sin(LB.g)*1.5;luzLobo.z=LB.z+cos(LB.g)*1.5-1;luzLobo.y=W.alto(LB.x,LB.z)+1.4;if(v){const y=W.alto(LB.x,LB.z),k=LB.on===2?sm(4,3,LB.t):1;lobo.g.position.set(LB.x,y,LB.z);lobo.g.rotation.y=LB.g;const L=Lo.L,q=LB.on===2?L.aullar(LB.t+.2):LB.v>.1?L.correr(LB.fa):L.zarpa(LB.t);Lo.ponL(lobo,q,t,dt);const c=cos(LB.g),s=sin(LB.g);lobo.g.updateMatrixWorld(true);[['I',0],['D',1]].forEach(([e,i])=>{const w=lobo[e].pu.getWorldPosition(V3());ojos[i].position.set(w.x+s*.22,w.y+.02,-w.z+c*.22);ojos[i].material.uniforms.a.value=.9*k;ojos[i].visible=LB.on===1})}else ojos.forEach(o=>o.visible=false)}
async function atrapa(){LB.on=3;pil=1;me.meta=null;me.ruta=[];snd.toca('boom',.7);snd.toca('growl',.9,1.1);const n=$('ne');n.style.opacity=1;n.classList.add('g');await espera(1500);LB.on=0;LB.t=0;me.x=-1.2;me.z=-3.6;me.g=180;me.pel=11;cp.set(-1.2,1.9,-8.4);ct.set(-1.2,1,-3.6);n.classList.remove('g');n.style.transition='opacity .9s';n.style.opacity=0;await espera(500);pil=0;n.style.transition='';snd.toca('no',.5);grita('The wolf got your wool',2200);setTimeout(()=>pista('Stay near the fire. It grows back.',5000),1800)}
// ---------- football ----------
let goles=0;function pasoBalon(dt){const b=bal,P_=W.POR,dx=b.x-me.x,dz=b.z-me.z,d=hypot(dx,dz);
 if(d<.62&&b.y<.8&&!foco&&!b.n){const v=me.v,a=v>.3?atan2(dx,dz)*.45+me.g*D*.55:atan2(dx,dz);let q=atan2(dx,dz),e=me.g*D-q;e=atan2(sin(e),cos(e));const w=v>.3?q+e*.55:q,s=3.2+v*2.1;b.vx=sin(w)*s;b.vz=cos(w)*s;b.vy=1+v*.75;b.x=me.x+dx/d*.64;b.z=me.z+dz/d*.64;snd.toca('kick',.5,.9+random()*.2)}
 b.vy-=11*dt;const x0=b.x;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<.23){b.y=.23;b.vy=b.vy<-1?-b.vy*.55:0;const f=exp(-dt*1.5);b.vx*=f;b.vz*=f}
 // the keeper
 const k=POR_,g=P_.w/2,me_=hypot(b.x-P_.x,b.z-P_.z)<9?cl(b.z+b.vz*.12,P_.z-g+.35,P_.z+g-.35):P_.z+sin(t*.8)*.9;const kv=cl((me_-k.z)*5,-1.85,1.85);k.z+=kv*dt;k.kv=mix(k.kv||0,kv,1-exp(-dt*9));k.fa=(k.fa||0)+abs(kv)*dt/1.62;
 if(!b.n&&hypot(b.x-k.x,b.z-k.z)<.55&&b.y<1.15&&b.vx>0){b.vx=-abs(b.vx)*.55-1.2;b.vz+=(random()-.5)*2.5;b.vy=1.5;snd.toca('kick',.45,.7);k.salta=t;if(!b.dicho||t-b.dicho>3){b.dicho=t;grita('Saved!',900)}}
 if(!b.n&&x0<P_.x&&b.x>=P_.x&&abs(b.z-P_.z)<g&&b.y<P_.h){b.n=1.9;goles++;marcador.re(goles);const m=max(goles,+(mem.get('ns-goles')||0));mem.set('ns-goles',m);snd.toca('win',.55);grita(goles%5?'GOAL!':`${goles} GOALS!`,1500);me.feliz=1.5;b.vx*=.25;b.vz*=.3;NPC.forEach((o,i)=>{if(o!==k)setTimeout(()=>o.salta=t,i*120)})}
 if(b.n){b.x=min(b.x,P_.x+1.05);b.n-=dt;if(b.n<=0){b.n=0;Object.assign(b,{x:9.4,y:2.4,z:-8.2,vx:0,vy:0,vz:0});snd.toca('pop',.4)}}
 else{const p={x:b.x,z:b.z};W.empuja(p,.2);if(p.toca){const nx=p.x-b.x,nz=p.z-b.z,l=hypot(nx,nz)||1,q=(b.vx*nx+b.vz*nz)/l;if(q<0){b.vx-=1.6*q*nx/l;b.vz-=1.6*q*nz/l}b.x=p.x;b.z=p.z}if(hypot(b.x-9.4,b.z+8.2)>17)Object.assign(b,{x:9.4,y:3,z:-8.2,vx:0,vy:0,vz:0})}
 const y=W.alto(b.x,b.z);b.g.position.set(b.x,b.y+y,b.z);const v=hypot(b.vx,b.vz);if(v>.05)b.q.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(V3(b.vz/v,0,-b.vx/v),v*dt/.23));b.s.position.set(b.x,y+.015,b.z);b.s.material.opacity=.42*cl(1-b.y*.35)}
// ---------- every frame ----------
let ant=0,hiSeg=-1,pasoS=0;
function paso(ms){
 const dt=min(.05,(ms-ant)/1000||.016);ant=ms;t+=dt;
 if(modo==='anda'&&t-tInicio>6&&dt>.027)lento++;else lento=max(0,lento-.4);if(lento>70&&cal>.55){cal*=.8;lento=0;mide()}
 const A=C.A,fu=modo==='intro'||modo==='prende'?0:min(1,.15+(t-tInicio)*1.4)+.55*exp(-max(0,t-tInicio-.35)*1.5)*sm(0,.35,t-tInicio);
 // my sheep
 let vx=0,vz=0;const iz=tec.arrowleft||tec.a,de=tec.arrowright||tec.d,ar=tec.arrowup||tec.w,ab=tec.arrowdown||tec.s;let vm=me.pel?2.6:3.9;
 if(modo==='anda'&&!foco&&!pil){if(iz||de||ar||ab){vx=(de?1:0)-(iz?1:0);vz=(ar?1:0)-(ab?1:0);me.meta=null;me.ruta=[];me.abre=null}else{if(dedo&&t-dedo.t>.22){const q=rayo({clientX:dedo.x,clientY:dedo.y});if(q)me.meta=q}let q=me.ruta[0]||me.meta;if(q){let d=hypot(q[0]-me.x,q[1]-me.z);const fin=me.ruta.length>1?.9:.16;if(d<fin){if(me.ruta.length)me.ruta.shift();else me.meta=null;q=null;if(!me.ruta.length&&me.abre){const k=me.abre;me.abre=null;abre(k)}}if(q){vx=q[0]-me.x;vz=q[1]-me.z;if(me.ruta.length)vm=5.2;else vm=min(vm,max(1.1,d*3.2))}}}}
 const l=hypot(vx,vz);let vo=l>1e-4?vm:0;me.v=mix(me.v,vo,1-exp(-dt*(vo?9:12)));if(l>1e-4){const a=atan2(vx,vz)/D;let d=((a-me.g+540)%360)-180;me.g+=d*(1-exp(-dt*12))}
 if(me.v>.02&&!foco){const gx=l>1e-4?vx/l:sin(me.g*D),gz=l>1e-4?vz/l:cos(me.g*D),p={x:me.x+gx*me.v*dt,z:me.z+gz*me.v*dt},x0=me.x,z0=me.z;W.empuja(p);if(p.toca&&l){const k=.5*dt*me.v;p.x+=gz*k;p.z-=gx*k}const r=hypot(p.x,p.z);if(r>40){p.x*=40/r;p.z*=40/r}me.x=p.x;me.z=p.z;const an=hypot(me.x-x0,me.z-z0);if(vo&&an<vo*dt*.25){me.atasco=(me.atasco||0)+dt;if(me.atasco>1.1){if(me.ruta.length){const u=me.ruta[me.ruta.length-1];me.x=u[0];me.z=u[1];me.ruta=[u]}else me.meta=null;me.atasco=0}}else me.atasco=0;pasoS+=an;if(pasoS>.72){pasoS=0;snd.toca('step'+(1+R(3)),.16,.9+random()*.25)}}
 me.fa+=me.v*dt/C.VEL.andar;me.fc+=me.v*dt/C.VEL.correr;me.pel=max(0,me.pel-dt);me.feliz=max(0,me.feliz-dt);me.baa=max(0,me.baa-dt);if(me.pel>0&&me.pel<.05)snd.toca('pop',.6);
 {let p=A.quieta(t);const v=me.v;if(v>.05){p=C.mezcla(p,A.andar(me.fa),cl(v/1));if(v>1.8)p=C.mezcla(p,A.correr(me.fc),sm(1.8,3.1,v))}
  let gg=me.g,y=W.alto(me.x,me.z),X=me.x,Z=me.z;
  if(foco==='cabin'){gg=180+14*sin(t*.5);if(me.feliz)p=A.celebrar(t);else if(me.bote&&t-me.bote<.3)p.ap=-.10*sin((t-me.bote)/.3*PI)}else if(foco==='cinema'&&me.sien){p=A.nube(t,.30);X=me.sien[0];Z=me.sien[1];gg=me.sien[2]}else if(foco==='board'){p.nx=-10;gg=48}else if(foco==='bus'){gg=52;p.nx=-8}else if(foco==='gate'){gg=0;p.nx=-12;if(me.toc&&t-me.toc<.3){p.bD.x=80;p.bD.c=50;p.bD.z=5;p.cx=5}}else if(me.feliz)p=A.celebrar(t);
  if(modo!=='anda'&&!foco)p=A.saludar(max(0,t-tInicio-1)%2.8);if(me.pel){const f=A.frio(t);if(v>.3){p.pel=1;p.boca='triste'}else p=f}if(me.baa){p.boca='risa';p.nx=-14}
  p.sinMoch=!!yo.tr;p.v=v/3.9;const os=hypot(me.x,me.z)>15&&!foco&&!me.pel&&me.z<24||peligro>.3&&!me.pel;p.sinFarol=os?0:1;if(os&&v<2.2){p.bD.x=30;p.bD.c=40}yo.g.position.set(X,y,Z);yo.g.rotation.y=gg*D;yo.poner(p,t,dt);if(yo.asp)yo.asp.rotation.y=t*9;luzYo.k=mix(luzYo.k,os?.95:0,1-exp(-dt*4));luzYo.x=X-cos(gg*D)*-.35+sin(gg*D)*.2;luzYo.z=Z-sin(gg*D)*.35+cos(gg*D)*.2;luzYo.y=y+.8}
 // the flock
 NPC.forEach((o,i)=>{const T_=t+i*2.7;let p;const s=t-(o.salta??-9);if(o===POR_){p=C.mezcla(A.quieta(T_),A.andar(o.fa),cl(abs(o.kv||0)));if(s<.6)p=A.celebrar(s);p.sinMoch=true;o.g.position.set(o.x,W.alto(o.x,o.z),o.z);o.g.rotation.y=-90*D+cl((o.kv||0)*.35,-.6,.6)*-1}
  else{p=i===0?A.nube(T_,.30):i===1?A.charlar(T_,.30):i===2?A.nube(T_+4,.30):A.charlar(T_,.30);if(s<.55)p.y+=.22*sin(s/.55*PI);if(s<.9){p.boca='risa';p.nx=-12}const d=hypot(me.x-o.g.position.x,me.z-o.g.position.z);if(d<3.4&&s>.9){let a=atan2(me.x-o.g.position.x,me.z-o.g.position.z)/D-W.ASI[i].g;a=((a+540)%360)-180;if(abs(a)<75)p.ny=mix(p.ny,a*.6,.8)}p.sinMoch=!!o.tr}
  p.sinFarol=1;o.poner(p,T_,dt);if(o.asp)o.asp.rotation.y=t*9});
 if(modo==='anda'){pasoLobo(dt);pasoBalon(dt)}else pasoBalon(0);
 // camera
 const vert=cam.aspect<1,pan=foco&&!$('pa').classList.contains('no');let P0,T0,F0;if(modo==='intro'||modo==='prende'||modo==='titulo'){const u=t-tInicio;P0=[.0+.6*sin(t*.12),1.25,vert?-9.6:-7.4];T0=[-.2,vert?1.9:2.15,0];F0=vert?58:44}
 else if(foco){const L=LUG[foco];P0=[...L.cp];T0=[...L.ct];F0=L.fv;if(vert){const k=L.barra?1.5:1.45;P0=P0.map((v,i)=>T0[i]+(v-T0[i])*(i===1?1:k));if(L.barra)F0=62;else F0*=1.08}}
 else{const d=(vert?9.6:7.9)+peligro*.8,u=me.v*.12;P0=[me.x*.985,W.alto(me.x,me.z)+3.35+(vert?.7:0),me.z-d];T0=[me.x+sin(me.g*D)*u*2,W.alto(me.x,me.z)+1.15,me.z+1.6+cos(me.g*D)*u];F0=vert?54:46}
 const kc=1-exp(-dt*(foco||modo!=='anda'?3.4:5.2));cp.lerp(V3(...P0),kc);ct.lerp(V3(...T0),kc);fov=mix(fov,F0,kc);cam.fov=fov;cam.position.set(cp.x,max(cp.y,W.alto(cp.x,cp.z)+.5),-cp.z);cam.lookAt(ct.x,ct.y,-ct.z);if(peligro>.05&&LB.on===1&&!calm)cam.rotateZ(sin(t*31)*.004*peligro);
 off=mix(off,pan?1:0,1-exp(-dt*6));const w=innerWidth,h=innerHeight;if(off>.01)w>760&&h>480?cam.setViewOffset(w,h,off*min(230,w*.19),0,w,h):vert?cam.setViewOffset(w,h,0,off*h*.24,w,h):cam.setViewOffset(w,h,off*w*.25,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();
 U.ve.value.set(me.x,W.alto(me.x,me.z)+.9,-me.z);
 // air, fire, lights
 const os=peligro;U.A.value.setRGB(.19,.24,.42).multiplyScalar((.25+.75*min(1,fu))*(1-.55*os));U.B.value.setRGB(.11,.11,.18).multiplyScalar((.25+.75*min(1,fu))*(1-.5*os));const ni=min(1,fu);U.Fo.value.set(.011*ni,.018*ni,.047*ni).multiplyScalar(1-.6*os);U.Fr.value.set(12-5*os,48-24*os);ren.setClearColor(new T.Color().setRGB(.012*ni*(1-.6*os),.02*ni*(1-.6*os),.05*ni*(1-.6*os),T.LinearSRGBColorSpace));
 W.fuego(t,fu);W.LCI.k=.65+.25*sin(t*7.3)*sin(t*3.1)*(video.paused?.2:1);W.rendija[0].material.uniforms.a.value=.35*W.LPU[2].k+.05*sin(t*1.3);for(const q of[W.LPU[0],W.LPU[1]])q.k=.9+.08*sin(t*12+q.x*9);W.reparte(foco?ct.x:me.x,foco?ct.z-(foco==='gate'?3:0):me.z);W.mundo.userData.bichos(t);
 if(anillo){const q=t-anillo.userData.t;anillo.visible=q<.7;anillo.scale.setScalar(1+q*1.3);anillo.material.opacity=max(0,.9-q*1.4)}
 const s=floor(Date.now()/1000);if(s!==hiSeg){hiSeg=s;reloj.re(queda());snd.bucle('fire',foco==='cinema'?.08:.42*cl(1.15-hypot(me.x,me.z)/16));if(foco!=='cinema')snd.bucle('music',.26*(1-.85*peligro));if(modo==='anda')mem.set('ns-visto',1)}
 const k=modo==='anda'&&!foco&&!me.ruta.length&&!LB.on?cerca():null;if(k!==$('pr').dataset.k){$('pr').dataset.k=k||'';$('pr').hidden=!k;if(k){$('pr').innerHTML=LUG[k].b+'<kbd>E</kbd>';$('ti').style.opacity=0}}if(!k&&$('pr').dataset.k==='')$('pr').hidden=true;
 if(!NS.mudo)ren.render(S,cam)}
let off=0;
window.NS={mudo:0,me,get bal(){return bal},va,abre,cierra,get e(){return{modo,foco,LB,peligro,goles,cal,tri:ren.info.render.triangles,cam:cam.position.toArray(),l:ren.info.render.calls}},paso:(n,d=33)=>{for(let i=0;i<n;i++)paso(ant+d)},para:()=>ren.setAnimationLoop(null)};
