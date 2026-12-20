# cắt sát viền, loang màu ra vùng trong suốt, tạo bản đồ khối (normal) để thẻ ăn đèn tròn như có khối
import json, numpy as np, os
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ThreadPoolExecutor
import sys; ID=sys.argv[1]; D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'ra',''); M=json.load(open(D+ID+'.json',encoding='utf8')); bx,by,_,_=M['box']
def lam(a):
    v,n,sc=a; f=f'{D}the_{ID}/{v}_{n}.png'; im=np.array(Image.open(f).convert('RGBA')); A=im[...,3]
    ys,xs=np.where(A>4)
    if not len(xs): os.remove(f); return
    p=sc*2; x0,x1,y0,y1=max(0,xs.min()-p),min(A.shape[1],xs.max()+p+1),max(0,ys.min()-p),min(A.shape[0],ys.max()+p+1)
    im=im[y0:y1,x0:x1]; A=im[...,3]
    if n=='GOC': Image.fromarray(im).save(f); M['views'][v]['GOC']=[bx+x0/sc,by+y0/sc,(x1-x0)/sc,(y1-y0)/sc]; return
    idx=nd.distance_transform_edt(A<128,return_distances=False,return_indices=True); rgb=im[...,:3][idx[0],idx[1]]; im[...,:3]=np.where((A<128)[...,None],rgb,im[...,:3])
    Image.fromarray(im).save(f,compress_level=2)
    d=nd.distance_transform_edt(A>128)/sc; r=min(max(d.max(),4),34); h=np.sqrt(np.clip(r*r-(r-np.clip(d,0,r))**2,0,None)); h=nd.gaussian_filter(h,sc*2.2)
    gy,gx=np.gradient(h*sc); N=np.dstack([-gx,gy,np.ones_like(h)*1.1]); N/=np.linalg.norm(N,axis=2,keepdims=True)
    Image.fromarray(((N*.5+.5)*255).astype('uint8')).resize((im.shape[1]//2,im.shape[0]//2)).save(f'{D}the_{ID}/{v}_{n}_n.png',compress_level=2)
    M['views'][v]['the'][n]=[bx+x0/sc,by+y0/sc,(x1-x0)/sc,(y1-y0)/sc]
with ThreadPoolExecutor(6) as ex: list(ex.map(lam,M['ds']))
json.dump(M,open(D+ID+'.json','w',encoding='utf8')); print({v:len(x['the']) for v,x in M['views'].items()})
