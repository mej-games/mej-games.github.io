// The camp: ground, trees, campfire, cinema, bus, cabin, notice board, football pitch and an old gate.
// Coordinates: x to the right, z away from the camera. Everything hangs from `root`, which is mirrored in z.
import {T,M,U,mat,matArbol,matSuelo,S,root,setL,G,P,brillo,D,sm,mix,cl} from './motor.js';
const {sin,cos,PI,min,max,abs,hypot,floor,random}=Math;
export const SITIO={fire:{x:0,z:-4.1,g:180},cinema:{x:-11.4,z:6.6,g:-12},bus:{x:9.5,z:1.6,g:40},cabin:{x:9.6,z:12.2,g:180},board:{x:-13.4,z:-8.4,g:-8},goal:{x:7.0,z:-8.2,g:90},gate:{x:-1.5,z:26.3,g:0}};
const CAM=[[[0,0],[-6,3.5],[-11,6.5]],[[0,0],[5,.6],[10,1.8],[17,2.6]],[[2.5,2],[7,8],[9.6,12]],[[0,0],[-5,-4.4],[-13.4,-8]],[[0,0],[4,-5],[7,-8]],[[0,0],[1.2,9],[-2.4,17],[-1.5,26]],[[-7.5,-5.3],[-13,-2.6],[-20,1],[-27,2]]];
let sem=7;const ra=()=>{sem=(sem*16807)%2147483647;return sem/2147483647};
const ds=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=cl(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
export const senda=(x,z)=>{let d=99;for(const c of CAM)for(let i=1;i<c.length;i++)d=min(d,ds(x,z,c[i-1],c[i]));return d};
const claro=[[0,0,4.6],[0,-8.6,3.6],[-11.6,9.5,5.2],[13.6,6.5,7],[9.6,14.6,6.2],[-13.9,-7.2,3.6],[-13.4,-12,3.4],[-11.6,3.4,4.2],[-11,-1.5,3.4],[9.6,9.4,3.4],[9.6,-1.6,4],[10.5,-13.6,4],[10.6,-8.2,5.6],[-1.5,26,4.4]];
const enClaro=(x,z,m=0)=>claro.some(c=>hypot(x-c[0],z-c[1])<c[2]+m);
const ola=(x,z)=>sin(x*.31+1.3)*cos(z*.27)*.5+sin(x*.13-z*.17)*.5;
export const alto=(x,z)=>{const r=hypot(x,z),l=sm(1.5,5,senda(x,z));let k=l;for(const c of claro)k*=sm(c[2]-1.5,c[2]+2.5,hypot(x-c[0],z-c[1]));return ola(x,z)*.42*k+sm(30,52,r)*5*k};
export const mundo=G(root);
// ---------- ground ----------
const tl=new T.TextureLoader(),tx=n=>{const t=tl.load(n);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
{const N=190,R=62,p=[],n=[],c=[],ix=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=(i/N*2-1)*R,z=(j/N*2-1)*R,e=.35;p.push(x,alto(x,z),z);const v=new T.Vector3(alto(x-e,z)-alto(x+e,z),2*e,alto(x,z-e)-alto(x,z+e)).normalize();n.push(v.x,v.y,v.z);
  let q=1-sm(.55,1.5,senda(x,z)+.35*ola(x*4,z*4));q=max(q,1-sm(2.6,4.2,hypot(x,z)),.9*(1-sm(2,3.4,hypot(x-9.6,z-12))),.8*(1-sm(1.4,2.6,hypot(x+13.6,z+8))),.9*(1-sm(2.6,4,hypot(x-13.8,(z-4.2)*2))));const lejos=sm(18,34,hypot(x,z));c.push(q*255,130+90*ola(x*2.3,z*2.1),lejos*120,0);
  if(i<N&&j<N){const a=j*(N+1)+i;ix.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(c),4,true));g.setIndex(ix);const m=new T.Mesh(g,matSuelo(tx('img/hierba.jpg'),tx('img/tierra.jpg')));m.material.side=T.DoubleSide;mundo.add(m)}
// ---------- sky ----------
{const n=500,p=[];for(let i=0;i<n;i++){const a=i*2.39996,h=.06+.92*((i*.618)%1),r=150;p.push(cos(a)*r*Math.sqrt(1-h*h),h*r,sin(a)*r*Math.sqrt(1-h*h))}
 // twelve of them are not where they should be
 for(const[x,y]of[[0,0],[0,3],[0,6],[0,9],[0,12],[0,15],[0,18],[-3.6,5],[3.6,5],[-1.8,5],[1.8,5],[0,-1.6]])p.push(-40+x*.95+y*.35,38+y*.95-x*.35,130);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));mundo.add(new T.Points(g,new T.PointsMaterial({color:0xc8d6ff,size:2,sizeAttenuation:false,transparent:true,opacity:.85,depthWrite:false,fog:false})))}
export const luna=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(22,22),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false}));m.position.set(34,60,-112);S.add(m);brillo(S,34,60,-112.5,64,0x6d86d8,.28);
 let ant=-1;return{abre(k){k=Math.round(k*12)/12;if(k===ant)return;ant=k;x.clearRect(0,0,256,256);const g=x.createRadialGradient(100,90,20,128,128,124);g.addColorStop(0,'#fff8e2');g.addColorStop(1,'#cfcab8');x.fillStyle=g;x.beginPath();x.arc(128,128,122,0,7);x.fill();x.fillStyle='#b9b3a066';for(const[a,b,r]of[[70,60,20],[185,70,14],[60,180,16],[190,190,24],[128,40,9],[130,215,12],[215,130,10]]){x.beginPath();x.arc(a,b,r,0,7);x.fill()}
  if(k>0)for(const s of[-1,1]){x.save();x.translate(128+s*46,132);x.rotate(s*.16);x.fillStyle='#ffc21a';x.beginPath();x.ellipse(0,0,34,18*k,0,0,7);x.fill();x.fillStyle='#160a04';x.beginPath();x.ellipse(0,0,6,16*k,0,0,7);x.fill();x.restore()}t.needsUpdate=true}}})();luna.abre(0);
// ---------- instanced plants ----------
export const choques=[];const choca=(x,z,r)=>choques.push([x,z,r]);
function planta(n,l,arbol,em){if(!l.length)return;const m=new T.InstancedMesh(M(n),em?mat(0xffffff,1):arbol?matArbol():mat(),l.length),o=new T.Object3D();l.forEach(([x,z,s,g],i)=>{o.position.set(x,alto(x,z)-.03,z);o.rotation.set(0,g,0);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.computeBoundingSphere();mundo.add(m);return m}
const movil=matchMedia('(max-width:760px),(pointer:coarse)').matches;
{const L={},arb=[];const pon=(n,x,z,s,r)=>{(L[n]??=[]).push([x,z,s,ra()*6.28]);if(r){arb.push([x,z]);choca(x,z,r)}};
 const TI=[['gigante1',.62,.8],['gigante2',.62,.8],['gigante3',.62,.75],['pinomedio1',.8,.5],['pinomedio2',.8,.5],['pinochico',1,.35],['abedul1',.9,.4],['abedul2',.9,.4],['roble1',.55,.7],['roble2',.5,.7]];
 for(let i=0;i<2600&&arb.length<(movil?170:250);i++){const a=ra()*6.28,r=9+Math.sqrt(ra())*42,x=cos(a)*r,z=sin(a)*r;if(senda(x,z)<2.3||enClaro(x,z,.8)||z<-13&&abs(x)<8&&z>-20)continue;const cerca=r<24,t=TI[floor(ra()*(cerca?TI.length:6))];if(arb.some(b=>hypot(b[0]-x,b[1]-z)<(cerca?3:2.3)))continue;pon(t[0],x,z,t[1]*(.8+ra()*.45),t[2])}
 for(const[x,z]of[[-5.4,24.6],[-6.6,27],[2.6,25],[3.8,27.4],[-4.2,29.5],[1.4,29.6]])pon('gigante2',x,z,.75,.9);
 pon('arbolviejo',-24,6.5,.72,1);pon('arbolviejo',-25.5,-4,.8,1);pon('seco1',-20.5,4.6,.8,.4);pon('seco1',-21,-3.2,.9,.4);
 for(let i=0;i<70;i++){const a=ra()*6.28,r=5+ra()*26,x=cos(a)*r,z=sin(a)*r;if(senda(x,z)<1.7||enClaro(x,z))continue;pon(['mata1','mata2','helecho','piedra1','piedra2','mata1'][i%6],x,z,.6+ra()*.6)}
 for(let i=0;i<34;i++){const a=ra()*6.28,r=8+ra()*24,x=cos(a)*r,z=sin(a)*r;if(senda(x,z)<1.3||enClaro(x,z,-1))continue;pon('setasluz',x,z,.7+ra()*.5)}L.setasluz_luz=L.setasluz;
 for(let i=0;i<(movil?620:1500);i++){const a=ra()*6.28,r=3.6+Math.sqrt(ra())*27,x=cos(a)*r,z=sin(a)*r;if(senda(x,z)<1.15||hypot(x-9.6,z-12)<2.8||hypot(x+13.6,z+8)<1.9)continue;pon(['cesped1','cesped2','cesped3'][i%3],x,z,.7+ra()*.5)}
 for(let i=0;i<90;i++){const a=ra()*6.28,r=5+ra()*18,x=cos(a)*r,z=sin(a)*r;if(senda(x,z)>1.2)pon('flor',x,z,.8+ra()*.5)}
 for(const n in L)planta(n,L[n],/gigante|pino|abedul|roble|arbolv|seco/.test(n),n.endsWith('_luz'))}
// ---------- small builder: boxes and cylinders with one colour ----------
const hx=c=>[c>>16&255,c>>8&255,c&255];
export function obra(){const p=[],n=[],c=[],ix=[];const mete=(g,co,m)=>{g.applyMatrix4(m);const o=p.length/3,a=g.attributes;for(let i=0;i<a.position.count;i++){p.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));n.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));c.push(co[0],co[1],co[2],255)}for(const i of g.index.array)ix.push(i+o)};
 const mx=(x,y,z,rx,ry,rz)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx*D,ry*D,rz*D)),new T.Vector3(1,1,1));
 const q={caja(x,y,z,w,h,d,co,rx=0,ry=0,rz=0,v=.12){const k=1-v/2+ra()*v;mete(new T.BoxGeometry(w,h,d),hx(co).map(e=>min(255,e*k)),mx(x,y,z,rx,ry,rz));return q},tubo(x,y,z,r,h,co,rx=0,ry=0,rz=0,l=8){mete(new T.CylinderGeometry(r*.94,r,h,l),hx(co),mx(x,y,z,rx,ry,rz));return q},
 bola(x,y,z,r,co,sy=1,sz=1){const g=new T.IcosahedronGeometry(r,1);const gi=new T.BufferGeometry();gi.setAttribute('position',g.attributes.position);gi.setAttribute('normal',g.attributes.normal);gi.setIndex([...Array(g.attributes.position.count).keys()]);gi.scale(1,sy,sz);mete(gi,hx(co).map(e=>min(255,e*(.85+ra()*.3))),mx(x,y,z,0,sz<1?0:ra()*360,0));return q},
 fin(g){const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setAttribute('normal',new T.Float32BufferAttribute(n,3));e.setAttribute('color',new T.BufferAttribute(new Uint8Array(c),4,true));e.setIndex(ix);const m=new T.Mesh(e,matArbol());m.material.side=T.DoubleSide;g.add(m);return m}};return q}
// a flat picture that looks towards angle f (180 = towards the camera)
export function lamina(w,h,x,y,z,f,pinta,px=256){const c=document.createElement('canvas');c.width=px*w;c.height=px*h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,color:0xd8d0c4}));m.position.set(x,y,-z);m.rotation.y=PI-f*D;S.add(m);const re=(...a)=>{pinta(c.getContext('2d'),c.width,c.height,...a);t.needsUpdate=true};return{m,re}}
// ---------- lights: the 8 that matter most right now go to the shader ----------
export const LU=[];export const luz=(x,y,z,r,c,k=1)=>{const l={x,y,z,r,c,k};LU.push(l);return l};
export function reparte(x,z){LU.forEach(l=>l.d=l.k<=.01?99:l.fija?-1:hypot(l.x-x,l.z-z)-l.r*.7);const o=[...LU].sort((a,b)=>a.d-b.d);for(let i=0;i<8;i++){const l=o[i];if(!l||l.d>40)setL(i,0,-99,0,.1,[0,0,0]);else setL(i,l.x,l.y,l.z,l.r,l.c,l.k)}}
// ---------- campfire ----------
export const hog=G(mundo,0,-.075,0);P('hoguera2',hog,{s:.74});choca(0,0,1.25);
const VF='varying vec2 u;void main(){u=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);float s=length(modelMatrix[1].xyz),q=length(modelMatrix[0].xyz);vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;p.xyz+=vec3(1.,0.,0.)*position.x*q+up*(position.y+.5)*s;gl_Position=projectionMatrix*p;}';
const llamas=[];for(const[x,z,w,h,s]of[[0,.16,1.75,2.0,0],[-.18,-.05,1.15,1.5,3.7],[.22,-.12,1.05,1.3,8.1]]){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{t:{value:0},s:{value:s}},vertexShader:VF,fragmentShader:`varying vec2 u;uniform float t,s;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return no(p)*.6+no(p*2.1+7.)*.28+no(p*4.3+3.)*.12;}
vec3 cf(float d){vec3 c=vec3(.55,.05,.02);c=mix(c,vec3(.93,.20,.04),smoothstep(.02,.10,d));c=mix(c,vec3(1.,.47,.07),smoothstep(.14,.20,d));c=mix(c,vec3(1.,.76,.20),smoothstep(.32,.38,d));return mix(c,vec3(1.,.95,.66),smoothstep(.54,.62,d));}
void main(){vec2 p=vec2(u.x*2.-1.,u.y);float n=fb(vec2(p.x*2.2+s,p.y*2.4-t*2.1+s)),m=no(vec2(p.x*3.+s,p.y*1.3-t*1.4));p.x+=(n-.5)*.75*p.y+(m-.5)*.25*p.y;float an=.62*pow(max(0.,1.-p.y),.72)*(.35+min(1.,p.y*5.)*.65);float d=(an-abs(p.x))/.62-(n-.42)*.95*smoothstep(.0,.9,p.y)-p.y*.16;float a=smoothstep(.0,.035,d);gl_FragColor=vec4(cf(d*1.15),a*smoothstep(0.,.05,u.y));}`}));m.position.set(x,.12,z);m.renderOrder=5;m.frustumCulled=false;hog.add(m);m.userData={w,h};llamas.push(m)}
const resp=brillo(hog,0,1,0,7,0xff7a26,.34),NC=80,cp=new Float32Array(NC*3),cg=new T.BufferGeometry();cg.setAttribute('position',new T.BufferAttribute(cp,3));const chis=new T.Points(cg,new T.PointsMaterial({color:0xffb04a,size:3,sizeAttenuation:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));chis.frustumCulled=false;hog.add(chis);
export const LF=luz(0,1.35,0,12,[2.35,1.2,.48]);LF.fija=1;
export function fuego(t,f){const p=.94+.05*sin(t*11)+.04*sin(t*23.7);llamas.forEach((m,i)=>{m.visible=f>.02;m.material.uniforms.t.value=t*(1+.12*i);m.scale.set(m.userData.w*(.2+.85*min(1,f)),m.userData.h*f*(1+.04*sin(t*7+i)),1)});resp.material.uniforms.a.value=(.34+.02*sin(t*13))*min(1.4,f);resp.scale.setScalar(5+3*f);LF.k=p*f;LF.r=7+5.5*min(1.3,f);
 for(let i=0;i<NC;i++){const v=.30+.25*((i*.37)%1),q=(t*v+i*.618)%1,a=i*2.4+t*.6;cp[i*3]=cos(a)*(.12+.5*q)+.2*sin(t*2+i);cp[i*3+1]=.5+q*(2.4+1.6*f);cp[i*3+2]=sin(a)*(.12+.5*q)}cg.attributes.position.needsUpdate=true;chis.material.opacity=min(.9,f)*(1-0)}
// log seats: north half of the ring, open towards the camera
export const ASI=[[-58,2.75],[-16,2.9],[26,2.85],[66,2.75]].map(([a,r])=>({x:sin(a*D)*r,z:cos(a*D)*r,g:a+180}));
ASI.forEach((a,i)=>{P('banco'+(i%3+1),mundo,{p:[a.x*1.06,-.03,a.z*1.06],r:[0,a.g+180,0],s:.82});choca(a.x,a.z,.75)});
{const q=sin(-96*D)*2.8,z=cos(-96*D)*2.8;P('tocon2',mundo,{p:[q,0,z]});P('radio',mundo,{p:[q-.1,.44,z],r:[0,150,0],s:.8});P('radio_luz',mundo,{p:[q-.1,.44,z],r:[0,150,0],s:.8,em:1});choca(q,z,.6)}
// ---------- open air cinema ----------
export const CINE={x:-12.6,z:12.2,f:168,w:7.2,h:4.05,y:3.05};
{const g=G(mundo,CINE.x,0,CINE.z,CINE.f),o=obra(),w=CINE.w/2+.28;for(const s of[-1,1]){o.tubo(s*w,2.7,-.1,.17,5.9,0x6b4528,0,0,s*1.5);o.tubo(s*(w-.1),1.2,-1.1,.09,3.3,0x5a3820,-42)}
 o.tubo(0,CINE.y+CINE.h/2+.25,-.1,.13,w*2+.7,0x7a5030,0,0,90).tubo(0,CINE.y-CINE.h/2-.22,-.1,.11,w*2+.4,0x7a5030,0,0,90);for(let i=0;i<9;i++)for(const s of[-1,1]){o.tubo(-w+.5+i*(w*2-1)/8,CINE.y+s*(CINE.h/2+.1),-.02,.02,.3,0xe8dcc0,0,0,i%2?14:-14)}o.fin(g);
 const c=cos(CINE.f*D),sn=sin(CINE.f*D);for(let i=-4;i<=4;i++)choca(CINE.x+c*i*.95,CINE.z-sn*i*.95,.45);
 for(const[x,z,r]of[[-13.4,7.6,-6],[-9.9,7.9,-20],[-14.6,5.2,-4],[-8.6,5.6,-24]]){P('banco1',mundo,{p:[x,-.03,z],r:[0,r+180,0],s:.8});choca(x,z,.62)}
 P('calabaza',mundo,{p:[-7.4,0,8.8],r:[0,160,0]})}
export const LCI=luz(-11.9,3,9.6,9,[.55,.75,1.25],.9);
// ---------- the bus ----------
{const g=G(mundo,14.4,0,6.6,0);P('autobus',g).material=matArbol();P('autobus_luz',g).material=matArbol(1);for(let i=0;i<7;i++)choca(10.6+i*1.28,6.45,1.65);
 const o=obra(),x=9.6,z=4.1,m=G(mundo,x,0,z,0);o.tubo(-1.05,1.05,0,.08,2.5,0x6b4528).tubo(1.05,1.05,0,.08,2.5,0x6b4528);for(let i=0;i<4;i++)o.caja(0,1.12+i*.3,-.03,2.7,.29,.09,0x9a6a3c);o.caja(0,2.5,0,3,.12,.5,0x5b3420,-14);o.fin(m);choca(x,z,.9);choca(x+.8,z,.6);choca(x-.8,z,.6);}
export const LBU=[luz(9.6,2.7,2.7,5,[1.5,1.05,.6],.9),luz(18.6,1.7,5.2,6,[1.7,1.35,.8],.9),luz(13,2.6,4.2,6,[1.1,.85,.5],.55)];
// ---------- cabin with a dressing corner outside ----------
{const g=G(mundo,9.8,.1,17.6,0);for(const k of['cab2','cab2_f','cab2_i','cab2_d','cab2_t'])P(k,g);const t=P('cab2_techo',g);t.material=matArbol();
 for(let i=0;i<5;i++)choca(7+i*1.4,17,1.9);const o=obra();for(let i=0;i<9;i++)o.caja(9.6,.03,10.6+i*.36,4.8,.09,.33,0x8f5f38);o.fin(mundo);
 P('espejo',mundo,{p:[7.55,.08,13.1],r:[0,-30,0],s:.86});P('espejo_luz',mundo,{p:[7.55,.08,13.1],r:[0,-30,0],s:.86,em:.8});P('espejo_cristal',mundo,{p:[7.55,.08,13.1],r:[0,-30,0],s:.86,t:0x7fa6bd,em:.35}).material.side=T.DoubleSide;P('perchero',mundo,{p:[11.7,.08,13.2],r:[0,196,0],s:.86});choca(7.55,13.1,.75);choca(11.7,13.2,.9);
}
export const LCA=[luz(9.6,2.8,10.0,6.5,[1.6,1.1,.62],.95),luz(7.4,2.2,12.4,3.4,[1.3,1.1,.8],.8),luz(9.8,2.1,15,5,[1.7,1,.42],.8)];
// ---------- notice board ----------
export const TAB={x:-13.9,z:-6.3,f:188};
{const g=G(mundo,TAB.x,0,TAB.z,TAB.f),o=obra();for(const s of[-1,1])o.tubo(s*1.85,1.35,0,.11,3.1,0x6b4528,0,0,s*1.2);for(let i=0;i<6;i++)o.caja(0,.92+i*.34,.03,3.8,.33,.08,0xa87440);o.caja(-1.02,2.98,.05,2.3,.1,.75,0x5b3420,0,0,9).caja(1.02,2.98,.05,2.3,.1,.75,0x5b3420,0,0,-9);o.fin(g);choca(-15.2,-6.2,.6);choca(-13.9,-6.3,.7);choca(-12.6,-6.5,.6)}
export const LTA=luz(-13.7,3.1,-8.1,5.5,[1.6,1.12,.6],.95);
// ---------- football pitch ----------
export const POR={x:14.2,z:-8.2,w:3.4,h:2.0};
{const g=G(mundo,POR.x,0,POR.z,0),o=obra(),w=POR.w/2;for(const s of[-1,1]){o.tubo(0,1,s*w,.075,2.05,0xf0e6d0).tubo(.75,.9,s*w,.04,2.4,0xd8cbb0,0,0,37)}o.tubo(0,2.02,0,.075,POR.w+.15,0xf0e6d0,90).tubo(1.5,.05,0,.05,POR.w,0xd8cbb0,90);
 for(let i=0;i<=12;i++){const z=-w+i*POR.w/12;o.tubo(.75,1.02,z,.008,2.5,0xc9c9c9,0,0,37,4)}for(let i=1;i<9;i++){const k=i/9;o.tubo(1.5*k,2.02*(1-k),0,.008,POR.w,0xc9c9c9,90,0,0,4)}o.tubo(-.05,1.2,2.8,.07,2.7,0x6b4528).tubo(1.25,1.2,2.45,.07,2.7,0x6b4528).caja(.6,2.55,2.63,1.76,.74,.07,0x7a4a2b,0,16);o.fin(g);
 const l=obra();for(let i=0;i<10;i++){const a=i/9;l.caja(9.6,.012,-11.2+a*6,.09,.012,.45,0xd8d2c2)}for(let i=0;i<9;i++){l.caja(10+i*.5,.012,-11.4,.36,.012,.08,0xd8d2c2);l.caja(10+i*.5,.012,-5,.36,.012,.08,0xd8d2c2)}l.fin(mundo);
 for(const[x,z]of[[8.2,-12.4],[12.2,-12.6]]){P('banco2',mundo,{p:[x,0,z],r:[0,0,0],s:.8});choca(x,z,.6)}}
export const LPO=[luz(12.6,3.6,-10.6,8,[1.35,1.2,.95],.85),luz(9,3,-7,6,[.9,.75,.55],.7)];
// ---------- the old gate ----------
export const PUE={x:-1.5,z:28.2};export let rendija,ojosP;
{const g=G(mundo,PUE.x,0,PUE.z,0),o=obra(),V=()=>[0x596066,0x666c6c,0x4e565e,0x707468,0x5c6452][floor(ra()*5)],W=1.75,H=2.7;
 for(const s of[-1,1]){for(let f=0;f<15;f++){const n=f%2?2:3;for(let i=0;i<n;i++)o.caja(s*(W+.55)+(i-(n-1)/2)*(1.5/n),.2+f*.4,-.1+ra()*.08,1.46/n,.375,1.5,V(),0,(ra()-.5)*3,0,.2)}
  for(let i=0;i<3;i++)o.caja(s*(W+.55)+(i-1)*.62,6.5,-.1,.38,.55,1.6,V());
  for(let f=0;f<9;f++)for(let i=0;i<4;i++)o.caja(s*(W+1.75+i*.98+(f%2)*.4),.2+f*.4,.1,.95,.375,1.0,V(),0,(ra()-.5)*4,(ra()-.5)*3,.2)}
 for(let i=0;i<=12;i++){const a=PI*i/12;o.caja(cos(a)*(W+.18),H+sin(a)*(W+.18),-.25,.5,.62,1.1,V(),0,0,a/D-90,.2)}
 for(let f=0;f<5;f++)for(let i=-3;i<=3;i++){const x=i*.62+(f%2)*.3,y=H+.4+f*.4;if(hypot(x,max(0,y-H))>W+.3&&abs(x)<W+.4)o.caja(x,y+.1,0,.6,.385,.9,V(),0,0,0,.2)}for(let i=-2;i<=2;i++)o.caja(i*.72,H+2.55,-.05,.42,.5,1.1,V());o.caja(0,H+2.2,-.05,4,.2,1.15,0x5a6268);
 // two heavy wooden doors, iron bands and rings
 for(let i=0;i<10;i++){const x=-W+.18+i*(W*2-.36)/9,h=H+Math.sqrt(max(0,W*W-x*x));o.caja(x,h/2,.18,.345,h,.16,i%3?0x4a3524:0x3f2c1e,0,0,0,.25)}
 for(const y of[.7,1.9,3.1])for(const s of[-1,1]){o.caja(s*.88,y,.07,1.6,.17,.07,0x2b2f36);for(let i=0;i<4;i++)o.bola(s*(.25+i*.42),y,.02,.05,0x4a4f58)}
 for(const s of[-1,1])o.tubo(s*.3,1.5,-.02,.15,.05,0x3a3f47,90,0,0,12);o.caja(0,1.42,-.02,1.0,.2,.1,0x33383f);o.caja(0,1.3,-.08,.34,.42,.12,0x6b5a30);
 // moss and ivy, the older the stone the greener
 const MU=[0x355a26,0x40682b,0x2c4b23,0x4c7431];for(let q=0;q<44;q++){const s=ra()<.5?-1:1,al=ra()<.55,x0=s*(W+.1+ra()*(al?4.6:1)),y0=al?ra()**1.6*3.6:ra()*6.4,n=5+floor(ra()*9);for(let i=0;i<n;i++){const y=max(.05,y0-ra()*.75);o.bola(x0+(ra()-.5)*.8,y,al&&abs(x0)>W+1.4?-.4:-.84,.09+ra()*.2,MU[(q+i)%4],.8,.28)}}
 for(let i=0;i<80;i++)o.bola((ra()<.5?-1:1)*(W+1.3+ra()*3.9),3.78+ra()*.05,ra()*.7-.3,.1+ra()*.2,MU[i%4],.45);
 for(let i=0;i<120;i++){const x=(ra()*2-1)*(W-.1),q=ra();o.bola(x,q*q*(.8+1.2*abs(x)),.08,.06+ra()*.15,MU[i%4],.8,.3)}
 for(let i=0;i<17;i++){let x=(ra()*2-1)*(W+.9),y=H+Math.sqrt(max(0,W*W-min(W*W,x*x)))+.35+ra()*.5;const l=5+floor(ra()*14);for(let k=0;k<l;k++){x+=(ra()-.5)*.11;y-=.15;o.bola(x,y,-.86+(abs(x)<W&&y<H+1?.7:0)+ra()*.06,.045+ra()*.055,MU[(i+k)%4],.8)}}
 for(let i=0;i<46;i++)o.bola((ra()*2-1)*6,.03,-1-ra()*1.1,.08+ra()*.16,MU[i%4],.5);
 for(const s of[-1,1]){o.tubo(s*(W+.55),2.55,-1.05,.05,.7,0x3a2a1c,-18);o.tubo(s*(W+.55),2.86,-1.17,.1,.16,0x2b2f36,-18)}o.fin(g);
 for(let i=-6;i<=6;i++)choca(PUE.x+i*.95,PUE.z,.95);
 rendija=[brillo(g,0,.08,-.1,2.6,0x6fb8ff,.5),brillo(g,0,1.3,-.2,.35,0x8fd0ff,.7)];
 for(const s of[-1,1])for(let i=0;i<2;i++){const m=llamas[i].clone();m.material=llamas[i].material;g.add(m);m.position.set(s*(W+.55),2.88,-1.2);m.scale.set(.42-.1*i,.62-.14*i,1);m.userData={fijo:1}}}
export const LPU=[luz(PUE.x-2.3,3.1,PUE.z-1.8,7,[1.9,.95,.35],.95),luz(PUE.x+2.3,3.1,PUE.z-1.8,7,[1.9,.95,.35],.95),luz(PUE.x,.25,PUE.z-.7,3,[.35,.8,1.6],.8)];
// ---------- lanterns along the paths, and the sign of the dark wood ----------
for(const[x,z,g]of[[-5.2,1.5,30],[4.4,2.2,190],[4.6,8.2,20],[-4.6,-4.6,10],[4.9,-3.6,200],[-1.6,13.4,0],[1.6,19.6,0]]){const y=alto(x,z);P('poste',mundo,{p:[x,y,z],r:[0,g,0]});P('poste_luz',mundo,{p:[x,y,z],r:[0,g,0],em:1});const a=g*D;luz(x+cos(a)*.55,y+2.0,z-sin(a)*.55,5,[1.5,.98,.5],.8);choca(x,z,.25)}
P('senal_bosque',mundo,{p:[-15.4,alto(-15.4,-1.2),-1.2],r:[0,180,0]});P('senal_bosque_luz',mundo,{p:[-15.4,alto(-15.4,-1.2),-1.2],r:[0,180,0],em:1});luz(-15.7,2,-2.1,4,[1.4,.9,.45],.7);choca(-15.4,-1.2,.3);
P('carpa1',mundo,{p:[-5.6,0,-9.8],r:[0,28,0],s:1.1});choca(-5.6,-9.8,1.9);luz(-5.2,1.2,-10.5,4,[1.7,1.0,.45],.7);P('pilalena',mundo,{p:[3.9,0,4.6],r:[0,-30,0],s:.8});choca(3.9,4.6,.8);
// fireflies
{const n=60,g=new T.BufferGeometry(),b=[];for(let i=0;i<n;i++){const a=ra()*6.28,r=6+ra()*20;b.push([cos(a)*r,.5+ra()*1.6,sin(a)*r,ra()*6.28])}const p=new Float32Array(n*3);g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({color:0xd8ff7a,size:.075,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.frustumCulled=false;mundo.add(m);mundo.userData.bichos=t=>{b.forEach((q,i)=>{p[i*3]=q[0]+sin(t*.4+q[3])*1.4;p[i*3+1]=q[1]+sin(t*.9+q[3]*2)*.35;p[i*3+2]=q[2]+cos(t*.33+q[3])*1.4});g.attributes.position.needsUpdate=true;m.material.opacity=.7+.3*sin(t*2)}}
// push a walking body out of trees, benches and walls
export function empuja(p,r=.32){for(const c of choques){const dx=p.x-c[0],dz=p.z-c[1],m=c[2]+r,q=dx*dx+dz*dz;if(q<m*m&&q>1e-6){const d=Math.sqrt(q);p.x=c[0]+dx/d*m;p.z=c[1]+dz/d*m;p.toca=1}}}
