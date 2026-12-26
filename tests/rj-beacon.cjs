'use strict';
const assert=require('node:assert/strict'),E=require('../dist/rj-rescue/engine.js');
const tick=(s,t)=>{for(let i=0;i<t-1e-9;i+=.025)E.tick(s,.025)};
// Walk and dig toward the goal like a player: cheapest route, one action every `pace` seconds.
function path(s){const todo=[{x:s.x,y:s.y,steps:[],cost:0}],seen=new Set();while(todo.length){todo.sort((a,b)=>a.cost-b.cost);const p=todo.shift(),k=p.x+','+p.y;if(seen.has(k))continue;seen.add(k);for(const [d,[dx,dy]] of Object.entries(E.DIR)){const x=p.x+dx,y=p.y+dy;if(x<0||y<0||x>=E.W||y>=E.H)continue;const steps=p.steps.concat(d);if((s.discovered?E.target(s,x,y):x===s.goal.x&&y===s.goal.y)&&s.grid[y][x]>0)return steps;todo.push({x,y,steps,cost:p.cost+1+s.grid[y][x]})}}}
function solve(s,pace){let found=0,n=0,was=false;while(s.phase==='dig'){if(s.stun>0){tick(s,.6);continue}const p=path(s);assert.ok(p&&p.length,'always reachable');E.move(s,p[0]);const [dx,dy]=E.DIR[p[0]];if(s.grid[s.y+dy]?.[s.x+dx])E.dig(s);if(s.discovered&&!was){was=true;found++}tick(s,pace);assert.ok(++n<600)}return found}
for(let level=0;level<3;level++){let first=0,moves=0;for(let seed=1;seed<=60;seed++){const s=E.create(seed,level);E.start(s);assert.equal(solve(s,.6),1,'found exactly once');assert.equal(s.discovered,true);moves+=s.moves;if(!s.moves)first++;const after=[s.moves,s.search,s.goal.x,s.goal.y];tick(s,40);assert.equal(s.phase,'finish');assert.deepEqual([s.moves,s.search,s.goal.x,s.goal.y],after,'timer stops on rescue');assert.equal(E.remaining(s),0)}
 console.log('PASS '+E.LEVELS[level].name+': 60 rescues at a slow .6s per action, '+first+' before any slide, '+(moves/60).toFixed(2)+' slides on average')}
// Doing nothing: he keeps sliding to a new, snow-covered spot inside the field.
const s=E.create(9,1);E.start(s);let last={...s.goal};for(let i=1;i<=8;i++){tick(s,E.LEVELS[1].search+.05);assert.equal(s.moves,i);assert.ok(Math.abs(s.goal.x-last.x)+Math.abs(s.goal.y-last.y)>=3);assert.ok(s.grid[s.goal.y][s.goal.x]>0);assert.ok(s.goal.x!==s.x||s.goal.y!==s.y);assert.ok(E.target(s,s.goal.x,s.goal.y));assert.ok(path(s));last={...s.goal}}
// Once found, waiting never moves him again.
const f=E.create(3,1);E.start(f);f.x=f.goal.x;f.y=f.goal.y+1;f.facing='up';f.grid[f.y][f.x]=0;f.grid[f.goal.y][f.goal.x]=1;assert.ok(E.dig(f,true));assert.equal(f.discovered,true);const at={...f.goal};tick(f,60);assert.deepEqual(f.goal,at);assert.equal(f.moves,0);
console.log('PASS slides relocate beacon and RJ together to reachable spots; none after he is found');
