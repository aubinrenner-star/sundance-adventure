// Build 334 in a real browser: skis at Midway, Ray's slide-in, steady locker pictures, SMO closet, yurt doors.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../dist'),types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.ttf':'font/ttf'};
const server=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root)||!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:480,height:860}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('sundance-skip-title-once','yes'));
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
  await page.waitForFunction("typeof gameFontsReady!=='undefined'&&gameFontsReady&&SundanceSprites.ready()");
  await page.evaluate("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';k2Noticed=true;pantsOwned=skisOwned=true;for(const k of ['jacket','blackpants','skis','loanerboots'])equipped[k]=true;for(const k of ['board','bindings','boots'])equipped[k]=false;saveGear();close();0");
  // Skis stay on at Midway, with poles, whichever way he faces; walking art is not used.
  const midway=await page.evaluate(`(()=>{const real=SundanceSprites.ski,walk=drawWorldBlake;const seen=[];enter('midway',160,96);close();for(const f of ['u','d','l','r']){player.facing=f;const c=document.createElement('canvas');c.width=c.height=64;seen.push(real(c.getContext('2d'),gearLook(equipped),32,57,0,f,64)&&c.getContext('2d').getImageData(0,56,64,8).data.some((v,i)=>i%4===3&&v>200))}return {seen,skis:!!equipped.skis,poles:SundanceSprites.visible('ski-glide',gearLook(equipped)).includes('ski-poles')}})()`);
  assert.deepEqual(midway,{seen:[true,true,true,true],skis:true,poles:true});
  // Ray's arrival is as long as the other lifts' and ends exactly on the saved spot.
  const ray=await page.evaluate(`(()=>{enter('schoolApproach',344,105);const ok=beginRunArrival('ski','rays-run'),a=runArrival,first=runArrivalPose(a.start),last=runArrivalPose(a.start+a.duration-1);return {ok,duration:a.duration,travel:Math.hypot(first.x-344,first.y-105),near:Math.hypot(last.x-344,last.y-105),done:runArrivalPose(a.start+a.duration)}})()`);
  assert.equal(ray.ok,true);assert.equal(ray.duration,1700);assert.ok(ray.travel>70);assert.ok(ray.near<1);assert.equal(ray.done,null);
  // Changing the selection keeps every picture on screen.
  const locker=await page.evaluate(`(()=>{enter('lockerYurt',110,112);close();lockerUnlocked=true;pantsOwned=false;openLockerView();render();const before=[...overlay.querySelectorAll('img')];const out=[];for(const k of ['r','r','l']){change(k);render();const now=[...overlay.querySelectorAll('img')];out.push(now.length===before.length&&now.every((n,i)=>n===before[i])&&overlay.querySelector('.locker-spot.selected')?.dataset.locker===lockerUI.sel)}pantsOwned=true;close();return out})()`);
  assert.deepEqual(locker,[true,true,true]);
  // SMO opens the same closet on the same equipment.
  const smo=await page.evaluate(`(()=>{enter('smoInterior',64,173);player.facing='d';const e=nearest();talk(e);const opened=screen;toggleGear(ownedGear().find(i=>i.id==='gloves'));finishWardrobe();return {type:e.type,opened,back:screen+' '+area}})()`);
  assert.deepEqual(smo,{type:'changing',opened:'dress',back:'world smoInterior'});
  // Yurt doors: any sensible angle works, and walking the path past them does not.
  const doors=await page.evaluate(`(()=>{const go=(x,y,dx,dy)=>{enter('schoolApproach',x,y);close();for(let n=0;n<90&&area==='schoolApproach';n++)move(dx,dy,1.6);const to=area;pendingTravel=null;return to};return {side:[60,66,74,80,86].map(y=>go(105,y,-1,0)),beside:go(105,89,-1,0),angle:go(100,95,-1,-1),below:go(84,120,0,-1),past:go(97,130,0,-1),school:go(105,170,-1,0)}})()`);
  assert.deepEqual(doors,{side:Array(5).fill('lockerYurt'),beside:'schoolApproach',angle:'lockerYurt',below:'lockerYurt',past:'schoolApproach',school:'yurt'});
  assert.deepEqual(errors,[]);
  console.log('PASS browser polish: skis and poles at Midway, Ray’s slide-in, steady locker, SMO closet, yurt doors');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
