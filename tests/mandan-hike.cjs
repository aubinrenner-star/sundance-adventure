const assert=require('node:assert/strict');
require('../dist/mandan-hike/maze.js');
const m=globalThis.MandanMaze;
const path=[[104,245],[56,245],[56,181],[152,181],[152,117],[56,117],[56,53],[120,53],[120,37]];
assert(m.valid(m.start.x,m.start.y));
const durations={};
for(const mode of ['carry','tour']){
 let p={...m.start},s=0;
 for(const [x,y] of path){let count=0;while(Math.hypot(p.x-x,p.y-y)>1&&count++<2000){m.advance(p,x-p.x,y-p.y,.01,mode);s+=.01}assert(count<2000,mode+' stuck at '+x+','+y)}
 assert(m.finished(p));durations[mode]=s;
}
assert(durations.tour<durations.carry*.6);
let blocked={...m.start};for(let i=0;i<100;i++)m.advance(blocked,0,-1,.05,'carry');assert(!m.finished(blocked));assert(blocked.y>200);
assert(!m.valid(80,200));assert(!m.valid(112,138));
console.log('PASS standalone hike maze, collisions and both gear modes',durations);
