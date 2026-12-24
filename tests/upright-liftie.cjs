const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../dist');
for(const file of ['index.html','new-game.html','sprite-repair-v14.html']){
 const html=fs.readFileSync(path.join(root,file),'utf8');
 assert.match(html,/#turnUpright\{display:none\}.*@media \(orientation:landscape\) and \(max-height:520px\) and \(pointer:coarse\)/);
 assert.match(html,/<div id="turnUpright">Turn your phone upright to play\.<\/div>/);
 assert.match(html,/BUILD \d+/); assert.match(html,/function activeBuildUrl\(\)/); assert.doesNotMatch(html,/index\.html\?build=240/);
}
assert.equal(JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8')).orientation,'portrait');
console.log('PASS portrait guard on all canonical pages and install manifest; physical orientation behaviour remains unverified');
const vm=require('node:vm');
const js=fs.readFileSync(path.join(root,'index.html'),'utf8');
const helper=js.match(/function activeBuildUrl\(\)\{[^\n]+\}/)[0];
for(const [stamp,call,expected] of [['BUILD 247',false,'./index.html?build=247'],['BUILD 300',true,'./index.html?build=300&call=1'],['',true,'./index.html?call=1']]){
 const context=vm.createContext({document:{querySelector:()=>({textContent:stamp})},SundanceAudio:{callMode:()=>call}});
 assert.equal(vm.runInContext(helper+';activeBuildUrl()',context),expected);
}
console.log('PASS title/new-game reload URL follows current footer and preserves call mode');
