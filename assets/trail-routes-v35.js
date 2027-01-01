/* Sundance's printed 2017–18 map: photo game_sprites/trail_map_board/sundance-winter-trail-map-2017-18.jpg.
   Traced named paths from Midway to Lower Village. Bends approximate the map's artwork; feature positions are gameplay design, not literal terrain survey. */
const SUNDANCE_TRAIL_ROUTES_V35=(()=>{
 const upper=[[722,343],[784,339],[811,367],[793,406],[748,475],[707,548],[670,597]];
 const stampede=[[670,597],[590,629],[525,658],[490,683],[465,720],[445,752],[446,780],[443,813]];
 const aisle=[[670,597],[631,673],[595,720],[548,768],[497,787],[465,802],[443,813]];
 const lower=[[443,813],[431,845],[409,891],[382,934],[340,979],[286,1016]];
 const rays=[[286,1016],[241,1051],[186,1093],[124,1134],[72,1179],[63,1198]];
 function trace(points,length){
  const ds=[0];for(let i=1;i<points.length;i++)ds.push(ds.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  // preserve direction changes in a camera-following coordinate space; keep entry/exit aligned.
  let center=points.map(([x],i)=>{let f=ds[i]/ds.at(-1),baseline=points[0][0]+f*(points.at(-1)[0]-points[0][0]);return {y:Math.round(f*length),x:Math.round(80+Math.max(-24,Math.min(24,(x-baseline)*.3)))}});
  return center;
 }
 // Each run's shape as traced from the printed 2017–18 map (top of run first). Used only to draw the turns.
 const MAP_SHAPES={"upper-outlaw-continue":[[396,875],[397,884],[405,890],[413,886],[422,878],[433,876],[445,876]],"midway-east-arrival":[[472,873],[465,872],[455,875],[445,876]],"expedition":[[748,726],[748,743],[749,761]],"pipeline-approach":[[270,640],[262,665],[250,690],[255,720],[266,745]],"ridge-wonderboy":[[300,491],[286,498],[271,507]],"navajo-cat-track":[[500,757],[487,757],[472,761],[450,762],[417,761],[390,766],[365,772],[347,779],[340,786]],"navajo-green-arrival":[[500,757],[487,757],[472,761],[450,762],[417,761],[390,766],[365,772],[347,779],[340,786]],"navajo-blue":[[497,765],[480,766],[457,766]],"navajo-blue-west":[[457,766],[440,769],[425,771],[405,775],[382,780]],"navajo-blue-jakes":[[382,780],[362,782],[340,786]],"montoya":[[382,780],[400,797],[418,808],[429,816]],"montoya-lower":[[429,816],[442,830],[455,845]],"montoya-final":[[455,845],[465,860],[472,872]],"cotton-mouth":[[457,766],[446,785],[436,805],[429,816]],"flatnose-from-cotton":[[429,816],[420,835],[412,848],[402,862],[396,875]],"flatnose":[[396,875],[393,883],[383,900],[360,917],[340,925],[320,932],[310,940]],"beyond-edge":[[500,758],[485,790],[475,815],[468,840],[472,872]],"wedding-ring":[[502,759],[509,776],[515,790],[521,805],[529,800]],"top-gun":[[510,752],[530,754],[533,775],[529,800],[523,825]],"top-gun-lower":[[523,825],[515,848],[505,862],[490,870],[472,873]],"outlaw-upper":[[340,786],[340,795],[341,802],[350,811],[367,816],[390,819],[412,822],[414,829],[402,834],[382,835],[365,841],[359,850],[365,859],[380,866]],"outlaw-upper-jakes":[[340,786],[340,795],[341,802],[350,811],[367,816],[390,819],[412,822],[414,829],[402,834],[382,835],[365,841],[359,850],[365,859],[380,866],[396,875]],"outlaw-trail":[[396,875],[397,885],[405,895],[411,910],[420,920],[435,923],[450,926],[455,935]],"outlaw-shared":[[396,875],[397,885],[405,895],[411,910],[420,920],[435,923],[450,926],[455,935]],"stampede-upper":[[445,876],[465,873],[478,880],[486,890],[480,902],[465,918],[450,940],[437,960],[422,990]],"stampede-merge":[[455,935],[445,950],[437,960],[422,990]],"stampede-from-summit":[[472,872],[482,882],[485,892],[477,902],[462,922],[450,940],[437,960],[422,990]],"stampede-after-roundup":[[476,902],[465,918],[450,940],[437,960],[422,990]],"stampede-main":[[422,990],[400,1000],[373,1010],[353,1020],[340,1030],[327,1047],[321,1058],[318,1087]],"center-aisle":[[422,990],[410,1010],[393,1037],[377,1057],[357,1070],[333,1078],[318,1087]],"stampede-low-link":[[321,1058],[320,1074],[318,1087]],"lower-stampede":[[318,1087],[310,1113],[297,1137],[280,1150],[263,1167],[248,1178]],"rays-run":[[248,1178],[227,1190],[200,1208],[177,1220],[160,1237],[152,1250]],"maverick-upper":[[340,790],[332,815],[322,840],[314,860],[306,880]],"maverick-middle":[[306,880],[300,900],[294,920],[287,937],[272,970]],"maverick-village":[[272,970],[280,983],[292,1000],[303,1018],[313,1040],[321,1058]],"maverick-jakes":[[272,970],[263,990],[257,1017],[250,1040],[243,1047],[232,1047]],"rollers-approach":[[306,880],[300,897],[301,920],[305,937]],"rollers":[[305,937],[310,960],[318,980],[322,1000],[322,1030],[321,1058]],"lone-pine":[[337,785],[312,780],[282,775],[257,774],[251,767],[254,764],[266,754]],"sunnyside":[[251,767],[232,772],[215,780],[211,792],[222,802],[237,812],[257,825],[275,836],[290,852],[297,870],[300,887],[300,902]],"sunnyside-reds":[[172,277],[150,262],[147,254],[151,227],[147,217],[155,205],[175,196],[200,194],[225,200],[250,204],[262,202],[270,195],[287,191],[300,186]],"diamondback":[[72,174],[57,185],[44,202],[37,225],[39,237],[47,247],[54,260],[68,280],[82,302],[100,315],[120,324],[140,321],[160,315],[177,305],[180,290],[180,277]],"long-hollow":[[545,727],[520,740],[490,748],[442,752],[379,752],[320,751],[266,752]],"bear-claw-upper":[[616,328],[645,333],[676,344]],"bear-claw-top":[[676,344],[695,355],[704,372],[700,390],[689,415],[678,430],[669,436]],"bear-claw-shared":[[669,436],[660,444],[651,452]],"bear-claw-middle":[[635,480],[630,490],[625,501]],"bear-claw-before-split":[[625,501],[614,525],[609,542]],"bear-claw-outer":[[609,542],[625,560],[635,580]],"bear-claw-outer-lower":[[635,580],[636,600],[628,615],[612,635],[598,650],[586,659]],"bear-claw-inner":[[609,542],[600,560],[592,582]],"bear-claw-inner-lower":[[592,582],[590,605],[589,635],[586,659]],"bear-claw-rejoin":[[586,659],[575,675],[564,689]],"bear-claw-lower":[[564,689],[552,700],[538,715],[525,728]],"last-chance":[[586,659],[610,650],[640,640],[671,628]],"amys-ridge":[[616,328],[609,347],[606,362],[601,380]],"amys-ridge-middle":[[601,380],[595,398],[588,413],[577,431]],"amys-ridge-lower":[[577,431],[567,445],[555,455],[537,470],[522,480]],"no-excuse":[[601,379],[610,394],[627,418],[651,452]],"wild-flower":[[616,330],[630,370],[645,397],[660,422],[669,436]],"headwall-upper":[[676,343],[702,342],[737,345],[765,350],[773,359],[767,370],[745,390],[716,420]],"headwall-lower":[[716,420],[700,431],[685,437]],"holmans-hollow":[[685,437],[690,465],[697,495],[704,524]],"freddies":[[716,420],[718,440],[722,468],[726,497]],"snow-stake":[[651,452],[660,475],[670,500],[687,544]],"roundup-east-upper":[[726,497],[715,510],[704,524]],"roundup-east-middle":[[704,524],[694,535],[687,544]],"roundup-east-lower":[[687,544],[672,560],[670,585],[671,607]],"roundup-east":[[635,580],[650,592],[671,607]],"roundup-east-return":[[671,607],[674,630],[683,660],[692,677],[710,703]],"roundup-upper":[[710,703],[727,715],[747,725],[770,739],[762,747],[742,770],[735,792]],"roundup-merge":[[735,792],[720,820],[700,845],[677,860],[647,870],[615,872],[580,880],[550,886],[515,884],[495,891],[476,902]],"mandan":[[594,721],[600,729],[607,734],[625,734],[647,736],[670,732],[687,725],[702,717]],"boot-hill":[[702,717],[715,735],[727,752],[742,770]],"marmot-gulch":[[607,734],[601,748],[595,765],[585,785],[572,805],[552,820],[532,835],[508,851]],"cassidys-middle":[[537,489],[560,486],[583,485]],"cassidys-lower":[[583,485],[600,485],[616,486],[625,501]],"hawkeye":[[537,489],[550,497],[570,524],[585,550],[595,572]],"quickdraw":[[577,431],[579,450],[578,470],[583,485]],"quickdraw-lower":[[583,485],[582,502],[595,522],[609,542]],"juniors":[[502,507],[520,525],[530,550],[537,575],[545,600],[556,634],[562,643],[572,653],[586,659]],"badlands":[[474,647],[490,652],[510,662],[522,678],[532,694],[538,711]],"flathead-ridge-access":[[489,503],[480,507],[462,514],[437,521],[418,532],[408,541],[407,551]],"redfinger":[[407,551],[395,567],[385,577]],"redfinger-lower":[[385,577],[365,605],[340,642],[320,675],[295,705],[268,736],[262,745]],"drop-out":[[385,577],[384,600],[380,630],[375,660],[370,685],[360,725]],"grizzly-bowl":[[489,507],[488,530],[476,560],[463,585]],"grizzly-bowl-after-junction":[[463,585],[450,612],[432,637],[412,667],[390,695],[360,725]],"grizzly-bowl-lower":[[360,725],[340,737],[319,751]],"grizzly-ridge-upper":[[496,507],[495,542],[490,590],[486,607]],"grizzly-ridge-mid":[[486,607],[480,625],[474,647]],"grizzly-ridge-access":[[407,551],[410,562],[425,580],[450,595],[486,607]],"grizzly-ridge-lower":[[474,647],[450,675],[432,695],[412,715],[395,735],[379,752]],"tombstone":[[474,647],[465,662],[457,695],[450,725],[442,752]],"summit-bishop-access":[[616,328],[590,327],[555,320],[520,324]],"bishop-bowl":[[590,327],[580,350],[567,377],[550,405],[530,425],[507,445],[482,463]],"ridge-shaunas":[[520,324],[495,332],[477,345],[453,364]],"ridge-secret":[[453,364],[435,377],[413,392]],"ridge-fareast":[[413,392],[390,408],[369,422]],"ridge-sting":[[369,422],[352,442],[334,462]],"ridge-jango":[[334,462],[318,477],[300,491]],"shaunas":[[453,364],[457,387],[465,425],[474,445],[482,463]],"shaunas-secret":[[413,392],[425,420],[440,442],[462,460],[482,463]],"jamies":[[369,422],[377,455],[385,485],[397,505],[410,517]],"sting":[[334,462],[337,485],[347,510],[360,535],[369,551]],"jango":[[300,491],[304,520],[310,550],[317,575],[325,594]],"wonderboy":[[271,507],[274,535],[280,562],[287,592],[299,614]],"vertigo":[[271,507],[254,516],[245,530],[241,555],[244,580],[250,600],[259,622],[268,637]]};
 // Visual bends from the printed trace: rotated so the segment runs down the screen, keeping its real left and right turns.
 // Rendering only. Collision, hazards and coins stay in the straight-lane coordinates above.
 function bendOf(points,length){
  const a=points[0],b=points.at(-1),chord=Math.hypot(b[0]-a[0],b[1]-a[1]);if(points.length<3||chord<1)return null;
  const ux=(b[0]-a[0])/chord,uy=(b[1]-a[1])/chord,ds=[0];for(let i=1;i<points.length;i++)ds.push(ds.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  const total=ds.at(-1),side=points.map(([x,y])=>uy*(x-a[0])-ux*(y-a[1])),n=Math.max(4,Math.round(length/10));
  let line=Array.from({length:n+1},(_,k)=>{const d=total*k/n;let i=1;while(i<ds.length-1&&ds[i]<d)i++;return side[i-1]+(side[i]-side[i-1])*(d-ds[i-1])/Math.max(1e-6,ds[i]-ds[i-1])});
  for(let pass=0;pass<2;pass++)line=line.map((v,k)=>k===0||k===n?0:(line[k-1]+2*v+line[k+1])/4);
  const step=length/n,scale=length/total,ahead=Math.max(1,Math.round(80/step));
  // Bold, but the trail within one screen ahead never swings more than 55px, so it stays in view.
  const swing=Math.max(...line.map((v,k)=>Math.max(...line.slice(k,k+ahead+1).map(w=>Math.abs(w-v)*scale))),1e-6),gain=scale*Math.min(2.6,50/swing);
  return line.map((v,k)=>({y:Math.round(k*step),x:Math.round(v*gain*10)/10}));
 }
 // Clear collision envelopes (obstacle radius + rider radius) from approach through landing.
 // Bumps need room too; a normal jump lands at +12, Snow Stake lands at +38.
 function clearOfFeature(f,y,r=7,difficulty='green'){
  const extra=({green:0,blue:1,black:2,'double-black':3}[difficulty]||0),pad=r+3,approach=(f.art==='snow-stump'?34:f.kind==='cliff'?34:f.kind==='jump'?30:20)+extra,
   recovery=(f.art==='snow-stump'?64:f.kind==='cliff'?48:f.kind==='jump'?42:30)+extra;
  return y+pad<f.y-approach||y-pad>f.y+recovery;
 }
 function seg(id,name,length,points,features,hazards,coins,extra={}){
  return{id,name,difficulty:'green',length,centerline:trace(points,length),bend:bendOf(MAP_SHAPES[id]||points,length),
   features:features.map(([y,kind,offset,width])=>({y,kind,offset,width:Math.min(width,kind==='bump'?9:kind==='cliff'?12:11)})),
   hazards:hazards.map(([y,x,kind,r],i)=>({id:id+'-hazard-'+i,y,x,kind,r})),
   coins:coins.map(([y,x],i)=>({id:id+'-coin-'+i,y,x})),...extra};
 }
 const route={id:'stampede',name:'Stampede',difficulty:'green',startSegment:'stampede-upper',goal:360,coinCap:3,speedScale:1.16,segments:[
  seg('stampede-upper','Stampede',420,upper,[[150,'jump',0,32],[340,'bump',-10,29]],[[235,66,'tree',7],[270,105,'rock',6]],[[85,87]],{fork:{at:408,options:[{label:'Stampede',difficulty:'green',direction:'left',target:'stampede-main'},{label:'Center Aisle',difficulty:'green',direction:'right',target:'center-aisle'}],defaultTarget:'stampede-main'}}),
  seg('stampede-main','Stampede',390,stampede,[[125,'jump',10,28],[300,'bump',0,34]],[[70,45,'tree',7],[218,103,'rock',6]],[[205,48]],{next:'lower-stampede'}),
  seg('center-aisle','Center Aisle',430,aisle,[[135,'jump',-9,28],[315,'bump',8,30]],[[60,45,'tree',7],[225,104,'rock',6]],[[215,52]],{next:'lower-stampede'}),
  seg('lower-stampede','Lower Stampede',270,lower,[[150,'bump',5,30]],[[72,105,'tree',7]],[[205,111]],{next:'rays-run'}),
  seg('rays-run','Ray’s Run',240,rays,[[130,'jump',-6,30]],[[65,54,'rock',6]],[])
 ]};
 // Lower connector from Midway swings west through trees and joins Stampede before Center Aisle.
 // Half the length of the Jake's-to-Midway part above it, as printed. Trees keep clear of the gates and the jump.
 const outlaw=seg('outlaw-trail','Outlaw Trail',390,[[722,343],[672,346],[629,367],[607,408],[630,449],[685,461],[748,475]],[[255,'jump',6,28]],[[22,50,'tree',7],[124,44,'tree',8],[148,88,'tree',7],[356,50,'tree',7]],[[225,64]],{wooded:true,
  gates:[{id:'saloon',art:'outlaw-saloon',y:87,offset:0},{id:'wheel',art:'outlaw-wheel',y:196,offset:-8},{id:'sheriff',art:'outlaw-sheriff',y:317,offset:8}],
  scenery:[{art:'outlaw-grave-tall',y:222,offset:-51},{art:'outlaw-grave-small',y:236,offset:-58},{art:'outlaw-grave-small',y:345,offset:51}],
  fork:{at:378,options:[{label:'Stampede',difficulty:'green',direction:'straight',target:'stampede-merge'}],defaultTarget:'stampede-merge',confirm:true}});
 // Two trick spots here and one on Outlaw keep the run at seven for its 325-point goal.
 const merge=seg('stampede-merge','Stampede',235,[[748,475],[707,548],[670,597]],[[70,'jump',10,28],[155,'bump',-10,29]],[[80,105,'rock',6]],[],{fork:{at:223,options:[{label:'Stampede',difficulty:'green',direction:'left',target:'stampede-main'},{label:'Center Aisle',difficulty:'green',direction:'right',target:'center-aisle'}],defaultTarget:'stampede-main'}});
 const outlawRoute={id:'outlaw-trail',name:'Outlaw Trail',difficulty:'green',startSegment:'outlaw-trail',goal:375,coinCap:3,speedScale:1.18,segments:[outlaw,merge,...route.segments.slice(1)]};
 // 2017–18 printed map, central mountain crop [760,1510,1700,2120]:
 // green Navajo crosses west from Ray's Summit to Jake's upper lift;
 // upper Outlaw winds south to the lower Outlaw connector near Midway.
 // Geometry follows the printed trace; obstacle placement is game design.
 const navajo=seg('navajo-cat-track','Navajo Cat Track',350,
  [[784,232],[741,232],[679,246],[615,240],[548,240],[492,247],[447,270],[415,292]],
  [[110,'bump',5,35]],[[78,39,'tree',6],[278,112,'rock',5]],[[200,97]],
  {trailHalfWidth:56,flatPatches:[{from:180,to:236,factor:.85}],fork:{at:338,options:[{label:'Outlaw Trail',difficulty:'green',direction:'straight',target:'outlaw-upper'}],defaultTarget:'outlaw-upper',confirm:true}});
 const outlawUpper=seg('outlaw-upper','Outlaw Trail',450,
  [[415,292],[421,319],[442,343],[486,359],[554,365],[579,375],[586,388],[554,402],[480,412],[458,430],[468,449],[510,476],[542,496],[571,528]],
  [[220,'bump',0,31]],[[88,42,'tree',7],[340,118,'tree',7]],[],
  {next:'outlaw-trail'});
 const navajoRoute={id:'navajo-cat-track',name:'Navajo Cat Track',difficulty:'green',startSegment:'navajo-cat-track',goal:475,coinCap:3,speedScale:1.95,segments:[navajo,outlawUpper,...outlawRoute.segments]};
 // Approved expansion graph derived from 2017–18 map traces in the morning review.
 // Obstacle placement and unresolved short approach details are deliberate game approximations, not terrain surveys.
 const specs = {"diamondback":{"id":"diamondback","name":"DiamondBack","difficulty":"blue","points":[[352,95],[307,140],[285,163],[265,209],[269,237],[302,263],[320,292],[338,333],[367,364],[420,407],[471,439],[523,430],[570,409],[585,380],[586,337]],"length":890,"mark":"diamondback","terrain":"wooded curve","destination":{"area":"redsBase","x":352,"y":136}},"long-hollow":{"id":"long-hollow","name":"Long Hollow","difficulty":"blue","points":[[757,113],[700,126],[615,144],[558,149],[415,146],[283,145],[194,150],[163,154]],"length":560,"mark":"long-hollow","terrain":"flat traverse","destination":{"area":"flatheadLower","x":352,"y":72}},"lone-pine":{"id":"lone-pine","name":"Lone Pine","difficulty":"blue","points":[[325,222],[282,223],[235,213],[170,194],[142,188],[132,177],[145,165],[163,154]],"length":360,"mark":"lone-pine","terrain":"wooded flat traverse","destination":{"area":"flatheadLower","x":352,"y":152}},"sunnyside":{"id":"sunnyside","name":"Sunnyside Cat Track","difficulty":"green","points":[[52,207],[46,225],[59,245],[85,271],[111,294],[152,322],[190,343],[213,368],[224,407],[234,445],[239,486]],"length":520,"mark":"sunnyside-cat-track","terrain":"flat traverse","next":"maverick-middle"},"maverick-upper":{"id":"maverick-upper","name":"Maverick","difficulty":"blue","points":[[500,71],[487,113],[473,162],[453,216],[430,275],[412,334]],"length":360,"mark":"maverick","terrain":"open park","fork":{"at":348,"options":[{"label":"Maverick","difficulty":"blue","direction":"left","target":"maverick-middle"},{"label":"Rollers","difficulty":"blue","direction":"right","target":"rollers-approach"}],"defaultTarget":"maverick-middle"}},"maverick-middle":{"id":"maverick-middle","name":"Maverick","difficulty":"blue","points":[[412,334],[396,375],[381,418],[364,459],[350,486]],"length":300,"mark":"maverick","terrain":"open park","fork":{"at":288,"options":[{"label":"Jake’s Lift","difficulty":"blue","direction":"left","target":"maverick-jakes"},{"label":"Lower Village","difficulty":"blue","direction":"right","target":"maverick-village"}],"defaultTarget":"maverick-jakes"}},"maverick-jakes":{"id":"maverick-jakes","name":"Maverick","difficulty":"blue","points":[[350,486],[335,525],[321,564],[309,600],[297,635],[288,649],[271,655],[250,655]],"length":240,"mark":"maverick","terrain":"slow","destination":{"area":"jakesLower","x":300,"y":410}},"maverick-village":{"id":"maverick-village","name":"Maverick","difficulty":"blue","points":[[350,486],[364,512],[390,551],[413,591],[434,634],[460,680]],"length":260,"mark":"maverick","terrain":"gentle angled descent toward Lower Stampede","next":"lower-stampede"},"rollers-approach":{"id":"rollers-approach","name":"Rollers","difficulty":"blue","points":[[412,334],[413,364],[418,395],[427,431]],"length":180,"mark":"rollers","terrain":"park","next":"rollers"},"rollers":{"id":"rollers","name":"Rollers","difficulty":"blue","points":[[427,431],[440,463],[453,492],[460,526],[464,563],[464,617],[460,680]],"length":310,"mark":"rollers","terrain":"park","next":"lower-stampede"},"flatnose":{"id":"flatnose","name":"Flatnose","difficulty":"blue","points":[[626,273],[607,309],[588,339],[572,354],[531,371],[481,397],[449,411],[427,431]],"length":380,"mark":"flatnose","terrain":"wooded flat traverse","next":"rollers"},"navajo-green-arrival":{"id":"navajo-green-arrival","name":"Navajo Cat Track","difficulty":"green","points":[[784,232],[741,232],[679,246],[615,240],[548,240],[492,247],[447,270],[415,292]],"length":380,"mark":"navajo-cat-track","terrain":"flat traverse","destination":{"area":"jakesUpper","x":352,"y":72}},"navajo-blue":{"id":"navajo-blue","name":"Navajo Cat Track","difficulty":"blue","points":[[784,239],[741,244],[699,251],[649,258],[609,246],[560,245]],"length":300,"mark":"navajo-blue","terrain":"flat traverse","fork":{"at":288,"options":[{"label":"Navajo Cat Track","difficulty":"blue","direction":"left","target":"navajo-blue-jakes"},{"label":"Montoya","difficulty":"blue","direction":"right","target":"montoya"},{"label":"Cotton Mouth","difficulty":"black","direction":"straight","target":"cotton-mouth"}],"defaultTarget":"navajo-blue-jakes"}},"navajo-blue-jakes":{"id":"navajo-blue-jakes","name":"Navajo Cat Track","difficulty":"blue","points":[[560,245],[512,251],[460,273],[415,292]],"length":220,"mark":"navajo-blue","terrain":"flat traverse","destination":{"area":"jakesUpper","x":352,"y":152}},"montoya":{"id":"montoya","name":"Montoya","difficulty":"blue","points":[[560,245],[590,282],[613,315],[648,349],[687,365]],"length":340,"mark":"montoya","terrain":"wooded flat traverse","destination":{"area":"midway","x":224,"y":77}},"outlaw-upper-jakes":{"id":"outlaw-upper-jakes","name":"Outlaw Trail","difficulty":"green","points":[[415,292],[421,319],[442,343],[486,359],[554,365],[579,375],[586,388],[554,402],[480,412],[458,430],[468,449],[510,476],[542,496],[571,528]],"length":390,"mark":"outlaw-trail","terrain":"wooded","fork":{"at":378,"options":[{"label":"Outlaw Trail","difficulty":"green","direction":"right","target":"upper-outlaw-continue"},{"label":"Flatnose","difficulty":"blue","direction":"left","target":"flatnose"}],"defaultTarget":"upper-outlaw-continue"}},"upper-outlaw-continue":{"id":"upper-outlaw-continue","name":"Outlaw Trail","difficulty":"green","points":[[626,273],[645,299],[655,335],[665,365],[702,375],[742,386],[757,401]],"length":220,"mark":"outlaw-trail","terrain":"wooded","destination":{"area":"midway","x":64,"y":82}},"bear-claw-upper":{"id":"bear-claw-upper","name":"Bear Claw","difficulty":"blue","points":[[365,100],[497,133],[544,150],[558,186],[554,237],[528,290],[480,342]],"length":420,"mark":"bear-claw","terrain":"open curving groomer; sparse scenic edges; higher-end intermediate","next":"bear-claw-shared"},"wild-flower":{"id":"wild-flower","name":"Wild Flower","difficulty":"blue","points":[[365,100],[349,144],[381,182],[413,226],[449,274],[480,342]],"length":345,"mark":"wild-flower","terrain":"shorter blue diagonal; aspen edge and open primary lane","next":"bear-claw-shared"},"bear-claw-shared":{"id":"bear-claw-shared","name":"Bear Claw","difficulty":"blue","points":[[480,342],[442,377],[415,415],[385,486],[365,535],[347,578]],"length":350,"mark":"bear-claw","terrain":"slow zone","physicalFork":{"at":337,"left":"bear-claw-inner","right":"bear-claw-outer"}},"bear-claw-inner":{"id":"bear-claw-inner","name":"Bear Claw","difficulty":"blue","points":[[347,578],[329,612],[316,645],[307,684],[303,738],[295,836]],"length":310,"mark":"bear-claw","terrain":"","next":"bear-claw-lower"},"bear-claw-outer":{"id":"bear-claw-outer","name":"Bear Claw","difficulty":"blue","points":[[347,578],[375,620],[404,661],[407,702],[375,758],[335,801],[295,836]],"length":375,"mark":"bear-claw","terrain":"","next":"bear-claw-lower"},"bear-claw-lower":{"id":"bear-claw-lower","name":"Bear Claw","difficulty":"blue","points":[[295,836],[275,869],[247,905],[210,932],[190,951],[176,963]],"length":285,"mark":"bear-claw","terrain":"slow zone","destination":{"area":"redsBase","x":312,"y":40}},"amys-ridge":{"id":"amys-ridge","name":"Amy’s Ridge","difficulty":"blue","points":[[945,94],[888,148],[836,212],[774,309],[704,435]],"length":540,"mark":"amys-ridge","terrain":"wooded ridge","destination":{"area":"flatheadUpper","x":352,"y":72}},"juniors":{"id":"juniors","name":"Junior’s","difficulty":"black","points":[[704,435],[741,540],[757,669],[780,805],[788,969]],"length":510,"mark":"juniors","terrain":"steep tree edge","next":"juniors-exit"},"summit-bishop-access":{"id":"summit-bishop-access","name":"Bishop’s approach","difficulty":"black","points":[[945,94],[918,92],[884,94]],"length":135,"mark":"","terrain":"","fork":{"at":123,"options":[{"label":"Bishop’s Bowl","difficulty":"black","direction":"straight","target":"bishop-bowl"},{"label":"Far East ridge","difficulty":"black","direction":"left","target":"ridge-shaunas"}],"defaultTarget":"bishop-bowl"}},"bishop-bowl":{"id":"bishop-bowl","name":"Bishop’s Bowl","difficulty":"black","points":[[884,94],[860,167],[815,269],[749,320],[645,395]],"length":515,"mark":"bishops-bowl","terrain":"open steep bowl","next":"pipeline-upper"},"ridge-shaunas":{"id":"ridge-shaunas","name":"Far East ridge access","difficulty":"black","points":[[884,94],[790,89],[730,90],[661,121],[580,175]],"length":340,"mark":"","terrain":"","fork":{"at":328,"options":[{"label":"Shauna’s","difficulty":"black","direction":"right","target":"shaunas"},{"label":"Far East ridge","difficulty":"black","direction":"left","target":"ridge-secret"}],"defaultTarget":"shaunas"}},"ridge-secret":{"id":"ridge-secret","name":"Far East ridge access","difficulty":"black","points":[[580,175],[532,213],[491,238]],"length":170,"mark":"","terrain":"","fork":{"at":158,"options":[{"label":"Shauna’s Secret","difficulty":"black","direction":"right","target":"shaunas-secret"},{"label":"Far East ridge","difficulty":"black","direction":"left","target":"ridge-fareast"}],"defaultTarget":"shaunas-secret"}},"ridge-fareast":{"id":"ridge-fareast","name":"Far East ridge access","difficulty":"black","points":[[491,238],[439,273],[394,306]],"length":155,"mark":"","terrain":"","fork":{"at":143,"options":[{"label":"Jamie’s","difficulty":"black","direction":"right","target":"jamies"},{"label":"Far East ridge","difficulty":"black","direction":"left","target":"ridge-sting"}],"defaultTarget":"jamies"}},"ridge-sting":{"id":"ridge-sting","name":"Far East ridge access","difficulty":"black","points":[[394,306],[355,349],[313,391]],"length":145,"mark":"","terrain":"","fork":{"at":133,"options":[{"label":"The Sting","difficulty":"black","direction":"right","target":"sting"},{"label":"Far East ridge","difficulty":"black","direction":"left","target":"ridge-jango"}],"defaultTarget":"sting"}},"ridge-jango":{"id":"ridge-jango","name":"Far East ridge access","difficulty":"black","points":[[313,391],[277,429],[239,459]],"length":145,"mark":"","terrain":"","fork":{"at":133,"options":[{"label":"Jango","difficulty":"black","direction":"right","target":"jango"},{"label":"Far East ridge","difficulty":"black","direction":"left","target":"ridge-wonderboy"}],"defaultTarget":"jango"}},"ridge-wonderboy":{"id":"ridge-wonderboy","name":"Far East ridge access","difficulty":"black","points":[[239,459],[209,477],[176,493]],"length":120,"mark":"","terrain":"","fork":{"at":108,"options":[{"label":"Wonderboy","difficulty":"double-black","direction":"right","target":"wonderboy"},{"label":"Vertigo","difficulty":"double-black","direction":"left","target":"vertigo"}],"defaultTarget":"wonderboy"}},"shaunas":{"id":"shaunas","name":"Shauna’s","difficulty":"black","points":[[580,175],[583,239],[610,326],[645,395]],"length":255,"mark":"shaunas","terrain":"steep wooded rock","next":"pipeline-upper"},"shaunas-secret":{"id":"shaunas-secret","name":"Shauna’s Secret","difficulty":"black","points":[[491,238],[517,314],[576,374],[645,395]],"length":255,"mark":"shaunas-secret","terrain":"steep wooded rock","next":"pipeline-upper"},"jamies":{"id":"jamies","name":"Jamie’s","difficulty":"black","points":[[394,306],[416,389],[439,468],[485,516]],"length":255,"mark":"jamies","terrain":"steep wooded rock","next":"pipeline-jamies-merge"},"sting":{"id":"sting","name":"The Sting","difficulty":"black","points":[[313,391],[340,473],[367,548],[393,591]],"length":255,"mark":"the-sting","terrain":"steep wooded rock","next":"pipeline-sting-merge"},"jango":{"id":"jango","name":"Jango","difficulty":"black","points":[[239,459],[251,555],[272,641],[296,690]],"length":255,"mark":"jango","terrain":"steep wooded rock","next":"pipeline-jango-merge"},"wonderboy":{"id":"wonderboy","name":"Wonderboy","difficulty":"double-black","points":[[176,493],[173,582],[204,673],[237,730]],"length":255,"mark":"wonderboy","terrain":"steep wooded rock","next":"pipeline-wonderboy-merge"},"vertigo":{"id":"vertigo","name":"Vertigo","difficulty":"double-black","points":[[176,493],[124,540],[110,604],[123,690],[169,783]],"length":460,"mark":"vertigo","terrain":"steep wooded rock","next":"pipeline-vertigo-merge"},"pipeline-upper":{"id":"pipeline-upper","name":"Pipeline","difficulty":"black","points":[[645,395],[598,436],[539,472],[485,516]],"length":197,"mark":"pipeline","terrain":"natural halfpipe","halfpipe":true,"next":"pipeline-jamies-merge"},"pipeline-jamies-merge":{"id":"pipeline-jamies-merge","name":"Pipeline","difficulty":"black","points":[[485,516],[437,557],[393,591]],"length":160,"mark":"pipeline","terrain":"natural halfpipe","halfpipe":true,"next":"pipeline-sting-merge"},"pipeline-sting-merge":{"id":"pipeline-sting-merge","name":"Pipeline","difficulty":"black","points":[[393,591],[345,638],[296,690]],"length":160,"mark":"pipeline","terrain":"natural halfpipe","halfpipe":true,"next":"pipeline-jango-merge"},"pipeline-jango-merge":{"id":"pipeline-jango-merge","name":"Pipeline","difficulty":"black","points":[[296,690],[264,713],[237,730]],"length":160,"mark":"pipeline","terrain":"natural halfpipe","halfpipe":true,"next":"pipeline-wonderboy-merge"},"pipeline-wonderboy-merge":{"id":"pipeline-wonderboy-merge","name":"Pipeline","difficulty":"black","points":[[237,730],[207,753],[169,783]],"length":160,"mark":"pipeline","terrain":"natural halfpipe","halfpipe":true,"next":"pipeline-vertigo-merge"},"pipeline-vertigo-merge":{"id":"pipeline-vertigo-merge","name":"Pipeline","difficulty":"black","points":[[169,783],[119,830],[100,881],[124,957],[168,1004]],"length":262,"mark":"pipeline","terrain":"natural halfpipe","halfpipe":true,"next":"pipeline-approach"},"pipeline-approach":{"id":"pipeline-approach","name":"Pipeline exit","difficulty":"black","points":[[168,1004],[179,1024],[164,1044]],"length":160,"mark":"pipeline","terrain":"flat exit","halfpipe":false,"destination":{"area":"flatheadLower","x":352,"y":72}},"flathead-connector":{"id":"flathead-connector","name":"Flathead upper access","difficulty":"black","points":[[704,435],[682,454],[659,485]],"length":120,"mark":"","terrain":"","next":"flathead-ridge-access"},"flathead-ridge-access":{"id":"flathead-ridge-access","name":"Bishop’s Cat Track","difficulty":"black","points":[[659,485],[599,520],[529,553],[477,591]],"length":280,"mark":"bishops-cat-track","terrain":"wooded","fork":{"at":268,"options":[{"label":"Redfinger","difficulty":"black","direction":"left","target":"redfinger"},{"label":"Grizzly Ridge","difficulty":"black","direction":"right","target":"grizzly-ridge-access"}],"defaultTarget":"redfinger"}},"redfinger":{"id":"redfinger","name":"Redfinger","difficulty":"black","points":[[477,591],[452,620],[430,650]],"length":150,"mark":"redfinger","terrain":"steep rock","fork":{"at":138,"options":[{"label":"Redfinger","difficulty":"black","direction":"left","target":"redfinger-lower"},{"label":"Drop Out","difficulty":"black","direction":"right","target":"drop-out"}],"defaultTarget":"redfinger-lower"}},"redfinger-lower":{"id":"redfinger-lower","name":"Redfinger","difficulty":"black","points":[[430,650],[379,721],[316,817],[253,903],[200,962],[168,1004]],"length":435,"mark":"redfinger","terrain":"steep wooded rock","next":"pipeline-approach"},"drop-out":{"id":"drop-out","name":"Drop Out","difficulty":"black","points":[[430,650],[420,752],[407,861],[389,940],[372,978]],"length":440,"mark":"drop-out","terrain":"steep bowl","next":"grizzly-bowl-lower"},"grizzly-bowl":{"id":"grizzly-bowl","name":"Grizzly Bowl","difficulty":"black","points":[[659,485],[653,557],[607,663],[555,761],[496,854],[436,928],[372,978]],"length":610,"mark":"grizzly-bowl","terrain":"steep open bowl","next":"grizzly-bowl-lower"},"grizzly-bowl-lower":{"id":"grizzly-bowl-lower","name":"Grizzly Bowl / Drop Out exit","difficulty":"black","points":[[372,978],[330,1003],[282,1036]],"length":150,"mark":"","terrain":"shared exit to Long Hollow","next":"long-hollow-west"},"grizzly-ridge-upper":{"id":"grizzly-ridge-upper","name":"Grizzly Ridge","difficulty":"black","points":[[676,495],[675,600],[665,678],[654,715]],"length":320,"mark":"grizzly-ridge","terrain":"steep wooded","next":"grizzly-ridge-mid"},"grizzly-ridge-access":{"id":"grizzly-ridge-access","name":"Unnamed upper black connector","difficulty":"black","points":[[477,591],[488,623],[555,678],[602,703],[654,715]],"length":185,"mark":"","terrain":"","next":"grizzly-ridge-mid"},"grizzly-ridge-mid":{"id":"grizzly-ridge-mid","name":"Grizzly Ridge","difficulty":"black","points":[[654,715],[642,761],[626,805]],"length":220,"mark":"grizzly-ridge","terrain":"tight ridgeline, variable pitch","fork":{"at":208,"options":[{"label":"Grizzly Ridge","difficulty":"black","direction":"left","target":"grizzly-ridge-lower"},{"label":"Tombstone","difficulty":"black","direction":"straight","target":"tombstone"},{"label":"Badlands","difficulty":"black","direction":"right","target":"badlands"}],"defaultTarget":"grizzly-ridge-lower"}},"grizzly-ridge-lower":{"id":"grizzly-ridge-lower","name":"Grizzly Ridge","difficulty":"black","points":[[626,805],[572,869],[507,954],[464,1003],[415,1037]],"length":340,"mark":"grizzly-ridge","terrain":"ridge descent","next":"long-hollow-mid"},"tombstone":{"id":"tombstone","name":"Tombstone","difficulty":"black","points":[[626,805],[606,890],[580,978],[556,1040]],"length":320,"mark":"tombstone","terrain":"steep wooded","next":"long-hollow-east"},"badlands":{"id":"badlands","name":"Badlands","difficulty":"black","points":[[626,805],[686,833],[736,893],[769,945]],"length":325,"mark":"badlands","terrain":"steep woodland","next":"badlands-exit"},"badlands-exit":{"id":"badlands-exit","name":"Bear Claw arrival","difficulty":"blue","points":[[769,945],[788,969]],"length":100,"mark":"","terrain":"","destination":{"area":"redsBase","x":72,"y":40}},"long-hollow-east":{"id":"long-hollow-east","name":"Long Hollow","difficulty":"blue","points":[[556,1040],[415,1037]],"length":155,"mark":"long-hollow","terrain":"flat traverse","next":"long-hollow-mid"},"long-hollow-mid":{"id":"long-hollow-mid","name":"Long Hollow","difficulty":"blue","points":[[415,1037],[282,1036]],"length":155,"mark":"long-hollow","terrain":"flat traverse","next":"long-hollow-west"},"long-hollow-west":{"id":"long-hollow-west","name":"Long Hollow","difficulty":"blue","points":[[282,1036],[164,1044]],"length":155,"mark":"long-hollow","terrain":"flat traverse","destination":{"area":"flatheadLower","x":352,"y":72}},"beyond-edge":{"id":"beyond-edge","name":"Beyond the Edge","difficulty":"black","points":[[0,0],[9,80],[-15,145],[4,220],[-18,310]],"length":480,"mark":"beyond-the-edge","terrain":"steep rocky scraped pitch","next":"rays-run"},"wedding-ring":{"id":"wedding-ring","name":"Wedding Ring","difficulty":"black","points":[[0,0],[16,60],[33,150],[18,260],[5,330]],"length":460,"mark":"wedding-ring","terrain":"steep wooded rock","next":"rays-run"},"top-gun":{"id":"top-gun","name":"Top Gun","difficulty":"black","points":[[0,0],[25,70],[40,160],[20,230],[15,300]],"length":420,"mark":"top-gun","terrain":"steep wooded rock","next":"top-gun-lower"},"marmot-gulch":{"id":"marmot-gulch","name":"Marmot Gulch","difficulty":"black","points":[[0,0],[18,75],[35,155],[25,240]],"length":340,"mark":"marmot-gulch","terrain":"steep wooded","next":"top-gun-lower"},"top-gun-lower":{"id":"top-gun-lower","name":"Top Gun","difficulty":"black","points":[[0,0],[18,90],[0,175],[-25,240]],"length":300,"mark":"top-gun","terrain":"steep mogul","next":"rays-run"},"mandan":{"id":"mandan","name":"Mandan","difficulty":"blue","points":[[0,0],[-14,75],[6,145],[30,220]],"length":320,"mark":"mandan","terrain":"wooded ridge","fork":{"at":308,"options":[{"label":"Boot Hill","difficulty":"black","direction":"left","target":"boot-hill"},{"label":"Roundup","difficulty":"blue","direction":"right","target":"roundup-upper"}],"defaultTarget":"boot-hill"}},"boot-hill":{"id":"boot-hill","name":"Boot Hill","difficulty":"black","points":[[0,0],[-26,100],[-44,170],[-18,270]],"length":395,"mark":"boot-hill","terrain":"steep wooded rock","next":"roundup-merge"},"roundup-upper":{"id":"roundup-upper","name":"Roundup","difficulty":"blue","points":[[0,0],[22,70],[41,180],[22,230]],"length":300,"mark":"roundup","terrain":"flat traverse","fork":{"at":288,"options":[{"label":"Roundup","difficulty":"blue","direction":"straight","target":"roundup-merge"},{"label":"Expedition","difficulty":"black","direction":"right","target":"expedition"}],"defaultTarget":"roundup-merge"}},"expedition":{"id":"expedition","name":"Expedition","difficulty":"black","points":[[0,0],[20,55],[45,155],[15,245]],"length":365,"mark":"expedition","terrain":"steep wooded mogul","next":"roundup-merge"},"roundup-merge":{"id":"roundup-merge","name":"Roundup","difficulty":"blue","points":[[0,0],[-8,100],[18,240],[40,340],[35,430]],"length":460,"mark":"roundup","terrain":"flat traverse","next":"lower-stampede"},"juniors-exit":{"id":"juniors-exit","name":"Bear Claw arrival","difficulty":"blue","points":[[769,945],[788,969]],"length":100,"mark":"","terrain":"","destination":{"area":"redsBase","x":312,"y":40}},"cotton-mouth":{"id":"cotton-mouth","name":"Cotton Mouth","difficulty":"black","length":370,"terrain":"steep mogul","mark":"cotton-mouth","points":[[560,245],[538,290],[549,338],[573,385],[586,420]],"next":"rays-run"}};
 // Build 52: Front mountain junctions traced against the period map crop [780,1530,2170,2460].
 // All routes keep their starting award IDs. Shared downhill corridors carry the same visited identity.
 const pick=(length, options, defaultTarget)=>({at:length-8,options:options.map(([label,difficulty,direction,target])=>({label,difficulty,direction,target})),defaultTarget});
 const midwayOptions=[['Midway','green','left','midway-east-arrival'],['Stampede','green','straight','stampede-from-summit']];
 const stampedeOptions=[['Stampede','green','left','stampede-main'],['Center Aisle','green','right','center-aisle']];
 const jakesOptions=[['Jake’s Upper Station','green','left','jakes-green-arrival'],['Outlaw Trail','green','straight','outlaw-upper-jakes']];
 const blueJakesOptions=[['Jake’s Upper Station','blue','left','jakes-blue-arrival'],['Outlaw Trail','green','straight','outlaw-upper-jakes']];
 const cottonOptions=[['Montoya','blue','right','montoya-lower'],['Flatnose','blue','left','flatnose-from-cotton']];
 const define=(id,name,difficulty,points,length,mark,terrain,extra={})=>{specs[id]={id,name,difficulty,points,length,mark,terrain,...extra}};
 // The two Navajo routes meet at Jake's; the blue line branches twice before reaching that junction.
 delete specs['navajo-green-arrival'].destination;
 Object.assign(specs['navajo-green-arrival'],{points:[[765,211],[735,219],[660,217],[593,223],[520,228],[456,245],[395,274]],length:660,fork:pick(660,jakesOptions,'jakes-green-arrival')});
 define('jakes-green-arrival','Jake’s Upper Station','green',[[395,274],[381,276]],80,'','slow',{destination:{area:'jakesUpper',x:200,y:120}});
 Object.assign(specs['navajo-blue'],{points:[[765,218],[720,229],[662,230]],length:220,fork:pick(220,[['Navajo Cat Track','blue','left','navajo-blue-west'],['Cotton Mouth','black','straight','cotton-mouth']],'navajo-blue-west')});
 define('navajo-blue-west','Navajo Cat Track','blue',[[662,230],[610,241],[550,249],[492,261]],220,'navajo-blue','flat traverse',{fork:pick(220,[['Navajo Cat Track','blue','left','navajo-blue-jakes'],['Montoya','blue','straight','montoya']],'navajo-blue-jakes')});
 delete specs['navajo-blue-jakes'].destination;
 Object.assign(specs['navajo-blue-jakes'],{points:[[492,261],[445,271],[395,274]],fork:pick(220,blueJakesOptions,'jakes-blue-arrival')});
 define('jakes-blue-arrival','Jake’s Upper Station','blue',[[395,274],[381,278]],80,'','slow',{destination:{area:'jakesUpper',x:200,y:120}});
 // Montoya and Cotton Mouth meet above Beyond the Edge. Flatnose heads left here.
 delete specs.montoya.destination;
 Object.assign(specs.montoya,{points:[[492,261],[536,292],[568,318],[597,346]],length:230,fork:pick(230,cottonOptions,'montoya-lower')});
 delete specs['cotton-mouth'].next;
 Object.assign(specs['cotton-mouth'],{points:[[662,230],[637,265],[616,305],[597,346]],fork:pick(370,cottonOptions,'montoya-lower')});
 define('montoya-lower','Montoya','blue',[[597,346],[625,371],[655,406]],150,'montoya','wooded',{next:'montoya-final'});
 define('montoya-final','Montoya','blue',[[655,406],[675,438],[695,469]],140,'montoya','wooded',{fork:pick(140,midwayOptions,'stampede-from-summit')});
 define('flatnose-from-cotton','Flatnose','blue',[[597,346],[569,393],[545,439],[523,473]],240,'flatnose','wooded flat traverse',{next:'flatnose'});
 Object.assign(specs.flatnose,{points:[[523,473],[509,503],[484,546],[451,567],[430,629]]});
 // Beyond the Edge joins lower Montoya; Wedding Ring joins the lower Top Gun line.
 Object.assign(specs['beyond-edge'],{points:[[765,211],[741,258],[711,310],[687,354],[655,406]],next:'montoya-final'});
 Object.assign(specs['wedding-ring'],{points:[[765,211],[778,245],[802,274],[817,294]],next:'top-gun-lower'});
 Object.assign(specs['top-gun'],{points:[[826,202],[829,230],[824,260],[817,294]]});
 delete specs['top-gun-lower'].next;
 Object.assign(specs['top-gun-lower'],{points:[[817,294],[807,341],[795,386],[772,418],[741,450],[695,469]],fork:pick(300,midwayOptions,'stampede-from-summit')});
 define('midway-east-arrival','Midway','green',[[695,469],[664,470],[634,474]],80,'','slow',{destination:{area:'midway',x:224,y:77}});
 define('stampede-from-summit','Stampede','green',[[695,469],[719,491],[711,521],[701,536],[682,572],[654,600],[615,663],[580,727]],455,'stampede','open groomer',{fork:pick(455,stampedeOptions,'stampede-main')});
 // Upper Outlaw joins the lower Outlaw/Flatnose junction just west of Midway.
 Object.assign(specs['outlaw-upper-jakes'],{points:[[395,274],[411,310],[458,340],[530,344],[563,357],[536,378],[495,386],[461,404],[441,426],[482,450],[523,473]],length:780,fork:pick(780,[['Flatnose','blue','left','flatnose'],['Outlaw Trail','green','straight','outlaw-shared'],['Midway','green','right','upper-outlaw-continue']],'outlaw-shared')});
 Object.assign(specs['upper-outlaw-continue'],{name:'Midway',mark:'',points:[[523,473],[569,467],[601,470],[634,474]],length:100,terrain:'slow'});
 // Jake's skier-right lane reaches its chair; its other lane / Rollers feed the lower Stampede corridor.
 Object.assign(specs['maverick-middle'],{fork:{...pick(300,[['Jake’s Lift','blue','left','maverick-jakes'],['Lower Village','blue','right','maverick-village']],'maverick-jakes'),wait:true}});
 specs['maverick-village'].next='stampede-low-link';specs.rollers.next='stampede-low-link';
 // Maverick's upper entrance and lower merger each offer the separate Terrain Park once per continuous run.
 specs['maverick-upper'].terrain='open groomer';specs['maverick-upper'].parkEntry=215;specs['maverick-middle'].terrain='open groomer';specs['maverick-middle'].parkEntry=120;
 // Rollers is a separate named blue run, not the Maverick terrain park. Use natural snow rollers only.
 specs.rollers.terrain='rolling slope';specs['rollers-approach'].terrain='rolling slope';
 define('stampede-low-link','Stampede','green',[[355,882],[349,916],[345,936]],125,'stampede','slow',{next:'lower-stampede'});
 // Roundup from the Mandan side joins Stampede ABOVE its Center Aisle fork.
 specs['roundup-merge'].next='stampede-after-roundup';
 define('stampede-after-roundup','Stampede','green',[[701,536],[682,572],[654,600],[615,663],[580,727]],310,'stampede','open groomer',{fork:pick(310,stampedeOptions,'stampede-main')});
 // Build 53: Red's / Flathead connected graph, based on period map crop [850,700,2180,1800].
 const bearOptions=[['Bear Claw','blue','straight','bear-claw-middle'],['Snow Stake','black','right','snow-stake']];
 const flatheadReturnOptions=[['Flathead Lift','blue','straight','flathead-arrival'],['Sunnyside Cat Track','green','left','sunnyside']];
 // Bear Claw, Wild Flower and Hill's Headwall upper approach.
 Object.assign(specs['bear-claw-upper'],{points:[[945,84],[1000,100],[1076,118]],length:230,fork:pick(230,[['Bear Claw','blue','straight','bear-claw-top'],['Hill’s Headwall','black','right','headwall-upper']],'bear-claw-top')});delete specs['bear-claw-upper'].next;
 define('bear-claw-top','Bear Claw','blue',[[1076,118],[1127,151],[1138,197],[1110,270],[1060,326]],340,'bear-claw','open curving groomer',{next:'bear-claw-shared'});
 Object.assign(specs['wild-flower'],{points:[[945,84],[928,130],[977,199],[1024,272],[1060,326]]});
 define('headwall-upper','Hill’s Headwall','black',[[1076,118],[1198,118],[1294,143],[1255,208],[1165,288]],430,'hills-headwall','steep wooded rock',{fork:pick(430,[['Hill’s Headwall','black','left','headwall-lower'],['Freddie’s','black','right','freddies']],'headwall-lower')});
 define('headwall-lower','Hill’s Headwall','black',[[1165,288],[1135,309],[1098,328]],160,'hills-headwall','steep mogul',{fork:pick(160,[['Bear Claw','blue','left','headwall-bear-join'],['Holman’s Hollow','black','right','holmans-hollow']],'headwall-bear-join')});
 define('headwall-bear-join','Bear Claw','blue',[[1098,328],[1060,326]],85,'bear-claw','slow',{next:'bear-claw-shared'});
 define('freddies','Freddie’s','black',[[1165,288],[1170,350],[1182,407],[1190,463]],315,'freddies','steep wooded rock',{next:'roundup-east-upper'});
 define('holmans-hollow','Holman’s Hollow','black',[[1098,328],[1112,396],[1129,462],[1138,522]],315,'holmans-hollow','steep wooded',{next:'roundup-east-middle'});
 // No Excuse and Snow Stake junction on the shared blue corridor.
 delete specs['bear-claw-shared'].physicalFork;Object.assign(specs['bear-claw-shared'],{points:[[1060,326],[1040,342],[1022,362]],length:130,next:'bear-claw-snow-junction'});
 define('bear-claw-snow-junction','Bear Claw','blue',[[1022,362],[1008,384]],95,'bear-claw','slow',{fork:pick(95,bearOptions,'bear-claw-middle')});
 define('snow-stake','Snow Stake','black',[[1022,362],[1050,427],[1075,492],[1101,566]],360,'snow-stake','steep wooded',{next:'roundup-east-lower'});
 define('bear-claw-middle','Bear Claw','blue',[[1008,384],[987,420],[965,469]],220,'bear-claw','open',{next:'bear-claw-before-split'});
 define('bear-claw-before-split','Bear Claw','blue',[[965,469],[949,512],[927,562]],220,'bear-claw','open',{next:'bear-claw-split'});
 define('bear-claw-split','Bear Claw','blue',[[927,562],[926,574]],90,'bear-claw','slow',{physicalFork:{at:78,left:'bear-claw-inner',right:'bear-claw-outer'}});
 // Both same-name lower Bear Claw lanes rejoin near Junior's and Last Chance.
 Object.assign(specs['bear-claw-inner'],{points:[[926,574],[906,603],[896,630]],length:195,next:'bear-claw-inner-lower'});
 define('bear-claw-inner-lower','Bear Claw','blue',[[896,630],[886,700],[880,768],[875,822]],320,'bear-claw','open',{next:'bear-claw-rejoin'});
 Object.assign(specs['bear-claw-outer'],{points:[[926,574],[949,600],[984,646]],length:195,fork:pick(195,[['Bear Claw','blue','straight','bear-claw-outer-lower'],['Roundup','blue','right','roundup-east']],'bear-claw-outer-lower')});delete specs['bear-claw-outer'].next;
 define('bear-claw-outer-lower','Bear Claw','blue',[[984,646],[978,708],[925,781],[875,822]],320,'bear-claw','open',{next:'bear-claw-rejoin'});
 define('bear-claw-rejoin','Bear Claw','blue',[[875,822],[862,845]],90,'bear-claw','slow',{fork:pick(90,[['Bear Claw','blue','straight','bear-claw-lower'],['Last Chance','blue','right','last-chance']],'bear-claw-lower')});
 define('last-chance','Last Chance','blue',[[875,822],[933,794],[1005,772],[1075,747]],310,'last-chance','open traverse',{next:'roundup-east-return'});
 Object.assign(specs['bear-claw-lower'],{points:[[862,845],[826,890],[768,932],[788,960]]});
 specs['juniors'].next='bear-claw-rejoin';Object.assign(specs.juniors,{points:[[688,485],[730,546],[765,650],[810,767],[875,822]]});
 Object.assign(specs['badlands-exit'],{name:'Bear Claw',mark:'bear-claw'});
 // Amy's Ridge / Cassidy's Traverse gives access to No Excuse and the two black connector slopes.
 delete specs['amys-ridge'].destination;
 Object.assign(specs['amys-ridge'],{points:[[945,84],[925,153],[910,198]],length:220,fork:{...pick(220,[['Amy’s Ridge','blue','left','amys-ridge-middle'],['No Excuse','black','right','no-excuse']],'amys-ridge-middle'),wait:true}});
 define('no-excuse','No Excuse','black',[[910,198],[935,241],[974,297],[1022,362]],330,'no-excuse','steep rocky',{next:'bear-claw-snow-junction'});
 define('amys-ridge-middle','Amy’s Ridge','blue',[[910,198],[890,257],[856,314]],210,'amys-ridge','wooded ridge',{fork:pick(210,[['Amy’s Ridge','blue','left','amys-ridge-lower'],['QuickDraw','black','right','quickdraw']],'amys-ridge-lower')});
 define('amys-ridge-lower','Amy’s Ridge','blue',[[856,314],[811,357],[770,399],[727,425]],250,'amys-ridge','wooded ridge',{fork:pick(250,[['Flathead Upper Station','blue','left','flathead-upper-arrival'],['Cassidy’s Traverse','blue','right','cassidys-traverse']],'flathead-upper-arrival')});
 define('flathead-upper-arrival','Flathead Upper Station','blue',[[727,425],[705,435]],80,'','slow',{destination:{area:'flatheadUpper',x:352,y:72}});
 define('cassidys-traverse','Cassidy’s Traverse','blue',[[727,425],[766,441]],150,'cassidys-traverse','flat traverse',{fork:pick(150,[['Cassidy’s Traverse','blue','straight','cassidys-middle'],['Hawkeye','black','right','hawkeye']],'cassidys-middle')});
 define('cassidys-middle','Cassidy’s Traverse','blue',[[766,441],[802,443],[845,440]],160,'cassidys-traverse','flat traverse',{fork:pick(160,[['Cassidy’s Traverse','blue','straight','cassidys-lower'],['QuickDraw','black','right','quickdraw-lower']],'cassidys-lower')});
 define('cassidys-lower','Cassidy’s Traverse','blue',[[845,440],[900,444],[946,449],[965,469]],210,'cassidys-traverse','flat traverse',{next:'bear-claw-before-split'});
 define('quickdraw','QuickDraw','black',[[856,314],[850,380],[845,440]],240,'quickdraw','steep wooded rock',{fork:pick(240,[['QuickDraw','black','straight','quickdraw-lower'],['Cassidy’s Traverse','blue','left','cassidys-lower']],'quickdraw-lower')});
 define('quickdraw-lower','QuickDraw','black',[[845,440],[881,500],[927,562]],260,'quickdraw','steep wooded',{next:'bear-claw-split'});
 define('hawkeye','Hawkeye','black',[[766,441],[802,483],[840,520],[871,574],[896,630]],385,'hawkeye','steep wooded rock',{next:'bear-claw-inner-lower'});
 // Eastern blue corridor: every black tributary merges into Roundup and can return to the front.
 define('roundup-east-upper','Roundup','blue',[[1190,463],[1165,493],[1138,522]],190,'roundup','open',{next:'roundup-east-middle'});
 define('roundup-east-middle','Roundup','blue',[[1138,522],[1121,543],[1101,566]],180,'roundup','open',{next:'roundup-east-lower'});
 define('roundup-east-lower','Roundup','blue',[[1101,566],[1079,605],[1067,662],[1068,711]],300,'roundup','flat traverse',{next:'roundup-east'});
 define('roundup-east','Roundup','blue',[[984,646],[1024,683],[1068,711],[1075,747]],305,'roundup','flat traverse',{next:'roundup-east-return'});
 define('roundup-east-return','Roundup','blue',[[1075,747],[1090,817],[1115,874],[1152,919]],390,'roundup','flat traverse',{fork:{...pick(390,[['Continue Roundup','blue','right','roundup-upper'],['Mandan Hike','green','left','mandan-hike-arrival']],'roundup-upper'),wait:true}});
 // The hike is a world interaction, not a downhill connector. This terminal
 // finishes the descent at the hike's foot; the parent handles walking uphill.
 specs['roundup-east-return'].fork.options[1].hike=true;
 define('mandan-hike-arrival','Mandan Hike','green',[[1152,919],[1153,919]],30,'','slow',{arrivalOnly:true,destination:{area:'mandanHikeBase',x:96,y:88}});
 // Bishop's Bowl and the Far East share the long Pipeline descent. The final connector
 // is Long Hollow to Flathead, with Sunnyside as the signed front-side alternative.
 delete specs['pipeline-approach'].destination;
 Object.assign(specs['pipeline-approach'],{name:'Pipeline',points:[[168,1004],[179,1024],[164,1044]],next:'long-hollow-junction'});
 for(const id of ['long-hollow','long-hollow-west']){delete specs[id].destination;specs[id].next='long-hollow-junction'}
 define('long-hollow-junction','Long Hollow','blue',[[194,1030],[164,1035]],105,'long-hollow','slow',{fork:{...pick(105,flatheadReturnOptions,'flathead-arrival'),wait:true}});
 define('flathead-arrival','Flathead Lift','blue',[[164,1035],[153,1035]],80,'','slow',{destination:{area:'flatheadLower',x:229,y:116}});
 // Lone Pine runs TO the back mountain in the period map; the signed return is Sunnyside.
 // Keep the descent to Flathead and the alternate front return, never a fake uphill chair teleport.
 delete specs['lone-pine'].destination;
 Object.assign(specs['lone-pine'],{fork:pick(360,[['Flathead Lift','blue','straight','lone-pine-arrival'],['Sunnyside Cat Track','green','left','sunnyside']],'lone-pine-arrival')});
 define('lone-pine-arrival','Flathead Lift','blue',[[164,154],[153,154]],80,'','slow',{destination:{area:'flatheadLower',x:229,y:116}});
 define('sunnyside-reds','Sunnyside','green',[[788,960],[747,989],[705,1022],[651,1040]],620,'sunnyside','flat traverse',{next:'sunnyside'});
 // Flathead expert routes: Redfinger/Drop Out reach the same lower bowl/collector,
 // and Grizzly Bowl/Ridge have a shared junction rather than artificial terminal portals.
 Object.assign(specs['grizzly-bowl'],{points:[[659,485],[651,557],[608,653],[654,705]],length:365,fork:pick(365,[['Grizzly Bowl','black','left','grizzly-bowl-after-junction'],['Grizzly Ridge','black','right','grizzly-ridge-mid']],'grizzly-bowl-after-junction')});delete specs['grizzly-bowl'].next;
 define('grizzly-bowl-after-junction','Grizzly Bowl','black',[[654,705],[596,795],[526,882],[436,928],[372,978]],345,'grizzly-bowl','steep open bowl',{next:'grizzly-bowl-lower'});
 specs['flathead-ridge-access'].fork.options.push({label:'Grizzly Bowl',difficulty:'black',direction:'straight',target:'grizzly-bowl-after-junction'});
 // An explicit Ray's base terminal protects completed front descents from the stale building return pointer.
 route.segments.find(s=>s.id==='rays-run').destination={area:'schoolApproach',x:344,y:105};
 const starts = {"navajo-green":["navajo-green-arrival","navajo-cat-track","Navajo Cat Track","green",155],"navajo-blue":["navajo-blue","navajo-blue","Navajo Cat Track","blue",205],"outlaw-upper":["outlaw-upper-jakes","outlaw-trail","Outlaw Trail","green",260],"maverick":["maverick-upper","maverick","Maverick","blue",250],"lone-pine":["lone-pine","lone-pine","Lone Pine","blue",250],"long-hollow":["long-hollow","long-hollow","Long Hollow","blue",260],"sunnyside":["sunnyside","sunnyside-cat-track","Sunnyside Cat Track","green",280],"diamondback":["diamondback","diamondback","DiamondBack","blue",270],"bear-claw":["bear-claw-upper","bear-claw","Bear Claw","blue",400],"wild-flower":["wild-flower","wild-flower","Wild Flower","blue",380],"amys-ridge":["amys-ridge","amys-ridge","Amy’s Ridge","blue",205],"bishops-bowl":["summit-bishop-access","bishops-bowl","Bishop’s Bowl","black",340],"bishops-cat-track":["flathead-connector","bishops-cat-track","Bishop’s Cat Track","black",325],"juniors":["juniors","juniors","Junior’s","black",210],"grizzly-bowl":["grizzly-bowl","grizzly-bowl","Grizzly Bowl","black",310],"grizzly-ridge":["grizzly-ridge-upper","grizzly-ridge","Grizzly Ridge","black",300],"beyond-edge":["beyond-edge","beyond-edge","Beyond the Edge","black",450],"wedding-ring":["wedding-ring","wedding-ring","Wedding Ring","black",500],"top-gun":["top-gun","top-gun","Top Gun","black",550],"marmot-gulch":["marmot-gulch","marmot-gulch","Marmot Gulch","black",510],"mandan":["mandan","mandan","Mandan","blue",315],"boot-hill":["boot-hill","boot-hill","Boot Hill","black",325]};
 starts['cassidys-traverse']=['cassidys-traverse','cassidys-traverse','Cassidy’s Traverse','blue',350];
 starts['sunnyside-reds']=['sunnyside-reds','sunnyside','Sunnyside','green',340];
 // The downhill continuation begins below the existing Mandan Hike fork.
 starts.roundup=['roundup-upper','roundup','Roundup','blue',500];
 const named={};
 for(const [id,s] of Object.entries(specs)){
  const {points,terrain,length,difficulty,mark,halfpipe,physicalFork,...extra}=s;
  const line=trace(points,length), at=y=>{for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i];if(y<=b.y)return Math.round(a.x+(b.x-a.x)*(y-a.y)/Math.max(1,b.y-a.y));}return line.at(-1).x};
  const wooded=/wood|tree/.test(terrain), flat=/flat|slow/.test(terrain), park=/park/.test(terrain),expert=difficulty==='black'||difficulty==='double-black';
  const features=[],hazards=[],coins=[];
  // Keep at least a 24px free lane; no compulsory trick or impact. Each feature has a bypass.
  for(let y=65,i=0;y<length-35;y+=park?78:halfpipe?90:105,i++){
   if(halfpipe){features.push({id:id+'-wall-'+i,y,kind:'bump',offset:i%2?32:-32,width:13});}
   else features.push({id:id+'-feature-'+i,y,kind:park?(i%3===0?'rail':i%3===1?'box':'jump'):(i%3===0?'bump':'jump'),offset:i%2?12:-10,width:park?23:i%3===0?9:11});
  }
  if(id==='snow-stake'){const i=features.findIndex(f=>f.id==='snow-stake-feature-1');if(i>=0)features[i]={id:'snow-stake-stump',y:170,kind:'jump',offset:0,width:24,art:'snow-stump'}}
  const regular=!halfpipe&&!park&&!/^pipeline/.test(id);
  // Ordinary slopes get a progressively denser obstacle rhythm, without blocking the narrow optional trick lines.
  // Choose each obstacle near its target distance, but leave 23 units around features and a reliable alternate lane.
  const spacing=regular?({green:wooded?112:132,blue:90,black:73,'double-black':58}[difficulty]||132):(expert?72:wooded?95:120);
  const addHazard=(y,i)=>{
   const challenge=regular&&expert&&!flat&&mark&&id!=='snow-stake';
   const side=i%2?1:-1,offset=challenge?(i%2?17:-12):regular&&difficulty==='blue'?side*24:i%2?33:-32;
   const x=Math.max(22,Math.min(138,at(y)+offset)),kind=halfpipe?'rock':wooded?'tree':/mogul/.test(terrain)?'mogul':expert?(i%2?'rock':'mogul'):'rock';
   hazards.push({id:id+'-hazard-'+i,y,x,kind,r:expert?7:6});
  };
  if(regular){
   // Allow a fast clean bypass on the side opposite the obstacle; same-grade wooded trails are still a little denser.
   const count=Math.max(id==='montoya-final'?1:0,Math.floor((length-55)/spacing));
   for(let i=0;i<count;i++){
    const target=32+(i+.5)*(length-64)/count;
    const candidates=[];
    for(let y=22;y<=length-22;y++)
     if((!Number.isFinite(s.parkEntry)||Math.abs(y-s.parkEntry)>=27)&&features.every(f=>clearOfFeature(f,y,expert?7:6,difficulty))&&hazards.every(h=>Math.abs(h.y-y)>=28))candidates.push(y);
    candidates.sort((a,b)=>Math.abs(a-target)-Math.abs(b-target));
    if(candidates.length)addHazard(candidates[0],i);
    // Skip a row instead of crowding the landing or requiring a forced carve.
   }
  }else for(let y=112,i=0;y<length-30;y+=spacing,i++){
   if(features.some(f=>Math.abs(f.y-y)<23))continue;
   addHazard(y,i);
  }
  for(let y=37,i=0;y<length-35;y+=250,i++)coins.push({id:id+'-coin-'+i,y,x:Math.max(20,Math.min(140,at(y)+(i%2?-8:8)))});
  // A collectible is a fair invitation, never a collision trap.
  if(regular)for(const h of hazards)for(const c of coins)if(Math.abs(h.y-c.y)<h.r+7&&Math.abs(h.x-c.x)<h.r+7)h.x=Math.max(22,Math.min(138,c.x+(h.x<c.x?-1:1)*(h.r+16)));

  named[id]={...extra,id,name:s.name,difficulty,length,mark,centerline:line,bend:halfpipe||terrain==='park'?null:bendOf(MAP_SHAPES[id]||points,length),wooded,trailHalfWidth:halfpipe?48:wooded?39:expert?43:55,features,hazards,coins,
   ...(flat?{flatPatches:[{from:Math.round(length*.28),to:Math.round(length*.61),factor:.68,scoot:!/slow/.test(terrain)}]}:{}),
   ...(halfpipe?{halfpipe:true}:{}),...(physicalFork?{physicalFork}:{})};
 }
 for(const s of route.segments)named[s.id]=s;
 named[merge.id]=merge;
 named['outlaw-shared']={...outlaw,id:'outlaw-shared',mark:'outlaw-trail',centerline:trace([[523,473],[544,514],[558,566],[602,578],[654,600]],outlaw.length),bend:bendOf(MAP_SHAPES['outlaw-shared'],outlaw.length)};
 for(const id of ['midway-east-arrival','upper-outlaw-continue','jakes-green-arrival','jakes-blue-arrival','flathead-arrival','lone-pine-arrival','flathead-upper-arrival']){named[id].features=[];named[id].hazards=[];named[id].coins=[];}
 // All legacy/authored ordinary segments use the same clearance, without changing their trail or trick geometry.
 const authored=new Set([...route.segments,merge,navajo,outlawUpper,outlaw,named['outlaw-shared']]);
 for(const seg of authored){
  if(seg.halfpipe||/^pipeline/.test(seg.id))continue;
  const occupied=[];
  seg.hazards=seg.hazards.flatMap(h=>{
   const safe=y=>seg.features.every(f=>clearOfFeature(f,y,h.r,seg.difficulty))&&occupied.every(v=>Math.abs(v.y-y)>=24)&&seg.coins.every(c=>Math.abs(c.y-y)>=h.r+9||Math.abs(c.x-h.x)>=h.r+9)&&(!seg.gates||seg.gates.every(g=>Math.abs(g.y-y)>=35));
   if(safe(h.y)){occupied.push(h);return [h]}
   let ys=[];for(let y=22;y<=seg.length-22;y++)if(safe(y))ys.push(y);
   ys.sort((a,b)=>Math.abs(a-h.y)-Math.abs(b-h.y));
   if(!ys.length)return [];
   const moved={...h,y:ys[0]};occupied.push(moved);return [moved];
  });
 }
 const expansion={};
 for(const [key,[start,id,name,difficulty,goal]] of Object.entries(starts)){
  const reachable=new Map(),visit=k=>{if(reachable.has(k))return;const s=named[k];if(!s)throw new Error('Missing mountain segment '+k);reachable.set(k,s);if(s.next)visit(s.next);for(const o of s.fork?.options||[])visit(o.target);if(s.physicalFork){visit(s.physicalFork.left);visit(s.physicalFork.right)}};
  visit(start);const segments=[...reachable.values()], total=segments.reduce((n,s)=>n+s.length,0);
  expansion[key]={id,name,difficulty,startSegment:start,goal,coinCap:3,speedScale:Math.min(2,Math.max(1,total/1320)),segments};
 }
 expansion['sunnyside-cat-track']=expansion.sunnyside;
 // Long runs on the real mountain that were over in a few seconds. Stretched toward their real length
 // relative to the other runs; extra rocks and trees fill the added distance. Coins are not added.
 const STRETCH={'outlaw-upper':840/450,'stampede-main':1.3,'rays-run':1.6,'lone-pine':1.9,redfinger:1.6,'redfinger-lower':1.6,shaunas:1.6,'amys-ridge':1.45,'amys-ridge-middle':1.45,'amys-ridge-lower':1.45,'lower-stampede':1.45,wonderboy:1.4,'marmot-gulch':1.25,'long-hollow':1.25,'long-hollow-west':1.25,'long-hollow-mid':1.25,'long-hollow-east':1.25,'long-hollow-junction':1.25};
 // Hand-drawn runs that got longer: how many jumps to add. Rocks, trees and coins then fill the gaps.
 const FILL={'stampede-main':1,'lower-stampede':1,'rays-run':1,'outlaw-upper':3};
 const stretched=new Set();
 for(const s of [route,outlawRoute,navajoRoute,...Object.values(expansion)].flatMap(r=>r.segments)){
  const k=STRETCH[s.id]||(s.id.startsWith('bear-claw')?1.35:0);if(!k||stretched.has(s))continue;stretched.add(s);
  const at=y=>Math.round(y*k);s.length=at(s.length);
  for(const list of [s.features,s.hazards,s.coins,s.centerline])for(const item of list||[])item.y=at(item.y);
  for(const p of s.flatPatches||[]){p.from=at(p.from);p.to=at(p.to)}
  if(s.fork)s.fork.at=s.length-8;if(s.physicalFork)s.physicalFork.at=s.length-12;
  if(MAP_SHAPES[s.id])s.bend=bendOf(MAP_SHAPES[s.id],s.length);else for(const b of s.bend||[])b.y=at(b.y);
  const rocks=[...s.hazards],fill=FILL[s.id];
  // Jumps and bumps for the added distance, so tricks and hops have somewhere to happen.
  // Wonderboy has no room without losing rocks.
  const add=fill?fill:s.features.length&&s.length>=190&&s.id!=='wonderboy'?Math.max(1,Math.round(s.features.length*(k-1))):0;
  for(let n=0;n<add;n++){
   const jump=s.features.filter(f=>f.kind==='jump').length<=s.features.filter(f=>f.kind==='bump').length;
   const f={id:s.id+'-feature-more-'+n,kind:jump?'jump':'bump',offset:n%2?-10:12,width:jump?11:9};
   const free=y=>s.features.every(v=>Math.abs(v.y-y)>=70)&&!(s.flatPatches||[]).some(p=>y>=p.from&&y<p.to);
   let best=-1e9,y=0;for(let q=60;q<=s.length-70;q++)if(free(q)){const hit=s.hazards.filter(h=>!clearOfFeature({...f,y:q},h.y,h.r,s.difficulty)).length,score=Math.min(...s.features.map(v=>Math.abs(v.y-q)),s.length-q)-1000*hit;if(score>best){best=score;y=q}}
   if(best<-1e8)break;s.features.push({...f,y});s.features.sort((a,b)=>a.y-b.y);
  }
  s.hazards=s.hazards.filter(h=>s.features.every(f=>clearOfFeature(f,h.y,h.r,s.difficulty)));
  const mid=y=>{const l=s.centerline,i=Math.max(1,l.findIndex(p=>p.y>=y)),a=l[i-1],b=l[i];return a.x+(b.x-a.x)*(y-a.y)/Math.max(1,b.y-a.y)};
  for(let n=0;fill&&s.coins.length<Math.round(s.length/250)&&n<4;n++){
   const x=y=>Math.round(mid(y)+(n%2?-9:9));let best=0,y=0;
   for(let q=35;q<=s.length-40;q++){const near=Math.min(...s.features.map(f=>Math.abs(f.y-q)),...s.hazards.map(h=>Math.abs(h.y-q)));if(near<20)continue;const room=Math.min(q,s.length-q,...s.coins.map(c=>Math.abs(c.y-q)));if(room>best){best=room;y=q}}
   if(!best)break;s.coins.push({id:s.id+'-coin-more-'+n,x:x(y),y});
  }
  const wantRocks=fill?Math.round(s.length*.0085):Math.ceil(rocks.length*k);
  // Keep the run as busy as before: add rocks and trees in the longest empty stretches,
  // using the same clearance from jumps and coins as the other obstacles.
  for(let n=0;rocks.length&&s.hazards.length<wantRocks&&n<12;n++){
   const h=fill?{...rocks[0],kind:n%2||s.id==='outlaw-upper'?'tree':'rock',r:6+(n%2||s.id==='outlaw-upper'?1:0)}:rocks[n%rocks.length],at=y=>fill?Math.round(mid(y)+(n%2?-26:26)):160-h.x;
   const safe=y=>s.features.every(f=>clearOfFeature(f,y,h.r,s.difficulty))&&s.hazards.every(v=>Math.abs(v.y-y)>=30)&&s.coins.every(c=>Math.abs(c.y-y)>=h.r+9||Math.abs(c.x-at(y))>=h.r+9)&&(!s.gates||s.gates.every(g=>Math.abs(g.y-y)>=35));
   let best=-1,y=0;for(let q=40;q<=s.length-30;q++)if(safe(q)){const room=Math.min(...[...s.hazards,...s.features].map(v=>Math.abs(v.y-q)),q,s.length-q);if(room>best){best=room;y=q}}
   if(best<0)break;s.hazards.push({...h,...(h.id?{id:h.id+'-more'+n}:{}),x:at(y),y});
  }
  // Blue runs: the added jumps can crowd out the rocks, so use either side of the trail and the open top and bottom.
  if(s.difficulty==='blue'&&rocks.length)for(let n=0;n<6&&s.hazards.length<Math.round(s.length*.0095);n++){
   const h=rocks[0];let best=-1,spot=null;
   for(const side of n%2?[-24,24]:[24,-24])for(let q=24;q<=s.length-24;q++){
    const x=Math.round(mid(q)+side);
    if(x<22||x>138||!s.features.every(f=>clearOfFeature(f,q,h.r,s.difficulty))||!s.hazards.every(v=>Math.abs(v.y-q)>=30)||!s.coins.every(c=>Math.abs(c.y-q)>=h.r+9||Math.abs(c.x-x)>=h.r+9)||s.gates?.some(g=>Math.abs(g.y-q)<35)||s.fork&&q>s.fork.at-24)continue;
    const room=Math.min(...s.hazards.map(v=>Math.abs(v.y-q)),q,s.length-q);if(room>best){best=room;spot={x,y:q}}
   }
   if(!spot)break;s.hazards.push({...h,id:s.id+'-hazard-extra-'+n,...spot});
  }
 }
 return Object.freeze({stampede:route,outlaw:outlawRoute,navajo:navajoRoute,...expansion});
})();
// ECONOMY: most coins one finished run can bank, by difficulty. See docs/ECONOMY-HANDOFF.md.
for(const r of Object.values(SUNDANCE_TRAIL_ROUTES_V35))r.coinCap=({green:3,blue:4,black:5,'double-black':5})[r.difficulty]??3;

// Playtest 2: thin ordinary downhill coin placements by roughly one third.
// Filter shared route segment objects once; stable ID hashing keeps a coin's location
// identical across connected routes. Special minigame rewards and bank limits are unchanged.
{
 const seen=new WeakSet();
 function keepCoin(c){let h=2166136261;for(const ch of c.id)h=Math.imul(h^ch.charCodeAt(0),16777619);return (h>>>0)%3!==0}
 for(const r of Object.values(SUNDANCE_TRAIL_ROUTES_V35))for(const s of r.segments){
  if(seen.has(s))continue;seen.add(s);s.coins=s.coins.filter(keepCoin);
 }
}

// Skeptic run-through: Maverick, Wild Flower and Beyond the Edge could be
// coasted from the initial lane with no steering at all. Move one existing,
// visible obstacle into that lane; all other hazards, jumps, coins, route
// geometry, special mogul profiles and beginner/traverse speeds stay intact.
// These rows already have their full authored landing/fork/gate clearances.
{
 const centerChallenge={'maverick-upper':'maverick-upper-hazard-0','wild-flower':'wild-flower-hazard-0','beyond-edge':'beyond-edge-hazard-0'};
 const seen=new WeakSet();
 for(const route of Object.values(SUNDANCE_TRAIL_ROUTES_V35))for(const segment of route.segments){
  if(seen.has(segment))continue;seen.add(segment);
  const obstacle=segment.hazards.find(h=>h.id===centerChallenge[segment.id]);
  if(obstacle&&segment.coins.every(c=>Math.hypot(c.x-80,c.y-obstacle.y)>obstacle.r+12))obstacle.x=80;
 }
}
