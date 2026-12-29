(function(root){
'use strict';
const W=10,H=10,GOAL=8,STEP_MS=245,TWEEN_MS=105,DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},OPPOSITE={up:'down',down:'up',left:'right',right:'left'};
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y,key=p=>p.y*W+p.x;
function rng(s){let x=s.seed||1;x^=x<<13;x^=x>>>17;x^=x<<5;s.seed=x>>>0;return s.seed/4294967296}
function spawn(s){let used=new Set(s.snake.map(key)),free=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!used.has(y*W+x))free.push({x,y});if(!free.length){s.coin=null;return false}s.coin=free[Math.floor(rng(s)*free.length)];return true}
function create(seed=1){let s={phase:'intro',seed:seed>>>0,snake:[{x:5,y:5,dir:'right',student:0},{x:4,y:5,dir:'right',student:1},{x:3,y:5,dir:'right',student:2}],heading:'right',queued:[],previous:null,coin:null,catches:0,time:0,elapsed:0,reason:'',steps:0};spawn(s);return s}
function start(s){if(s.phase==='intro'){s.phase='play';s.elapsed=0}return s.phase==='play'}
function turn(s,dir){if(s.phase!=='play'||!DIR[dir]||s.queued.length>=2)return false;const previous=s.queued.at(-1)||s.heading;if(dir===previous||dir===OPPOSITE[previous])return false;s.queued.push(dir);return true}
function finish(s,reason){s.phase='finish';s.reason=reason;s.queued=[]}
function step(s){
 if(s.phase!=='play')return false;
 if(s.queued.length)s.heading=s.queued.shift()
 let h=s.snake[0],d=DIR[s.heading],next={x:h.x+d[0],y:h.y+d[1],dir:s.heading,student:0};
 if(next.x<0||next.x>=W||next.y<0||next.y>=H){finish(s,'Trees');return false}
 const grow=same(next,s.coin),occupied=grow?s.snake:s.snake.slice(0,-1);
 if(occupied.some(p=>same(next,p))){finish(s,'Student collision');return false}
 // Every new occupied grid cell remains stationary until the next discrete step.
 // Student identities stay in their original order rather than following tile identity.
 s.previous=s.snake.map(p=>({x:p.x,y:p.y}));
 const shifted=[next,...s.snake.slice(0,grow?s.snake.length:s.snake.length-1).map((p,i)=>({...p,student:i+1}))];
 s.snake=shifted;s.steps++;
 if(grow){s.catches++;if(!spawn(s)){finish(s,'FULL CLASS!');return true}}
 return true
}
// Endless mode: a clear speed-up every five coins.
const LEVEL_EVERY=5,MIN_STEP_MS=90;
function level(s){return 1+Math.floor(s.catches/LEVEL_EVERY)}
function stepDuration(s){return Math.max(MIN_STEP_MS,STEP_MS-18*(level(s)-1))}
function tick(s,ms){if(s.phase!=='play')return;s.time+=Math.max(0,ms);s.elapsed+=Math.max(0,Math.min(ms,STEP_MS*3));while(s.elapsed>=stepDuration(s)&&s.phase==='play'){s.elapsed-=stepDuration(s);step(s)}}
function visualPosition(s,index){const p=s.snake[index];if(!p||s.phase!=='play'||!s.previous)return p;const a=s.previous[index]||s.previous.at(-1)||p;const t=Math.max(0,Math.min(1,s.elapsed/Math.min(TWEEN_MS,stepDuration(s)*.55)));return {...p,x:a.x+(p.x-a.x)*t,y:a.y+(p.y-a.y)*t}}
function cleanRecord(r){return {best:Math.max(0,Math.floor(Number(r?.best)||0)),demoCoins:Math.max(0,Math.floor(Number(r?.demoCoins)||0)),sunDollars:Math.max(0,Math.floor(Number(r?.sunDollars)||0))}}
function bankRecord(r,catches){const v=cleanRecord(r),score=Math.max(0,Math.floor(Number(catches)||0));if(score<=v.best)return {...v,earned:0};return {best:score,demoCoins:v.demoCoins,sunDollars:v.sunDollars+1,earned:1}}
const goalReached=s=>s.catches>=GOAL;
const api={W,H,GOAL,goalReached,STEP_MS,TWEEN_MS,stepDuration,level,LEVEL_EVERY,MIN_STEP_MS,DIR,visualPosition,create,start,turn,step,tick,spawn,bankRecord,cleanRecord};if(typeof module!=='undefined')module.exports=api;else root.SkiUtah=api;
})(typeof window==='undefined'?globalThis:window);
