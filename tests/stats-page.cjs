const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
for(const file of ["index.html","new-game.html"]){
 const html=fs.readFileSync(path.join(__dirname,"..","dist",file),"utf8"),block=html.slice(html.indexOf("let statsTab=0"),html.indexOf("const namedSaveKey"));
 test(file+": Stats is in the menu and only reads records",()=>{
  assert.match(html,/'Trick Log','Notices','Stats','Map'/);
  assert.ok(block.length>500);
  assert.doesNotMatch(block,/setItem|saveProgress|addCoins|coins\s*[+-]?=|runMarks\[[^\]]*\]=/);
 });
}
test("Blake tab uses the same riding numbers as the run",()=>{
 const line=f=>fs.readFileSync(path.join(__dirname,"..","dist",f),"utf8").split("\n").find(l=>l.startsWith("function ridingStats("));
 assert.equal(line("index.html"),line("downhill/game.js"));assert.equal(line("new-game.html"),line("downhill/game.js"));
});
