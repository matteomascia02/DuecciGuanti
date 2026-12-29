# Texture della macchina: lacca nera, oro nitido, acciaio pulito. Pelle: foto 4K Poly Haven (CC0).
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,math
L=Image.LANCZOS;sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
b0=Image.open('ext/singer12.png').convert('RGB');b=np.asarray(b0).astype(np.float32);mr=np.asarray(Image.open('ext/singer13.png').convert('RGB')).astype(np.float32)
mx=b.max(2);r,g,bl=b[...,0],b[...,1],b[...,2]
gold=np.where((r<g*1.27)&(bl<r*.55),mx,0)/84.          # oro
steel=np.where((bl>r*.66),mx,0)/62.                      # metallo e ruggine chiara
wood=(r>g*1.2)&(bl<r*.66)&(mx>22)&~((r<g*1.27)&(bl<r*.45))
up=lambda m,s:np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).resize((s,s),L)).astype(np.float32)/255
S=4096;G=sm(.3,.55,up(gold,S));M=sm(.45,.75,up(steel,S))*(1-G);W=sm(.4,.6,up(wood.astype(np.float32),S))*(1-G)*(1-M)
cl=Image.fromarray((M*255).astype('uint8'));M=np.maximum(M,np.asarray(cl.resize((1024,1024),L).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(13)).resize((S,S),L)).astype(np.float32)/255*(1-G)*(1-W))
G=G*0 # l'oro ora e' in oro.py
lum=up(b.mean(2)/255,S)[...,None]
out=np.zeros((S,S,3),np.float32)+np.array([5,5,6])
out=out*(1-W[...,None])+W[...,None]*(lum*230+12)
out=out*(1-M[...,None])+M[...,None]*(np.array([176,177,180])*(.78+.3*sm(.2,.6,lum)))
ric=(.4+.72*sm(.5,1.02,up(gold/1.1,S)))[...,None];out=out*(1-G[...,None])+G[...,None]*np.array([196,158,86])*ric
m=Image.fromarray(out.clip(0,255).astype('uint8'))
def plate(s,r,h):
    s=(s[0]*2,s[1]*2);r=(r[0]*2,r[1]*2);h*=2;dx,dy=r[0]-s[0],r[1]-s[1];l=math.hypot(dx,dy)+28;ang=math.degrees(math.atan2(-dy,dx));k=4
    t=Image.new('RGB',(int(l*k),int(h*k)),(5,5,6));d=ImageDraw.Draw(t);w,H=t.size;au=(196,158,86)
    d.rectangle((k,k,w-1-k,H-1-k),outline=au,width=k*3)
    f=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf',int(H*.7));T='DUECCI';ws=[d.textlength(c,font=f) for c in T];gap=(w-20*k-sum(ws))/6;x=10*k+gap/2
    for c,q in zip(T,ws): d.text((x,H/2),c,font=f,fill=au,anchor='lm');x+=q+gap
    a=Image.new('L',t.size,255).rotate(ang,expand=True,resample=Image.BICUBIC);t=t.rotate(ang,expand=True,resample=Image.BICUBIC);z=(t.width//k,t.height//k);c=((s[0]+r[0])/2,(s[1]+r[1])/2)
    m.paste(t.resize(z,L),(round(c[0]-z[0]/2),round(c[1]-z[1]/2)),a.resize(z,L))
m.save('ext/main4k.png')
f=np.asarray(m.resize((2048,2048),L)).astype(np.float32);Gd=sm(12,45,f[...,0]-f[...,2]);Md=sm(60,120,f.min(2))*(1-Gd)
Wd=np.asarray(Image.fromarray((W*255).astype('uint8')).resize((2048,2048),L))/255.
v=up(mr[...,1]/255,2048);n=v-np.asarray(Image.fromarray((v*255).astype('uint8')).filter(ImageFilter.GaussianBlur(24)))/255.
ro=.13+n*.25;ro=ro*(1-Gd)+Gd*(.3+n*.3);ro=ro*(1-Md)+Md*(.27+n*.5);ro=ro*(1-Wd)+Wd*.55
orm=np.stack([np.full_like(ro,255),ro.clip(.05,1)*255,np.maximum(Gd,Md)*255],2);Image.fromarray(orm.clip(0,255).astype('uint8')).save('ext/mainORM.png')
for n_,i in(('needle',24),('rot',18),('circle',27),('addons',0)):
    ext='png' if i==18 else 'jpeg';c=np.asarray(Image.open(f'ext/singer{i}.{ext}').convert('RGB')).astype(np.float32);l=c.mean(2)/255;hi=sm(.03,.1,l) if n_ in('rot','circle') else sm(.1,.3,l)
    Image.fromarray(np.repeat(((1-hi)*8+hi*(150+70*l))[...,None],3,2).clip(0,255).astype('uint8')).save(f'ext/{n_}B.png')
    q=np.asarray(Image.open(f'ext/singer{i+1}.png').convert('RGB')).astype(np.float32).copy();q[...,1]=np.clip(q[...,1]*(.5 if n_!='circle' else .7),28,255);q[...,2]=np.asarray(Image.fromarray((hi*255).astype('uint8')).resize(q.shape[1::-1]));q[...,0]=255;Image.fromarray(q.astype('uint8')).save(f'ext/{n_}O.png')
import sys;sys.exit()
A=lambda k:Image.open(f't4/leather_red_02.{k}.4k.jpg')
c=np.asarray(A('coll1').convert('L')).astype(np.float32);print('col media',c.mean(),c.std())
lo=np.asarray(Image.fromarray(c.astype('uint8')).resize((256,256),L).filter(ImageFilter.GaussianBlur(20)).resize((4096,4096),Image.BICUBIC)).astype(np.float32)
det=(c-lo)/255*.9;ao=np.asarray(A('AO').convert('L')).astype(np.float32)/255;print('ao',ao.mean(),ao.std())
macchie=(lo-lo.mean())/255*1.5
Image.fromarray(((.82+det+macchie)*(1-(1-ao)*.9)*255).clip(0,255).astype('uint8')).save('ext/pelleC.png')
R=np.asarray(A('Rough').convert('L')).astype(np.float32);print('rough',R.mean(),R.std())
Image.fromarray((np.clip(.5+(R-R.mean())/255*1.1,.12,.95)*255).astype('uint8')).save('ext/pelleR.png')
A('nor_gl').convert('RGB').save('ext/pelleN.png')
