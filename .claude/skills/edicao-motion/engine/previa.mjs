// folha de prévia rápida. uso: node previa.mjs /abs/cena.html folha.jpg COLUNAS t1 t2 ...
import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
import {execFileSync as x} from 'child_process';import fs from 'fs';import path from 'path';
const [h,out,cols,...ts]=process.argv.slice(2);const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERRO',e.message));p.on('requestfailed',r=>console.log('falhou',r.url().slice(0,150)));
await p.goto('file://'+path.resolve(h));await p.evaluate(()=>document.fonts.ready);fs.rmSync('/tmp/motion-previa',{recursive:true,force:true});fs.mkdirSync('/tmp/motion-previa');
let i=0;for(const t of ts){await p.evaluate(t=>M.seek(t),+t);await p.screenshot({path:`/tmp/motion-previa/${String(i++).padStart(3,'0')}.jpg`,type:'jpeg',quality:85})}await b.close();
x('ffmpeg',['-y','-v','error','-i','/tmp/motion-previa/%03d.jpg','-vf',`scale=300:-1,tile=${cols}x${Math.ceil(ts.length/cols)}`,'-frames:v','1','-q:v','3',out]);
