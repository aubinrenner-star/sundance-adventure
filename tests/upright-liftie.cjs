const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../dist');
for(const file of ['index.html','new-game.html','sprite-repair-v14.html']){
 const html=fs.readFileSync(path.join(root,file),'utf8');
 assert.match(html,/#turnUpright\{display:none\}.*@media \(orientation:landscape\) and \(max-height:520px\) and \(pointer:coarse\)/);
 assert.match(html,/<div id="turnUpright">Turn your phone upright to play\.<\/div>/);
 assert.match(html,/BUILD 246/);
}
assert.equal(JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8')).orientation,'portrait');
console.log('PASS portrait guard on all canonical pages and install manifest; physical orientation behaviour remains unverified');
