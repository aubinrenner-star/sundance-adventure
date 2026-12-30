const assert=require('node:assert/strict'),fs=require('node:fs');
const head=fs.readFileSync('tests/npc-topic-refinement.cjs','utf8').split('const cases=')[0];
const {boot,cache}=new Function('require',head+';return {boot,cache}')(require);
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const p=boot(host),r=p.run;
 r("gotReady=true;hasPass=true;reportDone=true;lessonKnown=true;lessonCleared=true;pantsOwned=true;equipped.pants=true;equipped.jacket=true;equipped.boots=true;equipped.board=true;equipped.bindings=true;enter('schoolApproach',121,139);close()");
 function testLesson(level,sport){
  r("clear();close();pendingTravel=null;activeLesson=null;studentsUsed["+JSON.stringify(sport)+"]=0;lessonProgress.solo="+level+";equipped.skis="+(sport==='ski')+";equipped.loanerboots="+(sport==='ski')+";equipped.board="+(sport!=='ski')+";equipped.bindings="+(sport!=='ski')+";enter('schoolApproach',121,139);beginLesson("+JSON.stringify(sport)+",1);advanceTravel(performance.now()+300)");
  assert.equal(r('activeLesson.n'),1);
  const speed=keys=>{r("clear();player.x=80;player.y=78;activeLesson.vy=0;activeLesson.vx=0;activeLesson.started=true;activeLesson.kids[0].x=80;activeLesson.kids[0].y=65");for(const x of keys)r("setHeld("+JSON.stringify(x)+","+JSON.stringify(x)+")");for(let i=0;i<12;i++)p.frame();const result=r('activeLesson.vy');for(const x of keys)r("release("+JSON.stringify(x)+")");return result};
  const d=speed(['d']),coast=speed([]);assert.ok(d>coast,host+' '+sport+' '+level+' faster');
  assert.equal(speed(['u','d']),speed(['u']),'uphill wins over simultaneous Down');
  r("clear();player.y=120;activeLesson.vy=60;activeLesson.started=true;setHeld('up','u')");p.frame();assert.ok(r('activeLesson.vy<60&&activeLesson.vy>0'),'up initially brakes');for(let i=0;i<18;i++)p.frame();assert.ok(r('activeLesson.vy<0'));const before=r('player.y');p.frame();assert.ok(r('player.y<'+before));r("release('up');lessonHud()");assert.match(r("document.querySelector('.lesson-hud').innerHTML"),/↓ Faster|Wait for/);r("back();advanceTravel(performance.now()+300)");
 }
 for(const sport of ['ski','snowboard'])for(const level of [0,1])testLesson(level,sport);
 // Actual Handle Tow conversation before acceptance, after acceptance, then actual item handoff.
 r("clear();close();pendingTravel=null;activeLesson=null;equipped.skis=false;equipped.board=true;equipped.bindings=true;enter('handleTow',138,215);close();ollieWormStage=0;delete purchased.wormie");
 function click(label){for(let i=0;i<30&&(r("screen==='dialog'")||r('dialogueMore()'));i++)r('revealUntil=0;select()');const idx=r("responses.findIndex(q=>q.label==="+JSON.stringify(label)+")");assert.ok(idx>=0,host+' '+label);r('cursor='+idx+';revealUntil=0;select()')}
 r("ollieCheckIn()");assert.match(r("dialogue.join(' ')"),/not riding the Handle Tow without my wormie/);click(r("ollieText('ollie.worm.help')"));assert.equal(r('ollieWormStage'),1);r("close();ollieCheckIn()");assert.match(r("dialogue.join(' ')"),/Did you find my wormie\?/);click('Not yet.');assert.equal(r('ollieWormStage'),1);r("close();purchased.wormie=true;ollieCheckIn()");assert.match(r("dialogue.join(' ')"),/Did you find my wormie\?/);click(r("ollieText('ollie.worm.give')"));assert.equal(r('ollieWormStage'),2);assert.equal(r('!!purchased.wormie'),false);
 r("close();startHandleTow(true)");assert.equal(r('handleTowWithOllie'),true);
 let lastY=Infinity;for(let i=0;i<12;i++){r('advanceHandleTow(.25,0,0)');const actor=JSON.parse(r("JSON.stringify(ollieWorldEntities(entities).find(e=>e.type==='ollie-kid'))"));assert.ok(actor.y<lastY);lastY=actor.y;const pose=JSON.parse(r("JSON.stringify(followerPose({motionId:'ollie',x:"+actor.x+",y:"+actor.y+"},"+(100*i)+"))"));assert.equal(pose.mode,'tow');assert.equal(pose.frame,4);assert.equal(pose.moving,false);}
 r("advanceHandleTow(.7,0,0)");assert.equal(r('handleTowWithOllie'),false);assert.ok(r("responses.some(q=>q.label===ollieText('ollie.simon.start'))"));
 console.log('PASS',host,'short/long ski and snowboard lesson Down boost, Up brake then uphill, simultaneous brake priority, Ollie accepted quest question and handoff, still moving tow pose and practice arrival.');
}
