"""Renders the grainy mesh backgrounds of design.virtari.com. Every cut follows the slope of the Virtari mark.
Needs numpy and Pillow. Run it, then convert the results to AVIF for apps/docs/src/assets/mesh."""
import numpy as np
from PIL import Image
rng=np.random.default_rng(7)
def noise(w,h,fx,fy,seed):
    r=np.random.default_rng(seed);g=r.random((fy+3,fx+3),dtype=np.float32)
    im=Image.fromarray(g).resize((int(w*(fx+3)/fx),int(h*(fy+3)/fy)),Image.BICUBIC)
    a=np.asarray(im);y=int(h*1.4/fy);x=int(w*1.4/fx);return a[y:y+h,x:x+w]
def srgb(h):return np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
def ramp(t,stops):
    t=np.clip(t,0,1);xs=[s[0] for s in stops];c=np.array([srgb(s[1])**2.2 for s in stops])
    return np.stack([np.interp(t,xs,c[:,i]) for i in range(3)],-1).astype(np.float32)
def S(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
K=.437
def grid(w,h):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);return x/h,y/h
def finish(rgb,grain,seed,name,q):
    r=np.random.default_rng(seed);h,w=rgb.shape[:2]
    out=np.clip(rgb,0,1)**(1/2.2)
    n=r.normal(0,1,(h,w,1)).astype(np.float32)
    out=out+n*grain[...,None]
    Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).save(name+'.webp',quality=q,method=6)
def folds(w,h,seed,scale,cuts,amp):
    """film folds: domain-warped sine sheets, offset along the logo slope on both sides of each cut"""
    x,y=grid(w,h);asp=w/h
    u=x+K*y                       # constant along the blade
    shift=np.zeros_like(x)
    for i,c in enumerate(cuts): shift+=np.where(u>c*asp,((-1)**i)*amp,0)
    n1=noise(w,h,3,2,seed);n2=noise(w,h,5,3,seed+1)
    v=y*1.0+shift+(n1-.5)*1.1+(n2-.5)*.35
    s=x*.55+shift*.7+(n2-.5)*.9
    sheet=.5+.5*np.sin((v*scale+s)*6.283)
    edge=np.abs(((v*scale+s)%1)-.5)*2      # 1 at crease
    return x/asp,y,sheet,edge,n1,n2
def hero(name,dark,w=2000,h=1100):
    x,y,sh,ed,n1,n2=folds(w,h,21,1.25,[.24,.47,.60,.83],.16)
    rise=S(.14,.72,y+(n1-.5)*.5+(x-.5)*.10)
    if dark:
        base=srgb('#101116')**2.2
        col=ramp(sh,[(0,'#0b1026'),(.45,'#1a2f8f'),(.75,'#2f63ee'),(.93,'#7cc0ff'),(1,'#e6f4ff')])
        hot=ramp(sh,[(0,'#1a0a14'),(.5,'#b32a1c'),(.85,'#ff5a3c'),(1,'#ffc2a0')])
    else:
        base=srgb('#fbfcfe')**2.2
        col=ramp(sh,[(0,'#1f3bb0'),(.35,'#2f63ee'),(.7,'#79bdff'),(1,'#f2f9ff')])
        hot=ramp(sh,[(0,'#d9382a'),(.5,'#ff6a45'),(1,'#ffd9c4')])
    e=np.exp(-(((x-.86)/.17)**2+((y-.80)/.34)**2))*1.25
    e=np.clip(e+(n2-.5)*.5*e,0,1)[...,None]
    col=col*(1-e)+hot*e
    col=col*(1+.55*(ed**10))[...,None]
    r=rise[...,None];rgb=base*(1-r)+col*r
    finish(rgb,.012+.055*rise,3,name,62)
def molten(name,w=1600,h=1000):
    x,y,sh,ed,n1,n2=folds(w,h,5,2.1,[.35,.72],.22)
    col=ramp(sh,[(0,'#0a1238'),(.3,'#1f43cf'),(.58,'#49a4ff'),(.8,'#eaf7ff'),(1,'#ffffff')])
    hot=ramp(sh,[(0,'#4a0d1c'),(.35,'#e23a2a'),(.7,'#ff7a4e'),(1,'#ffe3d2')])
    m=S(.50,.62,noise(w,h,4,3,91))[...,None]
    rgb=(col*(1-m)+hot*m)*(1+.8*ed**14)[...,None]
    finish(rgb,np.full((h,w),.07,np.float32),4,name,58)
def contour(name,w=1600,h=1000):
    x,y=grid(w,h);n=.62*noise(w,h,4,3,33)+.28*noise(w,h,7,5,34)+.1*noise(w,h,12,8,35)
    n=(n-n.min())/(n.max()-n.min())
    col=ramp(n,[(0,'#16060d'),(.35,'#5a1020'),(.62,'#e5412c'),(.82,'#ff8a56'),(1,'#ffe9d9')])
    f=n*34;gy,gx=np.gradient(f);g=np.hypot(gx,gy)+1e-4
    d=np.abs(f-np.round(f))/g;line=1-S(.7,1.9,d)
    col=col*(1+.2*line)[...,None]+(line*(.10+.55*n))[...,None]*srgb('#ffd2b0')
    cell=9;yy,xx=np.mgrid[0:h,0:w];a=(xx+yy)*.7071;b=(xx-yy)*.7071
    dd=np.hypot(a%cell-cell/2,b%cell-cell/2);rad=(1-n)*3.1
    dot=1-S(rad-.7,rad+.7,dd);col=col*(1-.5*dot*S(.75,.3,1-n)*(n<.7))[...,None]
    finish(col,np.full((h,w),.05,np.float32),5,name,58)
def film(name,w=1600,h=1000):
    x,y=grid(w,h);n=noise(w,h,3,2,61);n2=noise(w,h,6,4,62)
    t=((x+K*y)*2.6+(n-.5)*2.2+(n2-.5)*.25);p=t%1
    col=ramp(p,[(0,'#0d2a5e'),(.05,'#3f8be0'),(.22,'#a9dcff'),(.6,'#eef9ff'),(.9,'#ffffff'),(1,'#cfefff')])
    glint=np.exp(-((p-.965)/.016)**2);col=col+glint[...,None]*srgb('#ffb59a')*.5
    col*= (.86+.28*n2)[...,None]
    finish(col,np.full((h,w),.045,np.float32),6,name,58)
hero('hero-light',False);hero('hero-dark',True);molten('molten');contour('contour');film('film')
