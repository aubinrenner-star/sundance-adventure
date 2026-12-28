// The public packaging path must preserve the exact authored iPod metadata.
// It must not install private recordings or substitute the original soundtrack.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sundance-public-audit-'));
try{
 const out=path.join(tmp,'public');
 execFileSync('bash',['scripts/build-public.sh',out],{stdio:'pipe'});
 const ctx=vm.createContext({});
 vm.runInContext(fs.readFileSync(path.join(out,'assets/audio/manifest.js'),'utf8'),ctx);
 const before=vm.runInContext('JSON.stringify(SundanceAudioManifest.playlist)',ctx);
 assert.equal(JSON.parse(before).length,83);
 vm.runInContext(fs.readFileSync(path.join(out,'assets/audio/songs/installed.js'),'utf8'),ctx);
 assert.equal(vm.runInContext('JSON.stringify(SundanceAudioManifest.playlist)',ctx),before);
 assert.equal(vm.runInContext('JSON.stringify(SundanceInstalledSongs)',ctx),'[]');
 const songs=path.join(out,'assets/audio/songs');
 assert.deepEqual(fs.readdirSync(songs).sort(),['installed.js','installed.json']);
 assert.deepEqual(JSON.parse(fs.readFileSync(path.join(songs,'installed.json'),'utf8')),[]);
 // A packaged release must never offline-cache a missing asset.
 const sw=fs.readFileSync(path.join(out,'sw.js'),'utf8');
 const paths=JSON.parse(sw.match(/const FILES=(\[.*?\]);/)[1]);
 for(const f of paths)assert.ok(fs.existsSync(path.join(out,f)),f);
 console.log('PASS public packaging: 83 exact iPod titles, no recordings or substitute songs, all offline paths exist');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
