import sys,glob,os
from PIL import Image,ImageOps
for f in glob.glob('dl/*.img'):
  n=os.path.basename(f)[:-4]
  try:
    im=ImageOps.exif_transpose(Image.open(f))
    if n.startswith('logo'): im.save(f'dl/{n}.png');print(n,im.size,im.mode);continue
    w=1300 if n in('bocelli','marina','milano','milano2','storia') else 1000
    s=im.size;im=im.convert('RGB');im.thumbnail((w,w),Image.LANCZOS);im.save(f'site/assets/foto/{n}.webp',quality=84,method=5)
  except Exception as e: print('KO',n,e)
