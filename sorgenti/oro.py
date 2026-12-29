# Decori oro della macchina, disegnati da zero come forme vettoriali -> mappa di rilievo (grigio = altezza).
# Meta' alta: piano (x -.0896..3965, z -.0858..1383). Meta' bassa: braccio visto di fronte (x .02..38, y .95..1.19).
import numpy as np,cv2,sys
from math import *
from PIL import Image,ImageDraw,ImageFont
S=int(sys.argv[1]) if len(sys.argv)>1 else 8192
H=np.zeros((S,S),np.float32)
class Reg:
    def __init__(s,x0,y0,k,oy,flip): s.x0,s.y0,s.k,s.oy,s.f=x0,y0,k,oy,flip
    def p(s,P): P=np.asarray(P,float).reshape(-1,2);return np.c_[(P[:,0]-s.x0)*s.k,s.oy+(P[:,1]-s.y0)*s.f*s.k]
kb=S/.4861;ka=S*.5390625/.24
BED=Reg(-.0896,-.0858,kb,0,1);ARM=Reg(.02,1.19,ka,S*.4609375,-1)
def fill(polys,pad):
    a=np.vstack(polys);x0,y0=np.floor(a.min(0)-pad).astype(int);x1,y1=np.ceil(a.max(0)+pad).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,S),min(y1,S)
    m=np.zeros((max(y1-y0,1),max(x1-x0,1)),np.uint8)
    for q in polys: cv2.fillPoly(m,[np.round((q-[x0,y0])*16).astype(np.int32)],255,cv2.LINE_8,4)
    return m,x0,y0
def put(R,polys,r,amp=1,solchi=(),gap=.00035,base=.42):
    """forma bombata: r = raggio dello smusso, solchi = [(linea, larghezza, profondita')]"""
    gap=max(gap,1e-6);k=R.k;m,x0,y0=fill([R.p(q) for q in polys],gap*k*3+4)
    d=cv2.distanceTransform(m,cv2.DIST_L2,5);t=np.clip(d/(r*k),0,1);h=amp*(base+(1-base)*np.sqrt(1-(1-t)**2))*(m>0)
    for L,w,p in solchi:
        g=np.full(m.shape,255,np.uint8);q=R.p(L)-[x0,y0];cv2.polylines(g,[np.round(q*16).astype(np.int32)],False,0,1,cv2.LINE_8,4)
        e=np.clip(cv2.distanceTransform(g,cv2.DIST_L2,5)/(w*k),0,1);h*=1-p*(1-e*e*(3-2*e))
    o=cv2.distanceTransform(255-m,cv2.DIST_L2,5);v=H[y0:y0+m.shape[0],x0:x0+m.shape[1]]
    f=np.clip((o-gap*k*.5)/(gap*k*.5),0,1);v*=f;np.maximum(v,h,out=v)
def nastro(P,w):
    P=np.asarray(P,float);w=np.broadcast_to(w,len(P));T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-12;N=np.c_[-T[:,1],T[:,0]]*w[:,None]/2
    return np.vstack([P+N,(P-N)[::-1]])
cerchio=lambda c,r,n=48,ry=None:np.array([(c[0]+r*cos(2*pi*i/n),c[1]+(ry or r)*sin(2*pi*i/n)) for i in range(n)])
def foglia(R,b,ang,L,W,curva=.8,lobi=5,amp=.9):
    t=np.linspace(0,1,120);a=ang+curva*t;sp=np.array(b)+np.c_[np.cumsum(np.cos(a)),np.cumsum(np.sin(a))]*L/120
    N=np.c_[-np.sin(a),np.cos(a)];pr=np.sin(pi*t**.72)**.8*W*(1-.25*t);den=.60+.40*np.abs(np.sin(pi*lobi*t**.9))**.55;pr=pr*den+.0002
    s=[(sp[4:-6],W*.13,.75)]
    for i in range(1,lobi+1):
        j=int(119*min(.97,((i-.5)/lobi)**(1/.9)));j0=max(0,j-14)
        for g in(1,-1): s.append((np.array([sp[j0],sp[j]+N[j]*g*pr[j]*.72]),W*.075,.5))
    put(R,[np.vstack([sp+N*pr[:,None],(sp-N*pr[:,None])[::-1]])],W*.62,amp,s)
def fiore(R,c,r,n=8,amp=1,a0=0):
    th=np.linspace(0,2*pi,360,endpoint=False);q=r*(.70+.30*np.abs(np.cos(n*(th-a0)/2))**.7)
    put(R,[np.c_[c[0]+q*np.cos(th),c[1]+q*np.sin(th)]],r*.55,amp*.85,[(np.array([(c[0]+r*.3*cos(a),c[1]+r*.3*sin(a)),(c[0]+r*.72*cos(a),c[1]+r*.72*sin(a))]),r*.10,.75) for a in a0+pi/n+2*pi*np.arange(n)/n])
    q=q*.55;put(R,[np.c_[c[0]+q*np.cos(th+pi/n),c[1]+q*np.sin(th+pi/n)]],r*.3,amp*.95);put(R,[cerchio(c,r*.2)],r*.2,amp)
def voluta(R,c,r,s,giri=1.55,w=.0021,m=1,fi=True,amp=.95):
    """girale: entra da sinistra (m=1), passa sopra (s=-1) o sotto (s=1), si avvita verso il fiore"""
    n=260;u=np.linspace(0,1,n);th=pi+s*u*2*pi*giri if m==1 else -s*u*2*pi*giri
    q=np.where(u*giri<.5,1,1-.70*np.clip((u*giri-.5)/(giri-.5),0,1)**.8)*r;P=np.c_[c[0]+q*np.cos(th),c[1]+q*np.sin(th)]
    if fi:
        for f,l,wd,cu in((.10,.0125,.0036,.9),(.20,.0165,.0044,1.0),(.31,.0150,.0040,1.1),(.42,.0105,.0030,1.2)):
            j=int(n*f);a=atan2(*(P[j+1]-P[j])[::-1]);g=s*m;foglia(R,P[j],a-g*.75,l*r/.018,wd*r/.018,g*cu,4,.8)
        for f in(.56,.74):
            j=int(n*f);a=atan2(*(P[j+1]-P[j])[::-1]);g=s*m;foglia(R,P[j],a+g*.6,.0098*r/.018,.0027*r/.018,-g*.5,3,.75)
    ww=w*(1-.62*u)*np.clip(.55+u*5,0,1);put(R,[nastro(P,ww)],w*.45,amp,[(P[6:-20],w*.12,.45)])
    fiore(R,c,r*.35,7,1)
def perle(R,P,passo,r,amp=.7):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=int(d[-1]/passo)
    for i in range(n+1): s=d[-1]*i/n;put(R,[cerchio((np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])),r,20)],r,amp,gap=.0001)
def arro(x0,y0,x1,y1,r):
    o=[]
    for cx,cy,a in((x1-r,y0+r,-pi/2),(x1-r,y1-r,0),(x0+r,y1-r,pi/2),(x0+r,y0+r,pi)): o+=[(cx+r*cos(a+pi/2*i/16),cy+r*sin(a+pi/2*i/16)) for i in range(17)]
    return np.array(o+o[:2])
def linea(R,P,w,amp=.7): put(R,[nastro(P,w)],w*.5,amp,gap=.0002)
def testo(R,T,c,h,font,sp=.0,amp=1,arco=None):
    """lettere in rilievo; arco=(centro,rx,ry,angolo medio,verso)"""
    K=600;f=ImageFont.truetype(font,K);
    try:f.set_variation_by_axes([6,800])
    except Exception:pass
    cap=-f.getbbox('E',anchor='ls')[1];z=h/cap;ad=[f.getlength(q)*z+sp for q in T];tot=sum(ad)-sp;x=-tot/2
    for q,a in zip(T,ad):
        im=Image.new('L',(K*2,K*2));ImageDraw.Draw(im).text((K//2,int(K*1.4)),q,font=f,fill=255,anchor='ls')
        cs,_=cv2.findContours(np.asarray(im),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
        if cs:
            u=x+(a-sp)/2
            def tr(P):
                P=P[:,0].astype(float);X=(P[:,0]-K/2)*z-(a-sp)/2;Y=-(P[:,1]-K*1.4)*z-h/2
                if arco:
                    (cx,cy),rx,ry,am,ver=arco;an=am+ver*u/((rx+ry)/2);ex,ey=cx+rx*cos(an),cy+ry*sin(an);ta=atan2(ver*ry*cos(an),-ver*rx*sin(an))
                    Y=-Y*1.0;return np.c_[ex+X*cos(ta)-Y*sin(ta),ey+X*sin(ta)+Y*cos(ta)]
                return np.c_[c[0]+u+X,c[1]+Y*(-R.f)]
            put2(R,[tr(P) for P in cs],h*.13,amp)
        x+=a
def put2(R,polys,r,amp):
    k=R.k;P=[R.p(q) for q in polys];a=np.vstack(P);x0,y0=np.floor(a.min(0)-8-r*k).astype(int);w,h_=np.ceil(a.max(0)+8+r*k).astype(int)-(x0,y0);m=np.zeros((h_,w),np.uint8)
    cv2.fillPoly(m,[np.round((q-[x0,y0])*16).astype(np.int32) for q in P],255,cv2.LINE_8,4);e=max(3,int(r*k*.34)*2+1);m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(e,e)))
    d=cv2.distanceTransform(m,cv2.DIST_L2,5);t=np.clip(d/(r*k),0,1);v=H[y0:y0+h_,x0:x0+w];np.maximum(v,amp*(.45+.55*t)*(m>0),out=v)
BOD='ext/bodoni.ttf'
def specchia(R,f,xc):
    f(1,lambda x:x);f(-1,lambda x:2*xc-x)
# ---------- piano
X0,X1,Z0,Z1=-.0896,.3965,-.0858,.1383;xc=(X0+X1)/2
linea(BED,arro(X0+.0042,Z0+.0042,X1-.0042,Z1-.0042,.009),.0013,.75)
perle(BED,arro(X0+.0068,Z0+.0068,X1-.0068,Z1-.0068,.007),.0027,.00085)
linea(BED,arro(X0+.0092,Z0+.0092,X1-.0092,Z1-.0092,.005),.0006,.55)
r=.0145;n=6
for zc,vs in((Z0+.0285,1),(Z1-.0285,-1)):
    def lato(m,fx):
        for i in range(n):
            c=(fx(xc+.0165+r+2*r*i),zc);voluta(BED,c,r,(1 if i%2 else -1)*vs,m=m,w=.0021)
        e=fx(xc+.0165+2*r*n);g=vs
        # angolo: ventaglio di acanto che gira lungo il lato corto
        voluta(BED,(e+m*.0045,zc+g*.0325),.0070,m*g,m=m,w=.0015,giri=1.4)
        for a,l in((-.95,.018),(-.35,.022),(.3,.024),(.95,.023),(1.5,.025)): foglia(BED,(e+m*.003,zc+g*.001),(a*g if m==1 else pi-a*g),l*.92,.0036,.35*g*m,5,.85)
        fiore(BED,(e+m*.0035,zc),.0078,9)
        for k_ in(): voluta(BED,(e+m*.0085,zc+g*(.040+.0215*k_)),.0082,m*g*(1 if k_ else -1),m=m,w=.0014,giri=1.4) if k_<1 else None
    specchia(BED,lato,xc)
    for a,l in((0,.021),(.62,.018),(-.62,.018),(1.2,.0155),(-1.2,.0155)): foglia(BED,(xc,zc-vs*.0135),vs*pi/2+a,l*1.25,.0036,-a*.35,5,.9)
    fiore(BED,(xc,zc-vs*.0125),.0055,8)
# medaglione con il guanto
C=(xc,(Z0+Z1)/2);ov=lambda q,n=200:np.array([(C[0]+q*1.5*cos(2*pi*i/n),C[1]+q*sin(2*pi*i/n)) for i in range(n+2)])
A=.047
linea(BED,ov(A),.0018,.95);perle(BED,ov(A-.0024),.0027,.00095,.8);linea(BED,ov(A-.0046),.0007,.6);linea(BED,ov(A-.0150),.0007,.6);linea(BED,ov(A-.0167),.0012,.85)
for i in range(84):
    a=2*pi*i/84;q=A-.0182;put(BED,[nastro([(C[0]+1.5*q*j*cos(a),C[1]+q*j*sin(a)) for j in(.62+.1*(i%2),.8,.985)],[.00025,.0007,.0011])],.0005,.4,gap=.0001)
testo(BED,'DUECCI GUANTI',C,.0066,BOD,.0021,1,(C,1.5*(A-.0098),A-.0098,-pi/2,1))
testo(BED,'NAPOLI',C,.0066,BOD,.0030,1,(C,1.5*(A-.0098),A-.0098,pi/2,-1))
for m in(1,-1):
    for j in range(6):
        a=pi/2-m*(.62+.17*j);q=A-.0098;foglia(BED,(C[0]+1.5*q*cos(a),C[1]+q*sin(a)),atan2(-m*cos(a),m*1.5*sin(a))+(.45 if j%2 else -.45),.0082,.0017,0,2,.8)
def mano(c,s):
    P=lambda x,y:(c[0]+x*s,c[1]-y*s);F=[((-.19,.16),(-.33,.60),.082),((-.07,.22),(-.12,.80),.086),((.07,.22),(.09,.83),.088),((.19,.16),(.29,.70),.082),((.16,-.12),(.50,.22),.088)]
    for a,b,w in F:
        t=np.linspace(0,1,20);L=np.array([P(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u) for u in t]);an=atan2(*(L[-1]-L[0])[::-1])
        cap=[(L[-1][0]+w*s*cos(an+q),L[-1][1]+w*s*sin(an+q)) for q in np.linspace(pi/2,-pi/2,16)];N=nastro(L,w*2*s)
        put(BED,[np.vstack([N[:20],cap,N[20:]])],w*s*.9,.95,gap=.0002)
    put(BED,[np.array([P(*q) for q in((-.28,.24),(-.10,.33),(.08,.33),(.28,.25),(.27,-.06),(.20,-.34),(.27,-.62),(-.27,-.62),(-.20,-.34),(-.28,-.05))])],s*.12,1,[(np.array([P(x,.16),P(x*.8,-.2)]),s*.022,.7) for x in(-.13,0,.13)]+[(np.array([P(-.3,-.36),P(.3,-.36)]),s*.022,.7),(np.array([P(-.3,-.53),P(.3,-.53)]),s*.015,.5)],gap=0)
mano((C[0],C[1]+.0015),.0245)
# ---------- braccio
yb=1.1425;xp=.170;w2,h2=.0555,.0165
def bracc(m,fx):
    e=fx(xp+w2)
    foglia(ARM,(e,yb+.009),(.25 if m==1 else pi-.25),.026,.0040,.5*m,5,.85);foglia(ARM,(e,yb-.009),(-.25 if m==1 else pi+.25),.026,.0040,-.5*m,5,.85)
    voluta(ARM,(e+m*.0125,yb),.0110,1,m=m,w=.0019);voluta(ARM,(e+m*.0325,yb),.0090,-1,m=m,w=.0016)
    for a in(-.5,0,.5): foglia(ARM,(e+m*.0415,yb),(a if m==1 else pi-a),.016 if a else .021,.0028,-a*.7*m,4,.85)
    fiore(ARM,(e+m*.042,yb),.0038,8)
bracc(-1,lambda x:2*xp-x)
rq=lambda a,b,q:arro(xp-a,yb-b,xp+a,yb+b,q)
H_=H
put(ARM,[rq(w2,h2,.004)],.0009,.30,base=.6)
linea(ARM,rq(w2-.0008,h2-.0008,.0036),.0016,.95);perle(ARM,rq(w2-.0030,h2-.0030,.0022),.0026,.00085,.8);linea(ARM,rq(w2-.0050,h2-.0050,.001),.0007,.7)
# fondo della targa: nero, cosi' le lettere d'oro staccano
q=ARM.p(rq(w2-.0055,h2-.0055,.0006));H[int(q[:,1].min()):int(q[:,1].max()),int(q[:,0].min()):int(q[:,0].max())]=0
testo(ARM,'DUECCI',(xp,yb),.0142,BOD,.0042,1)
# medaglione della spalla
c=(.318,1.146)
for i in range(20): foglia(ARM,(c[0]+.0145*cos(2*pi*i/20),c[1]+.0145*sin(2*pi*i/20)),2*pi*i/20,.0135 if i%2 else .0105,.0024,.25,3,.85)
O=lambda q:cerchio(c,q,120)
linea(ARM,np.vstack([O(.0165),O(.0165)[:2]]),.0017,.95);perle(ARM,np.vstack([O(.0143),O(.0143)[:1]]),.0024,.0008,.8);fiore(ARM,c,.0120,12)
for m,x in((1,xp+w2),):
    foglia(ARM,(x,yb+.009),.25,.024,.0038,.5,5,.85);foglia(ARM,(x,yb-.009),-.25,.024,.0038,-.5,5,.85);voluta(ARM,(x+.0125,yb),.0110,1,w=.0019);voluta(ARM,(x+.0325,yb+.001),.0085,-1,w=.0016)
# base della colonna
b=(.324,.968)
for m in(1,-1):
    voluta(ARM,(b[0]+m*.0135,b[1]+.002),.0088,1,m=m,w=.0016);foglia(ARM,(b[0]+m*.022,b[1]-.004),(0.1 if m==1 else pi-.1),.013,.0028,.5*m,4,.85)
for a,l in((0,.026),(.55,.021),(-.55,.021)): foglia(ARM,(b[0],b[1]),pi/2+a,l,.0036,-a*.5,5,.9)
fiore(ARM,(b[0],b[1]),.0052,8)
# filetto che segue la sagoma del braccio
s=np.asarray(Image.open('sagoma.png').convert('RGB')).astype(int);s=(s.max(2)<60)|(s[...,0]-s[...,2]>22)
s=cv2.morphologyEx(s.astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8));nl,lb,st,_=cv2.connectedComponentsWithStats(s);s=np.where(lb==1+np.argmax(st[1:,4]),255,0).astype(np.uint8)
cs,_=cv2.findContours(s,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(s,cs,-1,255,-1);u=.36/s.shape[1]
d=cv2.distanceTransform(cv2.copyMakeBorder(s,2,2,2,2,cv2.BORDER_CONSTANT,value=0),cv2.DIST_L2,5)[2:-2,2:-2]*u;d=cv2.GaussianBlur(d,(0,0),15)
ys,yh=int(S*.4609375),S-int(S*.4609375);D=cv2.resize(d,(int(.36*ka),yh),interpolation=cv2.INTER_CUBIC);v=H[ys:,:D.shape[1]]
free=cv2.erode((cv2.resize(v,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA)<.02).astype(np.uint8),np.ones((9,9),np.uint8));free=cv2.resize(free,(v.shape[1],v.shape[0]))
q=ARM.p(rq(w2+.001,h2+.001,.001))-[0,ys];free[int(q[:,1].min()):int(q[:,1].max()),int(q[:,0].min()):int(q[:,0].max())]=0
for q,w in((.0100,.0010),(.0118,.00045)): t=np.clip(1-np.abs(D-q)/(w/2),0,1);np.maximum(v,np.where(t>0,.35+.3*np.sqrt(t),0)*free,out=v)
H=cv2.GaussianBlur(H,(0,0),S/8192*1.1)
im=Image.fromarray((H.clip(0,1)*255).astype('uint8'));im.save('oro.png');print(H.mean())
