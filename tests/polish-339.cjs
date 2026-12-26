// Build 339 polish pass: K2 comment, liftie jacket, trick handovers, wallet line, quest icon.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const head=fs.readFileSync('tests/kenzie-quest-host.cjs','utf8').split('let p=boot(),r=p.run;')[0].replace("'kenzie-quest']","'kenzie-quest','tom-quest','kasey-quest']");
eval(head.replace(/const assert=[^\n]*\n/,'')+`
let p=boot(),r=p.run;
const ready=\`gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;reportDone=true;wornPass='pass';for(const k of ['jacket','blackpants','board','bindings','boots'])equipped[k]=true;pantsOwned=true;saveGear();close()\`;
const lines=()=>r("dialogue.join(' | ')"),K2=/K2 step-ins/;

// 1. Hello first, comment second, then what they were going to say; choices stay on the last page.
r(ready+";k2Noticed=false;enter('schoolApproach',352,112);talk({type:'tom',name:'Tom'},true)");
assert.equal(lines(),'Tom: Hey, man. | Tom: **K2 step-ins**! | Blake: Yeah, they’re the future—step in and go. | Tom: Good to see you.');
assert.equal(r("screen==='choice'&&responses.length>0"),true);
r("close();talk({type:'tom',name:'Tom'},true)");assert.doesNotMatch(lines(),K2,'only once');
r("close();talk({type:'dani'},true)");assert.doesNotMatch(lines(),K2,'nobody else repeats it');
p=boot();r=p.run;assert.equal(r('k2Noticed'),true,'survives a reload');
r("close();talk({type:'dani'},true)");assert.doesNotMatch(lines(),K2);
r("k2Noticed=false;equipped.bindings=false;close();talk({type:'dani'},true)");assert.doesNotMatch(lines(),K2,'not before they are on');assert.equal(r('k2Noticed'),false);
r("equipped.bindings=true;close();talk({type:'dani'},true)");
assert.equal(r('dialogue[0]'),'Dani: Hey Blake!');assert.match(r('dialogue[1]'),K2);assert.match(r('dialogue[3]'),/here for my clinic/);
// A ticket clerk who has never met Blake still says welcome first.
r("close();k2Noticed=false;hasPass=false;staffSent=false;boothMet=false;enter('ticketApproach',64,350);talk({type:'ticket'},true)");
assert.equal(r('dialogue[0]'),'Ticket clerk: Welcome to Sundance.');assert.match(r('dialogue[1]'),K2);assert.equal(r('responses.length>0'),true);
// Nadia finishes with her student, says hi, then notices.
r("hasPass=true;close();k2Noticed=false;nadiaBarked=false;enter('raySummit',184,120);talk({type:'nadia'},true)");
assert.doesNotMatch(lines(),K2);r('select()');assert.match(r('dialogue[0]'),/hi Blake!$/);assert.match(r('dialogue[1]'),K2);
// The jacket and binding quips cannot repeat, even if the banter history is lost.
r("close();foundItems.banter=undefined;delete foundItems.liftieJacketSeen;playSeconds=0;banterChat('liftie',close)");assert.match(lines(),/That jacket/);
for(let i=0;i<20;i++){r("close();foundItems.banter=undefined;playSeconds+=300;banterChat('liftie',close)");assert.doesNotMatch(lines(),/That jacket|those bindings/)}
r('saveProgress()');p=boot();r=p.run;assert.equal(r('foundItems.liftieJacketSeen'),true);

// 3. Tricks are handed over without instructions.
for(const f of ['tom-quest','caleb-quest','kasey-quest','dialogue-sheet'])assert.ok(!/tuck your knees|let go before you land|Arms out|Half a spin|board up, then get back/.test(fs.readFileSync('dist/assets/'+f+'.js','utf8')),f);
// 4 and 6.
r("close();delete foundItems.owlIdShown;delete foundItems[WALLET_ID];owlBouncerTalk()");assert.match(lines(),/Blake: I need my wallet\\./);
assert.equal(r("questMeta(OLD_RENTAL_QUEST).icon"),'skis');
r("notices.length=0;oldRentals=0;skisOwned=true;sold={};startOldRentals()");assert.equal(r('notices[0].icon'),'skis');
// 5. The picker never says who teaches what.
const picker=fs.readFileSync('dist/downhill/game.js','utf8');assert.ok(!/Learn from|Attend Dani|find Nadia/i.test(picker));assert.match(picker,/Explore to unlock tricks\\./);
console.log('PASS polish: K2 once after hello, jacket once, trick handovers, wallet, quest icon, picker hint');
`);
