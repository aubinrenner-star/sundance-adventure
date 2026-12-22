const assert=require('node:assert/strict');require('../dist/mandan-rhythm/rhythm.js');const {start,tap,update,rest,config}=MandanRhythm;
const results={};
for(const mode of ['carry','tour']){const s=start(mode);for(let i=0;i<100&&!s.done;i++){update(s,s.target-s.t);assert(tap(s,s.note%2?'right':'left'));}assert(s.done);assert(s.score>0);assert.equal(s.miss,0);assert.equal(s.progress,100);results[mode]={time:s.t,steps:s.perfect,score:s.score};}
assert(results.tour.time<results.carry.time);
let s=start('carry');update(s,s.target+config.carry.window+1);assert.equal(s.miss,1);assert.equal(s.progress,0);assert.equal(s.streak,0);
update(s,s.target-s.t);assert(!tap(s,'left'));assert.equal(s.miss,2);let energy=s.stamina;assert(rest(s));assert(s.stamina>energy);assert(!tap(s,'left'));update(s,s.target-s.t);assert(tap(s,s.note%2?'right':'left'));
console.log('PASS rhythm timing, gear advantage, miss recovery, combo and finish',results);
