// Writes contact sheets (walk, ski, snowboard, downhill tricks, terrain park) to the given folder.
const {execFileSync}=require('child_process'),path=require('path'),fs=require('fs');
const out=path.resolve(process.argv[2]||'outfit-sheets'),dist=path.join(__dirname,'..','..','dist');fs.mkdirSync(out,{recursive:true});
for(const s of ['sheet','trick','park'])execFileSync(process.execPath,[path.join(__dirname,s+'.cjs'),dist,out],{stdio:'inherit'});
