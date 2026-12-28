const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const seated=fs.readFileSync('dist/assets/world/aubin-seated-bench.png');
const gitBlob=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
assert.equal(gitBlob(seated),'abb42fbf943a30dba4c00df39111436a0ed0b24f','exact approved historical seated asset');
assert.equal(gitBlob(fs.readFileSync('dist/assets/world/aubin.png')),'0a15b22ab6aecc7c53ad0d38df5e92526161310d','standing asset unchanged');
assert.deepEqual([seated.readUInt32BE(16),seated.readUInt32BE(20)],[1086,1448]);
const calls=[];
class MockImage{set src(url){this.url=url;this.complete=true;const b=fs.readFileSync('dist/'+url);this.naturalWidth=b.readUInt32BE(16);this.naturalHeight=b.readUInt32BE(20)}}
function Canvas(){const c={width:0,height:0};c.getContext=()=>({imageSmoothingEnabled:true,drawImage(...args){calls.push({smooth:this.imageSmoothingEnabled,args})},getImageData(){return{data:new Uint8ClampedArray(c.width*c.height*4)}},putImageData(){}});return c}
for(const f of ['index.html','new-game.html','sprite-repair-v14.html','assets/sprites-v14.js']){
 const s=fs.readFileSync('dist/'+f,'utf8');const start=s.indexOf('const SundanceSprites = (() => {'),stop=s.indexOf('})();',start)+5;
 const main=vm.createContext({Image:MockImage,DRINK_KINDS:[],document:{createElement:Canvas}});
 vm.runInContext(s.slice(start,stop),main);const api=vm.runInContext('SundanceSprites',main);
 calls.length=0;assert.equal(api.npc(Canvas().getContext(),'aubin-seated-bench',87,108,34,40),true);
 assert.equal(calls[0].args[0].url,'assets/world/aubin-seated-bench.png');
 assert.deepEqual(calls[0].args.slice(1),[131,39,915,1377,8,0,53,80]);assert.equal(calls[0].smooth,false);
 assert.deepEqual(calls[1].args.slice(1),[87,108,34,40]);
 if(f.endsWith('.html')){
  assert.match(s,/drawLessonArt\(p.type==='aubin'&&area==='cafe'\?'aubin-seated-bench'/);
  assert.match(s,/aubin:\[34,40\]/);assert.match(s,/y:e.type==='aubin'\?e.y\+11/);assert.match(s,/add\(s,104,137,'aubin','Aubin'\)/);
 }
}
assert.match(fs.readFileSync('dist/sw.js','utf8'),/assets\/world\/aubin-seated-bench\.png/);
console.log('PASS exact historical seated art hash, standing asset unchanged, native 2x canvas crop/placement in all hosts, Creekside-only render branch, precache entry');
