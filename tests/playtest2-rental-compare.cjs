const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const prefix=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','rentals','gear-catalog','kenzie-quest','tom-quest','banter'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n';
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
function boot(host,cache=new Map(),failure={on:false}){
 const noop=()=>{},g=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){return {style:{},classList:{add:noop,remove:noop,contains:()=>false,toggle:noop},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const elements=new Map(),document={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const stopped=[];
 const ctx=vm.createContext({document,window:{addEventListener:noop,SundanceAudio:{stopIpod:()=>stopped.push(true)}},localStorage:{getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(failure.on&&k==='sundance-v10-progress'){if(failure.pass>0)failure.pass--;else throw Error('storage full');}cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},console});
 vm.runInContext(prefix+fs.readFileSync('dist/'+host,'utf8').split('<script>').at(-1).split('</script>')[0],ctx);
 return {r:s=>vm.runInContext(s,ctx),cache,failure,stopped};
}
const j=(r,s)=>JSON.parse(r('JSON.stringify('+s+')'));
const tap=r=>r('revealUntil=0;select()');
const pages=(r)=>{
 const said=[];
 for(let i=0;i<24&&r("screen==='dialog'||screen==='choice'");i++){
  said.push(r("dialogue.join(' ')"));
  if(r("screen==='choice'&&!dialogueMore()"))break;
  tap(r);
 }
 return said.join(' ');
};
function pick(r,label){
 const before=pages(r);
 const i=j(r,'responses.map(q=>q.label)').indexOf(label);
 assert.equal(r('screen'),'choice',label);
 assert.ok(i>=0,label+' not offered: '+before);
 r('cursor='+i);tap(r);return before;
}
for(const host of hosts){
 const p=boot(host),r=p.r;
 r("gotReady=true;saveFlag('sundance-v10-ready');enter('rentals',100,100);close();coins=20;saveProgress()");
 r('rentalCounter()');pick(r,'Ski setup');
 assert.equal(r('screen'),'rental-compare');assert.equal(r('count()'),5);
 const render=r('rentalCompareHTML()');
 for(const str of ['Cruiser','Treasure Hunter','Stomp','Showtime','Glacier Blue','Gold Rush','Fire Red','Neon Violet','3 coins','4 coins','5 coins','7 coins','Only what I need','Speed +5%','Coin pickup radius +50%','Jump height +15%','Trick points +12%','30 min of play','ski_poles.png'])assert.ok(render.includes(str),str+' '+host);
 assert.equal(r('coins'),20);assert.equal(r('rental'),null);
 r("change('d');change('d')");assert.equal(r('cursor'),2);
 r("change('r')");assert.equal(r('rentalCompareSport'),'snowboard');assert.equal(r('cursor'),2);assert.match(r('rentalCompareHTML()'),/all_mountain_snowboard\.png/);assert.doesNotMatch(r('rentalCompareHTML()'),/ski_poles\.png/);
 r('select()');assert.match(pages(r),/5 coins/);pick(r,'No');assert.equal(r('screen'),'rental-compare');assert.equal(r('cursor'),2);assert.equal(r('coins'),20);
 r('select();back()');assert.equal(r('screen'),'rental-compare');assert.equal(r('coins'),20);
 r('select()');pick(r,'Yes');pages(r);assert.equal(r('coins'),15);assert.equal(r('rental.package'),'stomp');assert.equal(r('rental.sport'),'snowboard');assert.equal(r('rental.until-playSeconds'),1800);
 // Return and restore; the tab view cannot start a second rental.
 r('rentalShelf("ski",0)');assert.notEqual(r('screen'),'rental-compare');assert.equal(r('coins'),15);
 assert.equal(r('rentalReturn()'),true);assert.equal(r('rental'),null);
 r('rentalShelf("ski",0);back()');assert.equal(r('screen'),'choice');
 r('rentalShelf("ski",3);coins=0;select()');pick(r,'Yes');assert.match(pages(r),/enough coins/);assert.equal(r('coins'),0);assert.equal(r('rental'),null);
 r('coins=20;rentalShelf("ski",1);select()');p.failure.on=true;p.failure.pass=0;pick(r,'Yes');assert.match(pages(r),/Could not save/);assert.equal(r('coins'),20);assert.equal(r('rental'),null);p.failure.on=false;
 r('rentalShelf("ski",4)');const price=r('RENT().basicPrice(RENT().missing("ski",rentalEquivalentOwnedIds()))');r('select()');if(price){pick(r,'Yes');pages(r);assert.equal(r('coins'),20-price);assert.equal(r('rental.package'),'basic')}else{assert.match(pages(r),/already own everything/);assert.equal(r('coins'),20)}
 console.log('PASS rental comparison, both tabs, all package details, no charge on cancel, real transaction, no duplicate, poor funds, save failure and basic selection: '+host);
}
