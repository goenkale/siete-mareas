let ui={sound:true,got:[false,false,false,false],tab:'game',q:null,game:setupGame()};
function loadQuiz(id){ui.q={id,phase:'pick',p:1,g:puzzles[id].g,choice:0,hint:false,reason:''};ui.tab='quiz'}
const slot='siete.mareas.1';
function save(){
 // The secret card in local play lives only in memory.
 try{
  const s=ui.game;
  const record={sound:ui.sound,got:ui.got,mode:s.mode,log:s.g.log,after:s.phase==='reveal',cpu:s.mode==='duo'?0:s.foe};
  localStorage.setItem(slot,JSON.stringify(record));
 }catch{}
}
try{
 const data=JSON.parse(localStorage.getItem(slot));
 if(data&&Object.keys(levelNames).includes(data.mode)&&Array.isArray(data.log)&&data.log.length<=7){
  const g=fromLog(data.log);
  ui.sound=data.sound!==false;
  if(Array.isArray(data.got)&&data.got.length===4)ui.got=data.got;
  const s=ui.game=setupGame(data.mode);s.g=g;
  if(g.win!==null||g.log.length&&data.after)s.phase='reveal';
  else if(s.mode!=='duo'&&hand(g.e).includes(data.cpu))s.foe=data.cpu;
 }
}catch{}
const $=id=>document.getElementById(id);
const canvas=$('table'),layer=$('controls'),shell=$('shell'),dlg=$('popup'),ct=canvas.getContext('2d',{alpha:false});
let W=420,H=740,dpr=1,scene=null,raf=0,blocking=false,audioCtx=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const tabState=()=>ui.tab==='quiz'?ui.q:ui.game;
function clickSound(freq=540,finish=0){
 if(!ui.sound)return;
 try{
  audioCtx??=new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
  function bell(f,start,sec,strength,type='sine'){
   const t=audioCtx.currentTime+start,osc=audioCtx.createOscillator(),v=audioCtx.createGain();
   osc.frequency.value=f;osc.type=type;
   v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(strength,t+.009);
   v.gain.exponentialRampToValueAtTime(.0001,t+sec);
   osc.connect(v).connect(audioCtx.destination);osc.start(t);osc.stop(t+sec+.02);
  }
  bell(freq,0,.17,.065,'triangle');bell(freq*2.02,.01,.095,.03);
  if(finish)(finish===1?[392,494,587,784]:finish===2?[392,392]:[392,330,247]).forEach((a,i)=>bell(a,.16+.105*i,.65,.065));
 }catch{}
}
function fit(){
 let width=document.documentElement.clientWidth||window.innerWidth;
 const height=window.innerHeight;
 const slim=width<710||height>width*1.14;
 W=slim?420:1000;H=slim?740:790;
 const size=slim?Math.min(width,Math.max(385,height*W/H),570):Math.min(1160,width,Math.max(Math.min(width,690),height*W/H));
 shell.style.width=size+'px';shell.style.aspectRatio=W+'/'+H;
 dpr=Math.min(3,Math.max(1.45,Math.ceil(size/W*(window.devicePixelRatio||1)*2)/2));
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
 ct.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 const sh=slim?245:300;
 scene=document.createElement('canvas');scene.width=canvas.width;scene.height=Math.round(sh*dpr);
 c=scene.getContext('2d');c.scale(scene.width/W,scene.height/sh);scenery(W,sh,slim);
 render();
}
function render(animate=false){
 cancelAnimationFrame(raf);blocking=false;
 const s=tabState(),g=s.g;
 const buttons=frame(ct,W,H,ui,scene,0,animate?0:1);
 const prev=document.activeElement?.dataset?.act;
 layer.innerHTML='';
 for(const b of buttons){
  const btn=document.createElement('button');btn.type='button';btn.dataset.act=b.action;
  btn.setAttribute('aria-label',b.desc);btn.title=b.desc;
  if(/^c[1-7]$/.test(b.action))btn.setAttribute('aria-pressed',+b.action.slice(1)===s.choice);
  btn.style.cssText='left:'+b.x/W*100+'%;top:'+b.y/H*100+'%;width:'+b.w/W*100+'%;height:'+b.h/H*100+'%';
  btn.addEventListener('click',ev=>{ev.preventDefault();act(b.action)});
  layer.appendChild(btn);if(prev===b.action)btn.focus({preventScroll:true});
 }
 const msg=turnInfo(s,ui.tab==='quiz');
 $('reading').textContent=s.phase==='pass'?'Pasa el dispositivo a Este. La carta de Oeste ya está oculta.':msg.join('. ')+'. '+(g.win===null?'A Oeste le faltan '+(7-g.x)+' pasos. A Este le faltan '+(7+g.x)+'. Cartas de Oeste '+hand(g.w).join(', ')+'. Cartas de Este '+hand(g.e).join(', '):'');
 if(!animate||reduced.matches){if(animate)frame(ct,W,H,ui,scene,0,1);return}
 const start=performance.now(),distance=Math.abs(g.log.at(-1).was-g.x),duration=distance?Math.min(810,320+distance*85):120;
 blocking=true;
 const onTick=(now)=>{
  const t=Math.min(1,Math.max(0,(now-start)/duration));
  const k=t*t*(3-2*t);
  frame(ct,W,H,ui,scene,t*1450,k);
  if(t<1)raf=requestAnimationFrame(onTick);else blocking=false
 };
 raf=requestAnimationFrame(onTick);
}
function show(title,html,closeText='Volver'){
 $('dlgTitle').textContent=title;$('inner').innerHTML=html;$('accept').textContent=closeText;
 dlg.showModal();dlg.scrollTop=0;
}
function help(){
 show('Cómo se juega',`<p>Hay un barco y dos puertos. <b>Oeste</b> queda a la izquierda y <b>Este</b> a la derecha. Los números de arriba indican cuántos pasos faltan hasta cada puerto.</p>
 <h3>Siete cartas por persona</h3><p>Ambos tenéis las cartas del 1 al 7. En cada marea elegís una en secreto y las reveláis a la vez. Tras usarlas, tachadlas o descartadlas.</p>
 <div class="pair"><span class="wc">6</span><strong>3 pasos al oeste</strong><span class="ec">3</span></div>
 <p><b>La mayor elige el rumbo.</b> El barco va hacia el puerto de quien jugó la carta más alta. <b>La menor indica la distancia.</b> Con dos cartas iguales, el barco se queda quieto. Ambas se gastan.</p>
 <h3>El puerto y las rocas</h3>
 <p>Si llegas justo a tu puerto, ganas. Si lo rebasas, naufragas y gana tu rival. Si se agotan las cartas, vence el puerto más cercano. Si el barco está en el centro, hay empate.</p>
 <h3>En este dispositivo</h3>
 <p>Contra la máquina juegas con Oeste. El candado indica que el rival ya ha elegido. Selecciona una carta y confirma. Puedes revisar los posibles rumbos antes de revelar, o las alternativas después.</p>
 <p>Para jugar con otra persona, pulsa el nombre del rival y elige «Dos personas». Solo debe mirar quien esté seleccionando su carta. En «Retos» busca la jugada que gana contra todas las respuestas.</p>
 <p class="note">Con teclado, usa los números del 1 al 7 para elegir y pulsa Intro para confirmar.</p>`,'¡A jugar!');
}
function modeBox(){
 const current=ui.game.mode;
 const desc={easy:'Escoge al azar entre sus cartas disponibles.',normal:'Combina jugadas calculadas con decisiones al azar.',hard:'Calcula una estrategia para cada posición y varía sus elecciones.',duo:'Jugad a escondidas, pasando el dispositivo.'};
 show('Elegir rival',`<p>Elige quién jugará con Este. Cambiar de rival empieza una partida nueva.</p><div class="modes">${Object.keys(desc).map(l=>`<button data-mode="${l}" class="${l===current?'used':''}"><strong>${levelNames[l]}${l===current?' · Actual':''}</strong><span>${desc[l]}</span></button>`).join('')}</div>`,'Cancelar');
 dlg.querySelectorAll('[data-mode]').forEach(t=>t.onclick=()=>{
  const mode=t.dataset.mode;
  dlg.close();
  if(mode!==current)reset(mode);
 })
}
function reset(mode){
 ui.tab='game';ui.game=setupGame(mode);ready(ui.game);save();render();
}
function logBox(){
 const s=tabState(),g=s.g;
 const rows=g.log.map((a,i)=>`<tr><td>${i+1}</td><td class="west">${a.a}</td><td class="east">${a.b}</td><td>${advanceLabel(a.x)}</td></tr>`).join('');
 show('Bitácora',rows?`<p>El barco empezó en el centro, a siete pasos de cada puerto. La última columna indica su posición al final de cada marea.</p><table><thead><tr><th>Marea</th><th>Oeste</th><th>Este</th><th>Posición</th></tr></thead><tbody>${rows}</tbody></table>`:'<p>Las cartas y el recorrido aparecerán aquí al terminar la primera marea.</p>');
}
function optionsBox(){
 const s=ui.game,resolved=s.phase==='reveal';
 const log=s.g.log,prev=log.at(-1);
 const g=resolved?fromLog(log.slice(0,-1)):s.g;
 const cases=resolved?hand(g.w).map(a=>[a,prev.b]):hand(g.e).map(b=>[s.choice,b]);
 const rows=cases.map(([a,b])=>{
  const v=apply(g,a,b);
  const x=v.win===null?advanceLabel(v.x):v.win===0?'Empate':(v.win===1?'Gana Oeste':'Gana Este');
  const desc=v.how==='pier'?'Atraque':v.how==='reef'?'Naufragio':v.how==='near'?'Cercanía':a===b?'Sin cambio':Math.min(a,b)+' al '+direction(Math.sign(a-b));
  return `<tr class="${resolved&&prev.a===a?'chosen':''}"><td class="west">${a}</td><td class="east">${b}</td><td>${desc}</td><td>${x}</td></tr>`;
 }).join('');
 const hint=resolved?'Así habría cambiado el resultado de la marea si Oeste hubiera escogido otra carta y Este hubiera mantenido su '+prev.b+'. La fila marcada es la jugada real.':'Estos son todos los resultados posibles si juegas el '+s.choice+'. La carta de Este sigue oculta.';
 show(resolved?'Alternativas':'Posibles rumbos',`<p>${hint}</p><table><thead><tr><th>Oeste</th><th>Este</th><th>Viaje</th><th>Resultado</th></tr></thead><tbody>${rows}</tbody></table>`);
}
function act(key){
 if(blocking||dlg.open)return;
 let quiz=ui.tab==='quiz',s=tabState();
 switch(key){
  case 'log':logBox();return;
  case 'sound':ui.sound=!ui.sound;clickSound();break;
  case 'help':help();return;
  case 'peek':optionsBox();return;
  case 'mode':modeBox();return;
  case 'game':ui.tab='game';break;
  case 'quiz':if(!quiz){if(ui.q)ui.tab='quiz';else loadQuiz(Math.max(0,ui.got.indexOf(false)))}break;
  case 'reset':
   show('Nueva partida','<p>Volverás al centro con todas las cartas. Se conservarán tus retos resueltos.</p><button class="danger" id="startOver">Empezar de nuevo</button>','Cancelar');
   $('startOver').onclick=()=>{dlg.close();reset(ui.game.mode)};return;
  case 'tip':show('Pista',`<p>${puzzles[s.id].hint}</p>`);return;
  case 'pass':s.phase='pick';break;
  case 'commit':
   if(!s.choice||s.phase!=='pick')return;
   if(quiz){
    s.reason=inspectTip(s.g,s.choice,s.id===0);
    s.phase=s.reason?'wrong':'correct';
    if(!s.reason)ui.got[s.id]=true;
    clickSound(s.reason?235:590,s.reason?-1:1);
   }else{
    const kind=commitChoice(s);
    if(kind==='sail'){
     save();clickSound(327,s.g.win===null?0:s.g.win===0?2:s.g.win===1||s.mode==='duo'?1:-1);
     render(true);return;
    }else clickSound(336)
   }
   break;
  case 'nextQ':if(s.id===3){ui.tab='game';ui.q=null}else loadQuiz(s.id+1);break;
  case 'againQ':loadQuiz(s.id);break;
  case 'advance':
   if(s.g.win!==null){reset(s.mode);return;}
   ready(s);break;
  default:
   if(/^q[0-3]$/.test(key)){loadQuiz(+key[1]);break}
   if(/^c[1-7]$/.test(key)&&s.phase==='pick'){
    const n=+key[1];if(!hand(s.p===1?s.g.w:s.g.e).includes(n))return;
    s.choice=s.choice===n?0:n;clickSound(300+n*42);
   }else return;
 }
 save();render();
}
$('close').onclick=$('accept').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
window.addEventListener('keydown',e=>{
 if(dlg.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 const s=tabState();
 if(/^[1-7]$/.test(e.key)){e.preventDefault();act('c'+e.key)}
 else if(e.key==='Enter'&&(!document.activeElement?.dataset?.act||/^c[1-7]$/.test(document.activeElement.dataset.act))){
  e.preventDefault();act(({pick:'commit',reveal:'advance',pass:'pass',correct:'nextQ',wrong:'againQ'})[s.phase]);
 }
});
let resize;
window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(fit,85)});
function boot(){
 if(ui.game.phase==='pick'&&!ui.game.foe)ready(ui.game);
 fit();save();
 if(document.fonts?.ready)document.fonts.ready.then(()=>{if(!blocking)render()});
}
boot();
