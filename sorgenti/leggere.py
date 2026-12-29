from PIL import Image
import os
A='site/assets/';L=Image.LANCZOS
def sv(im,o,s,q): im.convert('RGB').resize((s,s),L).save(A+o,quality=q,method=6);print(o,os.path.getsize(A+o))
sv(Image.open(A+'pelle-colore-2k.webp'),'pelle-colore-1k.webp',1024,76)
sv(Image.open(A+'pelle-normale-2k.webp'),'pelle-normale-1k.webp',1024,82)
sv(Image.open(A+'oro-rilievo-4k.webp'),'oro-rilievo-2k.webp',2048,86)
sv(Image.open(A+'pelle-ruvida-1k.webp'),'pelle-ruvida-1k.webp',1024,66)
sv(Image.open('site_v5/assets/legno.webp'),'legno.webp',2048,62)
