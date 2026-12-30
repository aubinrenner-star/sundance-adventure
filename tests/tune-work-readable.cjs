const assert=require('node:assert/strict'),fs=require('node:fs');
const head=fs.readFileSync('tests/npc-topic-refinement.cjs','utf8').split('const cases=')[0];
const {boot,cache}=new Function('require',head+';return {boot,cache}')(require);
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const p=boot(host),r=p.run,source=fs.readFileSync('dist/'+host,'utf8');
 assert.match(source,/\.tune-work-panel\.panel\.full\{display:grid;grid-template-rows:auto auto minmax\(0,1fr\) auto auto/);
 assert.match(source,/@container\(max-width:230px\)\{\.tune-work-panel/);
 r("gotReady=true;equipped.board=true;equipped.bindings=true;coins=8;enter('rentals',149,181);player.facing='d';close();bindingTuneArmed=false;waxArmed=false;purchased.pocket_wax=true;basis.pocket_wax=3");
 assert.equal(r("nearest()?.type"),'tuneBench');
 r("select()");let labels=JSON.parse(r('JSON.stringify(responses.map(q=>q.label))'));assert.ok(labels.includes('Tighten bindings'));
 r('cursor='+labels.indexOf('Tighten bindings')+';revealUntil=0;select();renderOverlay()');
 assert.equal(r('screen'),'tune-work');let html=r('tuneWorkHTML()');assert.match(html,/class="tune-instruction">Turn each screw\.<\/p><div class="tune-art">/);assert.match(html,/A Tighten/);assert.match(html,/B Cancel/);assert.match(html,/Free tune-up/);
 assert.equal((html.match(/<circle cx=/g)||[]).length,5);r('select();renderOverlay()');assert.equal(r('tuneWork.done.filter(Boolean).length'),1);assert.equal(r('bindingTuneArmed'),false);r('back()');assert.equal(r('bindingTuneArmed'),false);assert.equal(r('coins'),8);
 r("close();openTuneWork('bindings');select();select();select();select()");assert.equal(r('bindingTuneArmed'),true);assert.equal(r('coins'),8-r('SUNDANCE_ECONOMY.benchBindings'));
 r("close();openTuneWork('wax');renderOverlay()");html=r('tuneWorkHTML()');assert.match(html,/class="tune-instruction">Wax each section\.<\/p><div class="tune-art">/);assert.match(html,/A Wax/);assert.match(html,/1 Pocket Wax/);r('select();select();select();select()');assert.equal(r('waxArmed'),true);assert.equal(r('!!purchased.pocket_wax'),false);
 console.log('PASS',host,'instruction first, flexible artwork, compact controls, native engine selects and cancels, four screws and four wax sections unchanged.');
}
