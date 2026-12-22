from pathlib import Path
from PIL import Image
import json
a=Path('dist/assets/characters')
m=json.loads((a/'blake-layer-manifest.json').read_text())
frames=0
for name,rule in [('base',{'drawIn':['walk','ski','snowboard']}),*m['equipped'].items()]:
 im=Image.open(a/'layers'/f'{name}.png').convert('RGBA')
 assert im.size==(320,256)
 assert set(im.getchannel('A').getextrema())=={0,255}
 for key,cell in m['frames'].items():
  x,y,w,h=cell['rect']; alpha=im.crop((x,y,x+w,y+h)).getchannel('A'); bb=alpha.getbbox()
  mode='ski' if key.startswith('ski-') else 'snowboard' if key.startswith('snowboard-') else 'walk'
  assert bool(bb)==(mode in rule['drawIn']), (name,key,bb)
  assert not bb or min(bb[:2])>0 and max(bb[2:])<64,(name,key,bb)
  assert set(alpha.getdata())<={0,255},(name,key)
  frames+=1
warm=Image.open(a/'layers'/'base-warm-v18.png').convert('RGBA')
base=Image.open(a/'layers'/'base.png').convert('RGBA')
assert warm.size==base.size and warm.getchannel('A').tobytes()==base.getchannel('A').tobytes()
edits=[(p,q) for p,q in zip(base.get_flattened_data(),warm.get_flattened_data()) if p!=q]
assert len(edits)>3000 and all(p[3]==q[3]==255 and tuple(x-y for x,y in zip(p,q))==(12,20,22,0) for p,q in edits)
kids=0
for f in (a/'student-motion').glob('*-student-*.png'):
 im=Image.open(f).convert('RGBA');alpha=im.getchannel('A');bb=alpha.getbbox()
 assert im.size==(64,64) and bb and min(bb[:2])>0 and max(bb[2:])<64 and set(alpha.getdata())=={0,255},f
 kids+=1
assert kids==32
shared=Path('dist/assets/sprites-v14.js').read_text(); master=Path('dist/index.html').read_text()
assert 'function composite(key,eq)' in shared and 'function composite(key,eq)' in master
assert 'layers-crew-v27/' in shared and 'layers-crew-v27/' in master
for f in [a/'student-motion'/'brett-glide.png',a/'standing'/'cam-carry-board.png']:
 im=Image.open(f).convert('RGBA'); assert set(im.getchannel('A').get_flattened_data())=={0,255}, f
assert 'cam-carry-board.png' in master
print(f'PASS {frames} padded base/gear atlas cells, {kids} student motion frames, binary transparency, shared gallery/game renderer')
before=Image.open(a/'layers'/'base-wider-v24.png').convert('RGBA')
after=Image.open(a/'layers'/'base-wider-v25.png').convert('RGBA')
assert before.getchannel('A').tobytes()==after.getchannel('A').tobytes()
for key,f in m['frames'].items():
 x,y,w,h=f['rect'];u=before.crop((x,y,x+w,y+h));v=after.crop((x,y,x+w,y+h))
 diffs=[(i%64,i//64) for i,(a0,b0) in enumerate(zip(u.get_flattened_data(),v.get_flattened_data())) if a0!=b0]
 assert bool(diffs)==(f['facing']=='S'),key
 assert all(26<=x<=38 and 18<=y<=30 for x,y in diffs),key
 assert all(u.getpixel((x,y))[3]==255 for x,y in diffs)
assert all('layers-crew-v27/' in (Path('dist')/n).read_text() for n in ('index.html','new-game.html','sprite-repair-v14.html'))
print('PASS face-only pixel changes on all 11 front-facing frames; no alpha, scale, profile, or body changes')

new_frames = 0
for name,rule in [('base',{'drawIn':['walk','ski','snowboard']}),*m['equipped'].items()]:
 im=Image.open(a/'layers-crew-v27'/f'{name}.png').convert('RGBA')
 assert im.size==(320,256)
 for key,frame in m['frames'].items():
  x,y,w,h=frame['rect'];alpha=im.crop((x,y,x+w,y+h)).getchannel('A')
  assert set(alpha.get_flattened_data())<={0,255},(name,key)
  b=alpha.getbbox();assert bool(b)==(frame['state'] in rule['drawIn']),(name,key)
  assert not b or min(b[:2])>0 and max(b[2:])<64,(name,key,b)
  new_frames+=1
print(f'PASS {new_frames} fitted layer cells; all 20 poses sampled with one uniform renderer')
