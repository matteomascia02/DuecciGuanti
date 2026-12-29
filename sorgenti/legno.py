from PIL import Image
import zipfile,io,numpy as np
A='site/assets/'
z=zipfile.ZipFile('legni3/w.zip');g=lambda k:Image.open(io.BytesIO(z.read('Wood092_4K-JPG_'+k+'.jpg')))
c=np.asarray(g('Color').convert('RGB').resize((2048,2048),3)).astype(float);l=c@[.3,.59,.11];m=c.mean((0,1))
o=(c-m)*.8+(l-l.mean())[...,None]*1.5+np.array([150,112,78])
Image.fromarray(o.clip(0,255).astype('uint8')).save(A+'legno.webp',quality=74,method=6)
n=np.asarray(g('NormalGL').convert('RGB').resize((2048,2048),3)).astype(float);q=np.asarray(g('Roughness').convert('L').resize((2048,2048),3)).astype(float)
k=lambda a,s:((a-a.mean())*s+128).clip(0,255)
Image.fromarray(np.dstack([k(n[...,0],4),k(n[...,1],4),k(q,5)]).astype('uint8')).save(A+'legno-rilievo.webp',quality=72,method=6)
