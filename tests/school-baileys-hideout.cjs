const assert=require('node:assert/strict'),fs=require('node:fs');
const head=fs.readFileSync(__dirname+'/npc-topic-refinement.cjs','utf8').split('const cases=')[0];
const {boot,cache}=new Function('require',head+';return {boot,cache}')(require);
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const {run:r}=boot(host);
 r("gotReady=true;equipped.jacket=true;equipped.blackpants=true;foundItems.baileys=true;purchased['gift-flask']=purchased['gift-thermos']=true;food.deli_coffee=3;foundItems.thermos='coffee';health=4;baileysUntil=0;enter('schoolApproach',114,187);close();saveProgress()");
 assert.equal(r('nearestAdult().type'),'kelly');assert.ok(!r('shareOptions().includes("Share with Kelly")'));
 r('shareBaileys()');assert.match(r('dialogue.join(" ")'),/Kelly: No thanks/);assert.equal(r("npcDizzyUntil['schoolApproach:kelly']"),undefined);r('close()');
 const before=r("JSON.stringify([food,foundItems.thermos,baileysUsed,baileysUntil,health])");
 for(const fn of ['drinkBaileys()','mixCoffee()','sipFlask()','spikeThermos()']){
  r('close();'+fn);assert.match(r('dialogue.join(" ")'),/tree away from Kelly/i,host+' '+fn);assert.equal(r("JSON.stringify([food,foundItems.thermos,baileysUsed,baileysUntil,health])"),before);
 }
 r("close();foundItems.thermos='baileys';drinkThermos()");assert.match(r('dialogue.join(" ")'),/tree away from Kelly/);assert.equal(r('foundItems.thermos'),'baileys');assert.equal(r('woozy()'),false);
 // Reach the hidden side of an existing tree by actual movement, not a teleport.
 const moved=r(`(()=>{close();const start=[Math.round(player.x),Math.round(player.y)],end=[56,346],queue=[start],prev=new Map([[start.join(','),null]]);for(let i=0;i<queue.length;i++){const [x,y]=queue[i];if(x===end[0]&&y===end[1])break;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=[x+dx,y+dy],k=p.join(',');if(!prev.has(k)&&valid(...p)){prev.set(k,[x,y]);queue.push(p)}}}if(!prev.has(end.join(',')))return false;let path=[],pos=end;while(prev.get(pos.join(','))){path.push(pos);pos=prev.get(pos.join(','))}path.reverse();for(const [x,y] of path){const dx=x-player.x,dy=y-player.y;if(Math.hypot(dx,dy)>0)move(dx,dy,Math.hypot(dx,dy));if(area!=='schoolApproach'||screen!=='world')return false}return schoolSipSpot()})()`);
 assert.equal(moved,true,'tree reachable '+host);assert.equal(r('kidWatching()'),false);
 assert.ok(r("villageScene.treeCoords.filter(([x,y])=>x>=villageSplit).length>10"));
 // A second accessible tree farther east is also valid; the rule is geometric, not a quest coordinate.
 assert.ok(r("villageScene.treeCoords.some(([x,y])=>x-villageSplit===337&&y===305)"));
 r("globalThis.cover0={x:player.x,y:player.y};player.x=345;player.y=300");assert.equal(r('schoolSipSpot()'),true);assert.equal(r('valid(player.x,player.y)'),true);r("player.x=cover0.x;player.y=cover0.y");
 r("drinkBaileys();globalThis.sipConfirm=responses[0].action;player.x=114;player.y=187;sipConfirm()");assert.equal(r('woozy()'),false,'stale confirmation cannot bypass Kelly restriction');assert.match(r('dialogue.join(" " )'),/tree away from Kelly/);r("close();player.x=cover0.x;player.y=cover0.y");
 r("drinkBaileys();responses[0].action()");assert.equal(r('woozy()'),true);assert.doesNotMatch(r('dialogue.join(" ")'),/Quick and quiet|Act natural/);r("close();baileysUntil=0;baileysUsed=false;drinkThermos()");assert.equal(r('woozy()'),true);
 r("close();baileysUntil=0;baileysUsed=false;foundItems.thermos='coffee';spikeThermos()");assert.equal(r('foundItems.thermos'),'baileys');r('close();sipFlask()');assert.equal(r('woozy()'),true);
 r("close();baileysUntil=0;baileysUsed=false;food.deli_coffee=1;mixCoffee();responses[0].action()");assert.equal(r('woozy()'),true);assert.equal(r('food.deli_coffee'),undefined);
 r("close();baileysUntil=0;baileysUsed=false;enter('owlInterior',128,178);drinkBaileys();responses[0].action()");assert.equal(r('woozy()'),true,'ordinary other venues unchanged');
 console.log('PASS',host,'Kelly refusal, blocked drink variants, actual reachable tree, deliberate sip, ordinary other venues');
}
