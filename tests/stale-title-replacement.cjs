const fs=require('fs'),assert=require('node:assert/strict');
const head=fs.readFileSync('tests/delayed-tab-save.cjs','utf8').split('// Actual host scripts')[0];
const {boot,cache}=new Function('require',head+';return {boot,cache}')(require);
const active=()=>JSON.stringify([...cache.entries()].filter(([k])=>k.startsWith('sundance-v10-')&&!k.startsWith('sundance-v10-backup')));
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'])for(const action of ['named','new']){
 cache.clear();let a=boot(host);a.run("gameFontsReady=true;gotReady=true;saveFlag('sundance-v10-ready');coins=21;equipped.jacket=false;enter('ticketApproach',234,160);close();saveProgress();saveLocation();saveGear();saveNamedSlot('Original');endGame()");
 assert.equal(a.run('screen'),'title');assert.equal(a.run('saveWritesPaused'),true);
 let b=boot('index.html');b.run("saveWritesPaused=false;gotReady=true;titleSplash=false;restoreLocation();close();coins=84;player.x=238;equipped.jacket=true;saveLocation();saveGear();saveProgress()");
 const latest=active(),named=cache.get('sundance-named-saves-v1');
 if(action==='named')a.run("restoreNamedSlot(0)");else a.run("startNewSession(true)");
 assert.equal(active(),latest,host+' '+action+' newer active bytes preserved');
 assert.equal(cache.get('sundance-named-saves-v1'),named);
 assert.equal(a.run('otherTabConflict'),true);assert.equal(a.document.querySelector('#otherTab').hidden,false);
 console.log('PASS',host,action,'stale paused title replacement refused; exact newer active/named bytes survive, reload prompt shown');
}
