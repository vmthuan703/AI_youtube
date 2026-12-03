"""blender/tex.py — 3.5.0 painted textures of the Blender sets (walls with a dado, damp streaks and chips; cement tiles; wood; ceiling...).

  python blender/tex.py        (opencv-python; writes blender/tex/*.jpg. Already run: the pictures ship with the kit)
"""
import os
import numpy as np,cv2,sys
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'tex');os.makedirs(O,exist_ok=True);R=np.random.default_rng(3)
def noise(h,w,s,o=4):
    a=np.zeros((h,w),np.float32);k=1
    for i in range(o):
        n=R.random((max(2,h//(s>>i or 1)+2),max(2,w//(s>>i or 1)+2)),np.float32);a+=k*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC);k*=.5
    return (a-a.min())/(a.max()-a.min())
def hexc(c):return np.array([int(c[i:i+2],16) for i in(5,3,1)],np.float32)
def mix(a,b,k):return a*(1-k[...,None])+b*k[...,None]
def wall(top,low,light,dado_a=None,dado_b=None,thr=1.0):
    # wall 9 x 3.6 m
    W,H=2560,1024;m=W/9;im=np.ones((H,W,3),np.float32)*hexc(top);y=(np.arange(H)[:,None]/m).repeat(W,1);ht=3.6-y
    im=mix(im,hexc(low),noise(H,W,500)*.55);im=mix(im,hexc(light),(noise(H,W,160)>.6)*.35)
    dado=hexc(dado_a or top)*np.ones((H,W,3),np.float32);dado=mix(dado,hexc(dado_b or low),noise(H,W,300)*.6);dado=mix(dado,(np.minimum(255,hexc(dado_a)*1.35) if dado_a else hexc(light)),(noise(H,W,60)>.72)*.35)
    edge=1.2+.006*np.sin(np.arange(W)/90)[None,:];k=(ht<edge).astype(np.float32);im=mix(im,dado,k);im[(np.abs(ht-edge)<.025)]=hexc(dado_b or low)*(.85 if dado_a else 1)
    # worn chips showing plaster near the floor, damp streaks from the top, hand marks line
    ch=(noise(H,W,70,5)+.35*np.clip(1-ht/.9,0,1)>thr)&(ht<1.15);er=cv2.dilate(ch.astype(np.uint8),np.ones((5,5)))>0;im[er]=im[er]*.65;im[ch]=hexc('#e2d6b4')
    st=noise(1,W,60)[0]**3;L=st*1.3+.12;f=np.clip((ht-(3.6-L))/L,0,1)*(.25+.75*(noise(H,W,24)));im=mix(im,hexc('#a98c5c'),f*.3)
    im=mix(im,hexc('#7d6b48'),np.clip(.22-ht,0,.22)/.22*.6*noise(H,W,40));im=mix(im,hexc('#b5985e'),np.exp(-((ht-1.45)/.12)**2)*.35*noise(H,W,120))
    for _ in range(7): # cracks
        x=R.integers(0,W);yy=R.integers(0,H//2);a=R.random()*1.2+.9
        for i in range(160):
            x2=x+np.cos(a)*6;y2=yy+np.sin(a)*6;cv2.line(im,(int(x),int(yy)),(int(x2),int(y2)),tuple(map(float,hexc('#9a7b4a'))),1,cv2.LINE_AA);x,yy=x2,y2;a+=R.normal()*.35
            if R.random()<.02:break
    return im
for n,a in {'wall':('#f5e6b8','#ebcf90','#f7ebc0','#5c977c','#427a64'),'wall_blue':('#e6ecec','#c8d6da','#f6f8f4','#6f9fb8','#4f7f9c'),
            'wall_cream':('#f4ead6','#e4d2b0','#fbf5e6',None,None,1.25),'wall_ochre':('#f0cf7c','#dcae58','#f8e2a4'),'wall_pink':('#f0cfc0','#dcae9c','#f8e4da'),'wall_mint':('#cfe4d2','#a8cbb0','#e6f2e6')}.items():
    cv2.imwrite(f'{O}/{n}.jpg',wall(*a).clip(0,255),[1,88])
# floor 9x9, 40 cm cement tiles
N=2048;m=N/9;t=.3;f=np.ones((N,N,3),np.float32);n=30;px=N/n
for i in range(n):
    for j in range(n):
        c=hexc('#c98a63')*(1+R.normal()*.05)+R.normal(0,3,3);x0,x1,y0,y1=int(i*px),int((i+1)*px),int(j*px),int((j+1)*px);f[y0:y1,x0:x1]=c
        cx,cy=(x0+x1)//2,(y0+y1)//2;d=int(px*.3)
        cv2.fillConvexPoly(f,np.array([[cx-d,cy],[cx,cy-d],[cx+d,cy],[cx,cy+d]]),tuple(map(float,hexc('#e0bb8c' if (i+j)%2 else '#8f5a48'))))
for i in range(n+1):
    for a in((0,1),):
        p=int(i*px);f[:,max(0,p-1):p+1]=hexc('#7d513f');f[max(0,p-1):p+1,:]=hexc('#7d513f')
xx,yy=np.meshgrid(np.arange(N)/m-4.5,np.arange(N)/m-4.5);wear=np.exp(-(xx/.6)**2)+np.exp(-((yy+2.9)/.5)**2);f=mix(f,hexc('#dcc0a0'),np.clip(wear,0,1)*.28*noise(N,N,90));f=mix(f,hexc('#6e4636'),noise(N,N,200)**2*.35);cv2.imwrite(O+'/floor.jpg',f,[1,90])
def wood(name,a,b,d):
    s=1024;g=cv2.resize(R.random((s,26)).astype(np.float32),(s,s),interpolation=cv2.INTER_CUBIC)*.5
    y=np.arange(s)[:,None];x=np.arange(s)[None,:];wv=noise(s,s,256)*26+x*.14;g=.5+.5*np.sin(wv+noise(s,s,64)*2);g=g*.6+cv2.resize(R.random((12,s)).astype(np.float32),(s,s))*.4
    i=mix(np.ones((s,s,3),np.float32)*hexc(a),hexc(b),g*.8)
    for p in range(0,s,s//4): i[:,p:p+4]=hexc(d)
    sc=(noise(s,s,40)>.8)*.3;i=mix(i,hexc('#e8c694'),sc);cv2.imwrite(f'{O}/{name}.jpg',i,[1,90])
wood('wood','#cf955a','#a9703c','#6b4226');wood('dark','#8e5c38','#734628','#4a2c1a')
c=mix(np.ones((1024,1024,3),np.float32)*hexc('#f7f2e6'),hexc('#e6dcc6'),noise(1024,1024,300)**2*.5);cv2.imwrite(O+'/ceil.jpg',c,[1,90])

def flat(name,a,b,s1,k,c=None,s2=24,th=.74):
    d=mix(np.ones((1024,1024,3),np.float32)*hexc(a),hexc(b),noise(1024,1024,s1)*k)
    if c: d=mix(d,hexc(c),(noise(1024,1024,s2,3)>th)*.38)
    return d
xs=np.arange(1024)
cv2.imwrite(O+'/concrete.jpg',flat('c','#a8a49c','#87837c',200,.7,'#c4bfb4'),[1,88])
cv2.imwrite(O+'/asphalt.jpg',flat('a','#6a686e','#54525a',220,.7,'#85828a',10),[1,88])
cv2.imwrite(O+'/grass.jpg',flat('g','#86a855','#5f8440',60,.9),[1,88])
t=flat('r','#c9603c','#7a3a2a',120,.5)*(.78+.22*np.sin(xs/1024*np.pi*16)[None,:,None]);t[::128]=hexc('#6a3022');cv2.imwrite(O+'/rooftile.jpg',t.clip(0,255),[1,88])
t=flat('t','#9fb0b8','#8a9aa2',200,.6,'#a8643c',160,.7)*(.8+.2*np.sin(xs/1024*np.pi*32)[None,:,None]);cv2.imwrite(O+'/tin.jpg',t.clip(0,255),[1,88])
t=flat('w','#e8e2d4','#d2cabb',256,.6)
for i in range(0,1024,256): t[i:i+4]=hexc('#b0a898');t[:,i:i+4]=hexc('#b0a898')
cv2.imwrite(O+'/tile_white.jpg',t,[1,88])
