// Front-side runs keep their printed-map proportions, and lower Outlaw's gates have room.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const c={};c.globalThis=c;vm.createContext(c);
const T=vm.runInContext(fs.readFileSync('dist/assets/trail-routes-v35.js','utf8').replace('const expansion={};','const expansion={};globalThis.SHAPES=MAP_SHAPES;')+';SUNDANCE_TRAIL_ROUTES_V35',c),segs=new Map;
for(const r of Object.values(T))for(const s of r.segments)segs.set(s.id,s);
const map=p=>p.slice(1).reduce((a,q,i)=>a+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0);
const ratio=(...ids)=>ids.reduce((a,i)=>a+segs.get(i).length,0)/ids.reduce((a,i)=>a+map(c.SHAPES[i]),0);
for(const ids of [['beyond-edge'],['montoya','montoya-lower','montoya-final'],['navajo-green-arrival'],['navajo-blue','navajo-blue-west','navajo-blue-jakes'],['outlaw-upper-jakes'],['outlaw-shared'],['stampede-from-summit'],['stampede-main'],['lower-stampede'],['rays-run'],['diamondback'],['vertigo']]){const v=ratio(...ids);assert.ok(v>3&&v<4.5,ids[0]+' '+v.toFixed(2))}
assert.ok(ratio('sunnyside-reds')>2.4&&ratio('sunnyside')>2.4);
const at=(s,y)=>{const l=s.centerline,i=Math.max(1,l.findIndex(p=>p.y>=y)),a=l[i-1],b=l[i];return a.x+(b.x-a.x)*(y-a.y)/Math.max(1,b.y-a.y)};
for(const id of ['outlaw-trail','outlaw-shared']){const s=segs.get(id);assert.equal(s.gates.length,3);assert.equal(s.length,390);assert.ok(s.hazards.length>=4);
 for(const g of s.gates){assert.ok(g.y>40&&g.y<s.length-50);for(const h of s.hazards)assert.ok(Math.abs(h.y-g.y)>=35,'tree by a gate');for(const h of s.hazards.filter(h=>h.y<g.y&&g.y-h.y<56))assert.ok(Math.abs(h.x-at(s,h.y)-g.offset)>=20,'tree hidden behind a gate');for(const f of s.features)assert.ok(Math.abs(f.y-g.y)>=45,'jump by a gate')}}
for(const s of segs.values())if(s.fork)assert.ok(s.fork.at<s.length&&s.fork.at>s.length*.8,s.id+' fork');
for(const id of ['outlaw-trail','outlaw-shared']){const s=segs.get(id);for(const h of s.hazards){const d=Math.abs(h.x-at(s,h.y));assert.ok(d>=12&&d<=32,id+' tree '+h.y+' is '+d.toFixed(0)+' from the middle')}}
// A longer run is a fuller run: no long empty stretches on any that were lengthened.
for(const id of ['stampede-main','lower-stampede','rays-run','outlaw-upper','outlaw-upper-jakes','stampede-from-summit','sunnyside-reds','diamondback','vertigo','montoya-final','amys-ridge-middle','bear-claw-outer-lower','bear-claw-lower']){const s=segs.get(id),n=s.features.length+s.hazards.length,ys=[0,...[...s.features,...s.hazards].map(o=>o.y).sort((a,b)=>a-b),s.length];
 assert.ok(n/s.length>=.0125,id+' is sparse');assert.ok(Math.max(...ys.slice(1).map((y,i)=>y-ys[i]))<=115,id+' has an empty stretch');assert.ok(s.features.length&&s.hazards.length&&s.coins.length,id+' is missing something')}
console.log('PASS front-side trail proportions, Outlaw gate spacing, fork positions');
