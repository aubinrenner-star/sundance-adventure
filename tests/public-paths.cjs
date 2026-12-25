// The public site lives in a subfolder. Pages with <base href="../"> must never climb above it.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),D=path.join(__dirname,'../dist');
for(const page of ['downhill/index.html','mogul-review/play.html','mogul-review/rider.html','trail-lab/rider.html']){
 const html=fs.readFileSync(path.join(D,page),'utf8');assert(html.includes('<base href="../">'),page);
 assert.doesNotMatch(html.replace('<base href="../">',''),/(src|href)=["']\.\.\//,page);
 for(const [,src] of html.matchAll(/<script src="([^"?]+)/g)){assert(fs.existsSync(path.join(D,src)),page+' '+src);
  assert.doesNotMatch(fs.readFileSync(path.join(D,src),'utf8'),/src\s*=\s*['"`]\.\.\//,src)}
}
console.log('PASS pages and scripts stay inside the site folder.');
