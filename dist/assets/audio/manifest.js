/* All media slots intentionally empty. Replace null with a local relative audio file. */
(function(root){
'use strict';
root.SundanceAudioManifest={
 version:1,
 scenes:{
  title:null,village:null,deli:null,cabin:null,lift:null,downhill:null,pipeline:null,park:null,
  lesson:null,'handle-tow':null,'ollie-simon':null,'rj-rescue':null,'boot-hill':null,
  mandan:null,nacho:null,'ski-utah':null,'snow-cannon':null,'trail-lab':null,'tamedog-lab':null,
  shop:null,interior:null,'fire-pit':null,results:null,creekside:null,yurt:null,'ski-shop':null,summit:null,'general-store':null
 },
 effects:{
  'menu-confirm':null,'menu-back':null,'menu-move':null,'quest-new':null,'quest-complete':null,
  coin:null,pickup:null,buy:null,sell:null,door:null,'lift-start':null,'lift-arrive':null,
  jump:null,land:null,crash:null,balance:null,'run-complete':null,rescue:null,shovel:null,
  snowball:null,'game-success':null,'game-fail':null,fire:null,confetti:null,'lesson-success':null,
  'ipod-found':null,'pace-pizza':null,'pace-fries':null,cannon:null,record:null,score:null,button:null,
  'game-start':null,'game-round':null,'game-correct':null,'game-wrong':null,'game-timeout':null,
  'snow-hit':null,'gate-pass':null,'trick-select':null,'trick-learned':null,brake:null,
  slide:null,'item-found':null,'health-heal':null,'health-loss':null,'ski-swoosh':null,
  'ski-slide':null,'snowboard-carve':null,'lift-hum':null,wind:null,'fire-crackle':null,
  'cliff-scream':null,'door-open':null,crowd:null,shop:null,'select-trick':null
 },
 // Add {id:'unique-id', title:'Track title', artist:'Artist', src:'tracks/name.mp3'}.
 playlist:[]
};
if(typeof module==='object'&&module.exports)module.exports=root.SundanceAudioManifest;
})(typeof globalThis==='object'?globalThis:this);
