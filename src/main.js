import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const W=720,H=1280,$=id=>document.getElementById(id),au=$('a'),out=$('c').getContext('2d');
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(1080,1920,false);R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;
const S=new T.Scene(),cam=new T.PerspectiveCamera(45,W/H,.3,700);
const hemi=new T.HemisphereLight(0xbfe4ff,0x1b4a55,1.6);S.add(hemi);const fill=new T.DirectionalLight(0x5fa8ff,.8);fill.position.set(18,8,14);S.add(fill);const sun=new T.DirectionalLight(0xffd9a0,2);sun.position.set(5,9,7);S.add(sun);
const grad=new T.DataTexture(new Uint8Array([90,170,255]),3,1,T.RedFormat);grad.needsUpdate=true;
const M=(c,o)=>new T.MeshToonMaterial({color:c,gradientMap:grad,...o}),ink=new T.MeshBasicMaterial({color:0x140c10,side:T.BackSide});
function add(p,g,c,x=0,y=0,z=0,line=true){const m=new T.Mesh(g,c.isMaterial?c:M(c));m.position.set(x,y,z);p.add(m);if(line){const o=new T.Mesh(g,ink.clone());o.scale.setScalar(1.05);m.add(o)}return m}
const G=p=>{const g=new T.Group();(p||S).add(g);return g};
const box=(x,y,z)=>new T.BoxGeometry(x,y,z),ball=r=>new T.SphereGeometry(r,24,16),cap=(r,l)=>new T.CapsuleGeometry(r,l,6,12);
// sky, haze and reflections
function tex(fn,rx,ry){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,v=fn(x/256*6.2832,y/256*6.2832,x,y);d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);const q=new T.CanvasTexture(c);q.wrapS=q.wrapT=T.RepeatWrapping;q.repeat.set(rx,ry);return q}
S.environmentIntensity=.75;
const ripple=tex((u,v)=>128+34*Math.sin(3*u+5*v)+28*Math.sin(7*u-4*v)+22*Math.sin(13*u+11*v+2*Math.sin(3*v))+16*Math.sin(23*v-17*u),17,13),
plate=tex((u,v,x,y)=>(x%64<2||y%32<2?60:165)+((x*37+y*91)%23),3,3),ribs=tex(u=>128+110*Math.sin(u*14),1,1);
const PB=(c,r=.55,me=.35,o)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:me,...o});
const sky=new T.Mesh(new T.SphereGeometry(250,32,24),new T.ShaderMaterial({side:T.BackSide,fog:false,
vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec3 d;void main(){float h=max(d.y,0.);vec3 c=mix(vec3(.75,.5,.32),vec3(.04,.14,.3),pow(h,.45));vec2 u=d.xz/(h+.12);float n=0.,a=.5;for(int i=0;i<5;i++){n+=a*sin(u.x*1.3+sin(u.y*1.7))*sin(u.y*1.1+sin(u.x*.9));u=u*2.03+1.7;a*=.55;}c=mix(c,vec3(1.,.72,.52),smoothstep(0.,.55,n)*smoothstep(0.,.12,h)*.75);float q=max(dot(d,normalize(vec3(-.6,.18,-.75))),0.);c+=vec3(1.,.65,.3)*(pow(q,600.)*3.+pow(q,12.)*.35);gl_FragColor=vec4(c,1.);}'}));
const env=new T.Scene();env.add(sky.clone());S.environment=new T.PMREMGenerator(R).fromScene(env).texture;S.add(sky);
const key=new T.DirectionalLight(0xffe4c4,1.7);S.add(key);const haze=new T.Color(0x8a7a70),deep=new T.Color(0x06222e);S.fog=new T.Fog(haze,70,240);
sun.position.set(-20,18,-12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,far:80});
const sg=new T.PlaneGeometry(600,600,400,400);sg.rotateX(-Math.PI/2);
const U={t:{value:0},A:{value:1},op:{value:1},sz:{value:0},sh:{value:1},sun:{value:new T.Vector3(-.6,.18,-.75).normalize()}};
const WAVE=`uniform float t,A,op,sz,sh;uniform vec3 sun;varying vec3 w;
vec3 wave(vec2 p){float h=0.;vec2 d=vec2(0);vec2 k=vec2(.8,.6);float f=.22,a=.3*A;for(int i=0;i<7;i++){float x=dot(k,p)*f+t*sqrt(f*9.)*.8;float e=exp(sin(x)-1.);h+=a*(e-.47);d+=a*e*cos(x)*f*k;k=mat2(-.34,.94,-.94,-.34)*k;f*=1.42;a*=.66;}return vec3(h,d);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);vec4 q=fract(sin(vec4(0,1,57,58)+dot(i,vec2(1,57)))*43758.5);return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);}`;
const sea=new T.Mesh(sg,new T.ShaderMaterial({uniforms:U,transparent:true,side:T.DoubleSide,
vertexShader:WAVE+'void main(){vec3 p=position;p.y+=wave(p.xz).x;w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
fragmentShader:WAVE+`void main(){vec3 v=normalize(cameraPosition-w),m=wave(w.xz);float r=length(cameraPosition-w);
vec2 g=vec2(ns(w.xz*2.3+t)+.5*ns(w.xz*6.-t*1.7),ns(w.xz*2.3-t*.8+9.)+.5*ns(w.xz*6.+t*1.3))-.75;
m.yz/=1.+r*.012;vec3 n=normalize(vec3(-m.y-g.x*.07/(1.+r*.08),1.,-m.z-g.y*.07/(1.+r*.08)));
if(cameraPosition.y<0.){float c=pow(ns(w.xz*.9+t*.6)*ns(w.xz*1.7-t*.5),2.);gl_FragColor=vec4(vec3(.02,.2,.27)+vec3(.3,.8,.8)*c,op);return;}
float F=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 R=reflect(-v,n);float y=max(R.y,0.);
vec3 sky=mix(vec3(.85,.42,.2),vec3(.05,.17,.36),pow(y,.45));
vec3 c=mix(mix(vec3(.004,.04,.075),vec3(.01,.22,.24),clamp(m.x*1.6+.4,0.,1.)),sky,F);
float q=max(dot(R,sun),0.);c+=vec3(1.,.6,.25)*(pow(q,120.)*1.6+pow(q,20.)*.25);
float fn=ns(w.xz*1.2+vec2(0,t*.6))*.6;
float fo=smoothstep(.3,.6,m.x/max(A,1.)+fn*.25)*.6;
float back=sz-11.-w.z,side=abs(w.x);
float wk=sh*step(0.,back)*exp(-back*.035)*(smoothstep(1.2+back*.16,.2,side)*.7+smoothstep(.9,0.,abs(side-1.6-back*.28)));
float hl=sh*smoothstep(.5,0.,abs(length(vec2(w.x/2.15,(w.z-sz)/12.4))-1.));
fo+=(wk+hl)*smoothstep(.02,.45,fn+.1);
c=mix(c,vec3(.8,.86,.88),clamp(fo,0.,1.));
c=mix(c,vec3(.25,.17,.14),smoothstep(60.,260.,r));gl_FragColor=vec4(c,op);}`}));S.add(sea);
// underwater light shafts and bubbles
const shafts=G(),sm=new T.MeshBasicMaterial({color:0x6fe8e0,transparent:true,opacity:.05,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
for(let i=0;i<14;i++){const o=new T.Mesh(new T.CylinderGeometry(.15,1.4,22,12,1,true),sm);o.position.set(Math.sin(i*5.1)*16,-10,Math.cos(i*3.7)*18);o.rotation.z=.22;shafts.add(o)}
const bub=new T.InstancedMesh(new T.SphereGeometry(.07,8,6),new T.MeshBasicMaterial({color:0xcff8ff,transparent:true,opacity:.55}),260),bm=new T.Matrix4();bub.frustumCulled=false;S.add(bub);
// ship: long tapered hull, stacked containers, bridge at the stern
function part(p,g,mat,x,y,z){const o=add(p,g,mat,x,y,z,false);o.castShadow=o.receiveShadow=true;return o}
function hull(y0,y1,mat){const g=new T.BoxGeometry(4,y1-y0,24,8,4,60);g.translate(0,(y0+y1)/2,0);const a=g.attributes.position;
for(let i=0;i<a.count;i++){const y=a.getY(i),z=a.getZ(i),bow=Math.max(0,(z-6)/6),aft=Math.max(0,(-z-9)/3);
a.setX(i,a.getX(i)*(1-bow*bow*.96)*(1-aft*.25)*(y<0?1+y*.22:1))}g.computeVertexNormals();return part(ship,g,mat,0,0,0)}
const ship=G(),shell=PB(0x8e241c,.6,.55,{bumpMap:plate,bumpScale:3,roughnessMap:plate,transparent:true}),top=PB(0x1c2631,.55,.65,{bumpMap:plate,bumpScale:3,roughnessMap:plate,transparent:true});hull(-1.3,.2,shell);hull(.2,.34,PB(0xf1ede2,.5,.1));hull(.34,1.2,top);
const deck=G(ship),white=PB(0xe8e6df,.6,.1),cg=box(.82,.5,1.18),cm=[0x1f4f86,0xb5621b,0x2c6e4a,0x8f2f28,0x77797c].map(c=>PB(c,.55,.45,{bumpMap:ribs,bumpScale:4}));
for(let r=0;r<11;r++)for(let c=0;c<4;c++)for(let h=0;h<1+(r*7+c*3)%3;h++)part(deck,cg,cm[(r*3+c*5+h*2)%5],(c-1.5)*.86,1.46+h*.51,-6.4+r*1.24);
for(let h=0;h<5;h++){part(deck,box(3.2,.5,1.6),white,0,1.45+h*.55,-9);part(deck,box(3.22,.14,1.62),PB(0x0b1a26,.1,.8),0,1.55+h*.55,-9)}
part(deck,box(4.4,.2,.8),white,0,4.3,-9);part(deck,new T.CylinderGeometry(.35,.45,1.6,20),PB(0xc8791d),0,4.6,-10.4);part(deck,box(.08,2.4,.08),white,0,2.4,9.5);
for(let z=-11.5;z<9;z+=.55)for(const x of[-1,1])part(deck,box(.03,.3,.03),white,x*(z>6?2-(z-6)*.4:1.92),1.35,z);
const foam=G();for(let i=0;i<60;i++){const o=add(foam,new T.CircleGeometry(.2+i*.012,10),new T.MeshBasicMaterial({color:0xdfeff2,transparent:true,opacity:.5*(1-i/60),depthWrite:false}),Math.sin(i*2.4)*(.6+i*.05),.12,-12-i*.4,false);o.rotation.x=-Math.PI/2}
// cutaway: bulkheads and ballast
const inner=G(ship),tanks=[];for(let z=-8.4;z<9;z+=2.8)add(inner,box(3,1.8,.1),PB(0xcfd6da),0,0,z,false);
for(const x of[-1,1])tanks.push(add(inner,box(1,.5,17),0x34d3e8,x*.9,-.65,0));
// rain and spray
const dc=document.createElement('canvas');dc.width=dc.height=32;const dx=dc.getContext('2d');dx.fillStyle='#000';dx.fillRect(0,0,32,32);dx.fillStyle='#fff';dx.beginPath();dx.arc(16,16,14,0,7);dx.fill();const dot=new T.CanvasTexture(dc);
function dots(n,size){const g=new T.BufferGeometry(),a=new Float32Array(n*3);for(let i=0;i<a.length;i++)a[i]=((Math.sin(i*91.7)*4375.5)%1)*(i%3==1?30:40);g.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(g,new T.PointsMaterial({color:0xd8eef5,size,alphaMap:dot,depthWrite:false,transparent:true,opacity:.7}));p.frustumCulled=false;S.add(p);return p}
const rain=dots(3000,.12),splash=dots(500,.13);
// stone, arrows
const stone=add(S,new T.DodecahedronGeometry(.8),0x6c7378,4,3,3);
function arrow(c,dir){const g=G();add(g,new T.CylinderGeometry(.18,.18,2),c,0,dir,0);add(g,new T.ConeGeometry(.5,.8,16),c,0,dir*2.3,0).rotation.z=dir<0?Math.PI:0;return g}
const up=arrow(0x52d273,1),down=arrow(0xff5a4d,-1);
const ball8=add(S,ball(.8),0x8d969c),bowl=G();add(bowl,new T.SphereGeometry(1.4,32,16,0,Math.PI*2,Math.PI/2,Math.PI/2),M(0x8d969c,{side:T.DoubleSide}),0,0,0,false);
for(const g of[up,down])g.traverse(o=>{if(o.isMesh){o.material.depthTest=false;o.material.transparent=true;o.renderOrder=o.material.side===T.BackSide?8:9}});
// timeline: scene starts snap to the quietest moment near each target
const comp=new EffectComposer(R,new T.WebGLRenderTarget(1080,1920,{samples:4,type:T.HalfFloatType}));comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(540,960),.22,.5,.9));comp.addPass(new OutputPass());
// light per scene: [sun colour,sun power,sky power,exposure]
const LIGHT=[[0xffc27a,3,1.3,1],[0xffe2b0,1.4,1.6,1.05],[0xfff0d0,2.4,1.8,1.05],[0x7fd8ff,2,2.2,1.25],[0xffd9a0,1.3,2,1.1],[0xffc890,1.6,1.5,1.05],[0xff9a55,3.2,1,1],[0xff8a40,3.4,1,1],[0xffe8c0,1.6,1.7,1.05],[0x8fa8c8,1.2,.7,.55]];
// emotion per line -> pose
const POSEOF={happy:'explain',excited:'cheer',surprised:'shock',thinking:'think',confused:'shrug',angry:'warn',serious:'cross',laugh:'laugh',proud:'thumb',sad:'think',worried:'shrug',fear:'shock',love:'cheer',point:'point'};
const EMO='surprised point sad angry confused excited happy excited thinking surprised excited thinking happy serious proud happy happy laugh confused happy thinking point happy proud serious fear worried thinking confused point serious fear thinking sad happy love thinking proud love'.split(' ');
const P={};for(const n in HOST){P[n]=new Image();P[n].src=HOST[n]}
const acting='shock point jump shrug think cheer explain run fight cheer jump explain think explain point explain thumb smile think explain point explain explain thumb cheer warn shock run shock think explain explain fight smile shrug explain jump thumb smile'.split(' ').map(a=>a=='warn'?'point':a);
const info=['','','Cargo ships can carry thousands of containers','','Question: weight alone, or density?','Buoyancy: the upward push of a fluid','','','Steel: about 7,850 kg per cubic metre','Same steel, more volume, more water moved','','Archimedes lived in Syracuse, about 2,200 years ago','','Upward force = weight of displaced water','','Sea water: about 1,025 kg per cubic metre','','','','Most of a hull is open space','Air: only about 1.2 kg per cubic metre','Average density must stay below sea water','Floating: buoyancy equals weight','','','Flooding adds weight inside the hull','Bulkheads limit how far water spreads','','Stability: the ship rights itself after a roll','Heavy engines and fuel sit low','Low centre of gravity helps stability','','','','Weight down, buoyancy up, in balance','','','',''];
const D=ENV.length/30,first=[0,1,2,7,11,16,18,24,27,32],kind=[0,1,0,8,3,2,4,5,6,7];
const starts=CAP.map(l=>l[0][1]),line=[0,1,0,9,0,2,2,8,8,8,8,3,3,3,3,3,2,0,4,4,4,4,2,0,5,5,5,9,6,6,6,9,7,2,3,1,0,2,7];kind.length=0;kind.push(...line);
const pills=['Heavy ship, still floats?','A stone sinks','Water pushes up','Displaced water','Hollow hull, mostly air','Separate compartments','Ballast keeps it steady','So, it floats','Solid sinks, bowl floats','Against the storm'];
const shots=[[22,5,32],[10,3,13],[36,3,6],[30,-3.5,16],[20,9,26],[18,14,24],[7,1.6,36],[26,5,-44],[1,4,13],[17,3.5,24]];
const clamp=v=>Math.min(1,Math.max(0,v)),ease=x=>x*x*x*(x*(x*6-15)+10);
const SHIP=[[.3,.55,30,22,50,42,0,0,0,45],[-.12,.12,2.2,3,27,22,0,1.2,6,40],[2.55,2.85,7,10,36,31,0,1,-5,44],[1.55,1.4,3,4,60,52,0,1,0,42],[.02,.01,55,44,6,6,0,0,0,48],[.95,.7,1.1,1.8,23,19,0,1,7,52],[-2.5,-2.15,16,12,42,36,0,1,-3,42],[-.8,-1.05,6,9,26,22,0,1.5,5,46],[3.14,3,3,8,30,40,0,2,-8,48],[.6,.9,12,7,20,17,0,1,8,38],[-1.5,-1.3,18,24,48,44,0,0,0,44],[2,1.75,1.5,2.5,34,29,0,1,-7,46]];
const PROP={1:[[.5,.7,4,3,13,11,4,.8,3,42],[-.6,-.4,9,7,9,8,4,0,3,45],[1.5,1.3,1.2,1.8,10,8,4,1,3,48],[0,.1,14,11,4,4,4,0,3,50]],
3:[[1.2,1.5,-2.5,-3.5,32,27,0,-.5,0,50],[.3,.55,-6,-4,28,24,0,0,4,55],[-1.3,-1,-1.5,-2.5,26,22,0,-.5,-4,48],[2.6,2.3,-8,-6,30,26,0,0,-3,52]],
8:[[0,.15,3,3.6,18,15,0,.3,3,42],[-.55,-.35,7,6,15,13,0,0,3,42],[.6,.4,1.4,1.8,16,13,0,.6,3,44],[.1,-.1,13,11,9,8,0,0,3,46]]};
const SEG=[],used={};let ns_=0;CAP.forEach((l,j)=>{const a=starts[j],b=starts[j+1]||D,k=kind[j],n=Math.ceil((b-a)/6);for(let p=0;p<n;p++){let v;if(PROP[k]){const c=used[k]=(used[k]||0)+1;v=[...PROP[k][(c-1)%4]];const r=(c-1)/4|0;v[0]+=r*.9;v[1]+=r*.9}else{const c=ns_++;v=[...SHIP[(c*5)%12]];const r=c/12|0;v[0]+=r*.45;v[1]+=r*.45;v[2]*=1+r*.25;v[3]*=1+r*.25;v[4]*=1-r*.08;v[5]*=1-r*.08}SEG.push({t:a+(b-a)*p/n,e:a+(b-a)*(p+1)/n,k,v})}});
const pose=(g,q)=>{const v=g.v,e=q*.35+ease(q)*.65,m=(i)=>v[i]+(v[i+1]-v[i])*e;return[m(0),m(2),m(4),v[6],v[7],v[8],v[9]]};
const mk=()=>{const c=document.createElement('canvas');c.width=720;c.height=1280;return c},lastC=mk(),prevC=mk(),lc=lastC.getContext('2d'),pc=prevC.getContext('2d');let si=-1,lastT=-9,fade=false;
function frame(t){let j=0;while(j<starts.length-1&&t>=starts[j+1])j++;const k=kind[j],u=t-starts[j],n=u/3.5|0,env=ENV[t*30|0]||0;
U.t.value=t;U.A.value=k==9?3.2:1;
ball8.visible=bowl.visible=k==8;ball8.position.set(-1.6,2.5-4*clamp((u-1)/3),3);bowl.position.set(1.6,.45+.08*Math.sin(t*2),3);ship.visible=k!=8&&k!=1;
ship.position.y=.15+.08*Math.sin(t*1.3);ship.rotation.z=Math.sin(t*1.1)*(k==6?.16*Math.exp(-u/5):k==9?.11:.02);ship.rotation.x=k==9?.05*Math.sin(t*1.5):0;
rain.visible=false;rain.position.y=-(t*18%10);R.toneMappingExposure=k==9?.45+(t%3.1<.1?1:0):1;
splash.visible=false;const sp=splash.geometry.attributes.position;for(let i=0;i<500;i++){const q=(t*.9+i*.137)%1,a=i*2.4,r=q*(1+i%5*.5);if(k==9)sp.setXYZ(i,Math.cos(a)*r+(i%2?2:-2),q*(1-q)*14,8+Math.sin(a)*r*2);else sp.setXYZ(i,(k==8?-1.6:4)+Math.cos(a)*r,q*(1-q)*6,3+Math.sin(a)*r)}sp.needsUpdate=true;
const cut=k>=4&&k<=6;key.intensity=cut?.6:1.7;for(const q of[shell,top]){q.opacity=cut?.42:1;q.depthWrite=!cut}foam.visible=k!=8&&k!=1;inner.visible=cut;deck.visible=k!=4;
tanks.forEach(m=>{m.scale.y=k==6?.2+clamp(u/6):.2;m.position.y=-.9+.25*m.scale.y});
stone.visible=k==1;stone.position.y=3.5-clamp((u%3-.5)/2)*3.4;stone.rotation.set(t,t*.7,0);
up.visible=k==2||k==3||k==7;down.visible=k==2||k==7;const g=clamp(u/1.5);up.position.set(k==7?5:3,-.5,k==7?2:5);down.position.set(k==7?-5:3,5,k==7?2:-5);up.scale.setScalar(g*1.8);down.scale.setScalar(g*1.8);
U.op.value=k==3||cut?.5:1;sea.material.depthWrite=!(k==3||cut);ship.position.z=foam.position.z=k==7?u*.7:0;
let i_=0;while(i_<SEG.length-1&&t>=SEG[i_+1].t)i_++;const g_=SEG[i_],su=t-g_.t;
let c_=pose(g_,clamp(su/(g_.e-g_.t)));
if(i_&&SEG[i_-1].k===k){const o=pose(SEG[i_-1],1),b=ease(clamp(su/1.8));o[0]+=Math.round((c_[0]-o[0])/6.2832)*6.2832;c_=c_.map((x,n)=>o[n]+(x-o[n])*b)}
const[az,hy,dist,tx,ty,tz0,fov]=c_,tz=tz0+ship.position.z;
cam.position.set(tx+Math.sin(az)*dist,hy,tz+Math.cos(az)*dist);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(tx,ty,tz);key.position.set(cam.position.x-tx+6,10,cam.position.z-tz);
if(k==2||k==7){const rx=Math.cos(az)*3,rz=-Math.sin(az)*3;up.position.set(tx+rx,-.5,tz+rz);down.position.set(tx-rx,5,tz-rz)}
const lt=LIGHT[k];sun.color.setHex(lt[0]);sun.intensity=lt[1];hemi.intensity=lt[2];sun.position.set(-20+Math.sin(t*.15)*8,18,-12);R.toneMappingExposure=lt[3]*.82;
const under=cam.position.y<0;U.sz.value=ship.position.z;U.sh.value=ship.visible?1:0;shafts.visible=under||k==1;
bub.visible=under||k==1||k==8;for(let i=0;i<260;i++){const q=(t*(.12+i%5*.03)+i*.618)%1,near=k==1||k==8,cx=k==1?4:k==8?-1.6:Math.sin(i*12.9)*14,cz=near?3:Math.cos(i*7.3)*16;bm.makeScale(.4+i%4*.4,.4+i%4*.4,.4+i%4*.4).setPosition(cx+Math.sin(t*2+i)*(near?.6:.3),-7+q*7,cz+(near?Math.cos(i)*.6:0));bub.setMatrixAt(i,bm)}bub.instanceMatrix.needsUpdate=true;S.fog.color.copy(under?deep:haze);S.fog.near=under?5:70;S.fog.far=under?90:240;sky.visible=!under;S.background=deep;cam.updateMatrixWorld();
comp.render();out.setTransform($('c').width/720,0,0,$('c').width/720,0,0);out.drawImage(R.domElement,0,0,W,H);
if(i_!==si){fade=si>=0&&Math.abs(t-lastT)<.5&&SEG[si].k!==k;if(fade){pc.drawImage(lastC,0,0)}si=i_}
lc.drawImage(R.domElement,0,0,720,1280);lastT=t;
if(fade&&su<.8){out.globalAlpha=1-ease(su/.8);out.drawImage(prevC,0,0);out.globalAlpha=1}
let h=0;while(h<CAP.length-1&&t>=CAP[h+1][0][1])h++;const since=t-CAP[h][0][1];

const vg=out.createRadialGradient(360,560,260,360,640,860);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,8,18,.7)');out.fillStyle=vg;out.fillRect(0,0,720,1280);
out.globalAlpha=1;
if($('cHost').checked){const spots=[130,590,360,170,550],from=h?spots[(h-1)%5]:-80,to=spots[h%5],emo=EMO[h]||'happy',dur=Math.max(.5,Math.abs(to-from)/(emo=='excited'?430:260)),q=clamp(since/dur),x=from+(to-from)*q,env=au.paused?0:ENV[t*30|0]||0,move=q<1;
const hop=['excited','laugh','love'].includes(emo)?Math.abs(Math.sin(t*7))*14:0,shake=emo=='angry'?Math.sin(t*38)*5:emo=='fear'?Math.sin(t*55)*3:0,droop=emo=='sad'?.94:1;let top=1110;
const im=move?P.full:P[POSEOF[emo]];
if(im.width){out.save();if(move){const sn=Math.sin(t*10),H0=250,kk=H0/im.height,W0=im.width*kk,cut=.57;top=1268-H0;
out.translate(x,1268-Math.abs(sn)*7);out.rotate(sn*.035);
for(const d of[0,1])out.drawImage(im,d*im.width/2,im.height*cut,im.width/2,im.height*(1-cut),-W0/2+d*W0/2,-H0*(1-cut)-Math.max(0,d?sn:-sn)*15,W0/2,H0*(1-cut));
out.drawImage(im,0,0,im.width,im.height*cut+2,-W0/2,-H0,W0,H0*cut+2*kk)}
else{const hh=170*droop*(1+env*.04)*(1+.09*(1-clamp((since-dur)/.25))),ww=hh*im.width/im.height;top=1280-hh-hop;
out.translate(x+shake,1280-hop);out.rotate(Math.sin(t*2.4)*.025+env*.025+(emo=='confused'?.07:emo=='sad'?-.06:0));if(emo=='sad')out.filter='saturate(.6) brightness(.85)';out.drawImage(im,-ww/2,-hh,ww,hh)}
out.restore();
// emotion marks beside the head
const sym={surprised:'❗',thinking:'💭',confused:'❓',angry:'💢',sad:'💧',worried:'💦',fear:'💦',love:'❤️',proud:'✨',laugh:'😂',excited:'🎉'}[emo];
if(sym){out.font='40px sans-serif';out.textAlign='center';const sx=x+(x>400?-85:85);out.fillStyle='#fff';
for(let i=0;i<(emo=='love'||emo=='fear'?3:1);i++){const ph=(t*.8+i/3)%1;out.fillText(sym,sx+i*14,top+55+(emo=='sad'?ph*60:-ph*22))}}}}
if(info[h]&&$('cPill').checked){out.save();out.globalAlpha=clamp(since/.4);out.font='28px sans-serif';out.textAlign='center';const iw=Math.min(680,out.measureText(info[h]).width+44);out.fillStyle='rgba(5,18,28,.72)';out.fillRect(360-iw/2,214,iw,52);out.fillStyle='#ffd98a';out.fillText(info[h],360,250,iw-30);out.restore()}
// captions: 3 words at a time, spoken word in orange
let l=0;while(l<CAP.length-1&&t>=CAP[l+1][0][1])l++;const ws=CAP[l];let i=0;while(i<ws.length-1&&t>=ws[i+1][1])i++;
const ch=ws.slice(i-i%3,i-i%3+3);out.font='bold 44px "Noto Sans Telugu",sans-serif';out.textAlign='left';
const gap=14,tw=ch.reduce((a,x)=>a+out.measureText(x[0]).width+gap,-gap),f=Math.min(1,648/tw);
out.save();out.globalAlpha=$('cCap').checked?1:0;out.translate(360-tw*f/2,$('cHost').checked?975:998);out.scale(f,f);let x=0;out.lineWidth=7;out.lineJoin='round';out.strokeStyle='#08141c';
for(const q of ch){out.strokeText(q[0],x,0);out.fillStyle=q==ws[i]?'#FC8624':'#fff';out.fillText(q[0],x,0);x+=out.measureText(q[0]).width+gap}out.restore();
const sc=out.canvas.width/720,px=out.getImageData(24*sc,20*sc,220*sc,30*sc).data;let lum=0,c=0;for(let i=0;i<px.length;i+=160){lum+=.3*px[i]+.6*px[i+1]+.1*px[i+2];c++}
out.font='bold 26px sans-serif';out.textAlign='left';out.fillStyle=lum/c>130?'rgba(8,24,40,.75)':'rgba(255,214,140,.8)';out.fillText('@SatishKumarPeddi',24,44)}
$('s').max=D;$('s').oninput=()=>au.currentTime=+$('s').value;
const toggle=()=>au.paused?au.play():au.pause();$('p').onclick=toggle;au.onplay=au.onpause=()=>$('p').textContent=au.paused?'Play':'Pause';
$('r').onclick=()=>{const ac=new AudioContext(),dst=ac.createMediaStreamDestination(),src=ac.createMediaElementSource(au);src.connect(dst);src.connect(ac.destination);
const st=$('c').captureStream(30);st.addTrack(dst.stream.getAudioTracks()[0]);const mr=new MediaRecorder(st),ch=[];mr.ondataavailable=e=>ch.push(e.data);
mr.onstop=()=>{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob(ch,{type:'video/webm'}));l.download='explainer.webm';l.click()};
au.currentTime=0;au.onended=()=>mr.stop();mr.start();au.play();$('r').disabled=true};
const rows=CAP.map(ws=>{const d=document.createElement('div');d.textContent=ws.map(x=>x[0]).join(' ');d.onclick=()=>au.currentTime=ws[0][1];$('script').append(d);return d});let cur;
$('res').onchange=()=>{const w=+$('res').value;$('c').width=w;$('c').height=w*16/9;R.setSize(w,w*16/9,false);comp.setSize(w,w*16/9)};
$('spd').onchange=()=>au.playbackRate=+$('spd').value;$('fs').onclick=()=>$('c').requestFullscreen();
onkeydown=e=>{if(e.code=='Space'){e.preventDefault();toggle()}if(e.key=='c')$('cCap').checked^=1;if(e.key=='ArrowRight')au.currentTime+=2;if(e.key=='ArrowLeft')au.currentTime-=2};
(function loop(){let n=0;while(n<CAP.length-1&&au.currentTime>=CAP[n+1][0][1])n++;if(n!==cur){rows[cur]?.classList.remove('on');rows[n].classList.add('on');rows[n].scrollIntoView({block:'nearest'});cur=n}frame(au.currentTime);if(!au.paused)$('s').value=au.currentTime;requestAnimationFrame(loop)})();
