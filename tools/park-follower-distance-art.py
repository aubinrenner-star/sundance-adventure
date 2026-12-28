"""Pre-render the existing approved normal riding artwork at native park pixel sizes.
No character redraws or perspective adaptations. Keeps original silhouettes and clothing.
"""
from PIL import Image
from pathlib import Path
root=Path('dist/assets/characters')
out=root/'park-followers';out.mkdir(exist_ok=True)
for f in sorted((root/'finale').glob('*-ride.png')):
 im=Image.open(f).convert('RGBA');atlas=Image.new('RGBA',(64,21*42))
 for h in range(4,21):
  w=max(4,round(h*im.width/im.height*2));lo=im.resize((w,h*2),Image.Resampling.BOX)
  alpha=lo.getchannel('A')
  lo=lo.convert('RGB').quantize(colors=12,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGBA')
  lo.putalpha(alpha.point(lambda v:255 if v>=105 else 0));atlas.alpha_composite(lo,(0,h*42))
 atlas.save(out/(f.stem.removesuffix('-ride')+'-lod.png'))
