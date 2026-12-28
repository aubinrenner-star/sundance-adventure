const assert=require('node:assert/strict'),E=require('../dist/avalanche-lab/engine.js');
function s0(){const s=E.create(1);E.start(s);E.play(s);s.course.debris=[];s.wall=-1000;return s}
function until(s,t){for(let i=0;i<Math.round(t*60);i++)E.tick(s,1/60)}
function setup(y,x=80){let s=s0();s.x=x;s.y=y;s.course.debris=[{kind:'deer',x:80,y:100,r:10,ry:6}];return s}
let s=setup(101);until(s,.2);assert.equal(s.hearts,3,'hair/torso may overlap a hazard behind board, do not collide');
s=setup(94,88);until(s,.3);assert.equal(s.hearts,3,'forgiving side brush');
s=setup(91);until(s,.4);assert.equal(s.hearts,2,'direct frontal ground collision');
s=setup(88);E.input(s,'a',true);E.input(s,'a',false);until(s,.75);assert.equal(s.hearts,3,'hop over frontal contact');
s=setup(88);s.course.debris=[];let normal=s.speed;E.input(s,'down',true);until(s,.35);assert.ok(s.speed<normal+7,'Down cannot boost');E.input(s,'down',false);E.input(s,'b',true);until(s,.35);assert.ok(s.speed>normal+7,'B accelerates substantially');let speed=s.speed;E.input(s,'b',false);until(s,.5);assert.ok(s.speed<speed-5,'release returns to normal glide');assert.ok(E.baseSpeed(1,300)>E.baseSpeed(1,20));assert.ok(E.baseSpeed(1,E.END)<E.baseSpeed(2,0)&&E.baseSpeed(2,E.END)<E.baseSpeed(3,0));
const {readFileSync}=require('node:fs'),path=require('node:path');for(const name of ['ice','grass'])assert.equal(readFileSync(path.join(__dirname,'../dist/avalanche-lab/assets',name+'.png')).subarray(1,4).toString(),'PNG');
console.log('PASS board-front collision, rear/hair overlap harmless, side graze harmless, jump crossing, B speed boost and progressive slope speeds');
