// Big Air prototype: five bigger jumps, trick arrows, scoring, retry, held buttons, both sports, and Maverick untouched.
const assert=require('node:assert/strict'),path=require('node:path');
const load=course=>{for(const f of ['ski-tricks','park-engine','big-air-course'])delete require.cache[require.resolve(path.resolve(f==='ski-tricks'?'dist/assets/ski-tricks.js':'dist/terrain-park/'+f+'.js'))];delete globalThis.ParkCourse;require('../dist/assets/ski-tricks.js');if(course)require('../dist/terrain-park/big-air-course.js');return require('../dist/terrain-park/park-engine.js')};
const M=load(false),maverick=JSON.stringify([M.LINES,M.JUMP_LIP]);assert.equal(M.COURSE,null);
const P=load(true),jumps=P.LINES[0].features,tap=(s,k)=>{P.input(s,k,true);P.input(s,k,false)};
for(let i=1;i<5;i++)for(const k of ['rise','air','fly','peak','mult'])assert.ok(jumps[i][k]>jumps[i-1][k],k+' grows');
assert.equal(jumps.length,5);assert.ok(P.LINES.every(l=>l.features.every(f=>f.type==='jump')),'no rails or boxes');
{const C=P.COURSE;for(const f of jumps){const q=C.shape(f);assert.equal(C.height(f,q.lip),f.rise);assert.equal(C.height(f,q.start),0);assert.ok(C.height(f,q.table-1)<f.rise);assert.equal(C.height(f,q.end),0);assert.equal(C.ground(jumps,f.x-f.width-20,f.y),0,'flat snow beside the jump')}assert.ok(jumps.every((f,i)=>!i||f.curve>jumps[i-1].curve),'lips get steeper')}
for(let i=0;i<4;i++)assert.ok(jumps[i].y+jumps[i].fly*1.24+46+jumps[i+1].run<jumps[i+1].y,'room to line up after jump '+(i+1));
const open=ski=>{const s=P.create(1);P.chooseLine(s,ski?1:0);tap(s,'a');assert.equal(s.mode,'prepare');return s};
const steer=(s,f)=>{const r=s.run,d=f.x-r.x;for(const [k,on] of [['right',d>3],['left',d<-3]])if(on!==s.held.has(k))P.input(s,k,on)};
// Rides to jump f, takes the arrow, lands at `aim` (0..1 of the green zone), or never presses when aim is null.
const jump=(s,f,arrow,aim=.5,pressA=true)=>{let n=0;const r=s.run;while(s.mode==='ride'&&!(r.feature?.id===f.id)&&n++<2600){steer(s,f);P.tick(s,.02)}for(let i=0;i<14&&s.mode==='ride';i++){steer(s,f);P.tick(s,.02)}
 if(pressA){tap(s,'a');assert.equal(s.mode,'trick');tap(s,arrow);assert.equal(r.move?.id,s.slots[P.trickDirections.indexOf(arrow)],'exact arrow')}
 while(s.mode!=='land'&&!r.used.has(f.id)&&n++<4000){steer(s,f);P.tick(s,.02)}if(!pressA)return;assert.equal(s.mode,'land');const w=P.landingWindow(s),t0=r.time;let prev=P.courseLift(s);while(s.mode==='land'&&(aim===null||r.stage<w.duration*(w.from+(w.to-w.from)*aim))){P.tick(s,.01);if(s.mode!=='land')break;const h=P.courseLift(s);assert.ok(Math.abs(h-prev)<5,'smooth flight');assert.ok(h>=P.courseGround(s),'never under the snow');prev=h}const air=r.time-t0;if(aim!==null)tap(s,'b');return air};
const finish=s=>{for(let i=0;i<3000&&s.mode==='ride';i++)P.tick(s,.02);assert.equal(s.mode,'results');return s.run.result};
let results={};
for(const ski of [false,true]){
 const s=open(ski),ids=s.available.map(t=>t.id);assert.deepEqual(ids,ski?['spreadeagle','mutegrab','ski360']:['ollie','penguinslide','tamedog','back360','spin2160','indy','front180','helicopter','cattrackflap']);
 tap(s,'b');assert.equal(s.mode,'ride');const arrows=ski?['up','left','right']:P.trickDirections,air=[],gain=[];
 for(const f of jumps){const before=s.run.score;air.push(jump(s,f,arrows[f.id%arrows.length]));gain.push(s.run.score-before);assert.equal(s.mode,'ride')}
 const q=finish(s);assert.equal(q.passes,5);assert.equal(q.falls+q.missed,0);assert.equal(q.clean,5);assert.equal(q.combo,5);for(let i=1;i<5;i++)assert.ok(air[i]>air[i-1]+.3,'longer in the air');assert.ok(gain[4]>gain[0]*2.5);
 assert.equal(s.recordCoins,0);assert.ok(!q.perfectTamedog);results[ski?'ski':'board']={score:q.total,seconds:+q.time.toFixed(1),air:air.map(a=>+a.toFixed(1)),points:gain};
 tap(s,'a');assert.equal(s.mode,'ride');assert.equal(s.run.score,0,'ride again starts clean with the same tricks');
}
// Same trick is worth more on a bigger jump; clean beats merely landed; a repeat pays less.
const once=(f,aim,arrow='up')=>{const s=open(false);tap(s,'b');for(const g of jumps)if(g.id<f.id)s.run.used.add(g.id);jump(s,f,arrow,aim);return s.run.score};
for(let i=1;i<5;i++)assert.ok(once(jumps[i],.5)>once(jumps[i-1],.5)*1.2);assert.ok(once(jumps[0],.5)>once(jumps[0],.1));
// Changing arrows, including on skis, and the 2160 only where there is time for it.
{const s=open(false);tap(s,'right');assert.equal(s.mode,'library');s.index=s.available.findIndex(t=>t.id==='spin2160');tap(s,'a');assert.equal(s.slots[2],'spin2160');tap(s,'b');for(const f of jumps){s.run.feature=f;assert.equal(P.arrows(s,f)[2].ok,f.id>=2)}
 const k=open(true),was=[...k.slots];tap(k,'up');k.index=2;tap(k,'a');assert.deepEqual(k.slots,[was[2],was[1],was[0],null])}
// Early B, no B, no A and riding around.
for(const [aim,pressA,falls,missed] of [[-1.2,true,1,0],[null,true,1,0],[.5,false,1,0]]){const s=open(false);tap(s,'b');jump(s,jumps[0],'up',aim,pressA);assert.equal(s.run.falls,falls);assert.equal(s.run.health,4);assert.equal(s.run.combo,0);
 // One tap of brake/hop hikes back above that jump, and it can then be landed.
 for(let i=0;i<60;i++)P.tick(s,.02);assert.ok(s.run.y>jumps[0].y);tap(s,'up');for(let i=0;i<45;i++)P.tick(s,.02);assert.ok(s.run.y<jumps[0].y-40);assert.ok(!s.run.used.has(0));jump(s,jumps[0],'up');assert.equal(s.run.passes,1)}
{const s=open(false);tap(s,'b');while(s.run.y<jumps[0].y+5){s.run.x=130;P.tick(s,.02)}assert.equal(s.run.missed,1);assert.equal(s.run.falls,0)}
// A landed jump cannot be farmed by hiking back.
{const s=open(false);tap(s,'b');jump(s,jumps[0],'up');for(let i=0;i<8;i++){tap(s,'up');for(let n=0;n<20;n++)P.tick(s,.02)}assert.ok(s.run.y<jumps[0].y);assert.ok(s.run.used.has(0))}
// Held B speeds Blake up but never lands for him; held A and held arrows never pick twice.
{const s=open(false);tap(s,'b');P.input(s,'b',true);for(let i=0;i<60;i++)P.tick(s,.02);assert.ok(s.run.speed>40);const f=jumps[0];while(!s.run.feature){s.run.x=f.x;P.tick(s,.02)}P.input(s,'a',true);assert.equal(s.mode,'trick');for(let i=0;i<4;i++)P.tick(s,.02);assert.equal(s.mode,'trick','held A picks nothing');P.input(s,'left',true);assert.equal(s.run.move.id,s.slots[1]);while(s.mode!=='land'){s.run.x=f.x;P.tick(s,.02)}while(s.mode==='land')P.tick(s,.02);assert.equal(s.run.falls,1,'holding B is not a landing')}
// Restart and sport change from the menu; five falls end in the usual rescue.
{const s=open(false);tap(s,'b');for(let i=0;i<50;i++)P.tick(s,.02);P.openMenu(s);s.menuIndex=2;tap(s,'a');assert.equal(s.mode,'ride');assert.equal(s.run.y,0);P.openMenu(s);s.menuIndex=3;tap(s,'a');assert.equal(s.mode,'select');P.chooseLine(s,1);tap(s,'a');assert.equal(s.ski,true)}
{const s=open(false);tap(s,'b');for(const f of jumps)jump(s,f,'up',null);assert.equal(s.mode,'rescue');for(let i=0;i<400;i++)P.tick(s,.02);assert.equal(s.mode,'rescued')}
for(const l of P.LINES)for(const f of l.features)assert.ok(jumps[4].y+jumps[4].fly*1.22<l.length);
{const C=P.COURSE,trees=C.forest(0,1200);assert.ok(trees.length>1000&&trees.every(t=>Math.abs(t.x-80)>=80),'dense trees, none on the trail');assert.deepEqual(C.forest(0,1200),trees);for(let y=0;y<=1220;y+=61)assert.ok(C.bend(y)>0,'always bends right')}
assert.equal(JSON.stringify([load(false).LINES,load(false).JUMP_LIP]),maverick,'Maverick is unchanged');
console.log('PASS big air',JSON.stringify(results));
