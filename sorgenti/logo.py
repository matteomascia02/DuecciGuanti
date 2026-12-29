import numpy as np,potrace
from PIL import Image
i=Image.open('site/assets/logo.webp').split()[-1];K=6
i=i.resize((900*K,86*K),Image.BICUBIC);a=np.pad(np.asarray(i)>127,K)
pl=potrace.Bitmap(Image.fromarray(np.where(a,0,255).astype('uint8')),blacklevel=.5).trace(turdsize=20,alphamax=1.0,opttolerance=1.2)
f=lambda p:f"{(p.x-K)/K:.1f} {(p.y-K)/K:.1f}"
sub=[]
for c in pl:
    d='M'+f(c.start_point);xs=[c.start_point.x]
    for s in c.segments:
        if s.is_corner:d+=f'L{f(s.c)}L{f(s.end_point)}'
        else:d+=f'C{f(s.c1)} {f(s.c2)} {f(s.end_point)}'
        xs.append(s.end_point.x)
    sub.append(((min(xs)-K)/K,(max(xs)-K)/K,d+'Z'))
sub.sort(key=lambda s:s[0]-s[1]);L=[]
for a0,a1,d in sub:
    for l in L:
        if a0>=l[0]-1 and a1<=l[1]+1:l[2]+=d;break
    else:L.append([a0,a1,d])
L.sort();print(len(L),[(round(l[0]),round(l[1])) for l in L],sum(len(l[2]) for l in L))
def svg(ls,k0):
    x0,x1=ls[0][0]-1.5,ls[-1][1]+1.5
    return f'<svg viewBox="{x0:.1f} -1.5 {x1-x0:.1f} 89" style="--l:{(x1-x0)/900:.3f}">'+''.join(f'<path style="--i:{k0+j}" pathLength="1" d="{l[2]}"/>' for j,l in enumerate(ls))+'</svg>'
open('logo-svg.html','w').write(svg(L[:6],0)+svg(L[6:],6))
