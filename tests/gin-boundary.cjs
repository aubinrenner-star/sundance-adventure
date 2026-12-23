// Independent test. Run from the game repository with node /path/to/gin-boundary.cjs.
// No checkout edits. Node VM, synthetic hands, no network or player saves.
// Reference https://www.pagat.com/rummy/ginrummy.html "Ending the Play".
// Default rule under test: cancel after a non-knocking final discard, same dealer.
// A separately agreed last-chance variant would require different assertions.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const test=require('node:test');
const scripts=['engine','game'].map(f=>fs.readFileSync('dist/gin-rummy/'+f+'.js','utf8'));
function boot(){
 const nodes=new Map(),timers=new Map();let serial=0;
 function el(){return {classList:{add(){},remove(){}},setAttribute(){},children:[],append(x){this.children.push(x)},replaceChildren(...xs){this.children=xs},click(){if(!this.disabled)this.onclick?.()}}}
 const document={createElement:el,getElementById(id){if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)},querySelectorAll(){return []},addEventListener(){}};
 const math=Object.create(Math);let seed=170;
 math.random=()=>((seed=seed*16807%2147483647)/2147483647);
 const ctx=vm.createContext({Math:math,document,window:{addEventListener(){}},clearTimeout(id){timers.delete(id)},setTimeout(fn){timers.set(++serial,fn);return serial}});
 for(const script of scripts)vm.runInContext(script,ctx);
 timers.clear();
 const run=code=>vm.runInContext(code,ctx);
 function deal(hand,other,stock,phase){
  const used=hand.concat(other,stock);
  assert.equal(new Set(used).size,used.length);
  const discard=Array.from({length:52},(_,i)=>i).filter(x=>!used.includes(x));
  run('state='+JSON.stringify({hands:[hand,other],stock,discard})+';phase='+JSON.stringify(phase)+';score=[8,15];dealer=0;selected=null;forbid=-1;render()');
 }
 function valid(){assert.ok(run('state.hands.every(h=>h.length===10) && state.stock.length+state.discard.length===32 && new Set([...state.hands.flat(),...state.stock,...state.discard]).size===52'))}
 return {run,deal,valid,timers,click:id=>nodes.get(id).click(),action:i=>nodes.get('actions').children[i].click()};
}
const h=[0,2,4,6,8,10,12,14,16,18],o=[1,3,5,7,9,11,13,15,17,19];
test('Blake draws third-last, discards without knocking. No AI timer or points',()=>{
 const x=boot();x.deal(h,o,[20,21,22],'draw');x.click('stock');x.action(0);x.valid();
 assert.equal(x.run('state.stock.length'),2);assert.equal(x.run('phase'),'end');
 assert.equal(x.timers.size,0);assert.equal(x.run("score.join()"),'8,15');
});
test('Aubin draws third-last and cannot knock. No further draw for Blake',()=>{
 const x=boot();x.deal(h,o,[20,21,22],'ai');x.run('aiDraw(false)');x.valid();
 assert.ok(x.run('G.best(state.hands[1]).points>10'));
 assert.equal(x.run('phase'),'end');assert.equal(x.run("score.join()"),'8,15');
});
test('The same dealer deals again after a draw',()=>{
 const x=boot();x.deal(h,o,[20,21],'draw');x.run('endDraw()');x.action(0);
 assert.equal(x.run('dealer'),0);assert.equal(x.run("score.join()"),'8,15');
});
test('Final discard may still score gin and rotate dealer',()=>{
 const x=boot();x.deal([0,1,2,3,4,5,6,7,8,9],o.map(i=>i+20),[46,47,48],'draw');
 x.click('stock');x.action(1);x.valid();assert.equal(x.run('phase'),'end');
 assert.ok(x.run('score[0]>8 && score[1]===15'));assert.match(x.run('msg'),/Gin/);
 x.action(0);assert.equal(x.run('dealer'),1);
});
test('One draw earlier, ordinary discard passes the turn and locks inputs',()=>{
 const x=boot();x.deal(h,o,[20,21,22,23],'draw');x.click('stock');x.action(0);x.valid();
 assert.equal(x.run('phase'),'ai');assert.equal(x.timers.size,1);
 const before=x.run('JSON.stringify(state)');x.click('stock');x.click('discard');
 assert.equal(x.run('JSON.stringify(state)'),before);
});
test('Face-up draw cannot be immediately discarded or used for a second draw',()=>{
 const x=boot();x.deal(h,o,[20,21,22,23],'draw');x.click('discard');
 const before=x.run('JSON.stringify(state)');x.action(0);x.click('stock');x.click('discard');
 assert.equal(x.run('JSON.stringify(state)'),before);assert.equal(x.run('phase'),'discard');
});
test('Neither player can keep trading face-up cards after a spent stock',()=>{
 const x=boot();x.deal(h,o,[20,21,22],'ai');x.run('aiDraw(false)');x.valid();
 if(x.run('phase')==='end')return;
 x.click('discard');
 if(x.run('phase')==='discard'){
  x.run('selected=state.hands[0].find(c=>c!==forbid);finishCard(false)');
  x.valid();
 }
 assert.equal(x.run('phase'),'end','A further non-knocking exchange must not hand the turn to AI');
});
test('Aubin can still go gin with her last legal stock draw',()=>{
 const x=boot();x.deal(o.map(i=>i+20),[0,1,2,3,4,5,6,7,8,12],[46,47,9],'ai');
 x.run('aiDraw(false)');x.valid();assert.equal(x.run('phase'),'end');assert.match(x.run('msg'),/Aubin.*Gin/);
 assert.ok(x.run('score[0]===8 && score[1]>15'));
});
test('Blake can knock for 1 deadwood with the last legal draw',()=>{
 const x=boot();x.deal([0,1,2,3,4,5,6,7,8,13],o.map(i=>i+20),[46,47,48],'draw');
 x.click('stock');x.action(1);x.valid();assert.equal(x.run('phase'),'end');
 assert.match(x.run('msg'),/Knock/);assert.ok(x.run('score[0]>8 && score[1]===15'));
});
test('After cancellation, Blake still opens when Aubin is dealer. A scored hand then rotates the deal',()=>{
 const x=boot();x.deal(h,o,[20,21],'draw');x.run('dealer=1;endDraw()');x.action(0);
 assert.equal(x.run('phase'),'opening');assert.equal(x.run('dealer'),1);
 assert.equal(x.run('state.stock.length'),31);x.valid();assert.equal(x.run("score.join()"),'8,15');
 x.run('state.hands=[[0,1,2,3,4,5,6,7,8,9],[21,23,25,27,29,31,33,35,37,39]];end(0)');x.action(0);
 assert.equal(x.run('dealer'),0);
});
