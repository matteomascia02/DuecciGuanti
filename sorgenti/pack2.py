from PIL import Image
import numpy as np,json,base64
A='site/assets/'
def sv(src,out,s,q): Image.open(src).convert('RGB').resize((s,s),Image.LANCZOS).save(A+out,quality=q,method=4)
from concurrent.futures import ThreadPoolExecutor as P
J=[('ext/pelleN.png','pelle-normale-4k.webp',4096,82),('ext/pelleC.png','pelle-colore-4k.webp',4096,74),('ext/pelleN.png','pelle-normale-2k.webp',2048,84),('ext/pelleC.png','pelle-colore-2k.webp',2048,78),('ext/pelleR.png','pelle-ruvida-2k.webp',2048,78),('ext/main4k.png','macchina-4k.webp',4096,88)]
with P(4) as p: list(p.map(lambda j:sv(*j),J))
c=np.asarray(Image.open('hd/oak_c.jpg').convert('RGB')).astype(float);g=c.mean(2,keepdims=True);g=(g-g.mean())*1.0;o=np.array([196,186,172])+g+(c-c.mean(2,keepdims=True)-(c-c.mean(2,keepdims=True)).mean((0,1)))*.4
Image.fromarray(o.clip(0,255).astype('uint8')).save(A+'legno.webp',quality=82)
json.dump(base64.b64encode(open('hd/studio_small_09.hdr','rb').read()).decode(),open(A+'studio.json','w'))
