const assert=require('node:assert/strict'),fs=require('node:fs');
const head=fs.readFileSync('tests/aubin-gin.cjs','utf8').split("const G=require")[0];
eval(head.replace(/const assert=[^\n]*\n/,'const vm=require("node:vm");\n')+`
const p=boot(),r=p.run;const flush=()=>{for(let i=0;i<8&&r("screen")==='dialog';i++)r('select()')};
const leave=()=>r("enter('yurt',116,111);close();enter('cafe',100,100);close()");
const mooning=()=>r("screen==='moon'&&!!aubinMoon");
const afterwards=ask=>{r('select();back()');assert.equal(mooning(),true,'buttons do not skip the moon');r('aubinMoonEnd()');assert.equal(r('aubinMoon'),null);assert.equal(r('responses[0].label'),'What was that?');if(ask){r('select()');assert.match(r('dialogue.join(" ")'),/What was what/);flush()}else r('back()');assert.equal(r('screen'),'world')};
r("gotReady=true;bookState=1;enter('cafe',100,100);close()");
const book=()=>{r('aubinTalk()');assert.equal(r('dialogue[0]'),'Aubin: Have you got my book yet?');assert.equal(r('responses[0].label'),'Not yet');r('select()');return mooning()};
assert.equal(book(),false,'first no is a warning');flush();assert.equal(book(),true,'second conversation on same visit');afterwards(true);assert.equal(book(),false,'once a visit');flush();leave();assert.equal(book(),true);afterwards(false);
r("bookState=2;kidsCheck=1;rjState=0;ollieChecked=false");leave();
const kids=()=>{r('aubinOriginalTalk()');assert.match(r('dialogue.join(" " )'),/How are RJ and Ollie doing/);r('responses[0].action()');assert.match(r('dialogue.join(" " )'),/getting worried/);flush();return mooning()};
assert.equal(kids(),true,'first incomplete return triggers moon');afterwards(true);assert.equal(kids(),false,'once per visit');flush();leave();assert.equal(kids(),true,'new visit can trigger moon');afterwards(false);
leave();r('rjState=2;aubinOriginalTalk();select()');assert.equal(mooning(),false,'good news never moons');flush();
r("kidsCheck=2;foundItems.aubinIdQuest=true");leave();r('aubinTalk();select()');assert.equal(mooning(),false);flush();r('aubinTalk();select()');assert.equal(mooning(),true);afterwards(true);
r("close();aubinGinMoon()");assert.equal(mooning(),true);r("openMenu();aubinMoonEnd()");assert.equal(r('screen'),'menu','opening the menu cancels cleanly');
r("close();ollieCompanion=true;aubinGinMoon()");assert.equal(mooning(),true,'gag permitted when Ollie accompanies Blake');afterwards(false);r("ollieCompanion=false");r("enter('yurt',116,111);close();aubinGinMoon()");assert.equal(mooning(),false,'no moon outside adult conversation locations');
console.log('PASS Aubin mooning: warning, return visit, play-dumb choices, buttons, menu, gin')`);
