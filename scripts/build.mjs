import {buildSync} from 'esbuild';import fs from 'fs';import {execSync} from 'child_process';
const raw=execSync('ffmpeg -v error -i assets/audio/voice.mp3 -ac 1 -ar 3000 -f s16le -',{maxBuffer:1e8});
const env=[];for(let i=0;i+200<=raw.length;i+=200){let s=0;for(let j=0;j<200;j+=2)s+=raw.readInt16LE(i+j)**2;env.push(Math.sqrt(s/100))}
const max=[...env].sort((a,b)=>a-b)[env.length*.95|0],e=env.map(v=>+Math.min(1,v/max).toFixed(2));
// align: pick pauses so line lengths match text length (not a transcript)
const L=fs.readFileSync('script.txt','utf8').trim().split('\n'),N=L.length,D=e.length/30;
const med=[...e].sort((a,b)=>a-b)[e.length>>1],c=[[0,0]];
for(let i=0,a=-1;i<e.length;i++){if(e[i]<med*.35){if(a<0)a=i}else{if(a>0&&i-a>=4)c.push([(a+i)/60,(i-a)/30]);a=-1}}
c.push([D,0]);const w=L.map(l=>l.length),per=D/w.reduce((a,b)=>a+b);
const F=[...Array(N+1)].map(()=>Array(c.length).fill(1e9)),P=F.map(r=>r.slice());F[0][0]=0;
for(let i=1;i<=N;i++)for(let j=1;j<c.length;j++)for(let k=0;k<j;k++){const v=F[i-1][k]+Math.log((c[j][0]-c[k][0])/(w[i-1]*per))**2-.3*Math.min(c[j][1],.6);if(v<F[i][j]){F[i][j]=v;P[i][j]=k}}
if(F[N][c.length-1]>=1e9)throw Error('too few pauses');
const cuts=[D];for(let i=N,j=c.length-1;i;i--){j=P[i][j];cuts.unshift(c[j][0])}
const CAP=L.map((l,i)=>{const ws=l.split(' '),n=ws.join('').length;let t=cuts[i];return ws.map(x=>{const a=t;t+=(cuts[i+1]-cuts[i])*x.length/n;return[x,+a.toFixed(2),+t.toFixed(2)]})});
const ts=t=>new Date(t*1000).toISOString().slice(11,23);
fs.writeFileSync('captions.vtt','WEBVTT\n\n'+L.map((l,i)=>ts(cuts[i])+' --> '+ts(cuts[i+1])+'\n'+l).join('\n\n')+'\n');
const POSES=Object.fromEntries(fs.readdirSync('assets/host').map(f=>[f.slice(0,-4),'data:image/png;base64,'+fs.readFileSync('assets/host/'+f).toString('base64')]));
const js=buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,write:false}).outputFiles[0].text;
const a=fs.readFileSync('assets/audio/voice.mp3').toString('base64');
fs.writeFileSync('explainer.html',`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><body style="margin:0;background:#071521;color:#fff;font:14px sans-serif;text-align:center"><canvas id=c width=1080 height=1920 style="height:92vh;max-width:100%"></canvas><div><button id=p>Play</button> <input id=s type=range min=0 step=.03 value=0> <button id=r>Record video</button></div><audio id=a src="data:audio/mpeg;base64,${a}"></audio><script>const POSES=${JSON.stringify(POSES)},ENV=${JSON.stringify(e)},CAP=${JSON.stringify(CAP)};${js.replaceAll('</script','<\\/script')}</script>`);
