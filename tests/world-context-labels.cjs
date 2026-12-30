const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>')[path==='finale-preview.html'?2:1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,fitFont,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 if(path==="finale-preview.html"){ctx.window=ctx;ctx.globalThis=ctx;ctx.addEventListener=noop;}vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document};
}


const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
assert.ok(GlobalFonts.registerFromPath('dist/assets/fonts/monogram-extended.ttf','MonogramExtended'));
const canvas=createCanvas(400,300),g2=canvas.getContext('2d');
function fitFont(text,width){
 const font=Math.max(17,Math.min(28,width*.092));g2.font=font+'px MonogramExtended';const max=width-41;
 let lines=0;for(const row of String(text).split('\n')){let line='';lines++;for(const word of row.split(/\s+/)){const candidate=line?line+' '+word:word;if(g2.measureText(candidate).width<=max){line=candidate;continue}if(line){lines++;line=''}for(const ch of Array.from(word)){if(g2.measureText(line+ch).width>max){lines++;line=''}line+=ch}}}return lines<=2;
}





for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const {run:r}=boot(host);r("gotReady=true;close()");
 const samples=[['schoolApproach','lockerYurt'],['schoolApproach','dani'],['schoolApproach','lift'],['cafe','aubin'],['cafe','exit'],['jakesLower','mountainLift'],['jakesLower','board'],['midway','board'],['raySummit','summitTrail'],['redsBase','mountainLift'],['bearclawDeck','bearclawDeckCabin'],['handleTow','handleTowLifty']];
 let checked=0;
 for(const [area,type] of samples){
  const result=r(`(()=>{if(!scenes[${JSON.stringify(area)}])return null;enter(${JSON.stringify(area)},40,40);close();
   const target=entities.find(e=>e.type===${JSON.stringify(type)});if(!target)return null;
   for(let dy=-25;dy<=25;dy+=2)for(let dx=-25;dx<=25;dx+=2){
    const x=target.x+dx,y=target.y+dy;if(!valid(x,y))continue;player.x=x;player.y=y;
    for(const f of ['u','l','r','d']){player.facing=f;const e=nearest();if(e?.type!==target.type||e?.name!==target.name)continue;render();return {name:target.name,shown:hint.textContent,screen};}
   }return null;})()`);
  if(!result)continue;
  assert.equal(result.screen,'world');assert.equal(result.shown,result.name.replace(/^Board +/,''),host+' '+area+' '+type);checked++;
 }
 assert.ok(checked>=6,host+' adequate world labels: '+checked);
 r("enter('schoolApproach',128,220);close();openMenu();render()");assert.match(r('hint.textContent'),/A OK.*B Back/);
 console.log('PASS '+host+' '+checked+' actual entity names; normal menu control guidance retained');
}
