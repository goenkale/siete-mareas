const levelNames={easy:'Grumete',normal:'Marinero',hard:'Capitán',duo:'Dos personas'};
function setupGame(level='normal'){
 return {mode:level,g:start(),phase:'pick',p:1,choice:0,foe:0,hidden:0};
}
function ready(s){
 s.choice=0;s.p=1;s.hidden=0;
 s.foe=s.mode==='duo'?0:opponent(s.g,s.mode);
 s.phase='pick';
}
function commitChoice(s){
 if(s.phase!=='pick'||!s.choice)return 'invalid';
 if(s.mode==='duo'&&s.p===1){
  s.hidden=s.choice;s.choice=0;s.phase='pass';s.p=-1;return 'pass';
 }
 const pair=s.mode==='duo'?[s.hidden,s.choice]:[s.choice,s.foe];
 s.g=apply(s.g,...pair);s.phase='reveal';s.choice=0;s.p=1;s.hidden=s.foe=0;
 return 'sail';
}
function turnInfo(s,quiz){
 const g=s.g,duo=s.mode==='duo';
 if(quiz){
  const z=puzzles[s.id];
  if(s.phase==='correct')return ['¡Rumbo acertado!',z.solution];
  if(s.phase==='wrong')return ['Prueba otra carta',s.reason];
  return [z.name,s.hint?z.hint:z.goal];
 }
 if(s.phase==='reveal'){
  let r=g.log.at(-1),d=r.x-r.was;
  if(g.win!==null){
   return [(g.win===0||duo)?verdict(g):g.win===1?'¡Has ganado!':'Gana el Este',report(g)];
  }
  return [d?Math.abs(d)+' '+(Math.abs(d)===1?'paso':'pasos')+' al '+direction(Math.sign(d)):'Calma chicha',report(g)];
 }
 if(s.phase==='wait')return ['Preparando la partida','El rival está eligiendo su primera carta.'];
 if(duo)return ['Elige en secreto','Que solo mire '+port(s.p)+'. La carta alta marca el rumbo y la baja fija los pasos.'];
 if(!g.log.length)return ['Lleva el barco a tu puerto','La carta alta marca el rumbo y la baja fija los pasos. Si te pasas de tu puerto, pierdes.'];
 const left=7-g.x;
 if(left===1)return ['A un paso de tu puerto','Solo un paso te lleva a tierra. Si avanzas más, naufragas.'];
 if(g.x===-6)return ['El Este está a un paso','Si consigues que avance dos pasos o más, naufragará.'];
 if(g.log.length===6)return ['Última marea','Si nadie atraca ni naufraga, gana el puerto que quede más cerca.'];
 return ['Te quedan '+left+' pasos','El rival ya ha elegido. Puedes consultar los posibles desenlaces antes de revelar.'];
}
function inspectTip(g,a,instant){
 const denied=hand(g.e).find(b=>{
  const r=apply(g,a,b);
  return r.win!==null?r.win!==1:instant||!hand(r.w).some(x=>forces(r,x));
 });
 if(denied===undefined)return '';
 const r=apply(g,a,denied),start='Contra el '+denied+', ';
 if(r.how==='pier')return start+'el Este atraca justo en su puerto y gana.';
 if(r.how==='reef')return start+'te pasas del puerto y naufragas.';
 if(instant)return start+'no ganas ahora. Busca una carta que obligue al Este a pasarse.';
 if(r.win===null&&hand(r.w).length===1){
  const next=apply(r,hand(r.w)[0],hand(r.e)[0]);
  return start+'el último cruce sería tu '+hand(r.w)[0]+' contra su '+hand(r.e)[0]+'. '+report(next);
 }
 return start+'el rival aún puede impedir tu victoria. Busca otra salida.';
}
function icon(name,x,y,r,ink=cream){
 local(x,y,r/12,()=>{
  c.lineCap=c.lineJoin='round';
  if(name==='on'||name==='off'){
   path([-10,-3,-6,-3,-1,-8,-1,8,-6,3,-10,3],ink);
   if(name==='on'){for(const k of [5,9]){c.beginPath();c.arc(-.5,0,k,-.77,.77);c.strokeStyle=ink;c.lineWidth=1.65;c.stroke()}}
   else{line(3,-3,9,3,ink,1.8);line(9,-3,3,3,ink,1.8)}
  }else if(name==='help'){
   dot(0,0,9.3,null,ink,1.6);label('?',0,.5,14,ink);
  }else if(name==='log'){
   block(-8,-9,16,18,null,2,ink,1.6);
   for(const v of [-4,0,4])line(-4,v,4,v,ink,1.55)
  }else if(name==='again'){
   c.beginPath();c.arc(0,0,8.5,-2.62,2.4);c.strokeStyle=ink;c.lineWidth=1.8;c.stroke();stroke([-7.8,-10,-8,-3,-1.7,-3.9],ink,1.8)
  }else if(name==='lock'){
   block(-7,-1,14,11,ink,2);c.beginPath();c.arc(0,-1,4.7,Math.PI,tau);c.strokeStyle=ink;c.lineWidth=2;c.stroke();dot(0,4,1.6,navy)
  }else if(name==='hint'){
   dot(0,-3,6.6,null,ink,1.8);line(-3.2,6,3.2,6,ink,1.7);line(-2,9,2,9,ink,1.7)
  }else if(name==='chev')stroke([-5,-2,0,3,5,-2],ink,2);
  else if(name==='right')stroke([-4,-6,2,0,-4,6],ink,1.8);
  else if(name==='tick')stroke([-7,0,-2,5,7,-6],ink,2)
 });
}
function frame(ctx,w,h,ui,sea=null,t=0,k=1){
 c=ctx;c.lineJoin=c.lineCap='round';
 const sml=w<600,quiz=ui.tab==='quiz',s=quiz?ui.q:ui.game,g=s.g,duo=s.mode==='duo'&&!quiz;
 const rev=s.phase==='reveal',done=g.win!==null,logged=g.log.at(-1),p=s.p,active=s.phase==='pick',qDone=s.phase==='correct';
 const left=sml?17:40,end=w-left,Y=sml?102:80,sh=sml?245:300,B=Y+sh;
 const buttons=[];
 function hit(action,x,y,width,height,desc){buttons.push({action,x,y,w:width,h:height,desc})}
 function iconBtn(key,x,y,ic,txt,scale=1){
  const r=scale*20;
  dot(x,y,r,'#123247','#345267',1);
  icon(ic,x,y,12*scale,cream);
  hit(key,x-r-2,y-r-2,2*r+4,2*r+4,txt);
 }
 function mainBtn(key,x,y,width,height,txt,enabled=true){
  block(x,y+3,width,height,'#061b2b',height*.33);
  block(x,y,width,height,enabled?gold:'#23465a',height*.32);
  label(txt,x+width/2,y+height/2+.5,sml?16:17,enabled?navy:'#cfdfde','center',SANS,700,width-12);
  if(enabled)hit(key,x,y,width,height,txt)
 }
 block(0,0,w,h,navy);
 rose(left+(sml?14:18),sml?30:40,sml?15:19,gold);
 label('Siete Mareas',left+(sml?39:51),sml?31:41,sml?26:31,cream,'left',SER);
 if(s.phase==='pass'){
  const cy=h/2;
  local(w/2,cy-116,1.3,()=>{card(-29,-35,58,77,0,1,false,false,false,true)});
  label('Pasa el dispositivo',w/2,cy-14,sml?27:36,cream,'center',SER);
  paragraph('La carta de Oeste ya está oculta. Ahora solo debe mirar quien juega con el Este.',w/2,cy+48,sml?348:445,sml?16:18,23);
  mainBtn('pass',w/2-145,cy+124,290,54,'Soy Este · Ver mi mano');
  return buttons;
 }
 const hy=sml?29.5:40;
 iconBtn('sound',end-67,hy,ui.sound?'on':'off',ui.sound?'Silenciar':'Activar sonido',sml?.89:1);
 iconBtn('help',end-18,hy,'help','Cómo jugar',sml?.89:1);
 const tabX=sml?left:335,tabY=sml?77.5:40,tabW=sml?89:94;
 block(tabX,tabY-18,tabW*2,36,'#061c2d',17.5,dim);
 for(let i=0;i<2;i++){
  const sel=!!i===quiz,tx=tabX+i*tabW;
  if(sel)block(tx+2,tabY-16,tabW-4,32,'#23536a',16);
  label(i?'Retos':'Partida',tx+tabW/2,tabY+.6,sml?14:15,sel?bright:muted);
  hit(i?'quiz':'game',tx,tabY-19,tabW,38,i?'Retos':'Partida')
 }
 const rx=sml?end:end-126;
 if(quiz){
  for(let i=0;i<4;i++){
   const kx=rx-(3-i)*43-18,checked=ui.got[i];
   dot(kx,tabY,16.3,s.id===i?gold:blue,s.id===i?gold:checked?teal:dim,1.3);
   label(i+1,kx,tabY+.9,15,s.id===i?navy:checked?teal:bright);
   if(checked)dot(kx+10,tabY-11,3.9,teal,navy,1.2);
   hit('q'+i,kx-19,tabY-19,38,38,'Reto '+(i+1)+(checked?', superado':''))
  }
 }else{
  const pre=duo?'':sml?'Vs. ':'Contra ';
  label(pre+levelNames[s.mode],rx-21,tabY+1,sml?14:15,cream,'right');icon('chev',rx-7,tabY,10,gold);
  hit('mode',rx-(sml?178:187),tabY-20,sml?179:188,40,'Elegir rival. '+levelNames[s.mode])
 }
 c.save();c.translate(0,Y);
 if(sea)c.drawImage(sea,0,0,w,sh);else scenery(w,sh,sml);
 const from=rev?logged.was:g.x,xx=from+(g.x-from)*k;
 const face=rev&&from!==g.x?Math.sign(g.x-from):g.x===0?-1:Math.sign(g.x);
 lane(w,sh,xx,from,face,t,sml);
 const tt=rev?g.log.length:g.log.length+1;
 const top=sml?25:28;
 block(w/2-(sml?65:76),top-14,sml?130:152,28,'#092437d9',14);
 label('MAREA   '+tt+' / 7',w/2,top+1,sml?12.2:13.6,cream);
 for(const side of [1,-1]){
  const sideX=side===1?(sml?14:34):w-(sml?14:34),center=sideX+side*(sml?46:68);
  const pts=7-side*g.x;
  const lab=pts<0?'ROCAS':pts===0?'PUERTO':pts;
  const tag=port(side).toUpperCase()+'   '+lab;
  block(center-(sml?47:66),top-14,sml?94:132,28,side===1?'#064055de':'#792e2adc',13);
  label(tag,center,top+1,sml?12.6:14,bright,'center',SANS,700,sml?86:126)
 }
 c.restore();
 const ry=B+(sml?31:39),mx=sml?133:425,gap=sml?6:12,cw=sml?33.45:50,ch=sml?38:43,rx1=end-7*cw-6*gap;
 const oppColor=p===1?coral:teal,ownColor=p===1?teal:coral;
 dot(left+5,ry,4.6,oppColor);label(port(-p),left+17,ry+.5,sml?17:20,cream,'left',SER);
 if(active&&!quiz&&!duo){
  icon('lock',left+(sml?72:85),ry,sml?9:10,oppColor);
  if(!sml)label('Carta elegida',left+104,ry+.5,14,muted,'left',SANS,400);
 }
 let his=p===1?g.e:g.w,mine=p===1?g.w:g.e;
 const hisPick=rev?logged.b:0,myPick=rev?logged.a:s.choice;
 for(let i=1;i<=7;i++){
  const played=hisPick===i;
  card(rx1+(i-1)*(cw+gap),ry-ch/2,cw,ch,i,-p,played,!played&&!(his&bit(i)),true)
 }
 line(left,B+(sml?63:75),end,B+(sml?63:75),dim);
 const my=B+(sml?88:100);
 dot(left+5,my,4.6,ownColor);label(port(p)+(duo?'':' · Tú'),left+17,my+.5,sml?18:21,cream,'left',SER);
 if(quiz){
  label('RETO '+(s.id+1)+' / 4',end,my+1,13,gold,'right');
 }else if(rev||active&&s.choice&&!duo){
  const act=rev?'Ver alternativas':'Ver posibles rumbos';
  label(act,end-15,my+1,sml?13.5:15,gold,'right');icon('right',end-3,my+1,8.5,gold);
  hit('peek',end-185,my-17,185,34,act)
 }else{
  label(duo?'Solo mira '+port(p):'Tu mano',end,my+1,sml?14:16,muted,'right',SANS,400);
 }
 const cy=my+(sml?24:27),dg=sml?6:15,dw=(w-2*left-6*dg)/7,dh=sml?78:133;
 for(let i=1;i<=7;i++){
  const x=left+(i-1)*(dw+dg),chosen=i===myPick,allowed=!!(mine&bit(i));
  card(x,cy-(chosen?4.7:0),dw,dh,i,p,chosen,!allowed&&!chosen);
  if(allowed&&active)hit('c'+i,x-dg/2,cy-8,dw+dg,dh+12,'Carta '+i+(chosen?', seleccionada':''))
 }
 const [ttl,info]=turnInfo(s,quiz),tx=sml?w/2:left,align=sml?'center':'left';
 const ay=sml?h-72:h-93,th=cy+dh;
 label(ttl,tx,th+(sml?30:39),sml?21:23,cream,align,SER,700,sml?w-29:475);
 paragraph(info,tx,th+(sml?80:87),sml?w-38:491,sml?15.7:16.5,sml?19.5:21,muted,align);
 const btnY=ay+(sml?0:4),bx=sml?left:w-415,btn2=end,ww=btn2-bx,btnH=sml?51:55;
 let action='',txt='',enabled=true;
 if(rev){txt=done?'Revancha':'Siguiente marea';action='advance'}
 else if(quiz&&qDone){txt=s.id===3?'Volver a la partida':'Siguiente reto';action='nextQ'}
 else if(quiz&&s.phase==='wrong'){txt='Intentar de nuevo';action='againQ'}
 else{action='commit';enabled=active&&!!s.choice;txt=!enabled?'Elige una carta':quiz?'Comprobar el '+s.choice:duo&&p===1?'Ocultar mi carta':'Revelar cartas'}
 iconBtn('log',bx+23,btnY+btnH/2,'log','Ver bitácora',1.14);
 iconBtn(quiz?'tip':'reset',btn2-23,btnY+btnH/2,quiz?'hint':'again',quiz?'Pista':'Nueva partida',1.14);
 mainBtn(action,bx+61,btnY,ww-122,btnH,txt,enabled);
 return buttons
}
