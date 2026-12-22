from pathlib import Path
from PIL import Image
import json
root=Path('dist/terrain-park'); assets=root/'assets'; poses={}; slots=['body','board','poles','jacket','pants','boots','bindings','gloves','helmet','goggles']; ids=['jacket','insulated_jacket','pants','blackpants','snow_pants','gloves','riding_gloves','boots','snowboard_boots','board','all_mountain_snowboard','splitboard','bindings','snowboard_bindings','helmet','ski_helmet','goggles','ski_goggles','ski_poles']
for pose in ['downhill','left','right','ollie','nollie','nosepress','tailpress','wipeout','slide']:
 name='rear-'+pose; src=assets/(name+'.png'); folder=assets/'outfits'/pose
 if not src.exists(): continue
 base=Image.open(src).convert('RGBA'); size=base.size; layers={}; options={}; bare={}; issues=[]
 def register(output,key,f):
  if not f.exists(): return
  im=Image.open(f).convert('RGBA')
  if im.size!=size: issues.append(f'{f.name}: {im.size} != {size}');return
  output[key]=str(f.relative_to(root))
 for slot in slots:
  register(layers,slot,folder/f'default-{slot}.png');register(bare,slot,folder/f'bare-{slot}.png')
 for id in ids:
  fname={'helmet':'bike-helmet','goggles':'fog-machines-goggles'}.get(id,id.replace('_','-'));register(options,id,folder/('option-'+fname+'.png'))
 comp=Image.new('RGBA',size)
 for path in layers.values():comp.alpha_composite(Image.open(root/path).convert('RGBA'))
 def visible(im):return [(r,g,b,a) if a else (0,0,0,0) for r,g,b,a in im.getdata()]
 exact=bool(layers) and visible(comp)==visible(base) and not any('default-' in i for i in issues)
 meta={}
 if (folder/'manifest.json').exists():meta=json.loads((folder/'manifest.json').read_text())
 poses[name]={'size':list(size),'anchor':meta.get('anchor',[56,110]),'defaults':meta.get('defaults',{}),'order':slots,'layers':layers,'options':options,'bare':bare,'baselineExact':exact,'issues':issues,'approval':meta.get('approvalStatus','review only')}
 print(name,'baseline exact:',exact,'options:',len(options),'bare:',len(bare),'issues:',issues)
(root/'park-outfit-manifest.js').write_text('window.ParkOutfitManifest='+json.dumps({'poses':poses},indent=2)+';\n')
