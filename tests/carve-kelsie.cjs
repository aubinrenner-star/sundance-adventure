// Kelsie rides her own mirrored course and never touches Blake's ride or controls.
const vm=require('vm'),fs=require('fs'),path=require('path'),assert=require('assert');
const g=new Proxy({}, {get:()=>()=>{},set:()=>true}),cv={getContext:()=>g,addEventListener(){},setPointerCapture(){}};
const nav={addEventListener(){},querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})};
const cx=vm.createContext({document:{addEventListener(){},querySelector:s=>s==='nav'?nav:cv,querySelectorAll:()=>[]},Image:class{complete=true;naturalWidth=112;naturalHeight=120},window:{addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},requestAnimationFrame(){},console,Math});
// The first inline script only sets the location label. Load the actual rider engine,
// as carve-runner.cjs and loose-boot-race.cjs do.
vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/carve-runner/index.html'),'utf8').split('<script>').at(-1).split('</script>')[0],cx);
const r=s=>vm.runInContext('{'+s+'}',cx);
r('ENDLESS=false');
let clean=0;
for(let seed=1;seed<=100;seed++){
 r(`start(${seed})`);assert.ok(r('JSON.stringify(kelsie.turnDirs)===JSON.stringify(turnDirs.map(d=>-d))'),'mirrored turns');
 r("held.add('b');for(let i=0;i<6000&&kelsie.mode==='play';i++)withKelsie(b=>{kelsieThink(b,.02);update(.02)})");
 assert.equal(r('kelsie.mode'),'done','Kelsie finishes seed '+seed);assert.equal(r('kelsie.clean'),5);
 assert.equal(r('distance'),0);assert.equal(r('lives'),3);assert.equal(r("held.has('b')"),true);assert.equal(r('mode'),'play');
 if(r('kelsie.wipeouts')===0)clean++;
}
assert.ok(clean>=40,'skilled: '+clean+'/100 clean');
r('start(3);draw();step(.02)');
console.log('PASS Kelsie: 100 mirrored courses finished ('+clean+' without a wipeout), independent of a braking Blake');
