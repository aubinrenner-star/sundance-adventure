from PIL import Image
from pathlib import Path
from collections import deque
import math
D=Path('dist/assets/characters'); N=D/'layers-crew-v27'
names=['gift-cap','gift-beanie','gift-sunglasses','gift-knit-gloves','gift-socks','gift-long-sleeve','gift-tee-teal','gift-tee-pine']
def sheet(n,i):
 im=Image.open(N/(n+'.png')).convert('RGBA')
 im=im.crop((i%5*64,i//5*64,i%5*64+64,i//5*64+64))
 b=im.getbbox();return im.crop(b) if b else Image.new('RGBA',(1,1))
def paste_fit(out,src,target,refw=None,bottom=False):
 x,y,w,h=target
 if refw:
  k=w/refw;src=src.resize((max(1,round(src.width*k)),max(1,round(src.height*k))),Image.Resampling.NEAREST)
 else:src=src.resize((w,h),Image.Resampling.NEAREST)
 out.alpha_composite(src,(round(x+(w-src.width)/2),round(y+h-src.height if bottom else y+(h-src.height)/2)))
def conn(mask):
 p=set(mask);out=[]
 while p:
  q=[p.pop()]
  for x,y in q:
   for v in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)):
    if v in p:p.remove(v);q.append(v)
  out.append(q)
 return out
def paint(out,mask,src):
 if not mask:return
 x0=min(x for x,y in mask);x1=max(x for x,y in mask);y0=min(y for x,y in mask);y1=max(y for x,y in mask)
 src=src.resize((x1-x0+1,y1-y0+1),Image.Resampling.NEAREST)
 active=[(x,y) for y in range(src.height) for x in range(src.width) if src.getpixel((x,y))[3]]
 if not active:return
 for x,y in mask:
  u,v=x-x0,y-y0;c=src.getpixel((u,v))
  if not c[3]:
   a=min(active,key=lambda p:(p[0]-u)**2+(p[1]-v)**2);c=src.getpixel(a)
  out.putpixel((x,y),c)
def glove_parts(src):
 parts=conn([(x,y) for y in range(src.height) for x in range(src.width) if src.getpixel((x,y))[3]])
 p=max(parts,key=len);xs=[x for x,y in p];ys=[y for x,y in p]
 return src.crop((min(xs),min(ys),max(xs)+1,max(ys)+1))
J={(96,54,126),(140,76,164),(189,106,168),(223,106,189),(96,191,194)}
G={(54,81,98),(120,150,163)};B={(60,52,89),(137,115,172)}
views={'front':(88,0,(29,27,29,18),(32,43,24,7)),'rear':(88,3,(43,8,24,15),(44,21,22,2)),'profile':(96,6,(51,22,31,19),(55,39,25,7)),'three-quarter':(96,6,(49,24,31,19),(53,41,25,7))}
for view,(w,i,hat,eye) in views.items():
 d=D/'cat-track-flap';im=Image.open(d/('blake-'+view+'.png')).convert('RGBA')
 for n in names:
  src=sheet(n,i);out=Image.new('RGBA',im.size)
  for f in range(4):
   c=im.crop((w*f,0,w*(f+1),78));frame=Image.new('RGBA',(w,78))
   if n in names[:3]:
    if n=='gift-sunglasses':
     paste_fit(frame,src,eye, sheet('fog-machines-goggles',i).width)
    else:paste_fit(frame,src,hat,sheet('bike-helmet',i).width,True)
   else:
    mask=[(x,y) for y in range(78) for x in range(w) if c.getpixel((x,y))[:3] in (G if n=='gift-knit-gloves' else B if n=='gift-socks' else J) and c.getpixel((x,y))[3]]
    if n in ['gift-knit-gloves','gift-socks']:
     for part in conn(mask):paint(frame,part,glove_parts(src))
    else:
     paint(frame,mask,src)
     if 'tee' in n:
      wrists=[(sum(x for x,y in p)/len(p),sum(y for x,y in p)/len(p)) for p in conn([(x,y) for y in range(78) for x in range(w) if c.getpixel((x,y))[:3] in G])]
      for x,y in mask:
       if wrists and min(math.hypot(x-a,y-b) for a,b in wrists)<w*.105:frame.putpixel((x,y),(226,169,119,255))
   out.alpha_composite(frame,(w*f,0))
  out.save(d/('apparel-'+view+'-'+n+'.png'))
# Camera-specific approved park poses have authored head anchors; torso and hands masks retain base outlines.
poses={'rear-ski-glide':(58,14,86,37,'e',[(37,62),(75,70)],74),'rear-ski-mute-grab':(60,18,88,46,'e',[(20,39),(83,68)],77),'rear-ski-spread-eagle':(49,14,76,40,'n',[(23,35),(95,38)],64),'rear-ski360-front':(42,15,71,41,'s',[(32,54),(82,54)],65),'rear-ski360-left':(25,18,55,45,'w',[(36,59),(75,62)],74),'rear-ski360-right':(59,21,89,46,'e',[(40,64),(76,63)],74)}
for pose,(x0,y0,x1,y1,dir,hands,ymax) in poses.items():
 d=D/'ski-clinic';im=Image.open(d/(pose+'.png')).convert('RGBA');i={'s':0,'n':3,'e':6,'w':10}[dir]
 for n in names:
  src=sheet(n,i);out=Image.new('RGBA',im.size)
  if n in names[:3]:
   if n=='gift-sunglasses':
    paste_fit(out,src,(round((x0+x1)/2-(x1-x0)*.465),round(y0+max(12,(y1-y0)*.6)),round((x1-x0)*.93),2 if dir=='n' else 7),sheet('fog-machines-goggles',i).width)
   else:paste_fit(out,src,(round((x0+x1)/2-(x1-x0)*.56),y0-3,round((x1-x0)*1.12),round((x1-x0)*.7)),sheet('bike-helmet',i).width,True)
  elif n=='gift-knit-gloves':
   # Use actual hand silhouette locations; reject non-purple clothing and preserve ink edges.
   for hx,hy in hands:
    pts=[]
    for y in range(max(0,hy-6),min(120,hy+7)):
     for x in range(max(0,hx-7),min(112,hx+8)):
      r,g,b,a=im.getpixel((x,y))
      if a and b>g*1.22 and r>g*1.12 and 28<max(r,g,b)<150:pts.append((x,y))
    paint(out,pts,glove_parts(src))
  elif n!='gift-socks': # Boots always required in this riding pose.
   pts=[]
   for y in range(min(y1-3,min(hy for hx,hy in hands)-5),ymax):
    for x in range(112):
     r,g,b,a=im.getpixel((x,y))
     if a and max(r,g,b)>65 and ((r>g*1.2 and b>g*1.1) or (g>r*1.2 and b>r*1.2 and g>b*.8 and b>g*.65)):
      if max(r,g,b)>150 or all(math.hypot(x-hx,y-hy)>7 for hx,hy in hands):pts.append((x,y))
   paint(out,pts,src)
   if "tee" in n:
    for x,y in pts:
     if min(math.hypot(x-hx,y-hy) for hx,hy in hands)<9:out.putpixel((x,y),(226,169,119,255))
  if n!='gift-socks':out.save(d/('apparel-'+pose+'-'+n+'.png'))
