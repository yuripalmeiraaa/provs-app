#!/usr/bin/env node
// uso: node render.mjs cena.html saida.mp4 [--audio voz.wav] [--sub 6] [--crf 20] [--escala 1] [--de 0] [--ate 5] [--folha folha.jpg] [--partes 4] [--sfx 0.35]
import {createRequire} from 'module';import {spawn,spawnSync} from 'child_process';import {writeFileSync,mkdtempSync,rmSync} from 'fs';import {tmpdir} from 'os';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const [html,out,...r]=process.argv.slice(2);if(!out){console.error('uso: render.mjs cena.html saida.mp4');process.exit(1)}
const o={};for(let i=0;i<r.length;i+=2)o[r[i].slice(2)]=r[i+1];
const sub=+(o.sub||6),esc=+(o.escala||1),here=path.dirname(fileURLToPath(import.meta.url)),tmp=mkdtempSync(path.join(tmpdir(),'motion-'));
const run=(c,a)=>{const x=spawnSync(c,a,{stdio:'inherit'});if(x.status)throw Error(c+' falhou')};
const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({deviceScaleFactor:esc});
let erro;p.on('pageerror',e=>erro=e);
await p.goto(pathToFileURL(path.resolve(html)).href);await p.evaluate(()=>document.fonts.ready);
if(erro)throw erro;
const m=await p.evaluate(()=>M.meta());await p.setViewportSize({width:m.w,height:m.h});
const shot=async t=>{await p.evaluate(t=>M.seek(t),t);if(erro)throw erro;return p.screenshot({type:'jpeg',quality:95})};
const de=+(o.de||0),ate=+(o.ate||m.dur),N=Math.round((ate-de)*m.fps);
const mudo=o.mudo?out:path.join(tmp,'v.mp4'),t0=Date.now();
if(o.partes){ // divide em processos paralelos e concatena
  await b.close();const k=+o.partes,fs=[];const pr=[...Array(k)].map((_,i)=>{const f=path.join(tmp,`p${i}.mp4`);fs.push(`file '${f}'`);const q=x=>String(de+Math.round(N*x/k)/m.fps);
    return new Promise((ok,no)=>spawn('node',[fileURLToPath(import.meta.url),html,f,'--mudo','1','--sub',String(sub),'--escala',String(esc),'--crf',o.crf||'20','--de',q(i),'--ate',q(i+1)],{stdio:['ignore','inherit','inherit']}).on('close',c=>c?no(Error('parte '+i)):ok()))});
  await Promise.all(pr);writeFileSync(path.join(tmp,'l.txt'),fs.join('\n'));run('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',path.join(tmp,'l.txt'),'-c','copy',mudo]);
}else{
// cada quadro entra `sub` vezes; tmix tira a média (obturador 180°)
const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',String(m.fps*sub),'-i','-','-vf',(sub>1?`tmix=frames=${sub},select='eq(mod(n,${sub}),${sub-1})',setpts=N/(${m.fps}*TB),`:'')+'format=yuv420p','-r',String(m.fps),'-c:v','libx264','-crf',o.crf||'20','-preset','medium',mudo],{stdio:['pipe','inherit','inherit']});
const fim=new Promise((ok,no)=>ff.on('close',c=>c?no(Error('ffmpeg '+c)):ok()));
const w=x=>new Promise(k=>ff.stdin.write(x)?k():ff.stdin.once('drain',k));
for(let i=0;i<N;i++){const t=de+i/m.fps;
  if(sub>1&&await p.evaluate(t=>M.inBlur(t),t))for(let k=0;k<sub;k++)await w(await shot(t+k/sub*.5/m.fps));
  else{const s=await shot(t);for(let k=0;k<sub;k++)await w(s)}
  if(i%60==0)process.stderr.write(`\r${i}/${N} quadros ${((Date.now()-t0)/1e3).toFixed(0)}s`)}
ff.stdin.end();await fim;await b.close();}
if(o.mudo){rmSync(tmp,{recursive:true});process.exit(0)}
const j=path.join(tmp,'s.json'),wav=path.join(tmp,'s.wav');writeFileSync(j,JSON.stringify({dur:ate-de,sfx:m.sfx.map(s=>({...s,t:s.t-de}))}));
run('python3',[path.join(here,'sfx.py'),j,wav]);
const a=o.audio?['-ss',String(de),'-i',o.audio]:[];
run('ffmpeg',['-y','-v','error','-i',mudo,'-i',wav,...a,'-filter_complex',o.audio?`[1:a]volume=${o.sfx||.35}[s];[2:a]aresample=48000,volume=0.85[v];[s][v]amix=2:duration=first:normalize=0,alimiter=limit=0.89:level=0[a]`:'[1:a]alimiter=limit=0.9[a]','-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-t',String(N/m.fps),'-movflags','+faststart',out]);
if(o.folha)run('ffmpeg',['-y','-v','error','-i',out,'-vf',"fps=3,scale=216:-1,drawtext=text='%{pts\\:hms}':fontsize=18:fontcolor=yellow:box=1:boxcolor=black,tile=9x"+Math.ceil((ate-de)*3/9),'-frames:v','1',o.folha]);
rmSync(tmp,{recursive:true});console.error('\nok',out,((Date.now()-t0)/1e3).toFixed(0)+'s');
