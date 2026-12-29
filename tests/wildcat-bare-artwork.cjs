const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../dist'),base='wildcat/',clothes=['shirtless','boxers','panties','white','shirtless-boxers','shirtless-panties','shirtless-white'];
const actual=[];class Img{set src(x){this.url=x;this.complete=true;this.naturalWidth=896;this.naturalHeight=448}get src(){return this.url}}
function cvs(){const can={width:112,height:112,commands:[]};can.getContext=()=>({imageSmoothingEnabled:false,globalCompositeOperation:'source-over',drawImage(im,...args){can.commands.push({im:im.url||im.commands,args})}});return can}
const c={Image:Img,document:{createElement:cvs},console};c.window=c;c.globalThis=c;vm.runInNewContext(fs.readFileSync(path.join(root,'terrain-park/baby-trick-art.js'),'utf8'),c);
const art=c.BabyTrickArt,m='laidoutwildcat';
const gear={board:true,gloves:true,boots:true,bindings:true,jacket:true,pants:true};
const baseeq={board:true,gloves:true,boots:true,bindings:true};
const cases=[[gear,null],[{},null],[undefined,null],[{...baseeq,pants:true},'shirtless'],[{...baseeq,jacket:true,'gift-boxers':true},'boxers'],[{...baseeq,jacket:true,'gift-panties':true},'panties'],[{...baseeq,jacket:true},'white'],[{...baseeq,'gift-boxers':true},'shirtless-boxers'],[{...baseeq,'gift-panties':true},'shirtless-panties'],[baseeq,'shirtless-white'],[{...baseeq,'gift-long-sleeve':true,blackpants:true},null]];
let n=0;for(const view of ['rear','profile'])for(const [eq,expect] of cases){
 const prefix=view==='profile'?'wildcat/profile/':'wildcat/';
 const paths=Array.from(art.needed('blake',m,view,eq));
 const av=paths.filter(p=>p.includes('/bare/'));assert.deepEqual(av,expect?[prefix+'bare/'+expect+'.png']:[]);
 for(let i=0;i<32;i++){const canvas=cvs(),ctx=canvas.getContext();assert.equal(art.drawFrame(ctx,'blake',m,i/31,56,56,112,eq,view),true);const draws=canvas.commands.at(-1).im;assert.equal(draws[0].args[0],i%8*112);assert.equal(draws[0].args[1],Math.floor(i/8)*112);assert.equal(draws.filter(d=>typeof d.im==='string'&&d.im.includes('/bare/')).length,expect?1:0);n++}
 assert.equal(Array.from(art.needed('aubin',m,view,eq)).some(p=>p.includes('/bare/')),false);
}
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(const view of ['','profile/'])for(const name of clothes){const rel='terrain-park/assets/baby-tricks/wildcat/'+view+'bare/'+name+'.png';const data=fs.readFileSync(path.join(root,rel));assert.equal(data.readUInt32BE(16),896);assert.equal(data.readUInt32BE(20),448);assert.ok(sw.includes('./'+rel))}
console.log(n+' native drawFrame routing checks; 14 atlases dimensions and precache paths pass. Mock image/canvas for routing; visual pixel tests separate.');
