from PIL import Image,ImageDraw
from pathlib import Path
from collections import Counter
import math,json,colorsys
P=Path('dist/assets/characters/frontside180');L=Path('dist/assets/characters/layers-crew-v27');groups=['ski-swap-jacket','staff-issued-reds','lost-and-founds-gloves','rental-retirees','k2-step-ins','yard-sale-special'];layers=[Image.open(L/(s+'.png')).convert('RGBA') for s in groups];body=Image.open(L/'base.png').convert('RGBA');
# Explicit registrations from each approved source frame; the gloves and feet are not inferred from the pose at runtime.
refs={'profile':[0,0,0,6,9,9],'rear':[9,9,9,6,0,0]}
regs={
'profile':[
 (30,45,46,[(22,35,30,44),(49,39,58,48)],[(28,49,39,57),(40,56,52,68)]),
 (40,50,55,[(20,47,30,55),(50,49,60,58)],[(27,57,42,65),(44,58,54,67)]),
 (35,47,56,[(18,38,27,48),(52,38,62,47)],[(26,58,39,69),(43,53,52,64)]),
 (31,45,57,[(23,36,31,45),(48,36,59,44)],[(36,56,49,70)]),
 (30,46,56,[(17,36,25,45),(52,38,61,46)],[(28,58,40,69),(43,54,53,64)]),
 (27,43,51,[(19,37,28,46),(50,37,60,46)],[(30,57,44,69),(41,51,53,61)])],
'rear':[
 (33,50,63,[(20,43,31,51),(49,43,60,51)],[(26,60,37,69),(43,60,54,69)]),
 (37,51,63,[(19,48,29,56),(51,48,61,56)],[(25,60,37,69),(43,60,55,69)]),
 (35,50,63,[(13,41,24,49),(56,40,66,48)],[(25,60,38,69),(43,60,55,69)]),
 (31,45,57,[(23,36,31,45),(48,36,59,44)],[(36,56,49,70)]),
 (32,45,57,[(17,34,26,43),(54,35,64,44)],[(27,55,40,64),(44,59,56,68)]),
 (34,47,63,[(19,41,29,50),(51,41,62,50)],[(26,59,39,69),(43,59,56,69)])]}
# Reference masks are read from actual registered source equipment layers. UV values encode source x/y + slot.
def region(x,y,rect):a,b,c,d=rect;return a<=x<=c and b<=y<=d
def lum(c):return .3*c[0]+.59*c[1]+.11*c[2]
def bbox(p):return min(x for x,y,*_ in p),min(y for x,y,*_ in p),max(x for x,y,*_ in p),max(y for x,y,*_ in p)
def bounds_frame(im,i):x=i%5*64;y=i//5*64;return im.crop((x,y,x+64,y+64))
def pts(im):return [(x,y,im.getpixel((x,y))[:3]) for y in range(im.height) for x in range(im.width) if im.getpixel((x,y))[3] and im.getpixel((x,y))[:3]!=(38,33,40)]
def fx(p):return (p[0]+p[2])/2,(p[1]+p[3])/2
meta={};vis=Image.new('RGB',(480*2,160),'#e0e8ee');draw=ImageDraw.Draw(vis);colors=['#ff55ff','#d60000','#00ff00','#9f8fff','#ffbe00','#00ffff']
for row,view in enumerate(['profile','rear']):
 im=Image.open(P/('blake-frontside180-'+view+'.png')).convert('RGBA');uv=Image.new('RGBA',im.size);mask=Image.new('RGBA',im.size);M=[]
 for i,(neck,waist,boardStart,gloves,boots) in enumerate(regs[view]):
  c=im.crop((i*80,0,(i+1)*80,80));rp=refs[view][i];slotpts=[[] for _ in groups];head=[]
  for y in range(80):
   for x in range(80):
    r,g,b,a=c.getpixel((x,y));k=None
    if a<128:continue
    hi=max(r,g,b);low=min(r,g,b);red=r>g*1.45 and r>b*1.18;teal=g>r*1.24 and b>r*1.13;purple=(b>g*1.1 and r>g*1.18) or (r>g*1.3 and b>g*1.1)
    if y<neck and r>g*1.2 and g>b*1.05 and r<185 and r>60:head.append((x,y))
    if hi<30:continue # Keep original dark outline (including geometry).
    if teal and y>=boardStart:k=5
    elif any(region(x,y,q) for q in boots) and y>=waist and not red:
     q=next(q for q in boots if region(x,y,q));k=4 if y>=q[3]-3 else 3
    elif any(region(x,y,q) for q in gloves) and y>=neck and not red and not teal and not (r>g*1.3 and b>g*1.3 and hi>120):k=2
    elif red and y>=waist-4 and y<=max(q[3] for q in boots)-3:k=1
    elif y>=neck-2 and y<=waist+5 and (purple or teal):k=0
    if k is not None:slotpts[k].append((x,y,(r,g,b)))
  if len(slotpts[4])<4:
   tail=sorted(slotpts[3],key=lambda q:-q[1])[:8];slotpts[4]+=tail;slotpts[3]=[p for p in slotpts[3] if p not in tail]
  # Head placement relative to the existing directional headgear, scaled to the approved head size.
  # The source hair includes chestnut warm pixels; its bounds provide shared origin for goggles and helmet.
  old=pts(bounds_frame(body,rp));old=[q for q in old if q[1]<=23 and q[2][0]>q[2][1]*1.12 and q[2][1]>q[2][2]*1.1 and q[2][0]<170 and q[2][0]>50];h0=bbox(old);h1=bbox(head);scale=(h1[2]-h1[0]+1)/(h0[2]-h0[0]+1);scale=max(.7,min(1.25,scale));M.append([rp,round(h1[0]-h0[0]*scale,2),round(h1[1]-h0[1]*scale,2),round(scale,3)])
  for slot,src in enumerate(slotpts):
   if not src:raise Exception((view,i,slot,'empty'))
   ref=pts(bounds_frame(layers[slot],16 if slot>=3 else rp));a,b,d,e=bbox(src);xx,yy,zz,ww=bbox(ref);lo=min(lum(p[2]) for p in src);hi=max(lum(p[2]) for p in src);rl=min(lum(p[2]) for p in ref);rh=max(lum(p[2]) for p in ref)
   # Transfer actual layer colors and local spatial patterns, rather than fixed handmade RGB ramps.
   for x,y,col in src:
    tx=xx+(x-a)/max(1,d-a)*(zz-xx);ty=yy+(y-b)/max(1,e-b)*(ww-yy);target=rl+(lum(col)-lo)/max(1,hi-lo)*(rh-rl)
    # Board yaw bends its motif along the drawn board; retain the original shape at every frame.
    rx,ry,_=min(ref,key=lambda p:(p[0]-tx)**2+(p[1]-ty)**2+((lum(p[2])-target)/7)**2)
    uv.putpixel((i*80+x,y),(rx,ry,slot+1,255));mask.putpixel((i*80+x,y),(*tuple(bytes.fromhex(colors[slot][1:])),255))
  print(view,i+1,[len(x) for x in slotpts],M[-1]);
 uv.save(P/('blake-frontside180-'+view+'-uv.png'));meta[view]=M;vis.paste(im,(0,row*80),im);vis.paste(mask,(480,row*80),mask)
print('Registered head transform metadata:',json.dumps(meta,separators=(',',':')))
# Optional visual registration proof; not part of the game or offline cache.
import sys
if len(sys.argv)>1:vis.resize((1920,320),Image.Resampling.NEAREST).save(sys.argv[1])
