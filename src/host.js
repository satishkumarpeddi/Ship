// rigged 2D host; origin is between the feet, about 320 units tall
const INK='#1b1012',RED='#9c1634',SKIN='#f0ad7c',HAIR='#2e1a14',rad=Math.PI/180;
// arm angles in degrees from hanging down, positive = outward: [Lupper,Lfore,Rupper,Rfore]
const POSE={rest:[14,6,14,6],explain:[32,85,32,85],point:[14,6,95,100],shock:[50,210,50,210],think:[20,-70,35,205],shrug:[45,120,45,120],thumb:[14,6,65,165],cheer:[140,170,140,170],cross:[30,-80,30,-80],warn:[14,6,100,175],laugh:[40,-40,40,-40]};
export function host(c,o){const{t,x,y,walk,face,now,prev,k,mouth}=o;
const line=(pts,w,col)=>{for(const[W,C]of[[w+8,INK],[w,col]]){c.lineWidth=W;c.strokeStyle=C;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}};
const oval=(x,y,a,b,col,edge=true)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=col;c.fill();if(edge){c.lineWidth=4;c.strokeStyle=INK;c.stroke()}};
c.save();c.translate(x,y);c.lineCap=c.lineJoin='round';
oval(0,4,70,11,'rgba(0,0,0,.35)',false);
const ph=t*9,bob=walk?Math.abs(Math.sin(ph))*7:Math.sin(t*2.2)*2;c.translate(0,-bob);
for(const d of[-1,1]){const s=walk?Math.sin(ph+(d>0?Math.PI:0)):0,l=walk?Math.max(0,Math.cos(ph+(d>0?Math.PI:0))):0;
const foot=[d*20+s*34*(face||1),-10-l*18+bob];line([[d*17,-105],[d*20+s*14*face,-58-l*10],foot],23,'#35588c');oval(foot[0]+face*8,foot[1]+5,22,11,'#f5f5f5');oval(foot[0]+face*8,foot[1]+10,20,4,RED,false)}
c.fillStyle=RED;c.lineWidth=4;c.strokeStyle=INK;c.beginPath();c.roundRect(-46,-205,92,110,[34,34,14,14]);c.fill();c.stroke();
line([[-26,-125],[-18,-142],[18,-142],[26,-125]],1,'#6f0f25');for(const d of[-1,1])line([[d*12,-196],[d*14,-160]],3,'#fff');
const A=POSE[prev]||POSE.explain,B=POSE[now]||POSE.explain,a=A.map((v,i)=>v+(B[i]-v)*k);
if(walk){const s=Math.sin(ph)*30;a.splice(0,4,14-s,20-s,14+s,20+s)}
for(const[j,d]of[[0,-1],[2,1]]){const u=a[j]*rad,f=(a[j+1]+mouth*14*Math.sin(t*7+j))*rad,S=[d*38,-188],E=[S[0]+d*Math.sin(u)*52,S[1]+Math.cos(u)*52],H=[E[0]+d*Math.sin(f)*48,E[1]+Math.cos(f)*48];
line([S,E,H],20,RED);if(d<0)line([[H[0]*.82+E[0]*.18,H[1]*.82+E[1]*.18],[H[0]*.9+E[0]*.1,H[1]*.9+E[1]*.1]],24,'#222');oval(H[0],H[1],14,14,SKIN);
const tip=(dx,dy)=>line([H,[H[0]+dx,H[1]+dy]],8,SKIN);if(d>0&&now=='point')tip(32,-2);if(d>0&&now=='warn')tip(0,-32);if(d>0&&now=='thumb')tip(-2,-28)}
c.translate(face*4,-258);c.rotate(Math.sin(t*1.7)*.04+(now=='think'?.1:0)+mouth*.03);
for(const d of[-1,1])oval(d*52,4,11,15,SKIN);oval(0,0,52,58,SKIN);
c.fillStyle=HAIR;c.beginPath();c.moveTo(-50,8);c.quadraticCurveTo(-46,70,0,68);c.quadraticCurveTo(46,70,50,8);c.quadraticCurveTo(30,34,0,28);c.quadraticCurveTo(-30,34,-50,8);c.fill();
for(const[hx,hy,r]of[[-44,-26,20],[-32,-48,23],[-8,-60,26],[20,-58,25],[40,-40,21],[50,-18,14],[6,-44,20],[-18,-38,16],[30,-68,12],[-30,-70,10]])oval(hx,hy,r,r*.85,HAIR,false);
const blink=t%3.6<.14,big=now=='shock'?1.3:1,happy=now=='laugh'||now=='cheer'||now=='thumb';
for(const d of[-1,1]){const ex=d*21+face*3;
if(blink||happy)line([[ex-12,-4],[ex,-10],[ex+12,-4]],2,INK);else{oval(ex,-6,13*big,15*big,'#fff');oval(ex+face*4,-5,6,7,'#4a2414',false);oval(ex+face*4+2,-8,2,2,'#fff',false)}
const tilt=now=='warn'||now=='cross'?8:now=='shrug'?-6:0,lift=now=='shock'?-10:now=='think'&&d>0?-9:0;
line([[ex-d*13,-28+tilt+lift],[ex+d*13,-30+lift]],5,HAIR)}
line([[face*3,0],[face*9,13],[face*2,15]],2,'#c9774f');
if(mouth>.12){const w=13+5*Math.sin(t*13),h=4+mouth*15;oval(face*3,34,w,h,'#4a0d12');oval(face*3,34-h*.55,w*.7,3,'#fff',false);oval(face*3,34+h*.5,w*.55,h*.3,'#d9636a',false)}
else line(now=='warn'||now=='cross'||now=='think'?[[-11,36],[11,33]]:[[-15,30],[0,39],[15,30]],3,INK);
c.restore()}
