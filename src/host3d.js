import * as T from 'three';
const R=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.setSize(1080,930,false);
const S=new T.Scene(),cam=new T.PerspectiveCamera(25,720/620,.1,50);cam.position.set(0,2.9,12.6);cam.lookAt(0,2.6,0);
S.add(new T.HemisphereLight(0xfff2e0,0x40304a,2));const L=new T.DirectionalLight(0xffffff,1.6);L.position.set(3,5,6);S.add(L);
const g=new T.DataTexture(new Uint8Array([120,200,255]),3,1,T.RedFormat);g.needsUpdate=true;
const M=c=>new T.MeshToonMaterial({color:c,gradientMap:g}),ink=new T.MeshBasicMaterial({color:0x160b0c,side:T.BackSide});
const red=M(0x9c1634),skin=M(0xf0ad7c),hair=M(0x331c15),jean=M(0x3a5f96),white=M(0xf6f4f0),black=M(0x17161a),lip=M(0x55101a),iris=M(0x4a2414);
function add(p,geo,m,x=0,y=0,z=0,sx=1,sy=1,sz=1,line=true){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);
if(line){const k=new T.Mesh(geo,ink);k.scale.setScalar(1.06);o.add(k)}return o}
const J=(p,x=0,y=0,z=0)=>{const j=new T.Group();j.position.set(x,y,z);p.add(j);return j};
const ball=new T.SphereGeometry(1,28,20),cap=(r,l)=>new T.CapsuleGeometry(r,l,8,16);
const root=J(S),hips=J(root,0,1.25),spine=J(hips);
add(spine,cap(.36,.45),red,0,.52,0,1.12,1,.8);add(spine,ball,red,0,.95,-.26,.36,.26,.22);add(spine,ball,white,0,.98,.2,.15,.1,.1);
add(spine,new T.BoxGeometry(.52,.24,.08),red,0,.28,.29);
for(const x of[-.1,.1])add(spine,cap(.018,.36),white,x,.68,.34,1,1,1,false);
const arm=d=>{const s=J(spine,d*.46,.86);add(s,cap(.13,.32),red,0,-.22);const e=J(s,0,-.45);add(e,cap(.115,.28),red,0,-.18);
if(d>0){add(e,new T.CylinderGeometry(.13,.13,.09,20),black,0,-.36)}const h=J(e,0,-.48);add(h,ball,skin,0,0,0,.12,.14,.09);
const f=[0,1,2,3].map(i=>add(h,cap(.028,.09),skin,(i-1.5)*.055,-.15));const th=add(h,cap(.032,.08),skin,-d*.12,-.04);th.rotation.z=d*.7;return{s,e,f,th}};
const leg=d=>{const s=J(hips,d*.2);add(s,cap(.17,.34),jean,0,-.3);const e=J(s,0,-.6);add(e,cap(.14,.36),jean,0,-.27);
add(e,ball,white,0,-.56,.1,.19,.12,.33);add(e,ball,red,0,-.55,.0,.2,.1,.18,false);add(e,ball,black,0,-.64,.1,.2,.045,.34,false);return{s,e}};
const arms=[arm(-1),arm(1)],legs=[leg(-1),leg(1)];
const head=J(spine,0,1.6);add(head,ball,skin,0,0,0,.5,.56,.48);
for(const x of[-.5,.5])add(head,ball,skin,x,-.02,0,.1,.14,.07);
add(head,new T.SphereGeometry(1,28,14,0,Math.PI*2,Math.PI*.64,Math.PI*.36),hair,0,.01,.015,.515,.575,.5);
add(head,ball,hair,0,.2,-.12,.54,.45,.47);
const cone=new T.ConeGeometry(.15,.42,10);for(let i=0;i<34;i++){const a=i*2.4,r=.1+(i%6)*.075,x=Math.cos(a)*r,z=Math.sin(a)*r-.08,o=add(head,cone,hair,x,.6-r*r*.9,z);o.rotation.set(z*1.3+.2,0,-x*1.5-.5);add(head,ball,hair,x,.52-r*.45,z,.16,.14,.16,false)}
add(head,ball,skin,0,-.08,.49,.075,.11,.09);
for(const d of[-1,1])add(head,cap(.035,.14),hair,d*.09,-.21,.49,1,1,1,false).rotation.z=d*1.25;
const eyes=[-1,1].map(d=>{const e=J(head,d*.19,.07,.42);add(e,ball,white,0,0,0,.13,.15,.08);const p=J(e,0,0,.075);add(p,ball,iris,0,0,0,.062,.07,.025,false);add(p,ball,white,.022,.028,.024,.018,.018,.008,false);
const brow=add(head,cap(.038,.2),hair,d*.2,.3,.46);brow.rotation.z=Math.PI/2;return{e,brow,d}});
const mouth=add(head,ball,lip,0,-.31,.45,.14,.04,.05),teeth=add(head,ball,white,0,-.29,.49,.1,.02,.02,false);
const smile=add(head,new T.TorusGeometry(.12,.022,8,24,Math.PI),lip,0,-.27,.48,1,1,1,false);smile.rotation.z=Math.PI;
// per arm: [out angle, forward angle, elbow bend inward, elbow bend forward]
const A={idle:[.2,0,.1,.15],explain:[.45,.5,.3,1.3],point:[1.5,.2,0,.1],shock:[.5,.9,.7,2.2],think:[.25,.6,.5,2.3],shrug:[.6,.2,-1.3,.8],thumb:[.5,.7,.2,1.6],cheer:[2.7,0,.2,.1],cross:[.25,.55,1.6,.6]};
const mood={shock:'shock',think:'think',fight:'angry',cross:'angry',cheer:'laugh',thumb:'laugh',jump:'laugh',smile:'laugh',shrug:'sad'};
export function host3d(t,o){const{x,move,face,act,prev,k,m}=o,ph=t*(act=='run'?14:8.5);
root.position.set(x,0,0);root.rotation.y=move?face*(act=='run'?1.35:.95):Math.sin(t*.8)*.18;hips.position.y=1.25+Math.sin(t*2.2)*.012;spine.rotation.set(0,0,0);spine.position.y=0;
arms.forEach((a,i)=>{const d=i?1:-1,one=['point','think','thumb'].includes(act)&&!i,p=A[prev]||A.idle,q=one?A.idle:A[act]||A.idle,v=q.map((n,j)=>p[j]+(n-p[j])*k);
a.s.rotation.set(-v[1],0,d*v[0]);a.e.rotation.set(-v[3],0,-d*v[2]+d*m*.12*Math.sin(t*7+i));
a.f.forEach((f,n)=>f.visible=!(['fight','point','thumb','cheer'].includes(act)&&!(act=='point'&&n==3)));a.th.scale.y=act=='thumb'&&i?2:1});
legs.forEach(l=>{l.s.rotation.set(0,0,0);l.e.rotation.set(0,0,0)});
if(move){const run=act=='run',amp=run?1:.55;legs.forEach((l,i)=>{const s=Math.sin(ph+i*Math.PI);l.s.rotation.x=s*amp;l.e.rotation.x=Math.max(0,-Math.cos(ph+i*Math.PI))*amp*1.6;
arms[i].s.rotation.x=-s*amp;arms[i].e.rotation.x=run?-1.6:-.3});hips.position.y+=Math.abs(Math.cos(ph))*(run?.14:.06);spine.rotation.x=run?.28:.06}
else if(act=='jump'){const j=(t*1.1)%1,up=Math.sin(Math.PI*Math.min(1,j/.7)),c=j>.7?Math.sin((j-.7)/.3*Math.PI):0;root.position.y=up*.75;hips.position.y-=c*.25;
legs.forEach(l=>{l.s.rotation.x=-up*.5-c*.6;l.e.rotation.x=up*1+c*1.1});arms.forEach((a,i)=>a.s.rotation.z=(i?1:-1)*(.3+up*2.3))}
else if(act=='fight'){hips.position.y-=.12;root.rotation.y=.5*Math.sin(t*1.5);legs.forEach((l,i)=>{l.s.rotation.set(-.25,0,i?.25:-.25);l.e.rotation.x=.45});
arms.forEach((a,i)=>{const p=Math.max(0,Math.sin(t*9+i*Math.PI));a.s.rotation.set(-.5-p*1.05,0,(i?1:-1)*.25);a.e.rotation.set(-2.1*(1-p),0,0)});spine.rotation.y=.35*Math.sin(t*9)}
const e=mood[act]||'happy',blink=t%3.4<.13;
eyes.forEach(q=>{q.e.scale.setScalar(e=='shock'?1.2:1);q.e.scale.y*=blink?.08:e=='laugh'?.55:1;
q.brow.position.y=.3+(e=='shock'?.08:e=='think'&&q.d>0?.08:0);q.brow.rotation.z=Math.PI/2+q.d*(e=='angry'?.4:e=='sad'?-.3:.06)});
const open=m>.1||e=='shock';mouth.visible=teeth.visible=open;smile.visible=!open;mouth.scale.set(e=='shock'?.1:.14,e=='shock'?.13:.03+m*.11,.05);teeth.position.y=-.31+mouth.scale.y*.6;teeth.visible=open&&e!='shock';smile.scale.y=e=='angry'||e=='sad'?-.5:1;
head.rotation.set(m*.07,Math.sin(t*1.3)*.12,(e=='think'?.14:0)+Math.sin(t*.9)*.03);R.render(S,cam);return R.domElement}
