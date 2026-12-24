const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context={window:{}};vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/tom-tree-review/tumble.js'),'utf8'),context);
const game=context.window.TomTreeGames.tumble({assets:{}}),dt=1/60;
let s=game.getState();assert.equal(s.phase,'play');
const initialY=s.y,initialX=s.x;game.press('a');for(let i=0;i<15;i++)game.update(dt,new Set());assert.ok(game.getState().y<initialY-12&&game.getState().x>initialX);
game.reset();for(let i=0;i<3000&&game.getState().phase==='play';i++)game.update(dt,new Set());assert.equal(game.getState().phase,'lose','no jumps loses');
game.reset();const obstacles=[180,251,307,430,478,550,695,748,819,963,1024,1100];
let i=0;
for(let f=0;f<3000&&game.getState().phase==='play';f++){
 s=game.getState();if(i<obstacles.length&&!s.jump&&s.x>obstacles[i]-17){game.press('a');i++}
 game.update(dt,new Set());
}
s=game.getState();console.log(s);assert.equal(s.phase,'win');assert.ok(s.elapsed>=30&&s.elapsed<45);assert.ok(s.tomX>s.x);assert.ok(s.hearts>=1);
const calls=[];game.draw({fillRect:(...args)=>calls.push(args),fillText(){},drawImage(){}});assert.ok(calls.length>100);
game.reset();assert.equal(game.getState().phase,'play');assert.equal(game.getState().hearts,3);
console.log('PASS side scrolling, jump elevation, failure without jumping, full run with jumps, Tom leads, reset and canvas draw');
