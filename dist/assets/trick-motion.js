/* Shared upright spin sequence: board/body yaw, never a somersault. */
(function(root){'use strict';
const clamp=n=>Math.max(0,Math.min(1,n));
function spin(id){return ['back360','spin2160','front180','helicopter'].includes(id)}
function phase(id,p){p=clamp(p);const turns=id==='spin2160'?6:id==='front180'?.5:1,angle=2*Math.PI*turns*p,face=Math.cos(angle),edge=Math.sin(angle);return {turns,angle,mirror:face<0?-1:1,width:.34+.66*Math.abs(face),lean:.12*edge,landing:p>=.999}}
function draw(g,im,x,y,size,id,p){if(!im||!(im.naturalWidth||im.width))return false;const f=phase(id,p);g.save();g.translate(Math.round(x),Math.round(y));g.rotate(f.lean);g.scale(f.mirror*f.width,1);g.imageSmoothingEnabled=false;g.drawImage(im,-size/2,-size*.8,size,size);g.restore();return true}
function tripodPhase(p){return p<.15?'ollie':p<.90?'tripod':'downhill'}
const api={spin,phase,draw,tripodPhase};if(typeof module!=='undefined')module.exports=api;else root.SundanceTrickMotion=api;
})(typeof window!=='undefined'?window:globalThis);
