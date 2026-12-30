// No Signal website engine: loads the game's models, the night lighting shader and helpers.
import * as T from 'three';
export {T};
export const mallas={},INDICE={},DE={};
// a pack is base64 text of: length of a JSON index, the index, then the raw vertex data
export async function carga(url,avisa){
 const r=await fetch(url);if(!r.ok)throw Error(url);const total=+r.headers.get('content-length')||0,l=r.body.getReader(),tr=[];let n=0;
 for(;;){const{done,value}=await l.read();if(done)break;tr.push(value);n+=value.length;avisa?.(n,total)}
 const s=atob(JSON.parse(await new Blob(tr).text())),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 const t=new DataView(u.buffer).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(u.subarray(4,4+t))),b=u.buffer.slice(4+t);for(const k in j.m){INDICE[k]=j.m[k];DE[k]=b}}
export const hayL=n=>!!INDICE[n+'_l'];
export function M(n){
 if(mallas[n])return mallas[n];const x=INDICE[n],bin=DE[n];if(!x){console.log('missing '+n);return mallas[n]=new T.BufferGeometry()}
 const[v,ni,ti,o,o2,o3,o4,a,b,c,d,e,f]=x,q=new Uint16Array(bin,o,v*3),p=new Float32Array(v*3),es=[d/65535,e/65535,f/65535],lo=[a,b,c];
 for(let i=0;i<v*3;i++)p[i]=q[i]*es[i%3]+lo[i%3];
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bin,o2,v*4),4,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(bin,o3,v*4),4,true));
 g.setIndex(new T.BufferAttribute(ti==2?new Uint16Array(bin,o4,ni):new Uint32Array(bin,o4,ni),1));return mallas[n]=g}
// ---------- luz: 8 focos, cielo, suelo y niebla ----------
export const NL=8,U={L:{value:[]},LC:{value:[]},A:{value:new T.Color(.20,.25,.42)},B:{value:new T.Color(.12,.12,.18)},Fo:{value:new T.Vector3(.011,.017,.045)},Fr:{value:new T.Vector2(12,46)},corre:{value:new T.Vector2(0,0)},ve:{value:new T.Vector3(0,-99,0)}};
for(let i=0;i<NL;i++){U.L.value.push(new T.Vector4(0,-99,0,.01));U.LC.value.push(new T.Vector3())}
const luzG=`uniform vec4 L[${NL}];uniform vec3 LC[${NL}],A,B,Fo;uniform vec2 Fr;varying vec3 w,n;
vec3 luz(vec3 N){vec3 l=mix(B,A,N.y*.5+.5);for(int i=0;i<${NL};i++){vec3 d=L[i].xyz-w;float D=length(d);float x=clamp(1.-D/L[i].w,0.,1.);float k=clamp(dot(N,d/max(D,.01))*.6+.4,0.,1.);k=mix(k,smoothstep(.25,.6,k),.6);l+=LC[i]*x*x*(3.-2.*x)*k;}return l;}
vec4 fin(vec3 o){o=mix(o,Fo,smoothstep(Fr.x,Fr.y,distance(cameraPosition,w)));o=o/(1.+max(max(o.r,o.g),o.b)*.18);return vec4(pow(o,vec3(1./2.2)),1.);}`;
const VS=`attribute vec4 color;varying vec3 w,n,c;void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;n=normalize(mat3(m)*normal);
#else
n=normalize(transpose(inverse(mat3(m)))*normal);
#endif
vec4 p=m*vec4(position,1.);w=p.xyz;c=pow(color.rgb,vec3(2.2));gl_Position=projectionMatrix*viewMatrix*p;}`;
export const mat=(t=0xffffff,brilla=0)=>new T.ShaderMaterial({uniforms:{...U,t:{value:new T.Color(t)},em:{value:brilla},tope:{value:999}},vertexShader:VS.replace('varying vec3 w,n,c;','varying vec3 w,n,c;varying float q;').replace('c=pow(color.rgb','q=color.a;c=pow(color.rgb'),fragmentShader:`uniform vec3 t;uniform float em,tope;varying vec3 c;varying float q;${luzG}
void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float nv=clamp(dot(N,V),0.,1.);
float lana=1.-smoothstep(.10,.20,q),piel=smoothstep(.20,.26,q)*(1.-smoothstep(.36,.44,q)),bri=smoothstep(.44,.50,q)*(1.-smoothstep(.62,.70,q)),tela=smoothstep(.70,.76,q)*(1.-smoothstep(.96,.99,q)),sin_=smoothstep(.87,.90,q)*(1.-smoothstep(.94,.97,q));
if(lana>.5&&w.y>tope+sin(w.x*41.+w.z*13.)*.016+sin(w.z*37.-w.x*9.)*.016)discard;
vec3 l=mix(B,A,N.y*.5+.5),es=vec3(0.),tr=vec3(0.);
for(int i=0;i<8;i++){vec3 d=L[i].xyz-w;float D=length(d);d/=max(D,.01);float x=clamp(1.-D/L[i].w,0.,1.);x=x*x*(3.-2.*x);float nl=dot(N,d);float k=clamp(nl*.6+.4,0.,1.);k=mix(k,smoothstep(.25,.6,k),.6-.35*lana);l+=LC[i]*x*k;tr+=LC[i]*x*smoothstep(-.55,.15,nl)*(1.-smoothstep(.0,.55,nl));
 vec3 h=normalize(d+V);es+=LC[i]*x*pow(clamp(dot(N,h),0.,1.),70.)*smoothstep(0.,.2,nl);}
float r=1.-nv;vec3 bo=l*(r*r*(.55*lana+.30*tela+.38*piel))+vec3(.16,.2,.34)*r*r*r;
vec3 tt=mix(t,vec3(1.),sin_),o=c*tt*mix(l+bo,vec3(1.35),em);
o+=tr*c*tt*(vec3(.30,.13,.07)*piel+vec3(.17,.10,.055)*lana);
o+=es*(bri*.55+piel*.035)+bri*mix(A,vec3(.5),.1)*r*r*r*.5;
gl_FragColor=fin(o);}`});
export const matSuelo=(h,s)=>new T.ShaderMaterial({uniforms:{...U,h:{value:h},s:{value:s}},vertexShader:VS.replace('c=pow(color.rgb,vec3(2.2));','c=color.rgb;q=color.a;').replace('varying vec3 w,n,c;','varying vec3 w,n,c;varying float q;'),fragmentShader:`uniform sampler2D h,s;uniform vec2 corre;varying vec3 c;varying float q;${luzG}
vec3 li(vec3 x){return pow(x,vec3(2.2));}void main(){vec2 u=vec2(w.x,-w.z)+corre;vec3 a=mix(li(texture2D(h,u*.21).rgb),li(texture2D(h,u.yx*.083+.3).rgb),.4)*mix(.72,1.28,c.g),b=mix(li(texture2D(s,u*.19).rgb),li(texture2D(s,u.yx*.07+.2).rgb),.35)*mix(.8,1.15,c.g);
float k=smoothstep(.38,.62,c.r+(dot(b,vec3(.6))-dot(a,vec3(1.)))*.5);vec3 o=mix(a,b,k);o=mix(o,vec3(.035,.03,.032),q*.62);o*=1.-.72*c.b;gl_FragColor=fin(o*luz(normalize(n)));}`});
// el mundo usa las coordenadas de Unity (z al reves), por eso la raiz va reflejada
export const S=new T.Scene(),root=new T.Group();root.scale.z=-1;S.add(root);
export const setL=(i,x,y,z,R,c,k=1)=>{U.L.value[i].set(x,y,-z,R);U.LC.value[i].set(c[0]*k,c[1]*k,c[2]*k)};
export const G=(p,x=0,y=0,z=0,g=0)=>{const o=new T.Group();o.position.set(x,y,z);o.rotation.order='YXZ';o.rotation.y=g*Math.PI/180;p.add(o);return o};
export function P(n,p,o={}){const m=new T.Mesh(M(n),mat(o.t??0xffffff,o.em??0));if(o.p)m.position.set(...o.p);m.rotation.order='YXZ';if(o.r)m.rotation.set(...o.r.map(x=>x*Math.PI/180));m.scale.setScalar(o.s??1);p.add(m);return m}
export function muchos(n,l,p,em=0){const m=new T.InstancedMesh(M(n),mat(0xffffff,em),l.length),o=new T.Object3D();l.forEach(([x,y,z,g,e],i)=>{o.position.set(x,y,z);o.rotation.set(0,g*Math.PI/180,0);o.scale.setScalar(e);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.computeBoundingSphere();p.add(m);return m}
// mancha de luz redonda
const gB=new T.PlaneGeometry(1,1);
export function brillo(p,x,y,z,s,c,a=1){const m=new T.Mesh(gB,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(c)},a:{value:a}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);float s=length(modelMatrix[0].xyz);p.xy+=position.xy*s;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;uniform vec3 c;uniform float a;void main(){float d=clamp(1.-length(u),0.,1.);gl_FragColor=vec4(c*d*d*a,1.);}'}));m.position.set(x,y,z);m.scale.setScalar(s);m.frustumCulled=false;p.add(m);return m}
// trees between the camera and your sheep dissolve
export const matArbol=(em=0)=>{const a=mat(0xffffff,em);a.fragmentShader=a.fragmentShader.replace('uniform vec3 t;','uniform vec3 t,ve;').replace('void main(){','void main(){vec3 cv=ve-cameraPosition;float lv=length(cv);cv/=lv;float dv=dot(w-cameraPosition,cv);if(dv<lv-.6){float rv=length(w-cameraPosition-cv*dv);float ds=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));if(rv<.7+dv*.16+ds*.9)discard;}');return a};
export const D=Math.PI/180,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,PI=Math.PI,cl=(x,a=0,b=1)=>min(b,max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
