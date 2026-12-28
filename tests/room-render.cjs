const assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs');
const files = ['index.html','new-game.html','sprite-repair-v14.html'];
const calls = [];
const Canvas = () => {
  const c = {width:0,height:0};
  c.getContext = () => ({imageSmoothingEnabled:true,drawImage:function(...x){calls.push({c, smooth:this.imageSmoothingEnabled,x})}});
  return c;
};
class ImageMock {set src(value) {this.url=value;this.onload();}}
const sandbox = vm.createContext({Image:ImageMock,document:{createElement:Canvas}});
for (const file of files) {
  calls.length=0;
  const html = fs.readFileSync('dist/'+file,'utf8');
  const slice = html.slice(html.indexOf('function worldArt('),html.indexOf('function parkedCar('));
  vm.runInContext(slice,sandbox);
  const room = {w:208,h:156,bg:Canvas()};
  sandbox.worldArt(room,'yurt-interior',0,0,208,156,true);
  assert.equal(room.roomPixels.width,416); assert.equal(room.roomPixels.height,312);
  assert.equal(calls[2].x[0].url,'assets/world/yurt-interior.png');
  assert.deepEqual(calls[2].x.slice(1),[0,0,416,312]); assert.equal(calls[2].smooth,false);
  sandbox.paintRoom(Canvas().getContext(),room,17,8);
  assert.deepEqual(calls.at(-1).x,[room.roomPixels,34,16,320,288,0,0,160,144]);
  const low={w:208,h:156,bg:Canvas()}; sandbox.paintRoom(Canvas().getContext(),low,17,8);
  assert.deepEqual(calls.at(-1).x,[low.bg,17,8,160,144,0,0,160,144]);
  assert.match(html,/cafeStaff.*?"bounds": \[0, 0, 347, 470\]/);
  assert.match(html,/drawLessonArt\('cafeStaff',141,26,22,24\)/);
  sandbox.worldArt(low,'ski-rack-pixel.svg',147,106,40,24);
  assert.equal(calls.at(-1).x[0].url,'assets/world/ski-rack-pixel.svg');
  assert.deepEqual(calls.at(-1).x.slice(1),[147,106,40,24]);
  assert.equal(calls.at(-1).smooth,false);
  assert.match(html,/KID_LINE_W=18,KID_LINE_H=19,KID_RIDE_SIZE=36/);
  assert.match(html,/let xx=500\+i\*26/);
  assert.match(html,/p.y-KID_LINE_H,KID_LINE_W,KID_LINE_H/);
  assert.doesNotMatch(html,/ctx.drawImage\(s.bg,120,50,86,16/);
  assert.match(html,/yurtMom:\[24,29\],yurtCareMom:\[24,29\],warmKid:\[22,27\],aubin:\[34,40\]/);
}
console.log('PASS higher-resolution Yurt/Café/Shop paint, no recropped low-resolution counter, fixed waist crop; node draw-call checks.');
