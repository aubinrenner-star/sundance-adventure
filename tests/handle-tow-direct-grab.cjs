const assert=require('node:assert/strict'),fs=require('node:fs');
const head=fs.readFileSync(__dirname+'/npc-topic-refinement.cjs','utf8').split('const cases=')[0];
const {boot,cache}=new Function('require',head+';return {boot,cache}')(require);
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();const {run:r}=boot(host);
 r("gotReady=true;close();coins=7;health=5;hasPass=false;wornPass='';equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('handleTow',24,239);close()");
 const approach=r(`(()=>{let target=entities.find(e=>e.type==='handleTowGrab'),start=[Math.round(player.x),Math.round(player.y)],q=[start],seen=new Map([[start.join(','),null]]),end=null;
 for(let i=0;i<q.length;i++){let [x,y]=q[i];if(Math.hypot(x-target.x,y-target.y)<=9){end=[x,y];break}for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,k=a+','+b;if(!seen.has(k)&&valid(a,b)){seen.set(k,[x,y]);q.push([a,b])}}}
 if(!end)return false;let out=[];while(seen.get(end.join(','))){out.push(end);end=seen.get(end.join(','))}for(const [x,y] of out.reverse()){const dx=x-player.x,dy=y-player.y;if(Math.hypot(dx,dy))move(dx,dy,Math.hypot(dx,dy));if(area!=='handleTow'||screen!=='world')return false}return nearest()?.type==='handleTowGrab'})()`);
 assert.equal(approach,true,host+' walk to rope without liftie');assert.equal(r('nearest().name'),'Grab a handle');
 // Gear still matters; this historical surface tow stays free.
 r("equipped.board=false;select()");assert.equal(r('handleTowPhase'),'');assert.match(r('dialogue.join(" ")'),/board|ski/i);r("close();equipped.board=true;select()");assert.equal(r('handleTowPhase'),'tow');assert.equal(r('screen'),'world');assert.equal(r('coins'),7);assert.equal(r('validPass()'),false);
 r("advanceHandleTow(3.7,0,0)");assert.equal(r('handleTowPhase'),'');assert.ok(r("responses.some(x=>x.label==='Ride down')"));r("responses.find(x=>x.label==='Ride down').action()");assert.equal(r('handleTowPhase'),'run');
 r("finishHandleTow();player.x=26;player.y=199;player.facing='u';select()");assert.match(r('dialogue.join(" ")'),/Grab a handle/);assert.ok(r("responses.some(x=>x.label==='Ride the tow')"));r('close()');
 console.log('PASS',host,'direct A grab from reachable rope, missing gear denied, historically free, downhill arrival, liftie retained.');
}
