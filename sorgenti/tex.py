from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,colorsys,glob
# shears: teal -> black lacquer
a=np.asarray(Image.open('ext/shears0.png').convert('RGB')).astype(float)
sat=(a.max(2)-a.min(2))/(a.max(2)+1); teal=np.clip((a[...,1]-a[...,0]-14)/30,0,1)[...,None]
g=a.mean(2,keepdims=True)
Image.fromarray((a*(1-teal)+teal*(g*.12+np.array([6,5,6]))).clip(0,255).astype('uint8')).save('ext/shears0n.png')
# main: 2x + brand plate
m=Image.open('ext/singer12.png').convert('RGB').resize((2048,2048),Image.LANCZOS)
m.crop((840,1390,1200,1580)).transpose(1).resize((1440,760)).save('d1.png')
m.crop((1020,480,1260,840)).transpose(1).resize((960,1440)).save('d2.png')
m.save('ext/singer12n.png')
import math
def plate(m,s,r,h):
    dx,dy=r[0]-s[0],r[1]-s[1];L=math.hypot(dx,dy)+14;ang=math.degrees(math.atan2(-dy,dx));k=6
    t=Image.new('RGB',(int(L*k),int(h*k)),(4,4,4));d=ImageDraw.Draw(t);W,H=t.size;gold=(150,122,42)
    d.rectangle((0,0,W-1,H-1),outline=gold,width=k*2)
    f=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf',int(H*.72));txt='DUECCI'
    ws=[d.textlength(c,font=f) for c in txt];gap=(W-10*k-sum(ws))/6;x=5*k+gap/2
    for c,w in zip(txt,ws): d.text((x,H/2),c,font=f,fill=gold,anchor='lm');x+=w+gap
    a=Image.new('L',t.size,255).rotate(ang,expand=True,resample=Image.BICUBIC);t=t.rotate(ang,expand=True,resample=Image.BICUBIC)
    sz=(t.width//k,t.height//k);cx,cy=(s[0]+r[0])/2,(s[1]+r[1])/2
    m.paste(t.resize(sz,Image.LANCZOS),(round(cx-sz[0]/2),round(cy-sz[1]/2)),a.resize(sz,Image.LANCZOS))
plate(m,(1108,1469),(952,1460),34); plate(m,(1168,563),(1099,686),34)
m.save('ext/singer12n.png')
