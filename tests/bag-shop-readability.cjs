const assert=require('node:assert/strict'),fs=require('node:fs');
const head=fs.readFileSync(__dirname+'/yurt-split.cjs','utf8').split('let p=boot(),r=p.run;')[0].replace(/^const assert=.*?fs=require\('node:fs'\);/s,'const vm=require("node:vm");');
const {boot,cache}=new Function('require','assert','fs',head+';return {boot,cache}')(require,assert,fs);
const p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');coins=50;food.nachos=1;food.cookie=2;close();screen='bag';bagCategory=categories.indexOf('Food');cursor=bagItems().length;renderOverlay()");
assert.equal(r('cursor'),r('bagItems().length-1'),'stale cursor clamps after last item disappears');
assert.ok(r('overlay.innerHTML').includes('selected'));
assert.doesNotMatch(r('overlay.innerHTML'),/class="bag-desc"/);assert.equal(r('overlay.innerHTML').includes(r('bagItems()[cursor].desc')),false,'scrolling list does not render item descriptions');
r("bagCategory=categories.indexOf('Jackets');cursor=0;renderOverlay()");
assert.equal(r('bagItems().length'),1);r("change('d');change('u')");
assert.equal(r('bagCategory'),0,'one-item pocket must not change on vertical input');
r("change('r')");assert.equal(r('bagCategory'),1);r("change('l')");assert.equal(r('bagCategory'),0);
r("for(const c of categories){if(c==='Items'){bagCategory=categories.indexOf(c);break}};cursor=0;renderOverlay()");
if(r('bagItems().length')===0){r('select()');assert.equal(r('screen'),'bag','A on empty pocket must stay in Bag')}
r("screen='bag';bagCategory=0;cursor=0;select();renderOverlay()");
assert.equal(r('screen'),'item');
assert.match(r('overlay.innerHTML'),/class="item-text"/);assert.ok(r('overlay.innerHTML.includes(htmlEscape(inventory().find(it=>it.id===selected).desc))'));
assert.match(r('overlay.innerHTML'),/data-item-action="0"/);
const idx=r("itemMenuRows(inventory().find(it=>it.id===selected)).indexOf('Equip')");
assert.ok(idx>=0);
r("overlay.onclick({target:{closest:s=>s==='[data-item-action]'?{dataset:{itemAction:'"+idx+"'}}:null}})");
assert.ok(r('gearWorn("jacket")'),'tap real contextual action equips');
assert.equal(r("bagQuantity({id:'sundollar',name:'Sun Dollars ×0'}).qty"),'×0','zero balance explicitly displayed');
assert.equal(r("bagQuantity({id:'cookie',name:'Cookie ×2'}).qty"),'×2');
for(const path of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 const s=fs.readFileSync('dist/'+path,'utf8');
 assert.match(s,/\.bag-tabs\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)\}/);
 assert.match(s,/\.bag-items,\.bag-items \*,\.bag-desc,\.item-text,\.item-text \*,\.item-menu,\.item-menu \*\{touch-action:pan-y\}/);
 assert.match(s,/data-item-action/);
 assert.match(s,/Quest item · Free/);
}
for(const id of Object.keys(JSON.parse(r('JSON.stringify(gearApprovedCrops)'))))assert.ok(fs.existsSync('dist/assets/items/approved-icons/'+id+'.png'),id+' isolated icon');
console.log('PASS stale Bag cursor, consistent D-pad, empty pocket, tap equip, zero balance, native scroll CSS, single approved item images across all four master pages');
