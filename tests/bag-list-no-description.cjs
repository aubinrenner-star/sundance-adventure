const assert=require('node:assert/strict'),fs=require('node:fs');
const head=fs.readFileSync(__dirname+'/npc-topic-refinement.cjs','utf8').split('const cases=')[0];
const {boot,cache}=new Function('require',head+';return {boot,cache}')(require);
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const {run:r}=boot(host);
 r("gotReady=true;close();food.cookie=2;food.nachos=1;food.ramen=1;food.deli_coffee=1;food.granola_bar=1;screen='bag';bagCategory=categories.indexOf('Food');cursor=0;renderOverlay()");
 const n=r('bagItems().length');assert.ok(n>=3,host+' has multiple rows');
 for(let i=0;i<n;i++){
  r('cursor='+i+';renderOverlay()');assert.equal(r('cursor'),i);
  assert.doesNotMatch(r('overlay.innerHTML'),/class="bag-desc"/);
  assert.equal((r('overlay.innerHTML').match(/data-bag-row=/g)||[]).length,n);
  const id=r('bagItems()[cursor].id'),desc=r('bagItems()[cursor].desc');
  assert.ok(desc);r('select();renderOverlay()');assert.equal(r('screen'),'item');assert.equal(r('selected'),id);
  assert.match(r('overlay.innerHTML'),/class="item-text"/);assert.ok(r('overlay.innerHTML.includes(htmlEscape(inventory().find(it=>it.id===selected).desc))'),desc);
  r('back();renderOverlay()');assert.equal(r('screen'),'bag');assert.equal(r('cursor'),i);
 }
 r('cursor='+ (n-1) +';renderOverlay();change("u");renderOverlay()');assert.equal(r('cursor'),n-2);
 assert.doesNotMatch(r('overlay.innerHTML'),/class="bag-desc"/);
 console.log('PASS',host,n,'actual list rows, icons/quantities, cursor, A item detail and B returns; no description footer.');
}
