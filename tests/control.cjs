const {createCanvas}=require('@napi-rs/canvas');
const fs=require('node:fs'),vm=require('node:vm'),eq=require('node:assert/strict').equal;
const script=fs.readFileSync('index.html','utf-8').split('<script>')[1].split('</script>')[0];
let saved=null;
function boot(w=390,h=810){
 let e={},raf=[],ev={},doc;
 class E{
  constructor(id){this.id=id;this.dataset={};this.style={};this.children=[];this.handlers={};this.open=false}
  set innerHTML(t){this.html=t;this.children=[];for(let m of t.matchAll(/<button[^>]*data-mode="(.*?)"/g)){
   const btn=new E('');btn.dataset.mode=m[1];this.children.push(btn)
  }
  if(t.includes('id="startOver"'))e.startOver=new E('startOver');}
  get innerHTML(){return this.html}
  appendChild(x){this.children.push(x)}
  setAttribute(a,b){this[a]=b}
  focus(){doc.activeElement=this}
  addEventListener(a,b){this.handlers[a]=b}
  querySelectorAll(){return e.inner.children}
  showModal(){this.open=true}close(){this.open=false}
  click(){if(this.onclick)this.onclick({preventDefault(){}});else this.handlers.click({preventDefault(){}})}
 }
 for(let n of ['controls','shell','popup','dlgTitle','inner','reading','close','accept'])e[n]=new E(n);
 e.table=createCanvas(300,150);
 doc={getElementById:id=>e[id],documentElement:{clientWidth:w},createElement:t=>t==='canvas'?createCanvas(300,150):new E('')};
 const window={innerWidth:w,innerHeight:h,devicePixelRatio:2,addEventListener:(k,f)=>ev[k]=f};
 const env={document:doc,window,console,matchMedia:()=>({matches:false}),performance,requestAnimationFrame:f=>{raf.push(f);return raf.length;},cancelAnimationFrame:()=>{},localStorage:{getItem:k=>saved,setItem:(k,v)=>saved=v},setTimeout,clearTimeout};
 const click=k=>{
  let key=e.controls.children.find(b=>b.dataset.act===k);
  eq(!!key,true,k+' not found in '+e.controls.children.map(x=>x.dataset.act));
  key.click();
  while(raf.length)raf.shift()(performance.now()+1500)
 };
 vm.runInNewContext(script,env);
 return {click,e,ev,window,doc}
}
let {click,e}=boot();const save=()=>JSON.parse(saved);
eq(save().log.length,0);
click('help');eq(e.popup.open,true);e.accept.click();
click('sound');eq(save().sound,false);
let foe=save().cpu;eq(foe>=1&&foe<=7,true);
for(let i=1;i<=7;i++){click('c'+i);eq(save().cpu,foe)}
click('peek');eq(e.inner.innerHTML.includes('Viaje'),true);e.close.click();
click('commit');eq(save().log.at(-1).b,foe);
click('peek');eq(e.inner.innerHTML.includes('chosen'),true);e.accept.click();
click('advance');click('c1');
({click,e}=boot(1440,960));eq(save().log.length,1);
click('mode');e.inner.children[3].click();eq(save().mode,'duo');
for(let i=1;i<=7;i++){
 click('c'+i);click('commit');eq(e.controls.children.length,1);eq(e.controls.children[0].dataset.act,'pass');eq(save().log.length,i-1);click('pass');click('c'+i);click('commit');eq(save().log.length,i);
 if(i===7)eq(e.reading.textContent.includes('Empate'),true);
 click('advance')
}
click('quiz');click('c6');click('commit');click('againQ');
for(const [i,n] of [2,1,6,1].entries()){
 click('tip');e.accept.click();click('c'+n);click('commit');eq(save().got[i],true);
 click('nextQ')
}
click('reset');e.startOver.click();click('mode');e.inner.children[2].click();eq(save().mode,'hard');
click('log');e.close.click();
for(let j=0;j<20;j++){
 let n=1;
 do{
 const opts=e.controls.children.map(a=>a.dataset.act).filter(v=>/^c[1-7]$/.test(v));
 eq(opts.length,8-n);click(opts[Math.floor(Math.random()*opts.length)]);click('commit');eq(save().log.length,n);n++;
 click('advance')
 }while(save().log.length);
}
console.log('PASS. Load, preselection, hidden hand, tie, puzzles, modes, restart, log, 20 matches and all illustrated views.');
