
const cardsEl=document.getElementById('cards');
const cards=[...cardsEl.children];
const dotsEl=document.getElementById('dots');
const dots=cards.map((_,i)=>{const d=document.createElement('i');dotsEl.appendChild(d);return d;});

// ---------- utilidades ----------
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const seg=(p,a,b)=>clamp((p-a)/(b-a));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const lerp=(a,b,t)=>a+(b-a)*t;

const scene=document.querySelector('.scene'), layer=document.getElementById('layer');
const posterWrap=document.getElementById('posterWrap'), posterEl=posterWrap.querySelector('.poster');
const posterImg=posterWrap.querySelector('.hand img');
const folder=document.getElementById('folder'), glow=document.getElementById('glow'), ring=document.getElementById('ring');
const ui=document.getElementById('ui'), label=document.getElementById('label'), ctrl=document.getElementById('ctrl');
// zona de la carpeta dentro de la imagen (mano + carpeta)
const FX0=.325, FX1=.994, FY0=.01, FY1=.426;
let offset=0, active=0, interactive=false;

function cols(vw){ return vw<640?1:vw<1000?2:3; }

// geometría base medida una sola vez (sin leer el DOM en cada cuadro)
const sticky=document.querySelector('.sticky'), upperEl=document.getElementById('upper');
const bottomEl=posterEl.querySelector('.bottom'), noteEl=posterEl.querySelector('.note'), posterBg=document.getElementById('posterBg');
let G=null;
const deskMQ=matchMedia('(min-width:1024px) and (min-aspect-ratio:5/4)');
function measure(){
  upperEl.style.transform=''; bottomEl.style.transform='';
  // escritorio: tres líneas guía. Arriba: carpeta y adornos. Media: base de la carpeta.
  // El rótulo y el párrafo arrancan arriba; abajo, base del retrato y de los adornos.
  posterImg.style.bottom='';
  for(const el of [noteEl]) el.style.left=el.style.top=el.style.bottom=el.style.width=el.style.height='';
  if(deskMQ.matches){
    const col=posterEl.querySelector('.top').getBoundingClientRect(), pan=posterEl.querySelector('.panel').getBoundingClientRect();
    const br=bottomEl.getBoundingClientRect(), left=col.right-br.left;
    const noteH=noteEl.offsetHeight;
    const ir=posterImg.getBoundingClientRect(), folderH=(FY1-FY0)*ir.height;
    const subB=posterEl.querySelector('.sub').getBoundingClientRect().bottom;
    // la carpeta sube o baja para dejar justo el alto del texto, sin pisar el subtítulo
    const gap=Math.min(32,Math.max(16,innerWidth*.02));
    const top=subB+gap;
    const cur=parseFloat(getComputedStyle(posterImg).bottom)||0;
    posterImg.style.bottom=(cur-(top-(ir.top+FY0*ir.height)))+'px';
    noteEl.style.bottom='auto';
    noteEl.style.top=(top-br.top)+'px';   // el título arranca a la altura de la carpeta y los adornos
  }
  const st=sticky.getBoundingClientRect(), r=posterImg.getBoundingClientRect(), u=upperEl.getBoundingClientRect();
  const mobile=matchMedia('(max-width:599px)').matches;
  const folderW=Math.min(260,innerWidth*(mobile?.30:.42));
  const folderH=folderW*(r.height/r.width);
  G={l:mobile?innerWidth*.16:0, t:mobile?noteEl.getBoundingClientRect().bottom-st.top+24:st.height-folderH*.24, w:folderW, h:folderH, ub:u.bottom-st.top};
  if(matchMedia('(max-width:599px)').matches) G.l=-2;   // celular: el corte del brazo queda fuera, en el borde izquierdo
  folder.style.width=G.w+'px';
}
let lastCW=0,lastCH=0,BODY=170,cardW=0;
var frame=function(){
  if(!G) measure();
  const vw=innerWidth, vh=innerHeight, p=P, n=cards.length;

  // ── 0) pausa inicial: el hero se lee completo antes de que algo se mueva
  // ── 1) lo de arriba sube y se va; la zona de la mano sube y queda completa
  const up=ease(seg(p,.10,.30));
  upperEl.style.transform=`translate3d(0,${(-up*(G.ub+40)).toFixed(2)}px,0)`;
  upperEl.style.opacity=(1-up).toFixed(3);
  noteEl.style.opacity=(1-up).toFixed(3);
  posterBg.style.opacity=(1-up).toFixed(3);
  const lift=Math.max(0, G.t+G.h-vh+vh*.04, G.t+G.h/2-vh*.5);
  const ly=-up*lift;
  bottomEl.style.transform=`translate3d(0,${ly.toFixed(2)}px,0)`;

  // la carpeta crece un poco al arrancar; el brazo sigue entrando por el mismo borde
  const zoom=1+.2*ease(seg(p,.06,.30));
  const r={left:G.l, top:G.t+ly-G.h*(zoom-1)/2, width:G.w*zoom, height:G.h*zoom};
  const fL=r.left+FX0*r.width, fR=r.left+FX1*r.width, fT=r.top+FY0*r.height, fB=r.top+FY1*r.height;
  const fW=fR-fL, fH=fB-fT, fCx=(fL+fR)/2, fCy=(fT+fB)/2;

  // ── 4) la mano se va a la izquierda
  const slide=ease(seg(p,.50,.70)), dx=-slide*(r.left+r.width+60);
  folder.style.transform=`translate3d(${(r.left+dx).toFixed(2)}px,${r.top.toFixed(2)}px,0) scale(${zoom.toFixed(4)})`;
  const hx=fCx+dx;
  // la mano solo se puede activar mientras se ve la portada
  const ready=p<.1; folder.classList.toggle('ready',ready); folder.tabIndex=ready?0:-1;

  // ── 2) brillo detrás de la mano (se apaga antes de que la mano salga)
  const g=ease(seg(p,.22,.36)), gs=fW*lerp(.6,3.1,g), gOp=g*(1-ease(seg(p,.58,.68)));
  glow.classList.toggle('live',gOp>.01);
  glow.style.transform=`translate3d(${(hx-gs/2).toFixed(2)}px,${(fCy-gs/2).toFixed(2)}px,0) scale(${(gs/1000).toFixed(4)})`; glow.style.opacity=gOp.toFixed(3);


  // tamaño final legible; al salir miden lo mismo que la carpeta (s0) y crecen cuando la mano se va
  // misma card que el panel: imagen 4:5 completa arriba, texto debajo; toda la card es el enlace
  const hMax=Math.min(vh*.76,2*(vh*.47-70));              // sin chocar con las flechas de abajo
  const key=vw+'|'+vh;
  if(lastCW!==key){
    const bodies=cards.map(el=>el.querySelector('.body'));
    const max=vw<640?Math.min(vw*.78,340):380;
    const textHeight=w=>{cards.forEach(el=>{el.style.width=w+'px';}); bodies.forEach(b=>{b.style.minHeight='';}); return Math.max(...bodies.map(b=>b.offsetHeight));};
    cardW=max;
    for(let i=0;i<3;i++) cardW=Math.max(240,Math.min(max,(hMax-textHeight(cardW)+15)/1.25));
    BODY=textHeight(cardW);
    bodies.forEach(b=>{b.style.minHeight=BODY+'px';});     // todas las cards iguales
    lastCH=Math.min(cardW*1.25-15+BODY,Math.max(hMax,BODY+160));  // -15: imagen 4:5 enmarcada 10px; si no cabe, cede la imagen, nunca el texto
    cards.forEach(el=>{el.style.height=lastCH+'px';}); lastCW=key;
  }
  const cwF=cardW, chF=lastCH;
  const s0=Math.min(fW/cwF,fH/chF);                       // al salir caben justo en el tamaño de la carpeta
  const ox=(fW-cwF*s0)/2, oy=(fH-chF*s0)/2;              // centradas respecto a ese hueco
  const gap=Math.max(16,cwF*.06);
  const C=Math.max(1,Math.min(3,n||1,Math.floor((vw*.86+gap)/(cwF+gap))));
  const x0=(vw-(C*cwF+(C-1)*gap))/2, rowY=vh*.5-chF/2+vh*.03;
  // el carrusel conserva su posición; al subir vuelve suave al inicio
  const o=offset*seg(p,.62,.72);
  const slot=i=>x0+(i-o)*(cwF+gap);
  const grow=ease(seg(p,.52,.72));

  cards.forEach((el,i)=>{
    let x,y,sc,op;
    const hs=s0*.8, hX=fCx-cwF*hs/2, hY=fCy-chF*hs/2;       // escondida detrás de la carpeta (sin moverse con la mano)
    if(i===1||i===2){
      // ── 3) salen dos a la derecha de la mano, del tamaño de la carpeta
      // orden de salida: primero la de la derecha (FinanceXP), luego la del medio (Creas), al final la izquierda (WAO)
      const k=i-1, a=(i===2?.30:.36), e=ease(seg(p,a,a+.14));
      const room=fR+fW*.08+2*fW*1.06<vw;                   // en pantallas angostas salen por encima de la mano
      const rx=ox+(room? fR+fW*.08+k*(fW+fW*.06) : fL+fW*(.04+k*.14));
      const ry=oy+(room? fT : fT-fH*(1.12+k*.0)-k*fH*.16);
      x=lerp(hX,rx,e); y=lerp(hY,ry,e); sc=lerp(hs,s0,e); op=seg(p,a,a+.02);
      x=lerp(x,slot(i),grow); y=lerp(y,rowY,grow); sc=lerp(sc,1,grow);
    }else if(i===0){
      // la tercera se revela cuando la mano se aparta
      x=lerp(hX,slot(0),grow); y=lerp(hY,rowY,grow); sc=lerp(hs,1,grow); op=seg(p,.48,.5);
    }else{
      x=slot(i); y=rowY; sc=1; op=1;                            // el resto: en la lista, fuera de la vista hasta que el carrusel avance
    }
    // ── 5) la fila: se ven C proyectos; los demás entran por la derecha y salen por la izquierda
    const outside=Math.max(0,o-i,i-(o+C-1));
    // la vecina inmediata queda asomada (tenue) para mostrar que hay más; las lejanas se ocultan
    const vis= outside<=0?1 : outside<=1? lerp(1,.42,outside) : Math.max(0,.42*(2-outside));
    op*= i<3 ? lerp(1,vis,grow) : vis*seg(p,.66,.72);
    el.style.opacity=op.toFixed(3);
    el.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
    el.style.zIndex=String(i===2?20:i===1?19:i===0?18:10);
    el.inert=!(p>=.68 && outside<=0);                          // solo se puede abrir o enfocar lo que se ve
  });

  // ── 6) título y flechas apenas se alinean
  ui.style.opacity=ease(seg(p,.64,.72)).toFixed(3);
  ctrl.style.opacity='';
  label.style.top=Math.max(14,rowY-70)+'px';
  ctrl.style.top=Math.min(vh-58,rowY+chF+24)+'px';
  const now=p>=.68; if(now!==interactive){interactive=now;ui.classList.toggle('on',now);layer.classList.toggle('on',now);}
  const nQ=Math.max(0,n-C); window.__nQ=nQ; window.__step=cwF+gap;
  dots.forEach((d,i)=>{d.style.display=i<=nQ?'':'none';d.classList.toggle('on',i===Math.round(offset));});
};

// progreso suavizado: la animación persigue al scroll con inercia, sin saltos
let P=0, T=0, last=0, running=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduce) document.documentElement.classList.add('reduced');
const target=()=>{const total=scene.offsetHeight-innerHeight;return clamp(-scene.getBoundingClientRect().top/total);};
function loop(now){
  const dt=Math.min(64,now-(last||now)); last=now;
  T=target();
  if(reduce){ P=T>.2?1:0; frame(); running=false; last=0; return; }   // sin animación: dos estados
  const k=1-Math.exp(-dt/110);            // ~110 ms de suavizado
  P+= (T-P)*k;
  if(Math.abs(T-P)<.0004) P=T;
  frame();
  if(P!==T){requestAnimationFrame(loop);} else {running=false; last=0;}
}
const req=()=>{if(!running){running=true;requestAnimationFrame(loop);}};
addEventListener('scroll',req,{passive:true});
const snap=()=>{const t=target(); P=reduce?(t>.2?1:0):t;};
addEventListener('resize',()=>{measure();lastCW=0;snap();frame();});
addEventListener('load',()=>{measure();lastCW=0;snap();frame();});
if(document.fonts) document.fonts.ready.then(()=>{measure();frame();});
snap(); frame();

// carrusel de lista: 3 visibles, el resto entra de derecha a izquierda
let animT; const anim=()=>{layer.classList.add('animating');clearTimeout(animT);animT=setTimeout(()=>layer.classList.remove('animating'),650);};
const setOffset=k=>{const nQ=window.__nQ||0; k=Math.max(0,Math.min(nQ,k)); if(k===offset)return; anim(); offset=k; frame();};
const go=d=>{if(interactive) setOffset(Math.round(offset)+d);};
// scroll horizontal (trackpad, rueda lateral o Shift+rueda): las tarjetas siguen el gesto y al soltar encajan
let snapT;
sticky.addEventListener('wheel',e=>{
  if(!interactive || Math.abs(e.deltaX)<=Math.abs(e.deltaY)) return;   // el scroll vertical sigue moviendo la página
  e.preventDefault();                                                  // evita el gesto de "atrás" del navegador
  layer.classList.remove('animating');
  const dx=e.deltaX*(e.deltaMode===1?16:1);
  offset=Math.max(0,Math.min(window.__nQ||0,offset+dx/window.__step)); frame();
  clearTimeout(snapT); snapT=setTimeout(()=>setOffset(Math.round(offset)),160);
},{passive:false});
document.getElementById('prev').onclick=()=>go(-1);
document.getElementById('next').onclick=()=>go(1);
dots.forEach((d,i)=>d.onclick=()=>{if(interactive) setOffset(i);});
addEventListener('keydown',e=>{if(!interactive)return;if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);});
let sx=null, swiped=false; sticky.addEventListener('pointerdown',e=>{swiped=false; if(interactive)sx=e.clientX;});
cardsEl.addEventListener('click',e=>{if(swiped)e.preventDefault();});
addEventListener('pointerup',e=>{if(sx!==null){const dx=e.clientX-sx;if(Math.abs(dx)>40){swiped=true;go(dx<0?1:-1);}sx=null;}});

// al hacer clic en la mano (o tocarla) la página baja sola hasta las tarjetas, despacio para que se vea la animación
let autoT=0;
const stopAuto=()=>{cancelAnimationFrame(autoT);autoT=0;};
function openFolder(){
  if(autoT || !folder.classList.contains('ready')) return;
  const from=scrollY, to=scene.offsetTop+(scene.offsetHeight-innerHeight)*.75;
  if(reduce){ scrollTo(0,to); return; }
  let start=0;
  const step=now=>{start=start||now; const t=clamp((now-start)/2400); scrollTo(0,lerp(from,to,ease(t))); autoT=t<1?requestAnimationFrame(step):0;};
  autoT=requestAnimationFrame(step);
}
folder.addEventListener('click',openFolder);
folder.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openFolder();}});
// si la persona hace scroll o toca la pantalla, manda ella
for(const type of ['wheel','touchstart']) addEventListener(type,stopAuto,{passive:true});
