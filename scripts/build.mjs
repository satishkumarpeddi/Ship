import {buildSync} from 'esbuild';import fs from 'fs';import {execSync} from 'child_process';
const raw=execSync('ffmpeg -v error -i assets/audio/voice.mp3 -ac 1 -ar 3000 -f s16le -',{maxBuffer:1e8});
const env=[];for(let i=0;i+200<=raw.length;i+=200){let s=0;for(let j=0;j<200;j+=2)s+=raw.readInt16LE(i+j)**2;env.push(Math.sqrt(s/100))}
const max=[...env].sort((a,b)=>a-b)[env.length*.95|0],e=env.map(v=>+Math.min(1,v/max).toFixed(2));
const js=buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,write:false}).outputFiles[0].text;
const a=fs.readFileSync('assets/audio/voice.mp3').toString('base64');
fs.writeFileSync('explainer.html',`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><body style="margin:0;background:#071521;color:#fff;font:14px sans-serif;text-align:center"><canvas id=c width=720 height=1280 style="height:92vh;max-width:100%"></canvas><div><button id=p>Play</button> <input id=s type=range min=0 step=.03 value=0> <button id=r>Record video</button></div><audio id=a src="data:audio/mpeg;base64,${a}"></audio><script>const ENV=${JSON.stringify(e)};${js.replaceAll('</script','<\\/script')}</script>`);
