import * as T from 'three';
import {host3d} from './host3d.js';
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
// rain and spray
function dots(n,size){const g=new T.BufferGeometry(),a=new Float32Array(n*3);for(let i=0;i<a.length;i++)a[i]=((Math.sin(i*91.7)*4375.5)%1)*(i%3==1?30:40);g.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(g,new T.PointsMaterial({color:0xd8eef5,size,transparent:true,opacity:.7}));p.frustumCulled=false;S.add(p);return p}
const rain=dots(3000,.12),splash=dots(500,.22);
// stone, arrows
const stone=add(S,new T.DodecahedronGeometry(.8),0x6c7378,4,3,3);
function arrow(c,dir){const g=G();add(g,new T.CylinderGeometry(.18,.18,2),c,0,dir,0);add(g,new T.ConeGeometry(.5,.8,16),c,0,dir*2.3,0).rotation.z=dir<0?Math.PI:0;return g}
const up=arrow(0x52d273,1),down=arrow(0xff5a4d,-1);
const ball8=add(S,ball(.8),0x8d969c),bowl=G();add(bowl,new T.SphereGeometry(1.4,32,16,0,Math.PI*2,Math.PI/2,Math.PI/2),M(0x8d969c,{side:T.DoubleSide}),0,0,0,false);
// timeline: scene starts snap to the quietest moment near each target
const acting='shock point jump shrug think cheer explain run fight cheer jump explain think explain point explain thumb smile think explain point explain explain thumb cheer warn shock run shock think explain explain fight smile shrug explain jump thumb smile'.split(' ').map(a=>a=='warn'?'point':a);
const info=['','','Cargo ships can carry thousands of containers','','Question: weight alone, or density?','Buoyancy: the upward push of a fluid','','','Steel: about 7,850 kg per cubic metre','Same steel, more volume, more water moved','','Archimedes lived in Syracuse, about 2,200 years ago','','Upward force = weight of displaced water','','Sea water: about 1,025 kg per cubic metre','','','','Most of a hull is open space','Air: only about 1.2 kg per cubic metre','Average density must stay below sea water','Floating: buoyancy equals weight','','','Flooding adds weight inside the hull','Bulkheads limit how far water spreads','','Stability: the ship rights itself after a roll','Heavy engines and fuel sit low','Low centre of gravity helps stability','','','','Weight down, buoyancy up, in balance','','','',''];
const D=ENV.length/30,first=[0,1,2,7,11,16,18,24,27,32],kind=[0,1,0,8,3,2,4,5,6,7];
const starts=CAP.map(l=>l[0][1]),line=[0,1,0,9,0,2,2,8,8,8,8,3,3,3,3,3,2,0,4,4,4,4,2,0,5,5,5,9,6,6,6,9,7,2,3,1,0,2,7];kind.length=0;kind.push(...line);
const pills=['Heavy ship, still floats?','A stone sinks','Water pushes up','Displaced water','Hollow hull, mostly air','Separate compartments','Ballast keeps it steady','So, it floats','Solid sinks, bowl floats','Against the storm'];
const shots=[[22,5,32],[10,3,13],[36,3,6],[30,-3.5,16],[20,9,26],[18,14,24],[7,1.6,36],[26,5,-44],[1,4,13],[17,3.5,24]];
const clamp=v=>Math.min(1,Math.max(0,v)),V=new T.Vector3();
function frame(t){let j=0;while(j<starts.length-1&&t>=starts[j+1])j++;const k=kind[j],u=t-starts[j],n=u/3.5|0,env=ENV[t*30|0]||0;
const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=base[i*3],z=base[i*3+2];p.setY(i,(k==9?5:1)*.22*Math.sin(x*.35+z*.12+t*1.4)+.14*Math.sin(z*.6+t*1.9)+.07*Math.sin((x+z)*1.3+t*2.6)-.15)}p.needsUpdate=true;sg.computeVertexNormals();
ball8.visible=bowl.visible=k==8;ball8.position.set(-1.6,2.5-4*clamp((u-1)/3),3);bowl.position.set(1.6,.45+.08*Math.sin(t*2),3);ship.visible=k!=8;
ship.position.y=.15+.08*Math.sin(t*1.3);ship.rotation.z=Math.sin(t*1.1)*(k==6?.16*Math.exp(-u/5):k==9?.11:.02);ship.rotation.x=k==9?.05*Math.sin(t*1.5):0;
rain.visible=k==9;rain.position.y=-(t*18%10);R.toneMappingExposure=k==9?.45+(t%3.1<.1?1:0):1;
splash.visible=k==1||k==8||k==9;const sp=splash.geometry.attributes.position;for(let i=0;i<500;i++){const q=(t*.9+i*.137)%1,a=i*2.4,r=q*(1+i%5*.5);if(k==9)sp.setXYZ(i,Math.cos(a)*r+(i%2?2:-2),q*(1-q)*14,8+Math.sin(a)*r*2);else sp.setXYZ(i,(k==8?-1.6:4)+Math.cos(a)*r,q*(1-q)*6,3+Math.sin(a)*r)}sp.needsUpdate=true;
const cut=k>=4&&k<=6;for(const q of[shell,top]){q.opacity=cut?.18:1;q.depthWrite=!cut}foam.visible=k!=8&&k!=1;inner.visible=cut;deck.visible=k!=4;
tanks.forEach(m=>{m.scale.y=k==6?.2+clamp(u/6):.2;m.position.y=-.9+.25*m.scale.y});
stone.visible=k==1;stone.position.y=3.5-clamp((u-.5)/2)*7;stone.rotation.set(t,t*.7,0);
up.visible=k==2||k==3||k==7;down.visible=k==2||k==7;const g=clamp(u/1.5);up.position.set(5,-.5,2);down.position.set(-5,3,2);up.scale.setScalar(g*1.8);down.scale.setScalar(g*1.8);
sea.material.opacity=k==3||cut?.55:.93;ship.position.z=foam.position.z=k==7?u*.7:0;
// camera: new framing every 3.5 s with drift
const s=shots[k],z=[1,.78,1.15][n%3]*(1.18-.025*Math.min(u,9)),a=(n%2?-.25:0)+(u%3.5)*.025;cam.position.set(s[0]*z,s[1]*z,s[2]*z).applyAxisAngle(T.Object3D.DEFAULT_UP,a);cam.lookAt(0,k==1||k==8?0:1,0);const under=cam.position.y<0;S.fog.color.copy(under?deep:haze);S.fog.near=under?5:70;S.fog.far=under?90:240;sky.visible=!under;S.background=deep;cam.updateMatrixWorld();
R.render(S,cam);out.setTransform($('c').width/720,0,0,$('c').width/720,0,0);out.drawImage(R.domElement,0,0,W,H);
const blur=1-clamp(Math.min(u,starts[j+1]?starts[j+1]-t:9)/.25);if(j&&blur>0){out.globalAlpha=.3*blur;for(const d of[-60,-30,30,60])out.drawImage(R.domElement,d*blur,0,W,H);out.globalAlpha=1}
let h=0;while(h<CAP.length-1&&t>=CAP[h+1][0][1])h++;const since=t-CAP[h][0][1];

const vg=out.createRadialGradient(360,560,260,360,640,860);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,8,18,.7)');out.fillStyle=vg;out.fillRect(0,0,720,1280);
out.fillStyle='rgba(255,220,160,.35)';for(let i=0;i<70;i++){out.beginPath();out.arc((i*137+t*(6+i%5*3))%720,(i*89+1280-t*(4+i%7))%1280,1+i%3*.7,0,7);out.fill()}
out.globalAlpha=$('cPill').checked?1:0;
out.font='bold 40px sans-serif';out.textAlign='center';const w=out.measureText(pills[k]).width+56;out.fillStyle='#fff';out.beginPath();out.roundRect(360-w/2,120,w,76,38);out.fill();out.fillStyle='#10222e';out.fillText(pills[k],360,172);
out.globalAlpha=1;
if($('cHost').checked){const spots=[-1.5,1.4,0,-1.3,1.3],from=h?spots[(h-1)%5]:-3,to=spots[h%5],run=acting[h]=='run',dur=Math.max(.5,Math.abs(to-from)/(run?3:1.5)),q=clamp(since/dur),move=q<1;
out.drawImage(host3d(t,{x:from+(to-from)*q,move,face:Math.sign(to-from),act:acting[h],prev:acting[h-1],k:clamp((since-(move?dur*.7:0))/.3),m:au.paused?0:ENV[t*30|0]||0}),0,660,720,620)}
if(info[h]&&$('cPill').checked){out.save();out.globalAlpha=clamp(since/.4);out.font='28px sans-serif';out.textAlign='center';const iw=Math.min(680,out.measureText(info[h]).width+44);out.fillStyle='rgba(5,18,28,.72)';out.fillRect(360-iw/2,214,iw,52);out.fillStyle='#ffd98a';out.fillText(info[h],360,250,iw-30);out.restore()}
// captions: 3 words at a time, spoken word in orange
let l=0;while(l<CAP.length-1&&t>=CAP[l+1][0][1])l++;const ws=CAP[l];let i=0;while(i<ws.length-1&&t>=ws[i+1][1])i++;
const ch=ws.slice(i-i%3,i-i%3+3);out.font='bold 44px "Noto Sans Telugu",sans-serif';out.textAlign='left';
const gap=14,tw=ch.reduce((a,x)=>a+out.measureText(x[0]).width+gap,-gap),f=Math.min(1,648/tw);
out.save();out.globalAlpha=$('cCap').checked?1:0;out.translate(360-tw*f/2,$('cHost').checked?850:998);out.scale(f,f);let x=0;out.lineWidth=7;out.lineJoin='round';out.strokeStyle='#08141c';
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
$('res').onchange=()=>{const w=+$('res').value;$('c').width=w;$('c').height=w*16/9;R.setSize(w,w*16/9,false)};
$('spd').onchange=()=>au.playbackRate=+$('spd').value;$('fs').onclick=()=>$('c').requestFullscreen();
onkeydown=e=>{if(e.code=='Space'){e.preventDefault();toggle()}if(e.key=='c')$('cCap').checked^=1;if(e.key=='ArrowRight')au.currentTime+=2;if(e.key=='ArrowLeft')au.currentTime-=2};
(function loop(){let n=0;while(n<CAP.length-1&&au.currentTime>=CAP[n+1][0][1])n++;if(n!==cur){rows[cur]?.classList.remove('on');rows[n].classList.add('on');rows[n].scrollIntoView({block:'nearest'});cur=n}frame(au.currentTime);if(!au.paused)$('s').value=au.currentTime;requestAnimationFrame(loop)})();
