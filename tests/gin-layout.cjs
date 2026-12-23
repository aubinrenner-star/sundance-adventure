const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const nodes=new Map();
function el(){return {classList:{add(){},remove(){}},setAttribute(){},append(){},replaceChildren(){}}}
const document={createElement:el,getElementById(id){if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)},querySelectorAll(){return []},addEventListener(){}};
const ctx=vm.createContext({document,window:{addEventListener(){}},clearTimeout(){},setTimeout(){}});
vm.runInContext(fs.readFileSync('dist/gin-rummy/engine.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('dist/gin-rummy/game.js','utf8'),ctx);
vm.runInContext("phase='opening';draw(true)",ctx);
assert.doesNotMatch(nodes.get('discard').innerHTML,/undefined/);
assert.equal(nodes.get('discard').disabled,true);

// Use the live round state machine with a deterministic deck and synchronous AI clock.
let seed=170;
const rng=Object.create(Math);
rng.random=()=>((seed=seed*16807%2147483647)/2147483647);
ctx.Math=rng;
ctx.setTimeout=fn=>{ctx.nextAi=fn};
vm.runInContext(fs.readFileSync('dist/gin-rummy/engine.js','utf8'),ctx);
const run=code=>vm.runInContext(code,ctx);
run("dealer=1;newRound()");
for(let i=0;i<3000&&!run("score.some(n=>n>=100)");i++){
 switch(run('phase')){
 case 'ai': ctx.nextAi();break;
 case 'opening':case 'opening-second':run('pass()');break;
 case 'draw':run('draw(false)');break;
 case 'discard':run('selected=G.discardBest(state.hands[0],forbid).card;finishCard(G.best(state.hands[0].filter(c=>c!==selected)).points<=10)');break;
 case 'end':run('newRound()');break;
 default:assert.fail('Unknown phase');
 }
 assert.equal(run('new Set([...state.hands.flat(),...state.stock,...state.discard]).size'),52);
}
assert.equal(run('phase'),'end');
assert.ok(run('score.some(n=>n>=100)'));
console.log('PASS simulated full Gin match',run('score'));
