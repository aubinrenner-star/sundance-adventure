// Source checks: sale warnings in every copy of the game.
const fs=require('fs'),path=require('path'),assert=require('assert');
for(const f of ['index.html','new-game.html','finale-preview.html','sprite-repair-v14.html']){
  const s=fs.readFileSync(path.join(__dirname,'..','dist',f),'utf8');
  assert(s.includes("say(['No money. '+OLD_RENTAL_FINE+' coin fine.']"),f+': rental fine warning');
  assert(s.includes("it.id==='pants'?' You need them to teach lessons.'"),f+': staff pants warning');
}
