// Motor determinístico: tudo é função de t (segundos). Nada de CSS animation, setTimeout ou Math.random.
(() => {
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const E={
  lin:x=>x, in:x=>x*x*x, out:x=>1-(1-x)**3, io:x=>x<.5?4*x**3:1-(-2*x+2)**3/2,
  expoOut:x=>x>=1?1:1-2**(-10*x), expoIn:x=>x<=0?0:2**(10*x-10),
  whip:x=>x<.5?2**(20*x-10)/2*(x>0):(2-2**(-20*x+10))/2,
  back:x=>1+2.7*(x-1)**3+1.7*(x-1)**2,
};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// tw(t, t0, t1, de, para, ease)
const tw=(t,t0,t1,a=0,b=1,e=E.out)=>a+(b-a)*e(clamp((t-t0)/(t1-t0)));
// keyframes: kf(t, [[tempo,valor,ease?],...])
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0])return tw(t,k[i-1][0],k[i][0],k[i-1][1],k[i][1],k[i][2]||E.io);return k.at(-1)[1]};
// .c é centrado no palco; x/y são deslocamentos do centro
const set=(el,{x=0,y=0,s=1,sx=1,sy=1,r=0,o=1,blur=0,f=''}={})=>{
  el.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px) rotate(${r}deg) scale(${s*sx},${s*sy})`;
  el.style.opacity=o; el.style.filter=(blur>.2?`blur(${blur}px) `:'')+f;};
const split=el=>{const t=el.textContent;el.textContent='';return[...t].map(c=>{const s=document.createElement('span');s.className='l';s.textContent=c;el.append(s);return s})};
// letras em cascata: sobem, giram e desembaçam
const lettersIn=(ls,t,{d=.28,st=.03,y=60,r=18,s=.6,blur=10}={})=>ls.forEach((l,i)=>{
  const p=E.expoOut(clamp((t-i*st)/d));l.style.transform=`translateY(${(1-p)*y}%) rotate(${(1-p)*r}deg) scale(${s+(1-s)*p})`;
  l.style.opacity=clamp(p*1.6);l.style.filter=p<.97?`blur(${(1-p)*blur}px)`:''});
const type=(el,txt,t,cps=28,cursor='')=>{const n=Math.floor(clamp(t*cps,0,txt.length));el.textContent=txt.slice(0,n)+(cursor&&(n<txt.length||t*2%1<.5)?cursor:'')};
// legenda: words=[{w,s,e}], n palavras por vez
const captions=(el,words,t,n=1)=>{let i=-1;words.forEach((w,k)=>{if(t>=w.s)i=k});
  if(i<0||t>words[i].e+.25){el.textContent='';return-1}
  const g=Math.floor(i/n)*n;el.textContent=words.slice(g,n>1?g+n:g+1).map(w=>w.w).join(' ');return i};
// rasga um elemento em pedaços irregulares; devolve função (p 0..1, px)
const shatter=(el,{n=8,seed=7,jag=2.2}={})=>{const R=rng(seed),wrap=document.createElement('div');
  wrap.className=el.className;wrap.style.cssText=el.style.cssText;wrap.style.width=el.offsetWidth+'px';wrap.style.height=el.offsetHeight+'px';
  const cs0=getComputedStyle(el),bg=cs0.background,rad=cs0.borderRadius;wrap.style.background='none';wrap.style.overflow='visible';
  const cx=50+(R()-.5)*14,cy=48+(R()-.5)*14,edge=a=>{const c=Math.cos(a),s=Math.sin(a),k=Math.min(c?(c>0?100-cx:cx)/Math.abs(c):1e9,s?(s>0?100-cy:cy)/Math.abs(s):1e9);return[cx+c*k,cy+s*k]};
  const cr=[[0,0],[100,0],[100,100],[0,100]].map(([x,y])=>[(Math.atan2(y-cy,x-cx)+7*Math.PI)%(2*Math.PI),[x,y]]);
  const A=[...Array(n)].map((_,i)=>(i+.15+R()*.7)/n*2*Math.PI),norm=a=>(a+Math.PI)%(2*Math.PI);
  const rays=A.map(a=>{const[x,y]=edge(a);return[...Array(13)].map((_,i)=>{const k=i/12,j=i&&i<12?(R()-.5)*jag*2:0;return[cx+(x-cx)*k-Math.sin(a)*j,cy+(y-cy)*k+Math.cos(a)*j]})});
  const P=A.map((a,i)=>{const b=A[(i+1)%n]+(i==n-1?2*Math.PI:0),mid=(a+b)/2;
    const cs=cr.map(([q,p])=>{let v=q-Math.PI;while(v<a)v+=2*Math.PI;return[v,p]}).filter(([v])=>v<b).sort((u,v)=>u[0]-v[0]).map(v=>v[1]);
    const poly=[...rays[i],...cs,...[...rays[(i+1)%n]].reverse()];
    const c=el.cloneNode(true);c.removeAttribute('id');c.className='';c.style.cssText=`position:absolute;inset:0;background:${bg};border-radius:${rad};clip-path:polygon(${poly.map(p=>p[0].toFixed(2)+'% '+p[1].toFixed(2)+'%').join(',')})`;
    wrap.append(c);return{c,mid,r:(R()-.5)*70,k:.7+R()*.6}});
  el.after(wrap);wrap.style.visibility='hidden';
  const f=(p,px=900)=>{const on=p>0;el.style.visibility=on?'hidden':'';wrap.style.visibility=on?'':'hidden';
    P.forEach(q=>{const e=p*q.k*px;q.c.style.transform=`translate(${Math.cos(q.mid)*e}px,${Math.sin(q.mid)*e}px) rotate(${q.r*p}deg)`})};
  f.wrap=wrap;return f};
// texturas
const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c.toDataURL()};
const noiseURL=(a=40,seed=3)=>tex(512,512,(g,w,h)=>{const R=rng(seed),d=g.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=R()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=a}g.putImageData(d,0,0)});
const paper=(el,{cor='#efeee9',seed=5}={})=>{const u=tex(1080,1080,(g,w,h)=>{const R=rng(seed);g.strokeStyle='#0003';for(let i=0;i<46;i++){g.lineWidth=.6+R();g.beginPath();const x=R()*w,y=R()*h;g.moveTo(x,y);g.quadraticCurveTo(x+R()*16,y+R()*16-8,x+R()*22-6,y+R()*14);g.stroke()}});
  el.style.background=`radial-gradient(ellipse at 50% 45%,#0000 42%,#0004 115%),url(${u}),url(${noiseURL(16)}),${cor}`};

const M={E,tw,kf,clamp,rng,set,split,lettersIn,type,captions,shatter,paper,noiseURL,_sc:[],_bl:[],_fx:[],_ov:[],_media:[],
  init({w=1080,h=1920,dur,fps=30}){Object.assign(M,{w,h,dur,fps});const s=M.stage=document.getElementById('stage');s.style.width=w+'px';s.style.height=h+'px';
    document.body.insertAdjacentHTML('beforeend',`<svg width=0 height=0 style="position:absolute"><filter id=rgb x=-10% width=120%><feColorMatrix in=SourceGraphic values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result=r /><feOffset in=r id=rgbR dx=0 result=r2 /><feColorMatrix in=SourceGraphic values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result=g /><feColorMatrix in=SourceGraphic values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result=b /><feOffset in=b id=rgbB dx=0 result=b2 /><feBlend in=r2 in2=g mode=screen result=m /><feBlend in=m in2=b2 mode=screen /></filter></svg>`);return M},
  // cena visível em [t0,t1); fn(tempoLocal, tempoGlobal, el)
  scene(q,t0,t1,fn){M._sc.push({el:typeof q=='string'?document.querySelector(q):q,t0,t1,fn});return M},
  over(fn){M._ov.push(fn);return M},              // roda sempre, por cima
  blur(...r){M._bl.push(...r);return M},          // trechos [t0,t1] com desfoque de movimento
  sfx(t,nome,g=1){M._fx.push({t,nome,g});return M}, // whoosh hit tick riser glitch rip pop
  // vídeo real: quadros extraídos por engine/quadros.sh -> pasta/00001.jpg
  video(img,dir,fps,n,{ini=0,ext='jpg'}={}){const o={img,at:t=>`${dir}/${String(clamp(Math.floor((t+ini)*fps+1e-4)+1,1,n)).padStart(5,'0')}.${ext}`};
    return t=>{const u=o.at(t);if(img.dataset.u!==u){img.dataset.u=u;img.src=u;M._media.push(img)}}},
  // transições de 1-4 quadros sobre tudo
  glitch(t0){const c=document.createElement('canvas');c.width=6;c.height=5;c.className='fill';c.style.cssText='width:100%;height:100%;image-rendering:pixelated;z-index:90;visibility:hidden';M.stage.append(c);
    const g=c.getContext('2d'),P=['#7fd','#f6d','#ff9','#fff','#53d','#8f9','#c9d','#69b'],f=1/M.fps;M.sfx(t0-.03,'glitch',.7);
    return M.over(t=>{const k=Math.floor((t-t0)/f+1e-3),on=k==0;c.style.visibility=on?'visible':'hidden';if(on){const R=rng(t0*1e3+k|0);for(let y=0;y<5;y++)for(let x=0;x<6;x++){g.fillStyle=P[R()*8|0];g.fillRect(x,y,1,1)}}
      const d=k==-1?14:k==1?26:k==2?10:0;if(d)M._post.push(`url(#rgb) blur(${k==1?6:0}px)`),rgbR.setAttribute('dx',-d),rgbB.setAttribute('dx',d)})},
  negativo(t0,n=1){return M.over(t=>{const k=Math.floor((t-t0)*M.fps+1e-3);if(k>=0&&k<n)M._post.push('invert(1)')})},
  grain(op=.16){const d=document.createElement('div');d.className='fill';d.style.cssText=`z-index:80;mix-blend-mode:overlay;opacity:${op};background:url(${noiseURL(255,9)})`;M.stage.append(d);
    return M.over(t=>{const R=rng(Math.floor(t*12)+1);d.style.backgroundPosition=`${R()*512|0}px ${R()*512|0}px`})},
  async seek(t){M._post=[];M._media=[];for(const s of M._sc){const on=t>=s.t0-1e-6&&t<s.t1-1e-6;s.el.style.visibility=on?'visible':'hidden';s.el.style.display=on?'':'none';if(on)s.fn(t-s.t0,t,s.el)}
    for(const f of M._ov)f(t);M.stage.style.filter=M._post.join(' ');await Promise.all(M._media.map(i=>i.decode().catch(()=>{throw Error('mídia não carregou: '+i.dataset.u)})))},
  inBlur:t=>M._bl.some(([a,b])=>t>=a&&t<=b),
  meta:()=>({w:M.w,h:M.h,dur:M.dur,fps:M.fps,sfx:M._fx}),
};
window.M=M;
// pré-visualização no navegador: abra o HTML com ?play
addEventListener('load',()=>{if(location.search=='?play'){const t0=performance.now();(async function f(){await M.seek((performance.now()-t0)/1e3%M.dur);requestAnimationFrame(f)})()}});
})();
