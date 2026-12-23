/* SUNDANCE MASTER AUDIO CATALOGUE. This is the only place sounds are chosen.
   Readable copy: CATALOGUE.md (rebuild with: node scripts/audio-catalogue.cjs). How to add a song: README.md.
   Nothing is assigned yet. Every slot and row stays silent until it is given an approved file. */
(function(root){
'use strict';
root.SundanceAudioManifest={
 version:2,
 /* 1. FILES. One entry per audio file, keyed by a permanent ID that never changes.
    'my-song':{file:'tracks/my-song.m4a',title:'',artist:'',category:'music',volume:1,loop:true,
      start:0,end:0,fadeIn:600,fadeOut:600,available:true,approved:false,notes:''}                */
 assets:{},
 /* 2. BACKGROUND MUSIC BY PLACE. null, an asset ID, or a list of IDs (they take turns). */
 scenes:{
  title:null,village:null,deli:null,cabin:null,lift:null,downhill:null,
  pipeline:null,park:null,lesson:null,'handle-tow':null,'ollie-simon':null,'rj-rescue':null,
  'boot-hill':null,mandan:null,nacho:null,'ski-utah':null,'snow-cannon':null,'trail-lab':null,
  'tamedog-lab':null,shop:null,interior:null,'fire-pit':null,results:null,creekside:null,
  yurt:null,'ski-shop':null,summit:null,'general-store':null,'parking-lot':null,'gin-rummy':null,
  'rob-race':null,snowcat:null,avalanche:null,'carve-painter':null,'carve-runner':null,'powder-pinball':null
 },
 /* 3. SPECIAL MUSIC. A row plays when every "when" matches and it has a file in assets:[].
    priority: general < location < quest < character < minigame < critical < cinematic.
    overIpod:true takes over from the iPod, then:'resume' | 'restart' | 'next' says what the iPod does after. */
 music:[
  {id:'rj-riding',name:'Blake rides with RJ',when:{with:'rj',activity:['lift','run']},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Downhill after RJ is rescued.'},
  {id:'ollie-riding',name:'Blake rides with Ollie',when:{with:'ollie',activity:['lift','run']},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Ollie in tow.'},
  {id:'cam-riding',name:'Blake rides with Cam',when:{with:'cam',activity:['lift','run']},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Cam trip: lift and descent.'},
  {id:'brett-riding',name:'Blake rides with Brett',when:{with:'brett',activity:['lift','run']},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Brett following.'},
  {id:'kelsie-riding',name:'Blake rides with Kelsie',when:{with:'kelsie',activity:['lift','run']},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Kelsie outing.'},
  {id:'talk-rj',name:'Talking with RJ',when:{talking:'rj'},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Matches dialogue that starts with "RJ:". Lines without that prefix do not trigger it.'},
  {id:'talk-ollie',name:'Talking with Ollie',when:{talking:'ollie'},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Matches dialogue that starts with "Ollie:". Lines without that prefix do not trigger it.'},
  {id:'talk-aubin',name:'Talking with Aubin',when:{talking:'aubin'},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Matches dialogue that starts with "Aubin:". Lines without that prefix do not trigger it.'},
  {id:'talk-brett',name:'Talking with Brett',when:{talking:'brett'},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Matches dialogue that starts with "Brett:". Lines without that prefix do not trigger it.'},
  {id:'talk-cam',name:'Talking with Cam',when:{talking:'cam'},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Matches dialogue that starts with "Cam:". Lines without that prefix do not trigger it.'},
  {id:'talk-kelsie',name:'Talking with Kelsie',when:{talking:'kelsie'},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Matches dialogue that starts with "Kelsie:". Lines without that prefix do not trigger it.'},
  {id:'talk-kelly',name:'Talking with Kelly',when:{talking:'kelly'},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Matches dialogue that starts with "Kelly:". Lines without that prefix do not trigger it.'},
  {id:'talk-rob',name:'Talking with Rob',when:{talking:'rob'},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Matches dialogue that starts with "Rob:". Lines without that prefix do not trigger it.'},
  {id:'talk-mom',name:'Talking with Mom',when:{talking:'mom'},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Matches dialogue that starts with "Mom:". Lines without that prefix do not trigger it.'},
  {id:'talk-dani',name:'Talking with Dani',when:{talking:'dani'},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Matches dialogue that starts with "Dani:". Lines without that prefix do not trigger it.'},
  {id:'talk-nadia',name:'Talking with Nadia',when:{talking:'nadia'},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'Matches dialogue that starts with "Nadia:". Lines without that prefix do not trigger it.'},
  {id:'tom-riding',name:'Blake rides with Tom',when:{with:'tom',activity:['lift','run']},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'proposed',approved:false,notes:'No Tom companion found in this build.'},
  {id:'caleb-riding',name:'Blake rides with Caleb',when:{with:'caleb',activity:['lift','run']},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'proposed',approved:false,notes:'No Caleb companion found in this build.'},
  {id:'kacey-riding',name:'Blake rides with Kacey',when:{with:'kacey',activity:['lift','run']},assets:[],priority:'character',overIpod:false,loop:true,then:'resume',status:'proposed',approved:false,notes:'No Kacey companion found in this build.'},
  {id:'quest-brett-challenge',name:'Brett challenge in progress',when:{quest:['brett:active','brett:lesson']},assets:[],priority:'quest',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false},
  {id:'quest-cam-trip',name:'Cam trip in progress',when:{quest:['cam:lift','cam:riding','cam:summit','cam:descending']},assets:[],priority:'quest',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false},
  {id:'parking-lot-theme',name:'Near the parked cars',when:{zone:'parking-lot',activity:'explore'},assets:[],priority:'location',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false},
  {id:'village-fire-pit',name:'Near the village fire pit',when:{zone:'fire-pit',activity:'explore'},assets:[],priority:'location',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false},
  {id:'lift-ride',name:'Any chairlift ride',when:{activity:'lift'},assets:[],priority:'general',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false,notes:'The iPod keeps playing over this.'},
  {id:'snow-run',name:'Any downhill run',when:{activity:'run'},assets:[],priority:'general',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false},
  {id:'run-final-stretch',name:'Last part of a downhill run',when:{phase:'final-stretch'},assets:[],priority:'minigame',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false},
  {id:'rj-rescue-play',name:'RJ rescue minigame underway',when:{scene:'rj-rescue',phase:['play','playing']},assets:[],priority:'minigame',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false},
  {id:'rob-race',name:'Racing Rob',when:{scene:'rob-race',phase:'race'},assets:[],priority:'minigame',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false},
  {id:'boot-hill-chase',name:'Boot Hill chase underway',when:{scene:'boot-hill',phase:['play','playing','chase']},assets:[],priority:'minigame',overIpod:false,loop:true,then:'resume',status:'awaiting-audio',approved:false},
  {id:'patrol-rescue',name:'Patrol rescue after a bad fall',when:{phase:'rescue'},assets:[],priority:'critical',overIpod:false,loop:false,then:'resume',status:'awaiting-audio',approved:false,notes:'Short cue.'},
  {id:'avalanche-escape',name:'Avalanche escape',when:{scene:'avalanche'},assets:[],priority:'critical',overIpod:false,loop:true,then:'resume',status:'prototype-only',approved:false,notes:'Avalanche review prototype exists; production trigger not wired.'}
 ],
 /* 4. LOOPING BACKGROUND SOUND (wind, lift, fire). Up to three at once, under the music. */
 ambience:[
  {id:'amb-mountain-wind',name:'Wind while riding',when:{activity:'run'},assets:[],volume:1,status:'awaiting-audio',approved:false},
  {id:'amb-lift',name:'Chairlift hum',when:{activity:'lift'},assets:[],volume:1,status:'awaiting-audio',approved:false},
  {id:'amb-summit',name:'Summit wind',when:{area:['raySummit','redsSummit'],activity:'explore'},assets:[],volume:1,status:'awaiting-audio',approved:false},
  {id:'amb-fire',name:'Fire crackle by the lodge',when:{area:'bearclawDeck'},assets:[],volume:1,status:'awaiting-audio',approved:false},
  {id:'amb-deli',name:'Deli crowd',when:{area:'deliInterior'},assets:[],volume:1,status:'awaiting-audio',approved:false}
 ],
 /* Optional positional sounds: {id:'amb-campfire',area:'bearclawDeck',x:0,y:0,radius:90,volume:1,assets:['fire']} */
 emitters:[],
 /* 5. SOUND EFFECTS. null, an asset ID, a file path, or a list. */
 effects:{
  'menu-confirm':null,'menu-back':null,'menu-move':null,'quest-new':null,'quest-complete':null,coin:null,pickup:null,
  buy:null,sell:null,door:null,'lift-start':null,'lift-arrive':null,jump:null,land:null,
  crash:null,balance:null,'run-complete':null,rescue:null,shovel:null,snowball:null,'game-success':null,
  'game-fail':null,fire:null,confetti:null,'lesson-success':null,'ipod-found':null,'pace-pizza':null,'pace-fries':null,
  cannon:null,record:null,score:null,button:null,'game-start':null,'game-round':null,'game-correct':null,
  'game-wrong':null,'game-timeout':null,'snow-hit':null,'gate-pass':null,'trick-select':null,'trick-learned':null,brake:null,
  slide:null,'item-found':null,'health-heal':null,'health-loss':null,'ski-swoosh':null,'ski-slide':null,'snowboard-carve':null,
  'lift-hum':null,wind:null,'fire-crackle':null,'cliff-scream':null,'door-open':null,crowd:null,shop:null,
  'select-trick':null,equip:null,'step-in-click':null,'bag-open':null,'map-open':null,save:null,'run-start':null,
  recover:null,'lift-midway':null
 },
 voiceEffects:['cliff-scream'],
 duckingEffects:['quest-new','quest-complete','run-complete','record','ipod-found','lesson-success'],
 /* 6. IPOD SONGS. {id:'unique-id',asset:'my-song',playlists:['Chill']} or {id,title,artist,src:'tracks/x.mp3'} */
 playlist:[],
 /* Optional playlist names configured only after approval; no named playlists preselected. */
 playlists:[]
};
if(typeof module==='object'&&module.exports)module.exports=root.SundanceAudioManifest;
})(typeof globalThis==='object'?globalThis:this);
