'use strict';
// Input: native Sheets connector values for Live Dialogue!A4:E500, as
// either the values array or the get_spreadsheet_range result object.
// No spreadsheet credentials, draft rows or connector metadata go into dist.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const entries=['index.html','new-game.html','sprite-repair-v14.html'];
const loadKeys=file=>new Set([...fs.readFileSync('dist/'+file,'utf8').matchAll(/\bdialogueText\("([a-zA-Z0-9_.]+)"/g)].map(m=>m[1]));
// Gift and restart dialogue also includes dynamically selected/single-quoted keys retained from the prior live pack.
const dynamicKeys=['talk.gift.line.1','talk.gift.line.2','talk.gift.reply.1','talk.gift.reply.2','select.line.1','select.reply.1','select.reply.2','talk.gift.reply.shop','locker.empty','locker.microwave.found','locker.microwave.empty','locker.wetBoot','locker.photo.retry','sunTutorial.reward','sunTutorial.collect','sunTutorial.redeem','owl.drink.action','owl.drink.confirm','owl.drink.keep','owl.drink.woozy','owl.drink.done','owl.drink.failed'];
const required=loadKeys(entries[0]);
assert.ok(required.size>250,'Missing game dialogue keys');
for(const file of entries)assert.deepEqual(loadKeys(file),required,'Dialogue keys differ across '+file);
for(const key of dynamicKeys)required.add(key);
const ollieDictionary=fs.readFileSync("dist/index.html","utf8").match(/const ollieLines=\{([\s\S]*?)\n\};/)[1];
for(const [,key] of ollieDictionary.matchAll(/^[ \t]*'(ollie\.[^']+)':/gm))required.add(key);
for(const [,key] of fs.readFileSync("dist/index.html","utf8").matchAll(/'(brett\.tamedog\.[^']+)'/g))required.add(key);
const camDictionary=fs.readFileSync("dist/index.html","utf8").match(/const camTripLines=\{([\s\S]*?)\n\};/)[1];
for(const [,key] of camDictionary.matchAll(/^[ \t]*'(cam\.trip\.[^']+)':/gm))required.add(key);
const kelsieDict=fs.readFileSync('dist/index.html','utf8').match(/const KELSIE_LINES=\{([^\n]+)\};/)[1];
for(const [,key] of kelsieDict.matchAll(/(?:^|,)([a-zA-Z]+):'/g))required.add('kelsie.'+key);
if(fs.existsSync('dist/assets/banter.js'))for(const row of require('../dist/assets/banter.js').banterEditableRows())required.add(row[0]);
// Existing generated keys are stable, including external quest modules and dynamic banter.
const current=require('node:vm').runInNewContext(fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\nObject.keys(sundanceDialogueRows)');
for(const k of current)required.add(k);
const input=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const rows=(Array.isArray(input)?input:input.values);
assert.deepEqual(rows[0],['Stable key','Area / speaker','Type','In-game wording','Substitutions (leave intact)'],'Read full Live Dialogue tab from row 4, columns A:E');
const pack=Object.create(null);
for(const [key,,kind,wording,notes=''] of rows.slice(1)){
 if(!key||['talk.unload.line.1','talk.unload.line.2','rob.after'].includes(key))continue; // legacy old run entry, superseded by Midway choice; preserve archived sheet rows
 assert.ok(required.has(key), 'Unknown or draft dialogue key: '+key);
 assert.ok(!(key in pack),'Duplicate dialogue key: '+key);
 assert.ok(['Dialogue','Reply','Gear reaction','Phrase','NPC speaks','Blake reply','Blake choice','Blake speaks','Calendar confirmation'].includes(kind),'Unknown dialogue kind: '+key);
 assert.equal(typeof wording,'string','Missing wording: '+key);
 assert.ok(wording.trim()&&wording.length<=450,'Missing or too long: '+key);
 const placeholders=s=>new Set([...s.matchAll(/\{([1-9][0-9]*)\}/g)].map(m=>m[1]));
 assert.deepEqual(placeholders(wording),placeholders(notes),'Substitutions changed: '+key);
 pack[key]=wording;
}
assert.deepEqual(new Set(Object.keys(pack)),required,'Some in-game dialogue rows are missing from the sheet');
const result="/* Generated from the Master Dialogue workbook’s Live Dialogue tab. Do not hand-edit. */\n"+
 "const sundanceDialogueRows=Object.freeze("+JSON.stringify(pack,null,2)+");\n"+
 "function dialogueText(key,...args){const t=sundanceDialogueRows[key];if(typeof t!=='string')throw Error('Missing dialogue: '+key);return t.replace(/\\{([1-9][0-9]*)\\}/g,(_,n)=>String(args[Number(n)-1]??''));}\n";
if(!process.argv.includes('--check'))fs.writeFileSync('dist/assets/dialogue-sheet.js',result);
console.log('Imported '+required.size+' live dialogue rows; keys and placeholders verified.');
