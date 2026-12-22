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
for f in (a/'student-motion').glob('*.png'):
 im=Image.open(f).convert('RGBA');alpha=im.getchannel('A');bb=alpha.getbbox()
 assert im.size==(64,64) and bb and min(bb[:2])>0 and max(bb[2:])<64 and set(alpha.getdata())=={0,255},f
 kids+=1
assert kids==32
assert Path('dist/assets/sprites-v14.js').read_text() in Path('dist/index.html').read_text()
print(f'PASS {frames} padded base/gear atlas cells, {kids} student motion frames, binary transparency, shared gallery/game renderer')
