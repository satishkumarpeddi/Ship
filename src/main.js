import * as T from 'three';
const W=720,H=1280,$=id=>document.getElementById(id),au=$('a'),out=$('c').getContext('2d');
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(1080,1920,false);R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;
const S=new T.Scene(),cam=new T.PerspectiveCamera(45,W/H,.1,300);
S.add(new T.HemisphereLight(0xbfe4ff,0x1b4a55,1.6));const sun=new T.DirectionalLight(0xffd9a0,2);sun.position.set(5,9,7);S.add(sun);
const grad=new T.DataTexture(new Uint8Array([90,170,255]),3,1,T.RedFormat);grad.needsUpdate=true;
const M=(c,o)=>new T.MeshToonMaterial({color:c,gradientMap:grad,...o}),ink=new T.MeshBasicMaterial({color:0x140c10,side:T.BackSide});
function add(p,g,c,x=0,y=0,z=0,line=true){const m=new T.Mesh(g,c.isMaterial?c:M(c));m.position.set(x,y,z);p.add(m);if(line){const o=new T.Mesh(g,ink);o.scale.setScalar(1.05);m.add(o)}return m}
const G=p=>{const g=new T.Group();(p||S).add(g);return g};
const box=(x,y,z)=>new T.BoxGeometry(x,y,z),ball=r=>new T.SphereGeometry(r,24,16),cap=(r,l)=>new T.CapsuleGeometry(r,l,6,12);
// sky, haze and reflections
const PB=(c,r=.55,me=.35,o)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:me,...o});
const sky=new T.Mesh(new T.SphereGeometry(250,32,24),new T.ShaderMaterial({side:T.BackSide,fog:false,
vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec3 d;void main(){float h=max(d.y,0.);vec3 c=mix(vec3(.75,.5,.32),vec3(.04,.14,.3),pow(h,.45));float q=max(dot(d,normalize(vec3(-.6,.18,-.75))),0.);c+=vec3(1.,.65,.3)*(pow(q,600.)*3.+pow(q,12.)*.35);gl_FragColor=vec4(c,1.);}'}));
const env=new T.Scene();env.add(sky.clone());S.environment=new T.PMREMGenerator(R).fromScene(env).texture;S.add(sky);
const haze=new T.Color(0x8a7a70),deep=new T.Color(0x06222e);S.fog=new T.Fog(haze,70,240);
sun.position.set(-20,18,-12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,far:80});
const sg=new T.PlaneGeometry(500,500,220,220);sg.rotateX(-Math.PI/2);
const sea=new T.Mesh(sg,PB(0x0a3f55,.16,.45,{transparent:true,opacity:.9,side:T.DoubleSide})),base=sg.attributes.position.array.slice();sea.receiveShadow=true;S.add(sea);
// ship: long tapered hull, stacked containers, bridge at the stern
function part(p,g,mat,x,y,z){const o=add(p,g,mat,x,y,z,false);o.castShadow=o.receiveShadow=true;return o}
function hull(y0,y1,mat){const g=new T.BoxGeometry(4,y1-y0,24,8,4,60);g.translate(0,(y0+y1)/2,0);const a=g.attributes.position;
for(let i=0;i<a.count;i++){const y=a.getY(i),z=a.getZ(i),bow=Math.max(0,(z-6)/6),aft=Math.max(0,(-z-9)/3);
a.setX(i,a.getX(i)*(1-bow*bow*.96)*(1-aft*.25)*(y<0?1+y*.22:1))}g.computeVertexNormals();return part(ship,g,mat,0,0,0)}
const ship=G(),shell=PB(0x8e241c,.5,.5,{transparent:true}),top=PB(0x1c2631,.4,.6,{transparent:true});hull(-1.3,.2,shell);hull(.2,1.2,top);
const deck=G(ship),white=PB(0xe8e6df,.6,.1),cg=box(.82,.5,1.18),cm=[0x1f4f86,0xb5621b,0x2c6e4a,0x8f2f28,0x77797c].map(c=>PB(c,.6,.4));
for(let r=0;r<11;r++)for(let c=0;c<4;c++)for(let h=0;h<1+(r*7+c*3)%3;h++)part(deck,cg,cm[(r*3+c*5+h*2)%5],(c-1.5)*.86,1.46+h*.51,-6.4+r*1.24);
for(let h=0;h<5;h++){part(deck,box(3.2,.5,1.6),white,0,1.45+h*.55,-9);part(deck,box(3.22,.14,1.62),PB(0x0b1a26,.1,.8),0,1.55+h*.55,-9)}
part(deck,box(4.4,.2,.8),white,0,4.3,-9);part(deck,new T.CylinderGeometry(.35,.45,1.6,20),PB(0xc8791d),0,4.6,-10.4);part(deck,box(.08,2.4,.08),white,0,2.4,9.5);
for(let z=-11.5;z<9;z+=.55)for(const x of[-1,1])part(deck,box(.03,.3,.03),white,x*(z>6?2-(z-6)*.4:1.92),1.35,z);
const foam=G();for(let i=0;i<60;i++){const o=add(foam,new T.CircleGeometry(.2+i*.012,10),new T.MeshBasicMaterial({color:0xdfeff2,transparent:true,opacity:.5*(1-i/60),depthWrite:false}),Math.sin(i*2.4)*(.6+i*.05),.12,-12-i*.4,false);o.rotation.x=-Math.PI/2}
// cutaway: bulkheads and ballast
const inner=G(ship),tanks=[];for(let z=-8.4;z<9;z+=2.8)add(inner,box(3,1.8,.1),PB(0xcfd6da),0,0,z,false);
for(const x of[-1,1])tanks.push(add(inner,box(1,.5,17),0x34d3e8,x*.9,-.65,0));
// stone, arrows
const stone=add(S,new T.DodecahedronGeometry(.8),0x6c7378,4,3,3);
function arrow(c,dir){const g=G();add(g,new T.CylinderGeometry(.18,.18,2),c,0,dir,0);add(g,new T.ConeGeometry(.5,.8,16),c,0,dir*2.3,0).rotation.z=dir<0?Math.PI:0;return g}
const up=arrow(0x52d273,1),down=arrow(0xff5a4d,-1);
const ball8=add(S,ball(.8),0x8d969c),bowl=G();add(bowl,new T.SphereGeometry(1.4,32,16,0,Math.PI*2,Math.PI/2,Math.PI/2),M(0x8d969c,{side:T.DoubleSide}),0,0,0,false);
// host on a jetty
const host=G();add(host,box(2.6,.3,2),0x8b5a36,0,-.15,0);
for(const x of[-.22,.22]){add(host,cap(.16,.8),0x35588c,x,.56,0);add(host,box(.3,.18,.5),0xf4f4f4,x,.1,.08)}
add(host,cap(.45,.6),0x9c1634,0,1.55,0);for(const x of[-.13,.13])add(host,box(.04,.45,.04),0xffffff,x,1.6,.46,false);
const arms=[-1,1].map(d=>{const a=G(host);a.position.set(d*.52,1.9,0);add(a,cap(.13,.65),0x9c1634,0,-.4,0);add(a,ball(.15),0xe8a878,0,-.9,0);if(d>0)add(a,box(.3,.12,.3),0x111111,0,-.72,0);return a});
const head=G(host);head.position.y=2.7;add(head,ball(.55),0xe8a878);add(head,ball(.4),0x2b1710,0,-.25,.16).scale.set(1.1,.7,1);add(head,ball(.34),0xe8a878,0,-.12,.3,false);
for(let i=0;i<18;i++){const a=i*2.4,r=.12+(i%5)*.09;add(head,ball(.22),0x2b1710,Math.cos(a)*r,.52-r*.3+(i%3)*.06,Math.sin(a)*r-.08)}
const eyes=[-.19,.19].map(x=>{const e=G(head);e.position.set(x,.08,.5);add(e,ball(.13),0xffffff);add(e,ball(.065),0x3a1d10,0,0,.11,false);add(head,box(.24,.06,.06),0x2b1710,x,.29,.53,false);return e});
const mouth=add(head,ball(.12),0x4a0d12,0,-.2,.6,false);
// timeline: scene starts snap to the quietest moment near each target
const D=ENV.length/30,first=[0,1,2,7,11,16,18,24,27,32],kind=[0,1,0,8,3,2,4,5,6,7];
const starts=first.map(i=>CAP[i][0][1]);
const pills=['Heavy ship, still floats?','A stone sinks','Water pushes up','Displaced water','Hollow hull, mostly air','Separate compartments','Ballast keeps it steady','So, it floats','Solid sinks, bowl floats'];
const shots=[[24,17,32],[10,3,13],[36,6,6],[30,-3.5,16],[22,13,24],[20,18,22],[8,3,36],[26,9,-44],[1,4,13]];
const clamp=v=>Math.min(1,Math.max(0,v)),V=new T.Vector3();
function frame(t){let j=0;while(j<starts.length-1&&t>=starts[j+1])j++;const k=kind[j],u=t-starts[j],n=u/3.5|0,env=ENV[t*30|0]||0;
const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=base[i*3],z=base[i*3+2];p.setY(i,.22*Math.sin(x*.35+z*.12+t*1.4)+.14*Math.sin(z*.6+t*1.9)+.07*Math.sin((x+z)*1.3+t*2.6)-.15)}p.needsUpdate=true;sg.computeVertexNormals();
ball8.visible=bowl.visible=k==8;ball8.position.set(-1.6,2.5-4*clamp((u-1)/3),3);bowl.position.set(1.6,.45+.08*Math.sin(t*2),3);ship.visible=k!=8;
ship.position.y=.15+.08*Math.sin(t*1.3);ship.rotation.z=Math.sin(t*1.1)*(k==6?.14*Math.exp(-u/8):.02);
const cut=k>=4&&k<=6;for(const q of[shell,top]){q.opacity=cut?.18:1;q.depthWrite=!cut}foam.visible=k!=8&&k!=1;inner.visible=cut;deck.visible=k!=4;
tanks.forEach(m=>{m.scale.y=k==6?.2+clamp(u/6):.2;m.position.y=-.9+.25*m.scale.y});
stone.visible=k==1;stone.position.y=3.5-clamp((u-1.5)/3)*7;stone.rotation.set(t,t*.7,0);
up.visible=k==2||k==3||k==7;down.visible=k==2||k==7;const g=clamp(u/1.5);up.position.set(5,-.5,2);down.position.set(-5,3,2);up.scale.setScalar(g*1.8);down.scale.setScalar(g*1.8);
sea.material.opacity=k==3||cut?.55:.93;ship.position.z=foam.position.z=k==7?u*.7:0;
// camera: new framing every 3.5 s with drift
const s=shots[k],z=[1,.78,1.15][n%3],a=(n%2?-.25:0)+(u%3.5)*.025;cam.position.set(s[0]*z,s[1]*z,s[2]*z).applyAxisAngle(T.Object3D.DEFAULT_UP,a);cam.lookAt(0,k==1||k==8?0:1,0);const under=cam.position.y<0;S.fog.color.copy(under?deep:haze);S.fog.near=under?5:70;S.fog.far=under?90:240;sky.visible=!under;S.background=deep;cam.updateMatrixWorld();
// host stays in the lower left third of the view, above the lower 22%
V.set(-.52,-.5,.5).unproject(cam).sub(cam.position).normalize();host.position.copy(cam.position).addScaledVector(V,11);
host.scale.setScalar(.9);host.rotation.y=Math.atan2(cam.position.x-host.position.x,cam.position.z-host.position.z)+.2*Math.sin(t*.7);
mouth.scale.set(1,.15+env*.9,.4);const bl=(t%3.7)<.14?.1:1;eyes.forEach(e=>e.scale.y=bl);
head.rotation.set(env*.08,.15*Math.sin(t*.9),.05*Math.sin(t*1.4));
const point=n%2;arms[1].rotation.z=point?2.1:.25+env*.5;arms[0].rotation.z=point?-.2:-.25-env*.5;
R.render(S,cam);out.setTransform(1.5,0,0,1.5,0,0);out.drawImage(R.domElement,0,0,W,H);
const blur=1-clamp(Math.min(u,starts[j+1]?starts[j+1]-t:9)/.25);if(j&&blur>0){out.globalAlpha=.3*blur;for(const d of[-60,-30,30,60])out.drawImage(R.domElement,d*blur,0,W,H);out.globalAlpha=1}
out.font='bold 40px sans-serif';out.textAlign='center';const w=out.measureText(pills[k]).width+56;out.fillStyle='#fff';out.beginPath();out.roundRect(360-w/2,120,w,76,38);out.fill();out.fillStyle='#10222e';out.fillText(pills[k],360,172);
// captions: 3 words at a time, spoken word in orange
let l=0;while(l<CAP.length-1&&t>=CAP[l+1][0][1])l++;const ws=CAP[l];let i=0;while(i<ws.length-1&&t>=ws[i+1][1])i++;
const ch=ws.slice(i-i%3,i-i%3+3);out.font='bold 44px "Noto Sans Telugu",sans-serif';out.textAlign='left';
const gap=14,tw=ch.reduce((a,x)=>a+out.measureText(x[0]).width+gap,-gap),f=Math.min(1,648/tw);
out.save();out.translate(360-tw*f/2,998);out.scale(f,f);let x=0;out.lineWidth=7;out.lineJoin='round';out.strokeStyle='#08141c';
for(const q of ch){out.strokeText(q[0],x,0);out.fillStyle=q==ws[i]?'#FC8624':'#fff';out.fillText(q[0],x,0);x+=out.measureText(q[0]).width+gap}out.restore();
out.font='24px sans-serif';out.fillStyle='rgba(255,255,255,.45)';out.fillText('@SatishKumarPeddi',24,44)}
$('s').max=D;$('s').oninput=()=>au.currentTime=+$('s').value;
const toggle=()=>au.paused?au.play():au.pause();$('p').onclick=toggle;au.onplay=au.onpause=()=>$('p').textContent=au.paused?'Play':'Pause';
$('r').onclick=()=>{const ac=new AudioContext(),dst=ac.createMediaStreamDestination(),src=ac.createMediaElementSource(au);src.connect(dst);src.connect(ac.destination);
const st=$('c').captureStream(30);st.addTrack(dst.stream.getAudioTracks()[0]);const mr=new MediaRecorder(st),ch=[];mr.ondataavailable=e=>ch.push(e.data);
mr.onstop=()=>{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob(ch,{type:'video/webm'}));l.download='explainer.webm';l.click()};
au.currentTime=0;au.onended=()=>mr.stop();mr.start();au.play();$('r').disabled=true};
(function loop(){frame(au.currentTime);if(!au.paused)$('s').value=au.currentTime;requestAnimationFrame(loop)})();
