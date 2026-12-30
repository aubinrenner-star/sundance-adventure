const assert=require('node:assert/strict'),fs=require('node:fs');
const head=fs.readFileSync('tests/npc-topic-refinement.cjs','utf8').split('const cases=')[0];
const {boot,cache}=new Function('require',head+';return {boot,cache}')(require);
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'])for(const sport of ['ski','snowboard']){
 cache.clear();const p=boot(host),r=p.run;
 const state=()=>JSON.parse(r('JSON.stringify({coins,studentsUsed,lessonCount,lessonProgress})'));
 const labels=()=>JSON.parse(r('JSON.stringify(responses.map(q=>q.label))')).filter(x=>x!=='Back');
 function choice(){for(let i=0;i<30&&(r("screen==='dialog'")||r('dialogueMore()'));i++)r('revealUntil=0;select()');assert.equal(r('screen'),'choice')}
 function click(label){choice();const i=labels().indexOf(label);assert.ok(i>=0,host+' '+sport+' '+labels());r('cursor='+i+';revealUntil=0;select()')}
 r("gotReady=true;hasPass=true;reportDone=true;lessonKnown=true;lessonCleared=true;pantsOwned=true;equipped.pants=true;equipped.jacket=true;equipped.boots=true;enter('schoolApproach',121,139);close()");
 if(sport==='ski')r("equipped.board=false;equipped.bindings=false;equipped.skis=true;equipped.loanerboots=true");else r("equipped.board=true;equipped.bindings=true;equipped.skis=false");
 const talk=()=>r("close();talk({type:'student',sport:"+JSON.stringify(sport)+",x:121,y:139},true,true)");
 const baseline=state();for(const n of [1,2,3]){r("studentsUsed["+JSON.stringify(sport)+"]="+n);talk();choice();assert.deepEqual(labels(),['One-on-one']);}
 r("studentsUsed["+JSON.stringify(sport)+"]=0");talk();choice();assert.deepEqual(labels(),['One-on-one','Group lesson (4)']);click('Group lesson (4)');choice();assert.deepEqual(labels(),['Start lesson']);assert.match(r("dialogue.join(' ')"),/Earn 4 coins/);r('back()');choice();assert.deepEqual(labels(),['One-on-one','Group lesson (4)']);assert.deepEqual(state(),baseline);
 // A stale group offer cannot consume a partial group.
 click('Group lesson (4)');r("studentsUsed["+JSON.stringify(sport)+"]=1");click('Start lesson');choice();assert.deepEqual(labels(),['One-on-one']);assert.equal(r('activeLesson'),null);
 r("studentsUsed["+JSON.stringify(sport)+"]=0;close()");assert.equal(r("beginLesson("+JSON.stringify(sport)+",2)"),false);assert.equal(r("beginLesson("+JSON.stringify(sport)+",3)"),false);
 talk();click('Group lesson (4)');click('Start lesson');r('advanceTravel(performance.now()+300)');assert.equal(r('activeLesson.n'),4);assert.equal(r('activeLesson.kids.length'),4);assert.equal(r('area'),'bunnyLesson');r('back();advanceTravel(performance.now()+300)');assert.equal(r('activeLesson'),null);assert.deepEqual(state(),baseline);
 talk();click('One-on-one');click('Start lesson');assert.equal(r('activeLesson.kids.length'),1);
 console.log('PASS',host,sport,'actual group menu direct confirmation, four students only, partial/stale offers blocked, cancel unchanged and solo retained');
}
