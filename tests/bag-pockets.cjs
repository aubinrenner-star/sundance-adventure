const assert=require('node:assert/strict'),fs=require('node:fs');
// Reuse the game VM boot from the yurt test (same scripts the page loads).
const head=fs.readFileSync(__dirname+'/yurt-split.cjs','utf8').split('let p=boot(),r=p.run;')[0].replace(/^const assert=.*?fs=require\('node:fs'\);/s,'const vm=require("node:vm");');
const {boot,cache}=new Function('require','assert','fs',head+';return {boot,cache}')(require,assert,fs);
let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');coins=10;food.nachos=3;food.cookie=1;food.beer=1;cocoaState=2;health=MAX_HEARTS;firstAidCharges=3;purchased['gift-camera']=true;foundItems.mitten=true;saveProgress();close()");
// Icon mapping follows pocket name, not positional order.
const tabs=r('bagTabsHTML()');
for(const [label,id] of [['Food','ramen'],['Items','map']]){
 const item=r('itemIcon('+JSON.stringify(id)+')');
 assert.ok(tabs.includes(item+'<span>'+label+'</span>'),label+' icon');
}
const pocket=n=>JSON.parse(r("JSON.stringify(inventory().filter(x=>categoryOf(x)==='"+n+"').map(x=>x.id))"));
const row=id=>"inventory().find(x=>x.id==='"+id+"')",rows=id=>JSON.parse(r("JSON.stringify(itemMenuRows("+row(id)+"))"));
assert.deepEqual(pocket('Food').sort(),['beer','cookie','nachos']);
assert.ok(pocket('Items').includes('cocoa'),'quest cocoa stays with key items');
assert.ok(pocket('Items').includes('gift-camera'));
assert.equal(r("bagQuantity("+row('nachos')+").qty"),'×3');
for(const id of JSON.parse(r("JSON.stringify(inventory().map(x=>x.id))")))assert.ok(!rows(id).includes('Cancel'),id);
assert.deepEqual(rows('beer'),['Toss']);
assert.deepEqual(rows('gift-camera'),[]);
assert.ok(!rows('cocoa').includes('Toss'),'quest item cannot be tossed');
assert.equal(r("tossItem('cocoa')"),false);assert.equal(r("tossItem('mitten')"),false);
// no Cancel row and pocket wrap with cursor memory.
r("openMenu();cursor=mainItems.indexOf('Bag');select();bagCategory=0;cursor=1");
function toss(id,answers){r("screen='bag';bagCategory=categories.indexOf('Food');cursor=bagItems().findIndex(x=>x.id==='"+id+"');select();cursor=itemMenuRows("+row(id)+").indexOf('Toss');select()");for(const a of answers){while(r("screen")==='dialog')r('select()');r("cursor=responses.findIndex(x=>x&&x.label.startsWith('"+a+"'));select()")}}
toss('nachos',['Just 1','No, keep']);assert.equal(r('food.nachos'),3);r('close()');
toss('nachos',['Just 1','Yes']);assert.equal(r('food.nachos'),2);r('close()');
toss('nachos',['All','Yes']);assert.equal(r('!!food.nachos'),false);r('close()');
assert.ok(!pocket('Food').includes('nachos'),'zero quantity disappears');
p=boot();r=p.run;r('restoreLocation()');assert.equal(r('!!food.nachos'),false);assert.equal(r('food.cookie'),1);
console.log('PASS Bag pockets, quantities, contextual menus, no Cancel row, quest protection, toss confirm and reload.');
