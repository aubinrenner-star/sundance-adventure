const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const nodes=new Map();
function el(){return {classList:{add(){},remove(){}},setAttribute(){},append(){},replaceChildren(){}}}
const document={createElement:el,getElementById(id){if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)},querySelectorAll(){return []},addEventListener(){}};
const ctx=vm.createContext({document,Gin:require('../dist/gin-rummy/engine.js'),window:{addEventListener(){}},clearTimeout(){},setTimeout(){}});
vm.runInContext(fs.readFileSync('dist/gin-rummy/game.js','utf8'),ctx);
vm.runInContext("phase='opening';draw(true)",ctx);
assert.doesNotMatch(nodes.get('discard').innerHTML,/undefined/);
assert.equal(nodes.get('discard').disabled,true);
