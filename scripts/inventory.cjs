const fs=require('node:fs'),vm=require('node:vm');
const files=fs.readdirSync('dist');
const game=fs.readFileSync('dist/index.html','utf8');
const harness=fs.readFileSync('tests/aubin-gin.cjs','utf8').split('const G=require')[0];
const read=Function('require', harness+'\nreturn boot().run')(require);
const data=read('({scenes,gifts:giftCatalog(),catalog,mainItems,routes:SUNDANCE_TRAIL_ROUTES_V35})');
function group(title,rows){console.log('\n## '+title+'\n');for(const row of rows)console.log('- '+row.trimEnd())}
console.log('# Build 170 source inventory\n\nStatic and initial-state discovery. Presence does not establish reachability or playtest coverage.');
group('Scenes and interaction coordinates',Object.values(data.scenes).map(s=>s.name+' — '+s.entities.map(e=>e.type+' '+e.name+' ('+e.x+','+e.y+')').join(', ')));
group('Mountain routes and branches',Object.entries(data.routes).map(([id,r])=>id+' — '+r.segments.map(s=>s.id+' → '+(s.next||s.destination?.area||JSON.stringify(s.fork||s.physicalFork)||'inspect')).join(' · ')));
group('Menu',data.mainItems);
group('Gift and gear catalogs',[...data.gifts,...data.catalog].map(i=>i.id+' — '+i.name+' '+(i.price??'')));
group('Quest and system functions',[...new Set([...game.matchAll(/function (\w+)\(/g)].map(m=>m[1]))].sort());
group('Item files',fs.readdirSync('dist/assets/items'));
group('Modules including prototypes',files.filter(f=>fs.existsSync('dist/'+f+'/index.html')));
group('Test scenarios',fs.readdirSync('tests'));
