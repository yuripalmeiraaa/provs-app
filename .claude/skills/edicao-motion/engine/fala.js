// Pessoa falando alternando com telas de apoio. Carregue depois de motion.js; veja exemplos/4-fala-e-apoio.html
// Fala({dur, quadros:'f', n, recorte:'m', legendas, falas, telas, atras, foco})
//  legendas: [início, fim, 'linha pequena|*palavra grande|linha']      falas: [início, fim, zoom de, zoom até, x]
//  telas: [{a, b, tema:''|'esc'|'lar', html, anima:({$,A,el})=>t=>{...}}]   t = segundos desde o início da tela
//  atras: [{a, b, em, texto, y, tam}] texto atrás da pessoa (exige os quadros recortados em .webp, de recorte.py)
function Fala(o){
 const {tw,E,clamp,split,lettersIn}=M,$id=i=>document.getElementById(i);M.init({dur:o.dur});
 const eps=1e-6,tem=(x,t)=>t>=x.a-eps&&t<x.b-eps;
 $id('stage').innerHTML=`<div class=fill id=talk><div id=cam><img id=v><div id=beh></div><img id=cut><div class=fill style="background:radial-gradient(ellipse 62% 17% at 50% 75%,#140a05b8 20%,#140a0500 100%),linear-gradient(#0000 50%,#140a05a0 82%)"></div></div></div><div id=cenas></div><div id=cap></div>`;
 const falas=o.falas.map(([a,b,z0,z1,x=0])=>({a,b,z0,z1,x})),telas=o.telas,atras=(o.atras||[]).map(k=>{const d=document.createElement('div');d.className='atras';d.style.cssText=`top:${k.y}px;font-size:${k.tam}px`;d.textContent=k.texto;$id('beh').append(d);return{...k,d,l:split(d)}});
 // legenda palavra por palavra, tempo proporcional ao tamanho da palavra
 const C=o.legendas.map(([s,e,x])=>{const L=x.split('|').map(l=>({big:l[0]=='*',w:l.replace('*','').split(' ')})),n=L.reduce((a,l)=>a+l.w.join('').length,0),d=document.createElement('div'),W=[];let k=0;
  L.forEach(l=>{const r=document.createElement('div');r.className=l.big?'bg':'sm';if(l.big&&l.w.join(' ').length>11)r.style.fontSize='100px';l.w.forEach(w=>{const q=document.createElement('span');q.textContent=w;r.append(q);W.push({q,t:s+(e-s)*.72*k/n});k+=w.length});d.append(r)});$id('cap').append(d);return{s,e,d,W}});
 const cor=t=>{const c=telas.find(c=>tem(c,t)),k=c?c.tema||'':null;return k===null?['#fffaf0','#fffaf0',1]:k==''?['var(--b)','var(--o)',0]:k=='esc'?['#fffaf0','#ff7a4d',1]:['#fffaf0','var(--b)',0]};
 M.over(t=>{const [c0,c1,som]=cor(t),at=C.filter(c=>c.s<=t+eps).pop();C.forEach(c=>{const on=c==at&&t<c.e+.02;c.d.style.display=on?'':'none';if(!on)return;
  c.d.style.color=c0;c.d.style.textShadow=som?'0 4px 26px #000c,0 2px 5px #0009':'none';c.d.style.transform=`scale(${1+.035*clamp((t-c.s)/(c.e-c.s))})`;
  [...c.d.children].forEach(r=>{if(r.className=='bg')r.style.color=c1});
  c.W.forEach(({q,t:a})=>{const p=E.expoOut(clamp((t-a+.03)/.3));q.style.opacity=clamp(p*1.4);q.style.transform=`translateY(${(1-p)*26}px)`;q.style.filter=p<.96?`blur(${(1-p)*14}px)`:''})})});
 // câmera: zoom lento + tranco no corte
 const vid=o.quadros?M.video($id('v'),o.quadros,30,o.n):null,vcut=o.recorte?M.video($id('cut'),o.recorte,30,o.n,{ext:'webp'}):null;
 if(!vid){$id('v').remove();$id('cam').insertAdjacentHTML('afterbegin',o.boneco||'')}
 M.over(t=>{const s=falas.find(k=>tem(k,t)),el=$id('talk');el.style.visibility=s?'visible':'hidden';el.style.display=s?'':'none';if(!s)return;
  vid&&vid(t);const k=t-s.a,q=clamp(k/(s.b-s.a)),z=(s.z0+(s.z1-s.z0)*(E.io(q)*.35+q*.65))*(s.a?tw(k,0,.28,1.1,1,E.expoOut):1);
  $id('cam').style.transform=`translateX(${s.x}px) scale(${z})`;$id('cam').style.filter=s.a&&k<.16?`blur(${tw(k,0,.16,9,0)}px)`:'';
  let on=false;atras.forEach(w=>{const v=tem(w,t);w.d.style.display=v?'':'none';if(v){on=true;lettersIn(w.l,t-w.a-.1,{st:.045,d:.4})}});
  $id('cut').style.display=on&&vcut?'':'none';if(on&&vcut)vcut(t)});
 telas.forEach((c,i)=>{const el=document.createElement('div');el.className='scene '+(c.tema||'');el.innerHTML=(c.tema?'<div class=grid></div>':'')+`<div class=art>${c.html}</div>`;$id('cenas').append(el);if(!c.tema)M.paper(el,{cor:'#f1e8d9',seed:c.a*10|0});
  const art=el.querySelector('.art'),f=c.anima({el,$:q=>el.querySelector(q),A:q=>[...el.querySelectorAll(q)]});
  M.scene(el,c.a,c.b,t=>{const q=t/(c.b-c.a);art.style.transform=`scale(${(i%2?1.09-.09*q:1+.09*q)*tw(t,0,.32,i%2?1.28:.8,1,E.expoOut)})`;art.style.filter=t<.17?`blur(${tw(t,0,.17,14,0)}px)`:'';f(t)});
  M.blur([c.a,c.a+.2]);M.sfx(c.a+.05,'whoosh',.42)});
 falas.forEach(s=>{if(s.a)M.blur([s.a,s.a+.1])});atras.forEach(w=>M.sfx(w.a+.1,'whoosh',.35));M.grain(.09)}
Fala.pop=(t,a,d=.42)=>M.tw(t,a,a+d,0,1,M.E.back);
