const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),test=require('node:test');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const variants=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
function boot(host){
 const prefix=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n';
 const html=fs.readFileSync('dist/'+host,'utf8'),code=prefix+html.split('<script>').at(-1).split('</script>')[0],noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)}),cache=new Map(),elements=new Map();
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+host,search:'',origin:'https://game.local',replace:noop,assign:noop};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 // Only the relevant sprite families are loaded in this engine fixture; actual PNG decoding is checked separately.
 class Img{set src(s){this._src=s;this.complete=/layers-crew-v27|drink-v2|crew-drink/.test(s);this.naturalWidth=this.complete?(s.includes('layers-crew-v27')?320:64):0;this.naturalHeight=this.complete?(s.includes('layers-crew-v27')?256:64):0;}get src(){return this._src}}
 const cx=vm.createContext({document:doc,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:loc,history:{replaceState:noop},Image:Img,console});
 vm.runInContext(code,cx);return {run:s=>vm.runInContext(s,cx),html};
}
for(const host of variants)test(host+' tailgate selects Flybird for both actors only',()=>{
 const {run:r,html}=boot(host);r("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=equipped.pants=equipped.boots=equipped.gloves=true;saveGear();k2Noticed=true;close();robQuestStage=3;robDeparted=true;robTailgateState=0");
 const m=/function robTailgateDrink\(\).*?Math\.hypot\(player\.x-(\d+),player\.y-(\d+)\)/s.exec(html);assert.ok(m);
 r("enter('ticketApproach',"+m[1]+","+m[2]+");close();player.x="+m[1]+";player.y="+m[2]+";player.facing='r';");
 assert.equal(r('robTailgateDrink()'),true);assert.equal(r('robTailgateState'),1);assert.equal(r('drinkAnimation.kind'),'margarita');assert.equal(r('friendDrinkAnimation.kind'),'margarita');assert.equal(r('friendDrinkAnimation.id'),'rob');
 assert.equal(r('drinkAnimationPhase(1000).up'),false);assert.equal(r('drinkAnimationPhase(1300).up'),true);assert.equal(r('friendDrinkPhase(1300).frame'),'sip');
 assert.equal(r('drinkAnimationPhase(1600).up'),false);assert.equal(r('friendDrinkPhase(1600).frame'),'hold');assert.equal(r('drinkAnimationPhase(1650)'),null);assert.equal(r('friendDrinkPhase(1650)'),null);assert.equal(r('robTailgateDrink()'),false);
 assert.equal(r("DRINK_KINDS.includes('whiskey')"),true);assert.equal(r("startFriendDrink('tom','margarita')"),false);
});
test('all four approved 64px art layers decode and are precached; whiskey paths remain intact',async()=>{
 const paths=['drink-v2/drink-margarita-down.png','drink-v2/drink-margarita-up.png','crew-drink/rob-margarita-hold.png','crew-drink/rob-margarita-sip.png'];
 const sw=fs.readFileSync('dist/sw.js','utf8');
 for(const p of paths){assert.equal(sw.split('./assets/characters/'+p).length,2);const im=await loadImage('dist/assets/characters/'+p);assert.equal(im.width,64);assert.equal(im.height,64);const c=createCanvas(64,64),g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,64,64).data;assert.ok(d.some((r,i)=>i%4===0&&d[i+3]>=128&&r>170&&d[i+1]>75&&d[i+1]<180&&d[i+2]>100&&d[i+2]<220),'pink bottle pixels exist '+p)}
 assert.ok(sw.includes('drink-v2/drink-whiskey-down.png')&&sw.includes('crew-drink/rob-liquor-sip.png'));
});
