// Blake may try the locker code forever: wrong codes never lock, close or eject.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('dist/index.html','utf8'),from=src.indexOf('function openLockerCombo()'),to=src.indexOf('const LOCKER_THINGS=');
assert.ok(from>0&&to>from);
const c=vm.createContext({});
vm.runInContext("const LOCKER_CODE="+src.match(/const LOCKER_CODE=('\d{4}')/)[1]+";let lockerUI=null,lockerUnlocked=false,screen='world',previousKey='';const lockerText=k=>k,audioFx=()=>{},saveProgress=()=>true,say=()=>{screen='dialog'},openLockerView=()=>{};"+src.slice(from,to),c);
const r=s=>vm.runInContext(s,c);r('openLockerCombo()');
for(let i=0;i<500;i++){r('comboTry()');assert.equal(r('screen'),'combo');assert.equal(r('lockerUnlocked'),false)}
r("lockerUI.digits=[...LOCKER_CODE].map(Number);comboTry()");assert.equal(r('lockerUnlocked'),true);
console.log('PASS 500 wrong codes never lock Blake out; the right code still opens the locker');
