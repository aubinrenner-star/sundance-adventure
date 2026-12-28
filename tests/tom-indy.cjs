const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const head=fs.readFileSync('tests/kenzie-quest-host.cjs','utf8').split('let p=boot(),r=p.run;')[0].replace("'kenzie-quest']","'kenzie-quest','tom-quest']");
eval(head.replace(/const assert=[^\n]*\n/,'')+`
let p=boot(),r=p.run;const has=()=>r("downhillProgress.learned.includes('indy')");
const through=()=>{for(let i=0;i<30&&r("screen==='dialog'");i++)r('select()')};
r("gotReady=true;saveFlag('sundance-v10-ready');downhillProgress.learned=['indy'];downhillProgress.landings.indy=3;normalizeDownhillSlots()");assert.equal(has(),false,'no Suitcase Grab before Tom');
r("tomQuest={stage:2,rode:true};assert_ok=tomWin()");assert.equal(has(),false,'not until he hands it over');
r("tomFinishRace({frame:{remove(){}}},'won')");const said=[];for(let i=0;i<30&&r("screen==='dialog'");i++){said.push(r("dialogue.join(' ')"));r('select()')}
assert.match(said.join(' '),/suitcase grab/i);assert.equal(has(),true);assert.ok(r("downhillProgress.slots.includes('indy')"));r('saveProgress()');
p=boot();r=p.run;assert.equal(has(),true,'survives reload');r("enter('schoolApproach',352,112);close();tomTalk()");assert.doesNotMatch(r("dialogue.join(' ')"),/suitcase grab/i,'only taught once');
cache.clear();p=boot();r=p.run;r("gotReady=true;saveFlag('sundance-v10-ready');tomQuest={stage:3,rode:true};enter('schoolApproach',352,112);close();tomTalk()");assert.match(r("dialogue.join(' ')"),/One more thing/);through();assert.equal(has(),true,'earlier finishers get it by talking to Tom');
console.log('PASS Tom hands over the Suitcase Grab once, with dialogue, after his quest');`);
