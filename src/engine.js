'use strict';
// A positive coordinate is westward. Both cards of a tide leave play together.
const ALL=127, bit=n=>1<<(n-1), cards=Array.from({length:128},(_,m)=>[1,2,3,4,5,6,7].filter(v=>bit(v)&m));
const hand=m=>cards[m], port=p=>p===1?'Oeste':'Este', direction=p=>port(p).toLowerCase();
function start(){return {x:0,w:ALL,e:ALL,win:null,how:'',log:[]}}
const step=(x,w,e)=>x+(w>e?e:e>w?-w:0);
function outcome(y,empty){
 const d=Math.abs(y);
 if(d===7)return {win:Math.sign(y),how:'pier'};
 if(d>7)return {win:-Math.sign(y),how:'reef'};
 if(empty)return {win:Math.sign(y),how:y===0?'draw':'near'};
 return null;
}
function apply(g,a,b){
 if(g.win!==null||!hand(g.w).includes(a)||!hand(g.e).includes(b))throw Error('Carta fuera de juego');
 const w=g.w^bit(a),e=g.e^bit(b),x=step(g.x,a,b);
 const fin=outcome(x,!w);
 return {x,w,e,win:fin?fin.win:null,how:fin?fin.how:'',log:g.log.concat([{a,b,was:g.x,x}])};
}
function fromLog(log){return log.reduce((g,p)=>apply(g,p.a,p.b),start())}
const puzzles=[
 {name:'La rompiente',path:'72 34 56 11',goal:'Al Este le queda un paso. Gana ahora contra cualquiera de sus cartas.',hint:'Busca una carta que sea menor que todas las rivales y que desplace el barco más de un paso.',solution:'El 2 cede el rumbo a cualquier carta de Este. El barco recorre dos pasos hacia allí, se pasa de su puerto y Este naufraga.'},
 {name:'La última vela',path:'54 21 66 47 32',goal:'Tu puerto está a cuatro pasos. Asegura la victoria en las dos mareas que quedan.',hint:'Imagina que usas el 7 contra su 5. ¿Cuánto espacio necesitarías para atracar?',solution:'Con el 1 te alejas un paso y quedas a cinco del puerto. Luego tu 7 gana contra el 5 y atracas, o contra el 3 y terminas más cerca.'},
 {name:'Dos desenlaces',path:'34 22 53 11 46',goal:'El barco está del lado de Este. Encuentra la única salida que gana contra sus dos cartas.',hint:'Una igualdad en la última marea conserva la posición del barco. Puedes aprovecharla.',solution:'Juega el 6. Contra el 7, Este se pasa. Contra el 5, el barco acaba un paso de tu lado y los dos sietes finales lo dejan ahí.'},
 {name:'Mar de fondo',path:'45 73 52 67',goal:'Tus tres cartas son las más pequeñas de la baraja. Gana incluso si el rival conoce tu plan.',hint:'Necesitas conservar el 3 por si el barco queda a dos pasos de Este, y el 2 por si queda a uno.',solution:'Abre con el 1. Si igualan, juega el 3 y Este se pasa. Si responden 4 o 6, juega el 2. Su carta alta naufraga. Si usa el 1, tu 3 final lo hace naufragar igualmente.'}
].map(z=>({...z,g:fromLog(z.path.split(' ').map(m=>({a:+m[0],b:+m[1]})))}));
function forces(g,a,now=false){
 return hand(g.e).every(b=>{
  const r=apply(g,a,b);
  return r.win!==null?r.win===1:!now&&hand(r.w).some(x=>forces(r,x));
 });
}
// Matrix games. Solve max sum(y) subject to (A + 2)y <= 1. Dual variables give the row policy.
function matrix(A,n){
 if(n===1)return {value:A[0],prob:[1]};
 const pitch=2*n+1,v=new Float64Array((n+1)*pitch),base=new Int8Array(n),end=n*pitch,rhs=2*n,epsilon=1e-10;
 for(let i=0;i<n;i++){
  const row=i*pitch;v[end+i]=-1;v[row+n+i]=v[row+rhs]=1;base[i]=n+i;
  for(let j=0;j<n;j++)v[row+j]=2+A[n*i+j];
 }
 for(let turn=0;turn<512;turn++){
  let col=0;while(col<rhs&&v[end+col]>=-epsilon)col++;
  if(col===rhs){
   const inv=1/v[end+rhs],prob=[];
   for(let i=0;i<n;i++)prob.push(Math.max(0,v[end+n+i]*inv));
   return {value:inv-2,prob};
  }
  let r=-1,ratio=Infinity;
  for(let i=0;i<n;i++){
   const h=i*pitch;if(v[h+col]<=epsilon)continue;
   const candidate=v[h+rhs]/v[h+col];
   if(r<0||candidate<ratio-epsilon||(Math.abs(candidate-ratio)<epsilon&&base[i]<base[r])){
    r=i;ratio=candidate;
   }
  }
  if(r<0)throw Error('Pivote no válido');
  const h=r*pitch,div=v[h+col];base[r]=col;
  for(let j=0;j<pitch;j++)v[h+j]/=div;
  for(let i=0;i<=n;i++)if(i!==r){
   const o=i*pitch,c=v[o+col];if(!c)continue;
   for(let j=0;j<pitch;j++)v[o+j]-=c*v[h+j];
  }
 }
 throw Error('Sin convergencia');
}
const memo=new Map();
function strategy(x,m,k){
 const key=((m*128+k)*13+x+6);
 if(memo.has(key))return memo.get(key);
 const h=hand(m),f=hand(k),n=h.length,A=new Float64Array(n*n);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const a=h[i],b=f[j],y=step(x,a,b);
  const fin=outcome(y,n===1);
  A[n*i+j]=fin?fin.win:strategy(y,m^bit(a),k^bit(b)).value;
 }
 const r=matrix(A,n);
 memo.set(key,r);return r;
}
function opponent(g,level,rand=Math.random){
 const h=hand(g.e);
 if(h.length===1)return h[0];
 if(level==='easy'||(level==='normal'&&rand()<.42))return h[Math.floor(rand()*h.length)];
 const policy=strategy(-g.x,g.e,g.w).prob;
 let r=rand(),fallback=h[0];
 for(let i=0;i<h.length;i++){
  if(policy[i]<1e-10)continue;fallback=h[i];r-=policy[i];
  if(r<=0)return fallback;
 }
 return fallback;
}
function advanceLabel(x){
 if(Math.abs(x)>7)return 'Rocas de '+port(Math.sign(x));
 if(Math.abs(x)===7)return 'Puerto '+port(Math.sign(x));
 return x?Math.abs(x)+' al '+direction(Math.sign(x)):'Centro';
}
function report(g){
 const r=g.log.at(-1),d=r.x-r.was,how=g.how;
 if(how==='draw')return 'La séptima marea deja el barco justo en el centro.';
 if(how==='reef')return port(-g.win)+' sobrepasa su puerto por '+units(Math.abs(g.x)-7)+' y naufraga.';
 if(how==='pier')return port(g.win)+' llega justo al embarcadero.';
 if(how==='near')return 'Se agotan las cartas. El puerto más cercano es el de '+port(g.win)+'.';
 if(!d)return 'Dos cartas iguales. Se descartan y el barco se queda donde está.';
 return 'El '+Math.max(r.a,r.b)+' marca el rumbo. El '+Math.min(r.a,r.b)+' lleva el barco '+units(Math.abs(d))+' al '+direction(Math.sign(d))+'.';
}
function units(n){return n===1?'un paso':n+' pasos'}
function verdict(g){return g.win===null?'Marea '+g.log.length:g.win===0?'Empate':'Gana '+port(g.win)}

