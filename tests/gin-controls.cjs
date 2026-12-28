const test=require('node:test'),assert=require('node:assert/strict'),start=require('./gin-regression-helpers/frame.cjs');
const scattered=[0,2,4,6,8,10,12,14,16,18];
test('A immediately after opening Gin must not exit or cancel the first turn',()=>{
 const x=start();assert.equal(x.run('phase'),'ai');x.key('a');
 assert.deepEqual(x.messages,[]);assert.equal(x.timers.size,1);x.advance();assert.ok(['opening-second','draw','end'].includes(x.run('phase')));
});
test('A repeated after a D-pad discard cannot leave the game or change the score',()=>{
 const x=start();x.stage(scattered,22);x.key('a');x.seek('Discard');x.key('a');
 assert.equal(x.run('phase'),'ai');x.key('a');x.key('a');assert.deepEqual(x.messages,[]);
 assert.equal(x.run('score.join()'),'9,26');assert.equal(x.timers.size,1);
});
test('No accidental Leave highlight while the opponent is deciding',()=>{
 const x=start();assert.notEqual(x.current()?.id,'leave');
});
test('Gin from D-pad moves focus to Next hand rather than Leave',()=>{
 const x=start();x.stage([0,1,2,3,4,5,6,7,8,9],48);x.key('a');x.seek('Gin');x.key('a');
 assert.equal(x.run('phase'),'end');assert.match(x.get('message').textContent,/Gin/);
 assert.equal(x.current()?.textContent,'Next hand');x.key('a');assert.equal(x.run('round'),2);assert.deepEqual(x.messages,[]);
});
test('Match victory by D-pad offers New match as the first action',()=>{
 const x=start();x.stage([0,1,2,3,4,5,6,7,8,9],48);x.run('score[0]=99');x.key('a');x.seek('Gin');x.key('a');
 assert.equal(x.run('phase'),'end');assert.equal(x.current()?.textContent,'New match');
 x.key('a');assert.equal(x.run('score.join()'),'0,0');assert.deepEqual(x.messages,[]);
});
test('Keyboard Enter during opponent turn cannot exit',()=>{
 const x=start();x.input('Enter');assert.deepEqual(x.messages,[]);assert.equal(x.timers.size,1);
});
test('B, MENU, Escape and the explicit Leave button each allow an intentional exit',()=>{
 for(const route of ['b','m','Escape','button']){
  const x=start();if(route==='button')x.get('leave').click();else if(route==='Escape')x.input('Escape');else x.key(route);
  assert.deepEqual(x.messages,[]);assert.equal(x.timers.size,0);assert.equal(x.run('confirmExit'),true);assert.equal(x.current()?.textContent,'Keep playing');x.key('r');x.key('a');assert.deepEqual(x.messages,['sundance-gin-exit']);assert.equal(x.timers.size,0);
 }
});
test('Wrong origin and wrong frame do not close the game',()=>{
 const x=start();x.key('b',{});x.key('b',undefined,'https://other.local');assert.deepEqual(x.messages,[]);assert.equal(x.timers.size,1);
});
test('After a normal AI turn, focus starts on a legal action and stock draws once',()=>{
 const x=start();x.stage(scattered,22);x.run("state.hands[1]=[1,3,5,7,9,11,13,15,17,19];state.stock=Array.from({length:30},(_,i)=>20+i);state.discard=[50,51];aiTurn(false)");
 x.advance();assert.equal(x.run('phase'),'draw');assert.equal(x.current()?.id,'stock');
 const n=x.run('state.stock.length');x.key('a');assert.equal(x.run('phase'),'discard');assert.equal(x.run('state.stock.length'),n-1);
 assert.equal(x.run('new Set([...state.hands.flat(),...state.discard,...state.stock]).size'),52);
});
test('No Leave button to land on; B leaves on the player turn',()=>{
 const x=start();x.stage(scattered,22);for(let i=0;i<30;i++){x.key('l');assert.notEqual(x.current()?.id,'leave')}
 x.key('b');x.key('b');assert.deepEqual(x.messages,[]);assert.equal(x.run('confirmExit'),false);x.key('b');x.key('r');x.key('a');assert.deepEqual(x.messages,['sundance-gin-exit']);
});
test('Moving the pad during AI does not shift the next active selection',()=>{
 const x=start();for(const k of ['u','l','u','u','d','r','a'])x.key(k);
 assert.deepEqual(x.messages,[]);x.advance();assert.ok(x.current());assert.notEqual(x.current().id,'leave');
});
test('A held Enter key cannot skip the scoring screen',()=>{
 const x=start();x.stage([0,1,2,3,4,5,6,7,8,9],48);x.key('a');x.seek('Gin');x.input('Enter');
 const total=x.run('score.join()');x.input('Enter',true);
 assert.equal(x.run('phase'),'end');assert.equal(x.run('score.join()'),total);
 assert.deepEqual(x.messages,[]);x.input('Enter');assert.equal(x.run('round'),2);
});
test('When a hand is drawn from a high action index, Next hand stays selectable',()=>{
 const x=start();x.stage(scattered,22);x.run('focus=9;endDraw()');
 assert.equal(x.current()?.textContent,'Next hand');x.key('a');assert.equal(x.run('round'),2);
 assert.deepEqual(x.messages,[]);
});
for(const seed of (process.env.GIN_MATRIX==='1'?[170,171,172,173,174,175,176,177,178,179]:[170]))
test('Play seeded match '+seed+' using parent D-pad messages, tolerate extra A during AI and restart',()=>{
 const x=start(seed);
 let ai=0,discards=0,draws=0,hands=0,faceup=0;
 function takeTop(){
  return seed!==170&&!x.get('discard').disabled&&x.run('G.discardBest([...state.hands[0],state.discard.at(-1)],state.discard.at(-1)).layout.points<G.best(state.hands[0]).points');
 }
 function choose(label){x.seek(label);x.key('a')}
 function chooseCard(card){
  const aria=x.run("label("+card+")+' '+pip("+card+")");
  for(let i=0;i<20;i++){
   if(x.current()?.['aria-label']===aria){x.key('a');return}
   x.key('r');
  }
  assert.fail('Cannot reach '+aria);
 }
 for(let step=0;step<1500;step++){
  const phase=x.run('phase');
  assert.deepEqual(x.messages,[],'No accidental exit at step '+step);
  assert.ok(x.run('new Set([...state.hands.flat(), ...state.stock, ...state.discard]).size===52 && state.hands.flat().length+state.stock.length+state.discard.length===52'));
  assert.equal(x.get('hand').children.length,phase==='discard'?11:10);
  assert.equal(x.get('opponent').children.length,10);
  if(phase!=='end')assert.ok(x.get('opponent').children.every(b=>b['aria-label']==='Face-down card'));
  if(phase==='ai'){
   ai++;x.key('a');x.key('d');x.key('a');assert.deepEqual(x.messages,[],'stale A press closed the game');
   x.advance();continue;
  }
  if(phase==='opening'||phase==='opening-second'||phase==='draw'){
   if(takeTop()){
    choose('discard');faceup++;
    assert.equal(x.run('phase'),'discard');
    assert.equal(x.run('selected'),x.run('forbid'));
    assert.ok(x.get('actions').children.every(b=>b.disabled));
   }else if(phase==='draw'){choose('stock');draws++}
   else choose('Pass');
   continue;
  }
  if(phase==='discard'){
   const choice=x.run('G.discardBest(state.hands[0],forbid)');
   chooseCard(choice.card);assert.equal(x.run('selected'),choice.card);
   choose(choice.layout.points===0?'Gin':choice.layout.points<=10?'Knock':'Discard');
   discards++;continue;
  }
  assert.equal(phase,'end');hands++;
  assert.ok(x.get('opponent').children.every(b=>b['aria-label']!=='Face-down card'));
  const match=x.run('score.some(n=>n>=100)'),score=x.run('score.join()');
  assert.equal(x.current()?.textContent,match?'New match':'Next hand');
  x.key('a');assert.deepEqual(x.messages,[]);
  if(match){
   assert.equal(x.run('score.join()'),'0,0');assert.ok(hands>0&&ai>0&&discards>0);
   console.log('Parent controller simulation',JSON.stringify({seed,score,hands,ai,draws,faceup,discards,restart:true}));return;
  }
  assert.equal(x.run('score.join()'),score);
 }
 assert.fail('Match did not reach 100 points in 1500 decisions');
});
test('Display unsorted run and set in sequence without reordering the dealt hand',()=>{
 const x=start();const hand=[4,38,2,16,3,12,31,25,0,46];x.stage(hand,13);
 function verify(){
  const groups=new Map();
  for(const card of x.get('hand').children){
   const id=card.className.match(/group\d+/)?.[0];if(!id)continue;
   if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push(card['aria-label']);
  }
  const values=[...groups.values()];
  assert.ok(values.some(a=>a.includes('3 ♠')));assert.ok(values.some(a=>a.includes('K ♣')));
  assert.deepEqual(values.find(a=>a.includes('3 ♠')),['3 ♠','4 ♠','5 ♠']);
  assert.deepEqual(values.find(a=>a.includes('K ♣')),['K ♠','K ♥','K ♣']);
 }
 verify();assert.equal(x.run('state.hands[0].join()'),hand.join());
 x.key('a');verify();assert.equal(x.run('state.hands[0].join()'),hand.concat(13).join());
 x.key('a');verify();assert.equal(x.run('state.hands[0].join()'),hand.concat(13).join());
});
test('Leaving a scored match asks once before the score is lost',()=>{
 const x=start();x.stage(scattered,22);x.run('score[0]=40');const before=x.run('JSON.stringify({state,score,round,phase,selected,forbid,focus})');x.key('b');assert.deepEqual(x.messages,[]);x.key('a');assert.equal(x.run('confirmExit'),false);assert.equal(x.run('JSON.stringify({state,score,round,phase,selected,forbid,focus})'),before);x.key('b');x.key('r');x.key('a');assert.equal(x.messages.length,1);
});

test('Cancel while Aubin is deciding pauses her timer and resumes the exact same match',()=>{
 const x=start(),before=x.run('JSON.stringify({state,score,round,phase,selected,forbid})');assert.equal(x.timers.size,1);
 x.key('b');assert.equal(x.run('confirmExit'),true);assert.equal(x.timers.size,0);
 x.key('a');assert.equal(x.run('confirmExit'),false);assert.equal(x.timers.size,1);assert.equal(x.run('JSON.stringify({state,score,round,phase,selected,forbid})'),before);x.advance();assert.ok(['opening-second','draw','end'].includes(x.run('phase')));assert.deepEqual(x.messages,[]);
});
test('Card flick on deal, draw, discard and changed AI cards; not on focus or exit cancellation',()=>{
 const x=start();assert.ok(x.effects.includes('card'));x.stage(scattered,22);const count=()=>x.effects.filter(v=>v==='card').length;let n=count();x.key('r');x.key('l');assert.equal(count(),n);x.key('a');assert.equal(count(),++n);x.seek('Discard');x.key('a');assert.equal(count(),++n);x.key('b');x.key('a');assert.equal(count(),n);x.advance();assert.ok(count()>n);assert.deepEqual(x.messages,[]);
});
