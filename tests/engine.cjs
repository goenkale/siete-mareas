const eq=require('node:assert/strict');
const fs=require('node:fs');const source=fs.readFileSync('src/engine.js','utf8');
eval(source+';('+function(){
 console.time('policy');let init=strategy(0,127,127);
 console.timeEnd('policy');console.log(memo.size,init);
 eq.equal(memo.size,19843);eq(Math.abs(init.value)<1e-9);
 let worst=0,maxsym=0;
 for(let [key,r] of memo){
  const x=key%13-6,m=Math.floor(key/13/128),k=Math.floor(key/13)%128;
  const h=hand(m);eq(Math.abs(1-r.prob.reduce((a,b)=>a+b))<1e-9);
  maxsym=Math.max(maxsym,Math.abs(strategy(-x,k,m).value+r.value));
  for(let b of hand(k)){
   let z=0;
   h.forEach((a,i)=>{
    const y=step(x,a,b),f=outcome(y,h.length===1);
    z+=r.prob[i]*(f?f.win:strategy(y,m^bit(a),k^bit(b)).value)
   });
   worst=Math.max(worst,r.value-z);
  }
 }
 console.log('max deviation',worst,'mirror error',maxsym);
 eq(worst<1e-7&&maxsym<1e-7);
 for(let [i,z] of puzzles.entries()){
  let opts=hand(z.g.w).filter(a=>forces(z.g,a,i===0));console.log(z.name,z.g.x,hand(z.g.w),hand(z.g.e),opts);eq.deepEqual(opts,[[2],[1],[6],[1]][i]);
 }
 let counts={},nGames=5000;
 for(const level of ['easy','normal','hard']){
  let won=0,draw=0,ms=0;
  for(let i=0;i<nGames;i++){
   let t=start();
   while(t.win===null){
    const e=opponent(t,level),w=hand(t.w)[Math.floor(Math.random()*hand(t.w).length)];
    t=apply(t,w,e);ms++;
   }
   won+=+(t.win===-1);draw+=+(t.win===0);counts[t.how]=(counts[t.how]||0)+1;
  }
  console.log(level,won,draw,ms/nGames)
 }
 console.log(counts);
}+')()')
