// Artwork in logical pixels, shared by the table, the cards and the printed edition.
const navy='#092437',blue='#102f44',cream='#fff0ce',gold='#ffd082',bright='#f8f2de',teal='#68e1d4',coral='#ffa189',muted='#a9c5cd',dim='#355363';
const SER='Fraunces',SANS='DM Sans';
let c;
const tau=Math.PI*2;
function rng(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function block(x,y,w,h,fill,r=0,border=null,sw=1){
 c.beginPath();r=Math.min(r,w/2,h/2);
 if(r>0){c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}else c.rect(x,y,w,h);
 if(fill){c.fillStyle=fill;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=sw;c.stroke()}
}
function dot(x,y,r,fill,line=null,sw=1){c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(line){c.lineWidth=sw;c.strokeStyle=line;c.stroke()}}
function path(a,fill,line=null,sw=1){
 c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(line){c.lineWidth=sw;c.strokeStyle=line;c.stroke()}
}
function stroke(a,ink=cream,w=1){path(a,null,ink,w)}
function line(x,y,x1,y1,ink,w=1){stroke([x,y,x1,y1],ink,w)}
function grad(y,yy,colors){const v=c.createLinearGradient(0,y,0,yy);for(const [p,col] of colors)v.addColorStop(p,col);return v}
function font(size,face=SANS,weight=700){c.font=weight+' '+size+'px "'+face+'", '+(face===SER?'Georgia,serif':'Arial,sans-serif')}
function label(txt,x,y,sz,ink=cream,align='center',face=SANS,weight=700,max=1e6){
 font(sz,face,weight);c.fillStyle=ink;c.textBaseline='middle';c.textAlign=align;c.fillText(txt,x,y,max);
}
function paragraph(txt,x,y,w,sz,dy,color=muted,align='center',weight=400){
 font(sz,SANS,weight);let lines=[],s='';
 for(const a of txt.split(' ')){if(s&&c.measureText(s+' '+a).width>w){lines.push(s);s=''}s+=s?' '+a:a}
 lines.push(s);
 lines.forEach((v,i)=>label(v,x,y+(i-(lines.length-1)/2)*dy,sz,color,align,SANS,weight,w));return lines.length
}
function local(x,y,s,fn){c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
function wave(x,y,size,ink,sw){
 c.beginPath();c.moveTo(x,y);
 for(let i=0;i<3;i++){let p=x+i*size;c.bezierCurveTo(p+.22*size,y+.27*size,p+.72*size,y+.27*size,p+size,y)}
 c.strokeStyle=ink;c.lineWidth=sw;c.stroke();
}
function rose(x,y,r,ink){
 local(x,y,r/20,()=>{
 dot(0,0,13,null,ink,1.3);
 for(let z=0;z<8;z++){
  let h=z%2?12:20;
  path([-3.3,0,0,-h,0,0],ink);stroke([0,-h,3.3,0],ink,1.2);c.rotate(Math.PI/4);
 }
 dot(0,0,3.9,ink);dot(0,0,2,navy);
 });
}
function seaBird(x,y,w,ink){
 c.beginPath();c.moveTo(x-w,y-w*.24);c.quadraticCurveTo(x-w*.55,y-w*.35,x,y+w*.13);c.quadraticCurveTo(x+w*.4,y-w*.55,x+w,y-w*.48);
 c.lineWidth=Math.max(.85,w*.135);c.strokeStyle=ink;c.stroke()
}
function pine(x,y,h,col){
 path([x-h*.23,y,x-h*.11,y-h*.33,x-h*.2,y-h*.33,x-h*.07,y-h*.63,x-h*.12,y-h*.63,x,y-h,x+h*.13,y-h*.59,x+h*.075,y-h*.59,x+h*.19,y-h*.32,x+h*.105,y-h*.32,x+h*.235,y],col)
}
function lightHouse(x,y,size,west){
 local(x,y,size/100,()=>{
 if(!west)c.scale(-1,1);
 const side=west?'#147a83':'#c64931',shade=west?'#0c4859':'#8c352c';
 path([-15,0,-9,-63,9,-63,15,0],'#fff4d6');
 path([-15,0,-9,-63,-2,-63,-5,0],'#a0b7ad');
 for(let i=0;i<2;i++){
  const h=-20-i*26,r=15+h*.095;
  path([-r,h,-r+1.25,h-12,r-1.25,h-12,r,h],side);
  path([-r,h,-r+1.25,h-12,-3,h-12,-4,h],shade);
 }
 block(-3,-13,7,13,navy,1.5);block(1,-41,3,6,navy,.6);
 path([-13,-61,-15,-65,15,-65,13,-61],navy);
 block(-9,-81,18,16,navy,1);
 block(-6.5,-79,13,12,'#ffc460',1);block(-3.3,-79,8.5,12,'#fffaaf');
 line(-2,-79,-2,-67,navy,1.6);line(4,-79,4,-67,navy,1.2);
 for(let i=-14;i<=14;i+=7)line(i,-71,i,-64,navy,.9);
 line(-14,-71,14,-71,navy,1.1);path([-13,-80,0,-92,13,-80],shade);path([0,-92,3,-80,13,-80],side);
 line(0,-91,0,-101,navy,1.35);dot(0,-101,1.6,navy);
 block(10,-16,23,16,'#ffe5bd');path([7,-16,13,-24,29,-24,36,-16],shade);block(19,-11,5,11,side);
 block(-23,-4,45,5,'#193d4a');
 });
}
function scenery(w,h,sml){
 let rand=rng(3911);
 const sky=h*.56,sun=w*.614,sy=sky-h*.095,R=h*.146;
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.lineJoin='round';c.lineCap='round';
 block(0,0,w,h,grad(0,sky,[[0,'#366786'],[.25,'#79adb4'],[.54,'#fbd296'],[.81,'#ffa770'],[1,'#da6861']]));
 const glow=c.createRadialGradient(sun,sy,1,sun,sy,3*R);glow.addColorStop(0,'#fffabbab');glow.addColorStop(1,'#ffd48400');block(0,0,w,h,glow);
 for(let j=0;j<(sml?34:75);j++){
  let u=rand()*w,d=sky*(.18+rand()*.7),ww=(.03+.16*rand())*w;
  path([u-ww,d,u-ww*.22,d-rand()*3,u,d-2-rand()*4,u+.25*ww,d-1,u+ww,d+rand()*1.7],j%4?'#ffe5b448':'#fff4ca6b');
 }
 dot(sun,sy,R,'#ffefad');
 for(let j=0;j<7;j++){
  const dy=sy+R*(-.22+j*.18);let x=sun+R*(rand()-.5)*1.6;
  line(x-R*rand(),dy,x+R*rand()*1.4,dy,'#ffca8777',.3+rand()*1.7)
 }
 for(let i=0;i<3;i++){
  const col=['#c28278','#815f6d','#34576b'][i];
  for(let side of [-1,1]){
   const len=w*(.65-i*.14)*(.86+.14*rand()),start=side===1?0:w;
   const pts=[start,sky+3],n=50;
   for(let j=0;j<=n;j++){
    const u=j/n;
    const a=1-u,d=Math.sin(u*19+i*.83+side)*.2+Math.cos(u*28-i*.12+side*.4)*.1+.77+rand()*.13;
    pts.push(start+side*len*u,sky+1-Math.max(0,d)*a*(.21-i*.054)*h);
   }
   pts.push(start+side*len,sky+3);path(pts,col)
  }
 }
 block(0,sky,w,h-sky,grad(sky,h,[[0,'#78ada9'],[.19,'#398b92'],[.48,'#185776'],[.81,'#103a50'],[1,navy]]));
 for(let k=0;k<(sml?380:720);k++){
  const xx=rand()*w,u=rand(),yy=sky+u*(h-sky),L=(3+rand()*25)*(u+.55);line(xx,yy,xx+L,yy,rand()<.4?'#081f3d37':'#a0e3c842',.35+1.5*rand())
 }
 for(let i=0;i<116;i++){
  const t=rand(),x=sun+(rand()+rand()-1)*(R*1.07+t*33);
  line(x-1,sky+t*h*.24,x+1+rand()*R*.6,sky+t*h*.24,rand()>.35?'#ffd18c87':'#ffeba099',.28+rand()*1.6)
 }
 for(let side of [1,-1]){
  const X=u=>side===1?w*u:w*(1-u),isL=side===1;
  let base=sky+h*(isL?.007:.018),lw=sml?.096:.089;
  for(let k=0;k<15;k++){
   let x=rand()*lw-.01;pine(X(x),base+1,(.035+rand()*.15)*h,'#183b4e')
  }
  path([X(0),base-6,X(lw*.7),base-3,X(lw*1.2),base-4,X(lw*1.65),base+5,X(lw*2.08),sky+.066*h,X(.22),sky+.09*h,X(0),sky+.097*h],'#203d4e');
  path([X(0),base-4,X(lw*1.1),base-3,X(lw*1.68),sky+.067*h,X(lw*1.27),sky+.046*h,X(lw*1.18),sky+.066*h,X(lw*.8),sky+.04*h,X(0),sky+.064*h],isL?'#326163':'#644750');
  const tall=h*(isL?.344:.306);
  lightHouse(X(lw),base-3,tall,isL);
  path([X(0),base+1,X(.045),base+7,X(.078),base+3,X(.131),sky+h*.105,X(.163),sky+h*.082,X(.215),sky+h*.115,X(.222),sky+h*.128,X(.08),sky+h*.124,X(0),sky+.16*h],navy);
  for(let i=0;i<42;i++){
   let xx=X(rand()*.23),yy=sky+h*(.12+rand()*.072);
   line(xx,yy,xx+side*(4+rand()*13),yy,'#9cc8ba7b',rand()*1.26+.26)
  }
 }
 for(const [x,y,a] of [[.28,.32,.029],[.338,.265,.039],[.395,.35,.02],[.73,.42,.019],[.767,.367,.023]])seaBird(x*w,y*h,a*h,'#142d42');
 for(let j=0;j<26;j++)wave(rand()*w,sky+h*(.14+.15*rand()),3+rand()*10,'#bdebd02d',.9);
 for(let i=0;i<Math.floor(w*h/6);i++){
  let x=rand()*w,y=rand()*h;
  block(x,y,rand()*1.35+.3,rand()+.17,rand()>.5?'#feffdc12':'#300f2511')
 }
 block(0,h*.73,w,h*.27,grad(h*.73,h,[[0,'#09243700'],[1,navy]]));
 block(0,0,w,h*.23,grad(0,h*.23,[[0,'#04263da6'],[1,'#12304a00']]));
 c.restore();
}
function vessel(x,y,size,facing=-1,t=0){
 local(x,y,size/100,()=>{
  c.scale(-facing,1);c.rotate(.018*Math.sin(t*.0016));c.lineJoin='round';
  line(-7,-94,-7,-13,'#39283a',2.45);
  path([-7,-93,-31,-91,-26,-87,-31,-83,-7,-85],'#e95231');
  path([-11,-81,-11,-24,-39,-25,-32,-48],'#ffd47d',navy,1);
  path([-3,-83,35,-22,-3,-23],'#fff5ce',navy,1.3);
  path([1,-73,35,-22,27,-25],'#ffb26a');
  stroke([-5,-86,43,-17],'#3e2e34',1);line(17,-35,7,-34,'#e6aa6c',1);
  block(-27,-22,33,8,'#ce6944',1);
  path([-43,-17,-10,-14,46,-19,30,-1,-30,-1],navy);
  stroke([-43,-16,-11,-13,45,-18],'#ffca6e',2.8);
  line(-30,-6,32,-6,'#cf5939',2.3);
  for(let j=0;j<4;j++)dot(-15+j*9,-10,1.4,cream);
  line(-46,1,39,1,'#b6e4cc',2.2);line(10,4,36,4,'#e8c986',1.4);
  line(-27,6,2,6,'#92d0c4',1);
 });
}
function lane(w,h,x,startX,side,t,sml,preview=false){
 const stepW=w*(sml?.86:.89)/14,tx=i=>w/2-stepW*i,yy=h-(sml?20:27);
 const cur=Math.max(-7,Math.min(7,x)),bx=tx(cur);
 const faded='#efffe9a6';
 line(tx(-7),yy,tx(7),yy,'#c7e2d58c',1.25);
 if(startX!==x)line(tx(startX),yy,bx,yy,gold,2.4);
 for(let i=-7;i<=7;i++){
  if(Math.abs(i)===7){
   dot(tx(i),yy,sml?9:12,i===7?teal:coral,navy,1.7);
   const p=tx(i),r=sml?4.7:6;
   path([p-r,yy,p,yy-r,p+r,yy,p,yy+r],navy);
  }else if(i===0){dot(tx(i),yy,5,navy,cream,1.7)}
  else dot(tx(i),yy,sml?3.15:4.15,bright,'#103b52',.8)
 }
 const wreck=Math.abs(x)>7;
 line(bx,yy-9,bx,yy-19,gold,1);
 dot(bx,yy,sml?7.2:9.2,navy,wreck?coral:gold,2.1);
 if(wreck){for(const k of [-1,1])line(bx-3,yy-3*k,bx+3,yy+3*k,coral,2)}else dot(bx,yy,sml?3.5:4.2,gold);
 vessel(bx,yy-20+Math.sin(.002*t)*1.35,sml?62:87,side,t)
}
function card(x,y,w,h,n,side=1,selected=false,spent=false,mini=false,back=false){
 const edge=side===1?'#126671':'#b64430',sel=side===1?teal:coral;
 c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
 const r=Math.min(w*.14,9);
 if(spent){
  block(0,0,w,h,'#092232',r,'#274658',1.1);
  label(n,w*.5,h*.52,Math.min(h*.51,w*.51),'#7794a1','center',mini?SANS:SER);
  line(w*.24,h*.72,w*.76,h*.28,'#718f9e',mini?.95:1.55);
  c.restore();return;
 }
 if(selected)block(-3,-3,w+6,h+6,null,r+3,gold,2.25);
 if(!mini)block(0,3.3,w,h,'#051c2b',r);
 if(back){
  block(0,0,w,h,side===1?'#205c65':'#94402e',r,cream);
  block(4,4,w-8,h-8,null,r*.66,'#ffe6c59c');rose(w/2,h/2,w*.32,cream);
 }else if(mini){
  block(0,0,w,h,selected?gold:side===1?'#134653':'#523744',r,selected?gold:side===1?'#467f87':'#975c54',1);
  label(n,w/2,h*.519,Math.min(h*.65,w*.6),selected?navy:sel);
 }else{
  block(0,0,w,h,selected?'#ffe1a0':grad(0,h,[[0,'#fff7dd'],[1,'#f1dfb8']]),r);
  const a=w*.073;
  block(a,a,w-2*a,h-2*a,null,Math.max(1.7,r*.55),edge,.82);
  dot(w*.5,h*.163,w*.036,edge);
  label(n,w/2,h*.486,Math.min(h*.55,w*.748),edge,'center',SER);
  for(let j=0;j<2;j++)wave(w*.25,h*(.752+.057*j),w/6,edge,Math.max(.9,w*.018));
 }
 c.restore()
}
