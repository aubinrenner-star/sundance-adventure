// Release audit: input, quest-log and name-tab regressions found by playing the game.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','banter'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let clock=1000;const noop=()=>{},cache=new Map(),nodes=new Map(),c2d=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function node(){const cls=new Set();return {style:{},classList:{toggle:(k,v)=>v?cls.add(k):cls.delete(k),contains:k=>cls.has(k),add:k=>cls.add(k),remove:k=>cls.delete(k)},hidden:true,innerHTML:'',getContext:()=>c2d,toDataURL:()=>'',querySelector:()=>null,querySelectorAll:()=>[],append:noop,addEventListener:noop,getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})}}
const document={querySelector:k=>nodes.get(k)||nodes.set(k,node()).get(k),querySelectorAll:()=>[],createElement:node,getElementById:node,addEventListener:noop};
const ctx=vm.createContext({document,window:{addEventListener:noop},localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>clock},console});
vm.runInContext(source,ctx);const run=s=>vm.runInContext(s,ctx);

run("gameFontsReady=true;gotReady=true;saveWritesPaused=false;enter('schoolApproach',24,192);close();notices.length=0;activeNotice=null");
// 1. A quest banner must not swallow the A press that talks to someone.
run("player.x=entities.find(e=>e.type==='kelly').x;player.y=entities.find(e=>e.type==='kelly').y+12");assert.ok(run('!!nearest()'));
run("queueNotice('New Quest: Dig RJ out','','star');renderNotice(1000)");assert.equal(run('!!activeNotice'),true);
run("setHeld('t','a');release('t')");assert.equal(run('activeNotice'),null);assert.notEqual(run('screen'),'world','A talks normally while banner defers');
run("close();enter('schoolApproach',24,192);close();notices.length=0;activeNotice=null;queueNotice('New Quest: Dig RJ out','','star');renderNotice(1000);setHeld('t','a');release('t')");
assert.equal(run('screen'),'world');assert.equal(run('activeNotice.title'),'New Quest: Dig RJ out','with nobody near, A does not dismiss a passive banner');
// 2. A direction held while walking must not move the cursor of the menu it opens.
run("lastDirection='d';setHeld('w','d')");clock=2000;run('tick(2000)');run("say(['Trail'],[{label:'Start downhill',action(){}},{label:'Keep exploring',action(){}}])");
for(clock=2100;clock<4000;clock+=100)run('tick('+clock+')');assert.equal(run('cursor'),0,'held walking direction does not scroll');
run("release('w');setHeld('w','d')");assert.equal(run('cursor'),1,'a fresh press still moves');run("release('w');close()");
// 3. Quest details never print missing fields.
run("rentalReminder=true;ollieWormStage=4;foundItems.ollieShadowStage=1;foundItems.finaleInvited=true");
const n=run('questView=0;groupedQuests().length');assert.ok(n>0);
for(let i=0;i<n;i++){run('screen="questDetail";questSelected='+i+';previousKey="";render()');const html=nodes.get('.overlay').innerHTML;assert.ok(html);assert.doesNotMatch(html,/undefined|null|NaN|Reward: <\/p>|<p><\/p>/)}
// 4. Second lines keep their speaker; 5. one coin is singular.
for(const [t,w] of [['I want to ride the lift!','Ollie'],['Perfect. I’ll head down.','Rob'],['Want to take a run?','Caleb'],['Let’s get out of here!','Cam']])assert.equal(run('voiceOf('+JSON.stringify(t)+')'),w);
assert.equal(run('coinCount(1)'),'1 coin');assert.equal(run('coinCount(2)'),'2 coins');
console.log('PASS '+n+' quest details, banner A press, held direction, name tabs, coin wording');
// The curt "Bye" and vague "Something else." are gone from every menu.
for(const f of ['dist/index.html','dist/assets/kasey-quest.js','dist/assets/dialogue-sheet.js'])assert.doesNotMatch(fs.readFileSync(f,'utf8'),/['"](Bye\.?|Something else\.)['"]\s*[,}]/,f);
// Every "Name: line" speaker in the game gets a name tab, never a raw prefix in the box.
{const vmTabs=fs.readFileSync('dist/index.html','utf8').match(/const DIALOGUE_SPEAKERS=\/\^\(([^)]*)\)/)[1].split('|');for(const n of ['Clerk','Ticket clerk','Rental guy','Bouncer','Student','Blake','Kelly'])assert.ok(vmTabs.includes(n),n+' has a name tab')}
// Characters' own lines carry their name even when the text has no "Name:" prefix; replies and narration do not.
{const g=globalThis,vm2=require('node:vm'),x=vm2.createContext({console});vm2.runInContext(fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/banter.js','utf8')+'\n;globalThis.V=voiceOf;globalThis.R=sundanceDialogueRows',x);
for(const [key,who] of Object.entries({'rob.delivered':'Rob','kelsie.snow':'Kelsie','kelsie.fixed':'Blake','ticket.line.2':'Ticket clerk','yurtMomOffer.story.line.1':'Yurt Mom','banter.ambient.kid.kid-0':'Kid','lifty.pass.valid':'Liftie','outfit.nadia':'Nadia','bookOffer.line.4':'Aubin','inspectCar.line.2':'','otherLocker.line.1':'','kelsie.agree':'','baileys.drink.ask':''}))assert.equal(x.V(x.R[key]),who,key+' → '+(who||'no name'))}
// Tom Goes First shows its own controls under the screen, not RJ's "A Dig".
assert.match(fs.readFileSync('dist/index.html','utf8'),/rjSession\.tom\?'A Jump · ▼ Duck · MENU Pause'/);
