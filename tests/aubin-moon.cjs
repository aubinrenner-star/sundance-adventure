const assert=require('node:assert/strict'),fs=require('node:fs');
const host=process.argv[2]||'index.html';assert.ok(['index.html','new-game.html','sprite-repair-v14.html'].includes(host));
const head=fs.readFileSync('tests/aubin-gin.cjs','utf8').split("const G=require")[0].replace('const source=','const source=file=>').replace("'dist/index.html'","'dist/'+file").replace('function boot(){','function boot(file='+JSON.stringify(host)+'){').replace('vm.runInContext(source,c)','vm.runInContext(source(file),c)');
eval(head.replace(/const assert=[^\n]*\n/,'const vm=require("node:vm");\n')+`
const p=boot(),r=p.run;const flush=()=>{for(let i=0;i<8&&r("screen")==='dialog';i++)r('select()')};
const leave=()=>r("enter('yurt',116,111);close();enter('cafe',100,100);close()");
const mooning=()=>r("screen==='moon'&&!!aubinMoon");
const afterwards=ask=>{r('select();back()');assert.equal(mooning(),true,'buttons do not skip the moon');r('aubinMoonEnd()');assert.equal(r('aubinMoon'),null);assert.equal(r('responses[0].label'),'What was that?');if(ask){r('select()');assert.match(r('dialogue.join(" ")'),/What was what/);flush()}else r('back()');assert.equal(r('screen'),'world')};
r("gotReady=true;bookState=0;enter('cafe',100,100);close();bookOffer();responses[0].action()");assert.equal(r("bookState"),1);assert.equal(r("!!foundItems['aubinNag-book']"),false,"initial acceptance is not a failed check-in");
const book=()=>{r('aubinTalk()');assert.equal(r('dialogue[0]'),'Aubin: Hey, babe!');r("responses.find(x=>x.label==='Talk')?.action()");assert.ok(r("responses.some(x=>x.label==='About your book')"));r("responses.find(x=>x.label==='About your book').action()");assert.equal(r('dialogue[0]'),'Aubin: Did you find my book?');assert.equal(r('dialogue[1]'),'Blake: Not yet.');assert.match(r('dialogue.at(-1)'),/I think it’s in the van|Maybe it’s in the front seat/);assert.equal(mooning(),false,'conversation precedes the gag');flush();assert.equal(r("foundItems['aubinNag-book']"),true,'failure counted after the exchange');return mooning()};
assert.equal(book(),true,'first unsuccessful return triggers moon');afterwards(true);assert.equal(boot('index.html').run("foundItems['aubinNag-book']"),true,'negative count persists on reload');assert.equal(book(),true,'second conversation on same visit');afterwards(true);assert.equal(book(),true,'each subsequent failed return in the same visit');afterwards(false);leave();assert.equal(book(),true);afterwards(false);
r("bookState=2;kidsCheck=1;rjState=0;ollieChecked=false");leave();
const kids=()=>{r('aubinOriginalTalk()');assert.match(r('dialogue.join(" " )'),/How are RJ and Ollie doing/);r('responses[0].action()');assert.match(r('dialogue.join(" " )'),/getting worried/);flush();return mooning()};
assert.equal(kids(),true,'first negative kids check-in triggers moon');afterwards(true);assert.equal(kids(),true,'second incomplete return triggers moon');afterwards(true);assert.equal(kids(),true,'each subsequent negative return triggers moon');afterwards(false);leave();assert.equal(kids(),true,'new visit can trigger moon');afterwards(false);
leave();r('rjState=2;aubinOriginalTalk();select()');assert.equal(mooning(),false,'good news never moons');flush();
r("kidsCheck=2;foundItems.aubinIdQuest=true");leave();for(let i=0;i<2;i++){r('aubinIdTopic();responses[0].action()');flush();assert.equal(mooning(),true,'ID every unsuccessful return');afterwards(true)}
r("close();aubinGinMoon()");assert.equal(mooning(),true);r("openMenu();aubinMoonEnd()");assert.equal(r('screen'),'menu','opening the menu cancels cleanly');
r("close();ollieCompanion=true;aubinGinMoon()");assert.equal(mooning(),true,'gag permitted when Ollie accompanies Blake');afterwards(false);r("ollieCompanion=false");r("enter('yurt',116,111);close();aubinGinMoon()");assert.equal(mooning(),false,'no moon outside adult conversation locations');

// Actual A-button NPC entry, not a direct helper/topic call. Test both visits
// without selecting a quest-specific reply.
const actual=()=>{r("close();enter('cafe',104,137);{const a=entities.find(e=>e.type==='aubin');player.x=a.x;player.y=a.y+9;player.facing='u'}");assert.equal(r("nearest()?.type"),'aubin');r('select()');assert.equal(r('dialogue[0]'),'Aubin: Hey, babe!');flush();return mooning()};
const topic=label=>{r("responses.find(o=>o.label==='Talk')?.action()");r("responses.find(o=>o.label==="+JSON.stringify(label)+").action()")};
r("bookState=1;foundItems.book=false;kidsCheck=0;delete foundItems.aubinIdQuest;delete foundItems.aubinIdReturned;delete foundItems['aubinNag-book']");
assert.equal(actual(),false,'greeting does not reveal unfinished book knowledge');r("responses.find(o=>o.label==='Talk')?.action()");assert.equal(mooning(),false);r('back();back()');
assert.equal(actual(),false);topic('About your book');assert.equal(r('dialogue[1]'),'Blake: Not yet.');r('back()');assert.equal(r("!!foundItems['aubinNag-book']"),false,'cancel before explaining not counted');assert.equal(mooning(),false);
for(let i=0;i<2;i++){assert.equal(actual(),false,'each visit starts normally');topic('About your book');assert.equal(mooning(),false);flush();assert.equal(mooning(),true,'unfinished quest only after check-in');afterwards(false)}
r("foundItems.book=true");assert.equal(actual(),false,'book ready for delivery is not a failed visit');
r("close();bookState=2;kidsCheck=2;ollieChecked=true;rjState=2;foundItems.aubinIdQuest=true;foundItems['aubin-id']=false;delete foundItems.aubinIdReturned");
assert.equal(actual(),false,'missing active ID not disclosed at greeting');topic('About your ID');assert.equal(mooning(),false);r("responses.find(o=>o.label==='Not yet').action()");flush();assert.equal(mooning(),true);afterwards(false);
r("close();foundItems['aubin-id']=true");assert.equal(actual(),false,'ID ready for handover');topic('Return her ID');r('back()');assert.equal(mooning(),false);
r("close();foundItems.aubinIdReturned=true;kidsCheck=1;rjState=1;ollieChecked=false");assert.equal(actual(),false,'RJ found but still not rescued does not trigger at greeting');topic('Check in on the kids');assert.equal(mooning(),false);flush();assert.equal(mooning(),true);afterwards(false);
r("close();rjState=2;ollieChecked=true");assert.equal(actual(),false,'both children safe never triggers a failed check-in');
r("close();kidsCheck=2");assert.equal(actual(),false,'all relevant quests complete');
r("close();bookState=0;foundItems.book=false");assert.equal(actual(),false,'initial unaccepted book request does not trigger');
console.log('PASS Aubin mooning: warning, return visit, play-dumb choices, buttons, menu, gin')`);
