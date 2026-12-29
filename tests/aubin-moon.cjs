const assert=require('node:assert/strict'),fs=require('node:fs');
const head=fs.readFileSync('tests/aubin-gin.cjs','utf8').split("const G=require")[0];
eval(head.replace(/const assert=[^\n]*\n/,'const vm=require("node:vm");\n')+`
const p=boot(),r=p.run;const flush=()=>{for(let i=0;i<8&&r("screen")==='dialog';i++)r('select()')};
const leave=()=>r("enter('yurt',116,111);close();enter('cafe',100,100);close()");
const mooning=()=>r("screen==='moon'&&!!aubinMoon");
const afterwards=ask=>{r('select();back()');assert.equal(mooning(),true,'buttons do not skip the moon');r('aubinMoonEnd()');assert.equal(r('aubinMoon'),null);assert.equal(r('responses[0].label'),'What was that?');if(ask){r('select()');assert.match(r('dialogue.join(" ")'),/What was what/);flush()}else r('back()');assert.equal(r('screen'),'world')};
r("gotReady=true;bookState=0;enter('cafe',100,100);close();bookOffer();responses[0].action()");assert.equal(r("bookState"),1);assert.equal(r("!!foundItems['aubinNag-book']"),false,"initial acceptance is not a failed check-in");
const book=()=>{r('aubinTalk()');assert.equal(r('dialogue[0]'),'Aubin: Hey, babe!');r("responses.find(x=>x.label==='Talk').action()");assert.ok(r("responses.some(x=>x.label==='About your book')"));r("responses.find(x=>x.label==='About your book').action()");assert.match(r('dialogue[0]'),/I think it’s in the van|Maybe it’s in the front seat/);assert.equal(r("foundItems['aubinNag-book']"),true,'failure counted immediately on actual return');r('select()');return mooning()};
assert.equal(book(),true,'first unsuccessful return triggers moon');afterwards(true);assert.equal(boot().run("foundItems['aubinNag-book']"),true,'negative count persists on reload');assert.equal(book(),true,'second conversation on same visit');afterwards(true);assert.equal(book(),true,'each subsequent failed return in the same visit');afterwards(false);leave();assert.equal(book(),true);afterwards(false);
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
const leaveMoon=()=>{r('aubinMoonEnd();back()');assert.ok(r("responses.some(o=>o.label==='Talk')"),'gag returns to ordinary topics');};
r("bookState=1;foundItems.book=false;kidsCheck=0;delete foundItems.aubinIdQuest;delete foundItems.aubinIdReturned;delete foundItems['aubinNag-book']");
for(let i=0;i<2;i++){assert.equal(actual(),true,'A-button entry triggers every unfinished visit');leaveMoon();r("responses.find(o=>o.label==='Talk').action();responses.find(o=>o.label==='About your book').action()");flush();assert.equal(mooning(),false,'same visit does not moon twice');assert.equal(r('screen'),'world')}
r("foundItems.book=true");assert.equal(actual(),false,'book ready for delivery is not a failed visit');r("close();bookState=2;kidsCheck=2;ollieChecked=true;rjState=2;foundItems.aubinIdQuest=true;foundItems['aubin-id']=false;delete foundItems.aubinIdReturned");
assert.equal(actual(),true,'missing active ID at real entry');leaveMoon();r("close();foundItems['aubin-id']=true");assert.equal(actual(),false,'ID ready for handover is not a failed visit');
r("close();foundItems.aubinIdReturned=true;kidsCheck=1;rjState=1;ollieChecked=false");assert.equal(actual(),true,'RJ found but still not rescued qualifies');leaveMoon();r("close();rjState=2;ollieChecked=true");assert.equal(actual(),false,'both children safe never triggers a failed check-in');
r("close();kidsCheck=2");assert.equal(actual(),false,'all relevant quests complete');
r("close();bookState=0;foundItems.book=false");assert.equal(actual(),false,'initial unaccepted book request does not trigger');
console.log('PASS Aubin mooning: warning, return visit, play-dumb choices, buttons, menu, gin')`);
