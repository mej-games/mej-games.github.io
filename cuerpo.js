// EL CUERPO NUEVO: huesos de verdad (cadera, pecho, hombros, codos, muñecas, caderas, rodillas y tobillos).
// Las posturas dicen dónde van las manos, los pies y la barriga, y los huesos se doblan solos.
import * as T from 'three';
import {INDICE,mallas,M,hayL,mat,G,P as P_,D,sin,cos,abs,max,min,PI,cl,sm,mix} from './motor.js';
export const A1=.175,A2=.165,L1=.225,L2=.205,PEL=.535,TOB=.095,EX=.93,EY=.95,EZ=.88,CIN=.20;   // CIN = cintura: ahí se dobla el pecho
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q4=()=>new T.Quaternion(),eu=(x,y,z)=>new T.Euler(x*D,y*D,z*D,'YXZ');
// ---------- mallas con huesos ----------
const VS=`attribute vec4 color;varying vec3 w,n,c;varying float q;
#include <skinning_pars_vertex>
void main(){
#include <skinbase_vertex>
mat4 s=bindMatrixInverse*(skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW)*bindMatrix;
vec4 p=modelMatrix*s*vec4(position,1.);n=normalize(mat3(modelMatrix)*mat3(s)*normal);w=p.xyz;q=color.a;c=pow(color.rgb,vec3(2.2));gl_Position=projectionMatrix*viewMatrix*p;}`;
const cache={};
export function geo(n,tipo){const k=n+tipo;if(cache[k])return cache[k];const g=M(n).clone(),p=g.attributes.position,no=g.attributes.normal,N=p.count,pos=new Float32Array(N*3),nor=new Float32Array(N*3),si=new Uint8Array(N*4),sw=new Float32Array(N*4),v=V3();
 for(let i=0;i<N;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=no.getX(i),b=no.getY(i),c=no.getZ(i),w=0,i0=0;
  if(tipo[0]=='t'){const e=+tipo.slice(5)||1,ex=tipo=='torso1.04'?1.04:e,ey=tipo=='torso1.04'?1:e,ez=tipo=='torso1.04'?1.06:e;x*=EX*ex;y*=EY*ey;z*=EZ*ez;a/=EX;b/=EY;c/=EZ;w=sm(-.02,.40,y)}
  else if(tipo=='brazo'){if(y<-.27){i0=1;w=sm(-A1-A2+.022,-A1-A2-.022,y)}else w=sm(-A1+.050,-A1-.050,y)}
  else{if(y<-.34){i0=1;w=sm(-L1-L2+.025,-L1-L2-.02,y)}else w=sm(-L1+.062,-L1-.062,y)}
  pos.set([x,y,z],i*3);v.set(a,b,c).normalize();nor.set([v.x,v.y,v.z],i*3);si.set([i0,i0+1,0,0],i*4);sw.set([1-w,w,0,0],i*4)}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));return cache[k]=g}
function Piel_(n,tipo,padre,esq,t=0xffffff,lod=false){if(lod&&hayL(n))n+='_l';const ma=mat(t);ma.vertexShader=VS;const m=new T.SkinnedMesh(geo(n,tipo),ma);m.frustumCulled=false;padre.add(m);m.bind(esq,new T.Matrix4());m.userData.tinte=t;return m}
const hueso=(p,x=0,y=0,z=0)=>{const b=new T.Bone();b.rotation.order='YXZ';b.position.set(x,y,z);p.add(b);return b};
// los huesos se enlazan con sus matrices sin mover nada: cada malla está dibujada con el hueso raíz en el origen
const esqueleto=(hs,ps)=>new T.Skeleton(hs,ps.map(y=>new T.Matrix4().makeTranslation(0,-y,0)));

export class Cuerpo{
 constructor(padre,col,ropa={},lod=false){const Piel=(a,b,c,d,e)=>Piel_(a,b,c,d,e,lod),P=(n,p,o)=>P_(lod&&hayL(n)?n+'_l':n,p,o);this.Piel=Piel;const g=this.g=G(padre);this.g0=G(g);this.t=0;this.par=1.4;this.pel=0;this.m={};this.col=col;
  const pe=this.pelvis=hueso(g,0,PEL,0),ch=this.pecho=hueso(pe,0,CIN,0);this.eT=esqueleto([pe,ch],[0,CIN]);
  this.lana=[Piel('cuerpo','torso',g,this.eT)];this.desn=['pelada','calzon','mechones'].map(n=>Piel(n,'torso',g,this.eT));this.pan=Piel('panoleta','torso',g,this.eT,col);this.traje=null;this.gT=g;
  this.cola=G(pe,0,.135,-.285);P('cola',this.cola);this.pun=G(ch,0,.45*EY-CIN,.36*EZ);P('puntas',this.pun,{t:col});this.moc=G(ch,0,.40*EY-CIN,-.285*EZ);this.moc.scale.set(EX,EY,EZ);this.moch=[P('mochila',this.moc),P('saco',this.moc,{t:col})];
  const n=this.cue=G(ch,0,.49*EY-CIN,.028);n.scale.setScalar(1.11);P('cabeza',n);P('nariz',n);this.fle=P('flequillo',n);this.bocas={};for(const b of['normal','seria','triste','risa','habla','o'])this.bocas[b]=P('boca_'+b,n);
  this.som=G(n,0,.545,-.03);this.gorro=[P('sombrero',this.som),P('cinta',this.som,{t:col})];
  for(const[k,s]of[['I',-1],['D',1]]){const e=G(n,s*.105,.318,.187);e.rotation.y=s*13*D;const es=new T.Group();es.scale.set(.098,.118,.078);e.add(es);P('ojo',es);const pu=G(es);P('pupila',pu);const pa=G(es);P('parpado',pa);const fe=P('ojo_feliz',es),dor=P('ojo_dormido',es),ce=G(n,s*.112,.437,.250);P('ceja',ce);
   const or=G(n,s*.215,.315,-.01),e2=new T.Group();e2.scale.x=s;or.add(e2);const om=P('oreja',e2);if(s<0)om.material.side=T.BackSide;
   const b=[hueso(ch,s*.285,.385*EY-CIN,.02)];b.push(hueso(b[0],0,-A1,0));b.push(hueso(b[1],0,-A2,0));const eb=esqueleto(b,[0,-A1,-A1-A2]);
   const l=[hueso(g)];l.push(hueso(l[0],0,-L1,0));l.push(hueso(l[1],0,-L2,0));const el=esqueleto(l,[0,-L1,-L1-L2]);
   const q=this[k]={s,fe,dor,pu,pa,ce,or,b,l,br:Piel('n_brazo','brazo',g,eb),brp:Piel('n_brazop','brazo',g,eb),man:Piel('n_manga','brazo',g,eb),pi:Piel('n_pierna','pierna',g,el),pip:Piel('n_piernap','pierna',g,el),per:Piel('n_pernera','pierna',g,el),mano:G(b[2]),pie:G(g),ore:{v:0,p:-8},rod:V3(),man_:V3(),cod:V3()};
   P('n_mano',q.mano);P('pezuna',q.pie,{p:[0,-.045,0]})}
  this.far=G(this.D.mano,0,-.075,.0);P('farol',this.far,{s:1.15});this.len=P('tronco',g,{s:1.25});this.len.visible=false;
  const pal=this.palo=G(this.D.mano,0,-.05,.02);const cil=(r,h,c,y,x=0)=>{const ge=new T.CylinderGeometry(r*.8,r,h,10);ge.setAttribute('color',new T.BufferAttribute(new Uint8Array(ge.attributes.position.count*4).map((_,i)=>[c>>16&255,c>>8&255,c&255,255][i%4]),4,true));const m=new T.Mesh(ge,mat());m.position.y=y;pal.add(m);return m};cil(.011,.78,0x7a5232,.30);this.nube=cil(.044,.085,0xfff3e0,.70);pal.visible=false;
  const sh=new T.Mesh(new T.CircleGeometry(.44,32),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k;void main(){float d=1.-length(u);gl_FragColor=vec4(0.,0.,.02,.6*k*smoothstep(0.,.75,d));}',uniforms:{k:{value:1}},side:T.DoubleSide}));sh.rotation.x=PI/2;sh.position.y=.012;g.add(sh);this.sh=sh;this.vest(ropa)}
 vest(r){if(this.traje){this.traje.removeFromParent();this.traje=null}const t=r.traje;if(t)this.traje=this.Piel(t,'torso',this.gT,this.eT);
  for(const m of this.lana)m.geometry=geo('cuerpo',t&&t!='t_capa'?'torso.905':'torso');this.pan.geometry=geo('panoleta',t?'torso1.04':'torso');
  for(const q of[this.I,this.D]){if(!q)continue;q.man.geometry=geo(t&&INDICE[t+'_m']?t+'_m':'n_manga','brazo');q.per.geometry=geo(t&&INDICE[t+'_p']?t+'_p':'n_pernera','pierna')}}
 tope(y){this.medio=y<900;for(const m of[...this.lana,this.I.man,this.D.man,this.I.per,this.D.per])m.material.uniforms.tope.value=y}
 // fantasma: primero se pinta solo la profundidad y luego el cuerpo transparente, para que no se vea por dentro
 fantasma(){if(this.fan)return;const U_=this.fan={k:{value:0},pie:{value:0},t:{value:0}},ms=[];this.g.traverse(m=>{if(m.isMesh&&m!=this.sh)ms.push(m)});
  for(const m of ms){const v=m.material.vertexShader,z=new T.ShaderMaterial({vertexShader:v,fragmentShader:'void main(){gl_FragColor=vec4(0.);}',colorWrite:false,side:m.material.side}),f=new T.ShaderMaterial({transparent:true,depthWrite:false,side:m.material.side,uniforms:U_,vertexShader:v,fragmentShader:`uniform float k,pie,t;varying vec3 w,n,c;varying float q;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float r=1.-clamp(dot(N,V),0.,1.),l=dot(c,vec3(.3,.5,.2)),h=smoothstep(0.,.55,w.y-pie+.05*sin(w.x*14.+t*4.)+.04*sin(w.z*17.-t*3.));vec3 o=mix(vec3(.13,.30,.55),vec3(.86,1.,1.),pow(l,.45))+vec3(.35,.6,.8)*r*r;gl_FragColor=vec4(pow(o,vec3(.85)),(.46+.5*r+.22*l)*h*k);}`});
   m.material=f;m.renderOrder=11;const c=m.isSkinnedMesh?new T.SkinnedMesh(m.geometry,z):new T.Mesh(m.geometry,z);if(m.isSkinnedMesh)c.bind(m.skeleton,m.bindMatrix);c.frustumCulled=false;c.renderOrder=10;c.rotation.copy(m.rotation);c.position.copy(m.position);c.scale.copy(m.scale);m.parent.add(c);m.userData.z=c;c.onBeforeRender=()=>{};}
  this.ms=ms;this.sh.visible=false}
 muelle(n,meta,k,am,dt){const m=this.m[n]??={p:meta,v:0};const pasos=max(1,Math.ceil(dt/.017));for(let i=0;i<pasos;i++){const h=dt/pasos;m.v+=(k*(meta-m.p)-am*m.v)*h;m.p+=m.v*h}return m.p}
 // dos huesos que buscan un punto; polo = hacia dónde sale el codo o la rodilla. Todo en el espacio de la oveja
 dos(h,a,meta,polo,l1,l2,base){const d=meta.clone().sub(a);let l=d.length();const di=d.multiplyScalar(1/max(l,1e-5));l=cl(l,abs(l1-l2)+.02,l1+l2-.0015);const c=cl((l1*l1+l*l-l2*l2)/(2*l1*l),-1,1),po=polo.clone().addScaledVector(di,-polo.dot(di)).normalize(),co=a.clone().addScaledVector(di,c*l1).addScaledVector(po,Math.sqrt(1-c*c)*l1),fi=a.clone().addScaledVector(di,l);
  const eje=V3().crossVectors(di,po).normalize(),ori=(p,q)=>{const y=p.clone().sub(q).normalize(),z=V3().crossVectors(eje,y).normalize();return Q4().setFromRotationMatrix(new T.Matrix4().makeBasis(eje,y,z))};
  // eje x = bisagra; -y = a lo largo del hueso
  const q1=ori(a,co),q2=ori(co,fi);h[0].position.copy(a).sub(base.p).applyQuaternion(base.qi);h[0].quaternion.copy(base.qi).multiply(q1);h[1].quaternion.copy(q1.clone().invert().multiply(q2));return{co,fi,q2}}
 poner(p,t,dt){
  const v=this.lo??=p,y=p.y;this.t=t;const pel=!!p.pel;
  // ---- barriga y pecho
  const vy=dt>0?cl((p.y-(this.ay??p.y))/dt,-2.5,2.5):0,vz=dt>0?cl((p.z-(this.az??p.z))/dt,-3,3):0;this.ay=p.y;this.az=p.z;
  const bote=this.muelle('bote',-vy*.045,260,13,dt),lag=this.muelle('lag',-vy*15,170,11,dt),lx=this.muelle('lx',(p.cx+p.sx)*.8+(p.v||0)*7+vz*8,90,9,dt),jz=this.muelle('jz',p.cz+p.sz,120,8,dt)-(p.cz+p.sz);
  const pe=this.pelvis,ch=this.pecho,ap=1+cl(p.ap+bote,-.16,.14),an=1/Math.sqrt(ap),pa=1-(p.plano||0);pe.position.set(p.x,PEL+p.y,p.z);pe.rotation.copy(eu(p.cx,p.cy,p.cz));pe.scale.set(1+(1-pa)*.45,pa,1+(1-pa)*.45);
  ch.position.set(0,CIN,0);ch.rotation.copy(eu(p.sx,p.sy,p.sz));const e0=1/pe.scale.x,e1=1/pe.scale.y;ch.scale.set(e0*an,e1*ap,e0*an);
  for(const m of this.lana)m.visible=!pel;for(const m of this.desn)m.visible=!!(pel||this.medio);for(const m of this.moch)m.visible=!pel&&!p.sinMoch;if(this.traje)this.traje.visible=!pel;this.pan.visible=true;
  this.pun.position.z=(pel?.30:this.traje?.385:.36)*EZ+(this.traje?.02:0);this.pun.rotation.set((-lx*.9-lag*1.1-4)*D,0,(-jz*1.2-p.sz*.6)*D);this.moc.rotation.set(lag*.35*D,0,jz*.5*D);this.cola.position.z=pel?-.17:-.285;this.cola.rotation.set(lag*1.4*D,sin(t*(p.v?11:3.2))*18*D,0);
  // ---- cabeza
  this.cue.rotation.set(p.nx*D,p.ny*D,p.nz*D);this.som.rotation.set((p.hx-lag*.16)*D,0,(p.nz*.25+jz*.4)*D);this.som.position.y=.545+(p.hy||0)+max(0,lag)*.0006;
  this.par-=dt;if(this.par<-.15)this.par=1.7+((t*7.3)%1)*2.4;let par=p.par;if(this.par<0&&par<.9)par=max(par,sin(-this.par/.15*PI)*1.05);
  for(const b in this.bocas)this.bocas[b].visible=b==p.boca;
  this.g.updateMatrixWorld(true);const inv=this.g.matrixWorld.clone().invert(),mp=inv.clone().multiply(ch.matrixWorld),mq=inv.clone().multiply(this.cue.matrixWorld),bp={p:V3(),qi:Q4()};
  const quieto=Q4();{const a=V3(),c=V3();ch.matrix.compose(ch.position,ch.quaternion,ch.scale);mp.decompose(a,quieto,c)}
  const qpe=Q4().setFromEuler(pe.rotation),qch=qpe.clone().multiply(Q4().setFromEuler(ch.rotation));
  for(const k of['I','D']){const q=this[k],s=q.s;
   q.pu.rotation.set(p.mx*D,(p.my-s*5)*D,0);q.pu.scale.set(p.pup,p.pup,1);q.pa.rotation.set(mix(-62,88,par)*D,0,0);q.fe.visible=par>.9&&p.par>.9&&!!p.risa;q.dor.visible=par>.9&&p.par>.9&&!p.risa;q.ce.position.y=.437+p.ce*.028-max(0,par-.2)*.02;q.ce.rotation.set(0,s*31*D,s*(-p.ci*22+5)*D);
   const o=this.muelle('o'+k,p['or'+k]-lag*1.25-10-s*jz*2,230,10,dt);q.or.rotation.set(0,s*(8+(p.v||0)*9)*D,s*o*D);
   // ---- pierna: el tobillo se calcula girando la pezuña sobre la punta o el talón
   const f=p['p'+k],an_=f[2]*D,piv=f[2]>0?.082:-.050,fx=s*(.118-(p.junto||0))+(f[3]||0),fz=f[0],to=V3(fx,TOB*cos(an_)+(piv*-1)*-sin(an_)*1+f[1],0);
   {const dy=TOB,dz=-piv;to.y=f[1]+dy*cos(an_)-dz*sin(an_)*1;to.z=fz+piv+dz*cos(an_)+dy*sin(an_)}
   const ca=V3(s*.112,-.02*pa,0).applyQuaternion(qpe).add(pe.position),abre=(p.abre||0)+.10,r=this.dos(q.l,ca,to,V3(s*abre+sin(p.cy*D)*.5,.02,1),L1,L2,{p:V3(),qi:Q4()});q.rod.copy(r.co);
   const qf=Q4().setFromEuler(eu(f[2],s*7+(f[4]||0),0));q.l[2].quaternion.copy(r.q2.clone().invert().multiply(qf));q.pie.position.copy(r.fi);q.pie.quaternion.copy(qf);
   q.pi.visible=!pel&&!this.medio;q.pip.visible=!!(pel||this.medio);q.per.visible=!pel;q.br.visible=!pel&&!this.medio;q.brp.visible=!!(pel||this.medio);q.man.visible=!pel}
  for(const k of['I','D']){const q=this[k],s=q.s,b=p['b'+k],hs=V3(s*(pel?.195:.285),.385*EY-CIN,.02);
   // hombro: se adelanta y sube un poco hacia donde va la mano
   const A=hs.clone().applyMatrix4(mp),q1=Q4().setFromEuler(eu(-b.x,-s*b.y,s*b.z)),q2=q1.clone().multiply(Q4().setFromEuler(eu(-b.c,0,0)));
   let mano=V3(0,-A1,0).applyQuaternion(q1).add(V3(0,-A2,0).applyQuaternion(q2)).applyQuaternion(qch).add(A),polo=V3(s*.25,-.15,-1).applyQuaternion(q1).applyQuaternion(qch),gm=b.g||0;
   if(b.k>0){const m=V3(s*b.m[0],b.m[1],b.m[2]);if(b.e=='c')m.applyMatrix4(mq);else if(b.e=='p')m.applyMatrix4(mp);else if(b.e=='r')m.add(q.rod);mano.lerp(m,b.k);const po=V3(s*(b.o?.[0]??.7),b.o?.[1]??-.5,b.o?.[2]??-.6);polo.normalize().lerp(po.normalize(),b.k)}
   const al=mano.clone().sub(A),l0=al.length();if(l0>A1+A2)A.addScaledVector(al.normalize(),min(.05,l0-A1-A2));const f=mix(1,cl(mano.distanceTo(A)/(A1+A2-.004),1,b.est||1.25),cl(b.k)); // si no llega, el brazo se estira un poco, como en los dibujos
   const im=mp.clone().invert(),Al=A.clone().applyMatrix4(im);
   const r=this.dos(q.b,A,mano,polo,A1*f,A2*f,{p:V3(),qi:Q4()});
   // los brazos cuelgan del pecho: se pasa el hombro a su espacio y se quita el aplastado
   q.b[0].position.copy(Al);q.b[0].quaternion.premultiply(qch.clone().invert());q.b[0].scale.set(1/(ch.scale.x*pe.scale.x),f/(ch.scale.y*pe.scale.y),1/(ch.scale.z*pe.scale.z));q.b[2].scale.set(1,1/f,1);q.qm=r.q2.clone().multiply(Q4().setFromEuler(new T.Euler(-gm*D,0,s*(b.gz||0)*D,'YXZ')));
   q.b[2].rotation.set(-gm*D,0,s*(b.gz||0)*D);q.man_.copy(r.fi);q.cod.copy(r.co)}
  const cuelga=(o,e)=>o.quaternion.copy(this.D.qm.clone().invert().multiply(Q4().setFromEuler(eu(...e))));this.far.visible=!p.sinFarol;if(!p.sinFarol)cuelga(this.far,[this.m.lx.p*.5,0,0]);
  this.len.visible=!!p.leno;if(p.leno){this.len.position.set(...p.leno.slice(0,3));this.len.rotation.set((p.leno[3]||0)*D,0,(p.leno[4]||0)*D)}
  this.palo.visible=!!p.palo;if(p.palo){cuelga(this.palo,p.palo);this.nube.visible=!p.comida}
  if(this.ms)for(const m of this.ms)m.userData.z.visible=m.visible;
  this.sh.material.uniforms.k.value=p.sent?.35:1-cl(max(p.y,0)*1.8,0,.6);this.sh.position.set(p.x,.012,p.z*.7)}
}
// ================= POSTURAS =================
const br=(x=6,z=13,y=0,c=16)=>({x,z,y,c,k:0,m:[0,0,0],e:'g'});
export const base=()=>({x:0,y:0,z:0,cx:0,cy:0,cz:0,sx:0,sy:0,sz:0,ap:0,plano:0,nx:0,ny:0,nz:0,hx:-9,hy:0,orI:0,orD:0,mx:0,my:0,par:0,ce:0,ci:0,pup:1,boca:'normal',risa:0,bI:br(),bD:br(),pI:[0,0,0,0,0],pD:[0,0,0,0,0],junto:0,abre:0,v:0,pel:0,sent:0,sinFarol:1,leno:0,palo:0});
const golpe=(t,a,b)=>sm(a,a+(b-a)*.35,t)*(1-sm(a+(b-a)*.65,b,t)),meseta=(t,a,b,c,d)=>sm(a,b,t)*(1-sm(c,d,t));
const lleva=(b,k,m,e='g',o)=>{b.k=k;b.m=m;b.e=e;b.o=o;return b};
export function mezcla(a,b,k){if(k<=0)return a;if(k>=1)return b;const o={};for(const n in b){const x=a[n],y=b[n];if(n=='bI'||n=='bD'){const B={};for(const i of['x','z','y','c'])B[i]=mix(x[i],y[i],k);B.g=mix(x.g||0,y.g||0,k);B.gz=mix(x.gz||0,y.gz||0,k);
   // si las dos manos van a sitios de espacios distintos, manda la que pesa mas
   if(x.k>0&&y.k>0&&x.e==y.e){B.k=mix(x.k,y.k,k);B.m=x.m.map((v,i)=>mix(v,y.m[i],k));B.e=y.e;const ox=x.o||[.7,-.5,-.6],oy=y.o||[.7,-.5,-.6];B.o=ox.map((v,i)=>mix(v,oy[i],k))}else{const w=x.k*(1-k)>=y.k*k?x:y;const kk=w==x?x.k*cl(1-2*k*(y.k>0?1:.5)):y.k*cl(y.k>0&&x.k>0?2*k-1:k);B.k=kk;B.m=w.m;B.e=w.e;B.o=w.o}o[n]=B}
  else if(typeof y=='string')o[n]=k<.5?x:y;else if(Array.isArray(y)||Array.isArray(x)){o[n]=Array.isArray(x)&&Array.isArray(y)?y.map((v,i)=>mix(x[i]||0,v,k)):(k<.5?x:y)}else if(['pel','risa','sinFarol','sent','leno','palo','comida'].includes(n))o[n]=k<.5?x:y;else o[n]=mix(x??0,y??0,k)}return o}
export const A={};
A.quieta=t=>{const p=base(),r=sin(t*2.1),u=t%11,w=sm(-.35,.35,sin(t*.62))*2-1;p.x=.024*w;p.cz=-2.6*w;p.sz=3.4*w;p.nz=-1.2*w;p.y=-.012-.004*abs(w)+r*.003;p.ap=r*.010;p.sx=r*.6;p.nx=r*1.1;p.bI=br(5+r*2,12-w*2,4,17);p.bD=br(5+r*2,12+w*2,4,17);
 const m=golpe(u,1,2.8)-golpe(u,3.2,5);p.ny=m*30;p.sy=m*11;p.cy=m*4;p.my=m*18;p.ce=abs(m)*.4;p.orD=golpe(u,2.9,3.2)*26;p.orI=golpe(u,5.1,5.4)*24;
 // se coloca la pañoleta
 const h=meseta(u,6,6.6,8.1,8.7);if(h>0){const q=sin(t*8)*h;lleva(p.bD,h,[.055,.235+.012*q,.335],'p',[1,-.5,.1]);lleva(p.bI,h,[.055,.235-.012*q,.335],'p',[1,-.5,.1]);p.nx=16*h;p.mx=10*h;p.sx+=4*h;p.sz+=q*1.5;p.nz+=q*2}return p};
function pasos(p,fa,z,alt,o,ta,tb){for(const[k,d]of[['pI',0],['pD',.5]]){const u=((fa+d)%1+1)%1;let x,y=0,a;
  if(u<o){const q=u/o;x=mix(z,-z,q);a=-ta*(1-sm(0,.18,q))+tb*sm(.60,1,q)}
  else{const q=(u-o)/(1-o);x=mix(-z,z,sm(0,1,q)*.65+q*.35);y=alt*sin(PI*Math.pow(q,.78));a=mix(tb+8*sin(PI*min(1,q*2.5)),-ta,sm(.10,.85,q))}p[k]=[x,y,a,0,0]}}
export const VEL={andar:.20*2*1.22/.60,correr:.31*2*2.25/.36,llevar:.15*2*1.1/.62};
A.andar=t=>{const p=base(),w=t*1.22*2*PI;pasos(p,t*1.22,.20,.065,.60,24,40);const s=cos(w-.12);p.y=-.022-.017*cos(2*w-.75);p.ap=.010*cos(2*w-2.3);p.x=-.024*sin(w-.1);p.z=.012;p.cz=3.6*sin(w-.25);p.cy=-7*s;p.cx=2;p.sx=2+1.2*cos(2*w-.4);p.sy=13*cos(w-.3);p.sz=-4.4*sin(w-.35);
 p.ny=-5*cos(w-.45);p.nz=1.2*sin(w-.6);p.nx=-3-1.5*cos(2*w-1.3);p.junto=.03;const b=cos(w-.30),c=cos(w-.85);p.bI=br(3-b*27,10,6,20-c*13);p.bD=br(3+b*27,10,6,20+c*13);p.bI.g=-c*10;p.bD.g=c*10;p.v=.25;return p};
A.correr=t=>{const p=base(),w=t*2.25*2*PI;pasos(p,t*2.25,.31,.20,.36,14,56);const s=cos(w);p.y=-.045+.085*abs(sin(w+.55));p.ap=-.045*cos(2*w+1.1);p.cx=9;p.sx=11;p.cy=s*-11;p.sy=s*22;p.cz=sin(w)*4;p.sz=-sin(w)*5;p.ny=-s*10;p.nx=-17+2.5*cos(2*w);p.z=.02;
 p.bI=br(-s*50+6,14,10,82+s*14);p.bD=br(s*50+6,14,10,82-s*14);p.boca='risa';p.ce=.35;p.hx=-15;p.junto=.045;p.v=1;return p};
// ---------- sentarse: alto = altura del asiento. Los pies están en z=.27 y el asiento en z=0
const SP=.27;
export function sentada(t,H=.30,modo){const p=base(),r=sin(t*1.9),alto=H>.36;p.sent=1;p.plano=.13;p.y=H+.078-PEL;p.z=.0;p.cx=-6;p.sx=6+r*.8;p.ap=r*.010;p.nx=-1+r;p.abre=.32;p.junto=-.012;
 if(alto){const a=sin(t*2.7),b=sin(t*2.7+PI*.9);p.pI=[.285+.065*a,H-.30+.02*a,-12+a*24,0,0];p.pD=[.285+.065*b,H-.30+.02*b,-12+b*24,0,0]}else{const g=golpe(t%7,3,3.5)+golpe(t%7,3.5,4)+golpe(t%7,4,4.5);p.pI=[SP,0,0,0,-4];p.pD=[SP+.01,0,-20*g,0,8]}
 const u=t%13;const ro=()=>{lleva(p.bI,1,[.02,.075,.03],'r',[1,-.2,-.4]);lleva(p.bD,1,[.02,.075,.03],'r',[1,-.2,-.4]);p.bI.g=p.bD.g=-35;p.sx=14+r;p.nx=-9+r};
 if(modo=='rod'){ro()}
 else{ // apoyada con las manos en el asiento, mirando alrededor
  lleva(p.bI,1,[.335,H+.085,-.035],'g',[.9,0,-.7]);lleva(p.bD,1,[.335,H+.085,-.035],'g',[.9,0,-.7]);p.bI.g=p.bD.g=30;const m=sin(t*.8);p.ny=m*20;p.sy=m*7;p.my=m*12;p.sz=sin(t*.8+.5)*2.5;p.cz=-p.sz*.5}
 return p}
A.charlar=(t,H)=>{const p=sentada(t,H,'rod'),u=t%6.4,s=sin(t*3.1),q=sin(t*2.3+1),v=sin(t*17)*sin(t*5.3+.4),ri=meseta(u,4.2,4.5,5.9,6.3),g=1-ri;p.sy=16+s*5;p.cy=7;p.ny=14+s*8;p.nx=-5+q*4*g-14*ri+sin(t*19)*4*ri;p.nz=q*5;p.sx=11-14*ri+sin(t*19)*2*ri;p.boca=ri>.5?'risa':v>.32?'risa':v>-.15?'habla':v>-.55?'normal':'o';p.risa=ri>.4?1:0;p.par=ri>.4?.97:0;p.ce=.35+.4*q;p.orI=p.orD=ri*18+8*q;
 const m=[.17+.10*s*g,.40+.07*q,.36];p.bD=lleva(br(42,12,16,62),ri>.5?sm(.5,1,ri):1-sm(0,.5,ri),ri>.5?[.02,.10+.09*abs(sin(t*9.5)),.04]:m,ri>.5?'r':'p',[1,-.6,-.2]);if(ri<=.5){p.bD.m=[.20+.09*s,.12+.10*q,.36];p.bD.g=-30+20*q}return p};
A.nube=(t,H)=>{const p=sentada(t,H,'rod'),u=t%9,co=meseta(u,5.6,6.2,8.2,8.8),so=meseta(u,3.9,4.2,5.1,5.4),gi=sin(t*1.6);p.sx=10+4*so-4*co;p.nx=6-3*co+4*so;p.my=6*(1-co);p.mx=6;p.ny=10*(1-co);p.sy=-4;lleva(p.bD,1,[mix(.19,.30,co),mix(H+.32,H+.09,co),mix(.36,.42,co)],'g',[1,-.5,-.2]);p.palo=[mix(72+gi*2,-5,co),mix(-6,0,co),mix(0,25,co)];
 // sopla la nube y luego se la come
 p.boca=so>.5?'o':co>.55?(sin(t*14)>0?'habla':'normal'):'normal';p.par=co>.6?.97:0;p.risa=1;p.ce=.5*so+.6*co;p.orI=p.orD=co*16;p.comida=u>6.5&&u<8.8;p.nz=-4*co;if(p.comida){p.nz=sin(t*7)*4}return p};
A.dormir=(t,H)=>{const p=sentada(t,H,'rod'),r=sin(t*1.5);p.cx=-9;p.sx=25+r*2;p.sz=7;p.ap=r*.024;p.nx=22+r*3;p.nz=11;p.ny=6;p.par=.97;p.boca=r>.2?'o':'normal';p.orI=p.orD=-26;p.ce=-.15;p.hx=2;p.plano=.17;p.abre=.42;lleva(p.bI,1,[-.03,.04,.355],'p',[1,-.7,.1]);lleva(p.bD,1,[-.03,-.02,.355],'p',[1,-.7,.1]);return p};
// t en segundos: 0 de pie, 1.5 ya sentada
export function sentarse(t,H=.30){const alto=H>.36,fin=sentada(t,H),p=base(),de=SP+.02;
 if(t>=2)return fin;const mi=meseta(t,.0,.22,.55,.8),ag=sm(.30,.70,t)*(1-sm(.98,1.45,t)),ba=sm(.42,1.02,t),at=sm(.34,.90,t);
 p.z=mix(de-.02,0,at);const y0=-.012;p.y=mix(y0,H+.078-PEL,alto?ba:ba);if(alto){const s=sm(.42,.62,t);p.y=mix(y0,H+.078-PEL,sm(.55,.95,t))-.13*golpe(t,.3,.62)+.13*sin(PI*cl((t-.58)/.44))}
 const cae=max(0,t-1.02),gol=Math.exp(-cae*6.5)*cos(cae*19)*(t>1.02?1:0);p.plano=.13*sm(.98,1.06,t)+.10*gol;p.ap=-.05*gol;p.y-=.022*gol;
 p.cx=mix(26*ag,-6,sm(1,1.35,t));p.sx=24*ag+6*sm(1,1.4,t);p.nx=-20*ag-10*gol;p.ny=62*mi;p.sy=20*mi;p.cy=7*mi;p.my=16*mi;p.par=.10*mi;p.abre=.32*ba;p.junto=-.012*ba;
 p.pI=[de,0,0,0,-4];p.pD=[de,0,0,0,8];if(alto){const j=sm(.60,.95,t);const f=fin;p.pI=p.pI.map((v,i)=>mix(v,f.pI[i],j));p.pD=p.pD.map((v,i)=>mix(v,f.pD[i],j))}else{const l=golpe(t,1.02,1.38);p.pI[2]=-26*l;p.pD[2]=-22*l;p.pI[0]=p.pD[0]=mix(de,SP,sm(1.0,1.3,t))}
 const ma=sm(.22,.62,t),ad=1-sm(.80,1.05,t);p.bI=lleva(br(8,14,0,16),ma,[mix(.335,.24,ad),mix(H+.085,p.y+PEL+.22,ad),mix(-.035,p.z+.36,ad)],'g',[.9,-.2,-.7]);p.bD=lleva(br(8,14,0,16),ma,[...p.bI.m],'g',[.9,-.2,-.7]);p.bI.g=p.bD.g=30*(1-ad);
 p.boca=t>1&&t<1.35?'o':t>.4&&t<1?'seria':'normal';p.ce=t>1&&t<1.4?.8:.1;p.sent=t>1?1:0;const k=sm(1.45,2,t);return mezcla(p,fin,k)}
export function levantarse(t,H=.30,fase=5){const de=SP+.02,p=base(),alto=H>.36,ini=sentada(fase+t,H);if(t>=1.6)return Object.assign(A.quieta(0),{z:de,pI:[de,0,0,0,0],pD:[de,0,0,0,0]});const im=meseta(t,.10,.45,.55,.95),su=sm(.46,.98,t),av=sm(.34,.86,t),re=max(0,t-.98),g=Math.exp(-re*6)*sin(re*15)*(t>.98?1:0);p.z=mix(0,de,av);p.y=mix(H+.078-PEL,-.012,su)+.028*g;p.plano=.13*(1-sm(.42,.58,t));p.cx=mix(-6,0,av)+22*im;p.sx=mix(6,0,su)+24*im-5*g;p.nx=-18*im;p.abre=.32*(1-su);p.sent=t<.5?1:0;
 p.pI=[mix(SP,de,su),0,0,0,-4*(1-su)];p.pD=[mix(SP,de,su),0,0,0,8*(1-su)];if(alto){const j=sm(.2,.6,t);p.pI=ini.pI.map((v,i)=>mix(v,p.pI[i],j));p.pD=ini.pD.map((v,i)=>mix(v,p.pD[i],j))}
 const k=1-sm(.60,1.0,t),em=sm(.0,.4,t);for(const b of['bI','bD']){p[b]=lleva(br(6+20*g,14,0,18),k,[.335,H+.085,-.035],'g',[.9,.1,-.7]);p[b].g=30*k}p.boca=t>.3&&t<.9?'seria':'normal';p.ci=t>.3&&t<.9?-.4:0;return mezcla(ini,p,sm(0,.22,t))}
// ---------- coger un tronco del suelo, andar con él y dejarlo
A.lena=t=>{const u=t%8,p=base(),ab=meseta(u,.25,.85,1.05,1.65)+meseta(u,5.95,6.5,6.7,7.25),an=meseta(u,1.95,2.3,5.3,5.7),co=(u>.95&&u<6.6),r=sin(t*2);
 if(an>0){pasos(p,u*1.1,.15*an,.055*an,.62,16*an,30*an)}const w=u*1.1*2*PI;p.y=-.012-.285*ab+an*(-.012-.016*cos(2*w-.7));p.z=-.13*ab;p.cx=40*ab-5*(co?1-ab:0);p.sx=34*ab-5*(co?1-ab:0);p.nx=-34*ab+6*(co?1-ab:0);p.mx=10*ab;p.cz=an*5*sin(w-.2);p.sz=-an*5*sin(w-.3);p.cy=-an*4*cos(w);p.abre=.5*ab;p.junto=-.02*ab;
 const su=co?[0,mix(.12,.70+.012*sin(2*w)*an,u<3?sm(1.05,1.65,u):1-sm(5.95,6.5,u)),mix(.40,.36,u<3?sm(1.05,1.65,u):1-sm(5.95,6.5,u)),0,an*4*sin(w)]:[0,.12,.40,0,0];p.leno=su;const k=u<3?sm(.25,.75,u):1-sm(6.7,7.2,u);for(const b of['bI','bD']){lleva(p[b],k,[.20,su[1]-.055,su[2]+.02],'g',[.9,-.6,-.4]);p[b].g=-50*k}
 p.boca=ab>.4||an>.3?'seria':'normal';p.ci=-.6*max(ab,an);p.par=.15*an;p.v=0;return p};
A.senalar=t=>{const p=base(),u=t%4,k=meseta(u,.35,.52,3,3.4),j=golpe(u,0,.45),g=sin(t*3.2);p.y=-.012-.05*j;p.sy=-26*k+18*j;p.cy=-7*k;p.sx=5*k-6*j;p.ny=20*k-8*j;p.nx=-3*k;p.z=.03*k;p.pD=[.07*k,0,0,0,0];p.pI=[-.06*k,0,14*k,0,0];lleva(p.bD,max(k,j),[mix(.30,.15,k),mix(.85,.90+.010*g,k),mix(-.05,.78,k)],'g',[.8,-.7,-.2]);p.bD.est=1+.5*k;lleva(p.bI,k,[.26,.13,.10],'p',[1,.1,-.6]);p.ci=-.75*k;p.boca=k>.5?(sin(t*11)>0?'habla':'seria'):'normal';p.ce=.2*j;p.orI=p.orD=16*k;return p};
A.saludar=t=>{const p=base(),k=meseta(t%4,.1,.45,3.2,3.7),s=sin(t*11);p.x=-.03*k;p.cz=3*k;p.sz=-9*k+s*1.5*k;p.nz=9*k;p.y=-.012+.012*abs(sin(t*5.5))*k;lleva(p.bD,k,[.50+.11*s,.60+.03*cos(t*22),.12],'p',[1,-.5,-.3]);p.bD.gz=s*22*k;p.boca=k>.4?'risa':'normal';p.ce=.7*k;p.orI=p.orD=14*k;p.pI=[0,0,18*k,0,0];return p};
A.susto=t=>{const u=t%3.8,p=base(),k=sm(0,.09,u)*(1-sm(3.3,3.8,u)),j=sin(cl(u/.44)*PI),v=sin(t*52)*k,l=sin(t*2.6)*k*sm(.9,1.2,u),e=sm(.4,.65,u)*k;p.y=j*.26-.15*e-.012;p.z=-.10*sm(.05,.4,u)*k;if(u<.44){p.pI=[-.02,j*.26,30*j,-.05*j,0];p.pD=[-.02,j*.26,30*j,.05*j,0]}else{p.pI=[-.10*k,0,0,-.015,0];p.pD=[-.10*k,0,0,.015,0]}p.cx=-4*k+12*e;p.sx=-10*k+15*e;p.nx=-10*k;p.ny=v*1.3+l*28;p.sy=l*10;p.my=l*15;p.pup=1-.34*k;p.cz=v*.5;p.abre=-.25*e;p.junto=.03*e;
 for(const b of['bI','bD']){lleva(p[b],k,mix(0,1,e)>.5?[.12,.22+v*.004,.245]:[.36,.62,.16],e>.5?'c':'p',[1,-.7,.1]);if(e>0&&e<=1){p[b].e='p';p[b].m=[mix(.40,.115,e),mix(.52,.31,e)+v*.004,mix(.10,.40,e)]}}p.par=-.08*k;p.ce=k;p.ci=.9*k;p.boca=k>.3?'o':'normal';p.orI=p.orD=mix(0,u<.5?44:-34,k);p.hx=-9-j*14;p.hy=j*.12;return p};
A.celebrar=t=>{const p=base(),f=1.45,n=Math.floor(t*f),u=(t*f)%1,a=golpe(u,0,.34)*1,j=u>.26&&u<.86?sin((u-.26)/.60*PI):0,c=golpe(u,.84,1.02);p.y=-.012-.15*a+.36*j-.05*c;p.ap=.05*j-.05*a;p.abre=.25*a;if(j>0){p.pI=[-.13*j,j*.42,46*j,-.04*j,0];p.pD=n%2?[-.13*j,j*.42,46*j,.04*j,0]:[.10*j,j*.40,-10*j,.04*j,0]}
 p.cx=14*a-6*j;p.sx=16*a-10*j;p.cy=(n%2?1:-1)*12*j;p.sz=(n%2?1:-1)*8*j;p.nx=-12*j-14*a;p.bI=br(mix(-30*a+6,8,j),mix(20,158,j),0,mix(24,8,j));p.bD=br(mix(-30*a+6,8,j),mix(20,158,j),0,mix(24,8,j));p.boca='risa';p.par=j>.25?.97:.05;p.risa=1;p.ce=.7;p.orI=p.orD=mix(-14,30,j);p.hy=j*.05;return p};
A.frio=t=>{const p=base(),v=sin(t*47),r=sin(t*3),a=max(0,sin(t*8)),b=max(0,-sin(t*8));p.pel=1;p.y=-.075+v*.002;p.cx=9;p.sx=14;p.cz=v*.6;p.sy=v*1.1;p.nx=-8+r;p.ny=-v*1.6+sin(t*.9)*16;p.my=sin(t*.9)*9;p.abre=-.35;p.junto=.045;p.pI=[0,a*.035,a*10,0,-10];p.pD=[0,b*.035,b*10,0,10];
 lleva(p.bI,1,[-.10,.10+r*.012,.265],'p',[1,-.6,0]);lleva(p.bD,1,[-.12,.02-r*.012,.275],'p',[1,-.6,0]);p.par=.25;p.ci=.9;p.ce=.25;p.boca='triste';p.orI=p.orD=-30+v*2;return p};

A.nervios=(t,mira=0)=>{const p=base(),h=sin(t*47),l=sin(t*3.2);p.y=-.075;p.sx=9;p.cx=3;p.cy=h*.6;p.sy=l*9*(1-mira)+h*.8;p.ny=l*26*(1-mira);p.my=l*14*(1-mira);p.nx=-5;p.abre=-.3;p.junto=.04;p.pI=[0,max(0,sin(t*15))*.02,0,0,-10];p.pD=[0,max(0,-sin(t*15))*.02,0,0,10];for(const b of['bI','bD'])lleva(p[b],1,[.085,.30+h*.004,.40],'p',[1,-.7,.1]);p.boca='triste';p.ci=.95;p.ce=.6;p.orI=p.orD=-28;return p};
A.cosquillas=(t,u=0)=>{const p=base(),q=t*15,a=sin(q),b=cos(q),r=sin(q*.5),R=u<.84;p.y=-.05+.05*abs(a);p.x=.05*r;p.cz=6*r;p.sz=-15*sin(q*.5+.7);p.sy=16*sin(q*.37);p.sx=-6+9*sin(q*.8);p.cy=8*sin(q*.31);p.nz=11*sin(q*.5+1.6);p.nx=-15+6*a;p.abre=.2;p.pI=[.03*r,max(0,sin(t*10))*.13,max(0,sin(t*10))*18,-.02,0];p.pD=[-.03*r,max(0,-sin(t*10))*.13,max(0,-sin(t*10))*18,.02,0];const al=112+34*sin(t*3);p.bI=br(20+18*b,al+16*a,0,28+24*sin(q+1));p.bD=br(20+18*a,al+16*b,0,28+24*cos(q+1));p.boca=R?'risa':'o';p.risa=1;p.par=R?.97:0;p.ce=.9;p.orI=24*a;p.orD=24*b;p.hy=.02*abs(a);return p};
A.pillada=r=>{const p=A.frio(r),q=base(),tapa=sm(1.05,1.3,r),baja=meseta(r,.7,.95,1.45,1.7);q.pel=1;q.y=-.012;q.pI=[0,0,0,-.03,-6];q.pD=[0,0,0,.03,6];q.bI=br(8,46,0,14);q.bD=br(8,46,0,14);q.boca='seria';q.pup=.75;q.ce=1;q.ci=.5;q.orI=q.orD=10;if(r>.3&&r<.5)q.par=.97;const m=mezcla(q,p,tapa);m.pel=1;m.nx=mix(m.nx,34,baja);m.mx=14*baja;m.sx+=9*baja;m.boca=r<.75?'seria':r<1.5?'o':'triste';if(tapa>0){lleva(m.bI,tapa,[-.05,-.03,.29],'p',[1,-.6,0]);lleva(m.bD,tapa,[-.07,-.08,.30],'p',[1,-.6,0])}return m};
A.reir=(t,i=0)=>{const p=base(),q=sin(t*19),s=i%2?1:-1;p.y=-.03+.018*abs(q);p.cx=-3;p.sx=i%2?20+q*3:-11+q*3;p.nx=i%2?-16+q*4:-12+q*5;p.nz=6*sin(t*2+i);p.boca='risa';p.par=.97;p.risa=1;p.ce=.8;p.abre=.1;lleva(p.bI,1,[.06,.10+.01*q,.345],'p',[1,-.4,0]);if(i%2)lleva(p.bD,1,[.02,.06,.03],'r',[1,-.2,-.3]);else{lleva(p.bD,1,[.20,.38+.02*q,.60],'p',[.8,-.7,-.2]);p.bD.est=1.35}p.orI=p.orD=16+8*q;return p};
A.tapaojos=t=>{const p=base();p.y=-.03;p.sx=9;p.nx=9;p.nz=5*sin(t*2);p.par=.97;p.boca='triste';p.ci=.8;p.orI=p.orD=-24;for(const b of['bI','bD']){lleva(p[b],1,[.075,.77,.37],'p',[1,-.5,.2]);p[b].est=1.6}return p};
A.asombro=(t,i=0)=>{const p=A.quieta(t);p.boca='o';p.ce=1;p.pup=.78;p.orI=p.orD=16;p.nx=-3;if(i%2)for(const b of['bI','bD']){lleva(p[b],1,[.10,.42,.40],'p',[1,-.6,.1]);p[b].est=1.35}return p};
A.fantasma=t=>{const p=base(),r=sin(t*1.7);p.pel=1;p.y=.22+.05*r;p.sx=10+r*3;p.cx=8;p.nx=-13+r*2;p.sz=sin(t*1.1)*4;p.cz=-p.sz*.5;p.pI=[-.10,.26+.05*r,48+8*sin(t*2.2),0,0];p.pD=[-.17,.31+.05*r,58+8*sin(t*2.2+1),0,0];lleva(p.bI,1,[.17,.40+.05*sin(t*2.3),.46],'p',[1,-.3,0]);lleva(p.bD,1,[.17,.40+.05*sin(t*2.3+1.2),.46],'p',[1,-.3,0]);p.bI.g=p.bD.g=-62;p.bI.est=p.bD.est=1.2;p.boca='o';p.ce=.4;p.ci=.4;p.orI=p.orD=-12+8*r;p.hy=.05+.02*sin(t*2+1);return p};
// ---------- la campana
// corre con la cabeza por delante
A.embiste=(t,k=1)=>{const p=A.correr(t);p.cx+=9*k;p.sx+=15*k;p.nx=mix(p.nx,-26,k);p.ci=-1;p.ce=-.25;p.par=.14;p.boca='seria';p.orI=p.orD=-34;const s=sin(t*2.25*2*PI);p.bI=br(-46+s*8,22,0,24);p.bD=br(-46-s*8,22,0,24);p.hx=-14;return p};
A.cabezazo=(k)=>{const p=base();p.cx=34*k;p.sx=26*k;p.nx=mix(-22,12,k);p.y=0;p.pI=[-.30*k,.20*k,62*k,0,0];p.pD=[-.16*k,.30*k,74*k,0,0];p.bI=br(-62*k,26,0,10);p.bD=br(-62*k,26,0,10);p.par=.97*sm(.35,.6,k);p.ci=-1;p.boca=k>.5?'o':'seria';p.orI=p.orD=-46*k;return p};
A.agachada=()=>{const p=base();p.y=-.20;p.cx=26;p.sx=26;p.nx=-36;p.z=-.06;p.abre=.2;p.ci=-1;p.par=.12;p.boca='seria';p.bI=br(-58,22,0,20);p.bD=br(-58,22,0,20);p.orI=p.orD=-34;p.pI=[-.08,0,18,0,0];p.pD=[.12,0,0,0,0];return p};
// mareada: r = segundos desde el golpe; vibra entera y luego se tambalea
A.mareada=(t,r)=>{const p=base(),v=Math.exp(-r*1.5),h=sin(t*92)*v,h2=sin(t*77+1)*v,o=t*4.2,k=sm(.1,.7,r);p.x=.055*sin(o*.5)*k+h*.022;p.y=-.06-.03*abs(sin(o*.5))*k+h2*.010;p.cz=9*sin(o*.5+.3)*k+h*4;p.sz=-8*sin(o*.5+1)*k-h*7;p.sx=6+7*cos(o*.5)*k;p.cy=h2*5;p.sy=8*sin(o*.4)*k;p.nz=15*sin(o*.5+1.7)*k+h2*9;p.nx=-6+9*cos(o*.5+.8)*k+h*5;p.ny=10*sin(o*.33)*k;p.mx=15*sin(t*9);p.my=15*cos(t*9);p.pup=.58;p.ce=.7;p.ci=.35;p.boca=r<.5?'o':sin(t*3)>0?'triste':'habla';p.par=.10+.16*abs(sin(t*1.7))*k;p.orI=-12+h*46+22*sin(o*.5)*k;p.orD=-12-h*46-22*sin(o*.5)*k;p.abre=.25;p.junto=-.03;
 p.pI=[.05*sin(o*.5)*k,max(0,sin(o*.5))*.05*k,0,-.02,-8];p.pD=[-.05*sin(o*.5)*k,max(0,-sin(o*.5))*.05*k,0,.02,8];p.bI=br(12+h*20+14*sin(o*.5)*k,34+h2*26+12*sin(o*.5)*k,0,22+h*18);p.bD=br(12-h*20-14*sin(o*.5)*k,34-h2*26-12*sin(o*.5)*k,0,22-h*18);return p};
