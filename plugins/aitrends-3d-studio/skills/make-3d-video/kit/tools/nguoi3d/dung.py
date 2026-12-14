# Dựng mẹ / Tèo thành lưới 3D có khớp từ số đo của bản vẽ đã duyệt. Đơn vị = đơn vị vẽ; gốc = hông, y lên, z = trước mặt, +x = bên trái nhân vật.
# python dung.py  → me.bin/json, teo.bin/json
import numpy as np, json
from skimage.measure import marching_cubes
from scipy import sparse
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
V=lambda *a:np.array(a,float)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def cone(p,a,b,r1,r2):
    ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-a-t[...,None]*ab,axis=-1)-(r1+(r2-r1)*t)
def ell(p,c,r):
    q=(p-c)/r;k=np.linalg.norm(q,axis=-1);return k*(k-1)/np.maximum(np.linalg.norm(q/r,axis=-1),1e-6)
def loft(p,ys,ws,ds,cs,n=2.4):
    from scipy.interpolate import PchipInterpolator as I
    o=np.argsort(ys);ys=np.array(ys,float)[o];y=np.clip(p[...,1],ys[0],ys[-1])
    w,d,c=[I(ys,np.array(v,float)[o])(y) for v in(ws,ds,cs)]
    f=((np.abs(p[...,0])/w)**n+(np.abs(p[...,2]-c)/d)**n)**(1/n)-1
    r=np.minimum(w,d);return f*r
def mesh(f,lo,hi,h):
    lo,hi=V(*lo),V(*hi);ax=[np.arange(lo[i],hi[i]+h,h) for i in range(3)]
    vol=f(np.stack(np.meshgrid(*ax,indexing='ij'),-1))
    v,t,n,_=marching_cubes(vol,0,spacing=(h,)*3,gradient_direction='ascent');v=v+lo
    e=.8;g=np.stack([f(v+V(*(e*np.eye(3)[i])))-f(v-V(*(e*np.eye(3)[i]))) for i in range(3)],-1);n=g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
    # giữ mặt ngoài hướng ra
    a=v[t];fn=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]);
    if (np.einsum('ij,ij->i',fn,n[t[:,0]])).mean()<0:t=t[:,::-1]
    return v,n,t
def muot(v,t,W,it=14):
    N=len(v);i=np.r_[t[:,0],t[:,1],t[:,2]];j=np.r_[t[:,1],t[:,2],t[:,0]];A=sparse.coo_matrix((np.ones(len(i)),(i,j)),(N,N)).tocsr();A=((A+A.T)>0).astype(float);A=sparse.diags(1/np.maximum(A.sum(1).A1,1))@A
    for _ in range(it):W=.5*W+.5*(A@W)
    return W
G=np.sqrt(.5)
# 5.9.0: thông số thân lấy từ vai 2D đã duyệt (engine/nguoi2d_dan.js NVS): dui/ong = đùi/ống chân, wb = bề ngang, rb = bàn tay, hs/sx/sy = đầu,
# tay = độ dài tay áo (.64 cộc, 1.5 dài), bui = tóc búi (nữ), quan dai/xan = quần dài. mẹ và Tèo giữ đúng số cũ (lưới đã duyệt, động tác dựa vào).
NV={'me':dict(lon=1,nu=1,tay=1.5,quan=1,wb=.92,rb=.94,hs=.9,sx=.95,sy=1.02,leg=dict(hx=47,kx=58,ax=62,ky=-205,ay=-402,san=-456)),
    'teo':dict(lon=0,nu=0,tay=.64,quan=0,wb=1,rb=1,hs=1.075,sx=1,sy=1,leg=dict(hx=50,kx=60,ax=64,ky=-182,ay=-346,san=-402)),
    'batu':dict(toc='nu',lon=1,nu=1,tay=1.85,quan=1,wb=.94,rb=.86,hs=.94,sx=.95,sy=.98,dui=172,ong=160),
    'bo':dict(toc='bo',lon=1,nu=0,tay=.72,quan=0,wb=1.1,rb=1.2,hs=.9,sx=1.03,sy=1.07,dui=218,ong=200),
    'ti':dict(toc='dinh',lon=0,nu=0,tay=.64,quan=0,wb=1.1,rb=1.1,hs=1.07,sx=1.1,sy=.94,dui=158,ong=140)}
def chan_cua(n):
    if 'leg' in n:return n['leg']
    hx=round(50*n['wb']);ky=-round(n['dui']*.975);ay=ky-n['ong'];return dict(hx=hx,kx=hx+10,ax=hx+14,ky=ky,ay=ay,san=ay-55)
def dung(ten):
    n=NV[ten];me=n['nu'];lon=n['lon']
    leg=chan_cua(n);rb=n['rb'];hs=n['hs'];sx=n['sx'];sy=n['sy']
    S0=V(58,326,0);U=150;D=128;d45=V(G,-G,0);E0=S0+U*d45;W0=E0+D*d45
    H0=V(0,487 if lon else 498,17)   # gốc đầu (ngang mắt)
    B=[];idx={}
    def bone(n,p,pos,rot=0):idx[n]=len(B);B.append(dict(n=n,p=p,pos=[float(x) for x in pos],rot=rot))
    bone('hong',None,V(0,0,0));bone('lung1','hong',V(0,55,0));bone('lung2','lung1',V(0,140,0));bone('nguc','lung2',V(0,225,0));bone('co','nguc',V(0,352,-4));bone('dau','co',V(0,405,0))
    F=[(17,36),(6,41),(-5.5,38),(-16.5,29)]
    M=lambda p,s:V(s*p[0],p[1],p[2])
    arm=lambda q:V(0,0,0)+W0+q[1]*(-d45)+q[0]*V(G,G,0)+V(0,0,q[2])   # hệ cánh tay (x ra lưng bàn tay, y lên phía khuỷu, z về ngón cái) → chỗ nghỉ
    for b,s in(('T',1),('P',-1)):
        r=s*45
        bone('vai'+b,'nguc',M(V(22,322,0),s));bone('tren'+b,'vai'+b,M(S0,s),r);bone('khuyu'+b,'tren'+b,M(E0,s),r);bone('duoi'+b,'tren'+b,M(E0,s),r);bone('tay'+b,'duoi'+b,M(W0,s),r)
        for i,(z,l) in enumerate(F):
            bone(f'n{i}a{b}','tay'+b,M(arm(V(0,-46*rb,z*rb)),s),r);bone(f'n{i}b{b}',f'n{i}a{b}',M(arm(V(-1,(-46-l*.5)*rb,z*rb)),s),r)
        bone('caia'+b,'tay'+b,M(arm(V(-3,-14*rb,17*rb)),s),r);bone('caib'+b,'caia'+b,M(arm(V(-7,-34*rb,31*rb)),s),r)
        bone('dui'+b,'hong',M(V(leg['hx'],-5,0),s));bone('goi'+b,'dui'+b,M(V(leg['kx'],leg['ky'],3),s));bone('ong'+b,'dui'+b,M(V(leg['kx'],leg['ky'],3),s));bone('ban'+b,'ong'+b,M(V(leg['ax'],leg['ay'],-4),s));bone('ngon'+b,'ban'+b,M(V(leg['ax']+4,leg['san']+9,46),s))
    nB=len(B);P=[];ca=np.zeros
    def doc(v):   # chuỗi sống lưng theo y
        W=np.zeros((len(v),nB));y=v[:,1];k=[(0,'hong'),(97,'lung1'),(182,'lung2'),(262,'nguc')]
        a=ss(20,90,y);b=ss(105,175,y);c=ss(190,262,y)
        W[:,idx['hong']]=1-a;W[:,idx['lung1']]=a*(1-b);W[:,idx['lung2']]=a*b*(1-c);W[:,idx['nguc']]=a*b*c;return W
    def chuoi(s,b,w,W,t0,t1,n0,n1,n2):   # dọc một chi: s = quãng đường từ khớp, b = nửa vùng gập
        a=ss(-b,0,s);c=ss(0,b,s);W[:,idx[n0]]+=w*(1-a);W[:,idx[n1]]+=w*a*(1-c);W[:,idx[n2]]+=w*c
    def them(ten,m,W,c,**k):
        W=np.maximum(W,0);W/=W.sum(1,keepdims=True);W=muot(m[0],m[2],W,k.pop('it',10));P.append((ten,m,W,c,k))
    # ---------------- da: đầu + cổ
    # nửa rộng, nửa sâu, tâm sâu theo chiều cao (toạ độ đầu, y lên, 0 = ngang mắt)
    hy=[-104,-100,-92,-80,-62,-40,-10,30,70,100,122,134];hw=[14,32,46,57,67,72,73,75,75,68,48,20];hd=[14,28,40,50,60,70,82,87,85,74,50,20];hc=[26,24,19,12,3,-7,-20,-25,-27,-28,-28,-28]
    def dau_(q):
        f=smax(loft(q,hy,hw,hd,hc,2.35),np.abs(q[...,1]-15)-119,6)
        nose=smin(cone(q,V(0,-12,60),V(0,-31,71),4,7.5),ell(q,V(0,-34,64),V(10,7,9)),6);f=smin(f,nose,9)
        e=q.copy();e[...,0]=np.abs(e[...,0]);ear=ell(e,V(83,-20,-32),V(13,31,20));ear=smax(ear,-ell(e,V(95,-18,-27),V(9,18,11)),4);return smin(f,ear,7)
    def co_(q):
        f=dau_((q-H0)/V(hs*sx,hs*sy,hs))*hs*.95;return smin(f,cone(q,V(0,300,-6),V(0,440,2),31 if me else 31,30),12)
    m=mesh(co_,(-115,300,-120),(115,690,125),3);W=np.zeros((len(m[0]),nB));y=m[0][:,1];a=ss(350,372,y);b=ss(378,415,y);W[:,idx['nguc']]=1-a;W[:,idx['co']]=a*(1-b);W[:,idx['dau']]=a*b;them('mat',m,W,'sk')
    # ---------------- tóc: vỏ ngoài sọ, mép tóc là đường cong quanh đầu (góc 0 = trước mặt)
    ty=[-70,-62,-45,-15,20,55,90,120,143,158,167];tw=([36,56,76,91,99,102,100,88,66,42,14] if me else [40,60,80,96,104,109,108,94,72,46,16]);td=([22,36,54,74,90,100,100,88,67,42,14] if me else [24,40,58,77,95,106,105,92,70,44,16]);tc=([-34,-35,-37,-36,-31,-27,-27,-29,-32,-34,-34] if me else [-36,-37,-39,-37,-31,-25,-24,-26,-30,-33,-33])
    KP=([(-180,-46),(-140,-42),(-113,-26),(-96,-10),(-82,10),(-62,38),(-34,74),(-2,113),(30,76),(60,38),(82,10),(96,-10),(113,-26),(140,-42),(180,-46)] if me else [(-180,-58),(-140,-52),(-114,-34),(-101,-8),(-88,14),(-66,36),(-36,50),(-8,74),(12,112),(27,78),(50,48),(76,28),(92,10),(102,-10),(116,-34),(140,-52),(180,-58)])
    from scipy.interpolate import PchipInterpolator as I
    ka=I(*[np.array(z,float) for z in zip(*KP)])
    def toc_(q):
        q=(q-H0)/V(hs*sx,hs*sy,hs);f=loft(q,ty,tw,td,tc,2.2);f=smax(f,q[...,1]-164,8)
        kt=n.get('toc','nu' if me else 'teo')
        if kt=='dinh':   # đầu đinh (Tí): vỏ mỏng sát sọ, không mái
            f=smax(dau_(q*V(1/1.045,1/1.03,1/1.045))-0.5,q[...,1]-150,6)
        elif kt=='bo':   # tóc ngắn người lớn (bố): vỏ gọn hơn Tèo, mái thấp, ngôi lệch nhỏ
            f=smax(loft(q*V(1.07,1.1,1.06),ty,tw,td,tc,2.2)/1.07,q[...,1]-140,8);f=smin(f,ell(q,V(-26,100,-6),V(54,34,72)),9)
        elif not me:   # hai mái phồng, rãnh ngôi trên đỉnh
            f=smin(f,ell(q,V(-42,104,-8),V(66,62,84)),12);f=smin(f,ell(q,V(56,100,-10),V(50,58,78)),10)
        th=np.degrees(np.arctan2(q[...,0],q[...,2]+22));g=(ka(th)-q[...,1])*.8
        f=smax(f,g,5);return f*hs*.9
    m=mesh(toc_,(-135,425,-145),(135,700,125),3);W=np.zeros((len(m[0]),nB));W[:,idx['dau']]=1;them('toc',m,W,'toc',it=0)
    if me:
        c=H0+V(0,-18,-128)*hs;bui=lambda q:smin(ell(q,c,V(36,35,31)),ell(q,c+V(0,4,22),V(24,24,24)),8)
        m=mesh(bui,c-50,c+50,2.5);W=np.zeros((len(m[0]),nB));W[:,idx['dau']]=1;them('bui',m,W,'toc',it=0)
    # ---------------- áo: thân + tay áo
    k=n['wb']
    ay=[-30,0,60,150,240,300,345,372];aw=[101,97,87,77,77,72,60,48];ad=[67,65,60,54,56,55,47,40];ac=[0,0,1,3,5,2,-4,-6]
    if lon:ay[0]=-40
    cut=-14 if lon else -2
    def than(q):
        f=loft(q,ay,[x*k for x in aw],[x*(.96 if me else 1) for x in ad],ac,2.5);x=np.abs(q[...,0]);f=smax(f,q[...,1]-(356-.26*x-.0021*x*x),16);return f
    dai=n['tay']>=1.2;le=round(62+(n['tay']-.64)/(1.5-.64)*U)   # độ dài tay áo tính từ vai (Tèo .64 → 62, mẹ 1.5 → U+62)
    R0,R1=(35,33) if dai else (37,41)
    def tayao(q):
        e=q.copy();e[...,0]=np.abs(e[...,0]);r=e-S0;s=r@d45;f=cone(e,S0+V(-3,-8,0),S0+d45*(le+40),R0,R1);f=smax(f,s-le,3)
        if dai:
            g=cone(e,S0+d45*(le-26),S0+d45*(le+2),38,38);f=smin(f,smax(g,np.abs(s-(le-12))-14,4),2)
        return f
    cot=lambda q:smax(than(q),cut-q[...,1],4)
    m=mesh(cot,(-120,-50,-85),(120,385,85),3);v=m[0];W=doc(v)
    for b,sg in(('T',1),('P',-1)):
        g=ss(28,66,v[:,0]*sg)*ss(250,320,v[:,1])*.75;W[:,:]*=(1-g)[:,None];W[:,idx['vai'+b]]+=g
        h=.35*ss(45,-10,v[:,1])*ss(10,60,v[:,0]*sg);W[:,idx['dui'+b]]+=h
    them('ao',m,W,'mau',it=12)
    # tay áo riêng, tra vào vai: vai tròn chìm trong thân
    ta=lambda q:tayao(np.stack([q[...,0]*G-q[...,1]*G,q[...,0]*G+q[...,1]*G,q[...,2]],-1)+S0)
    m=mesh(ta,(-48,-le-8,-50),(48,50,50),2.4);x=lambda v:np.stack([v[:,0]*G-v[:,1]*G,v[:,0]*G+v[:,1]*G,v[:,2]],-1)
    v=m[0];W=np.zeros((len(v),nB));g=ss(-34,0,-v[:,1]);W[:,idx['vaiT']]=1-g;chuoi(-v[:,1]-U,42,g,W,0,0,'trenT','khuyuT','duoiT');ao3=(x(v)+S0,x(m[1]),m[2],W)
    # cổ áo: vành tròn nghiêng ra trước
    def coao(q):
        p=q-V(0,357,-4);p=np.stack([p[...,0],p[...,1]+.13*p[...,2],p[...,2]],-1);r=np.sqrt((p[...,0]/39)**2+(p[...,2]/37)**2);return np.sqrt(((r-1)*37)**2+(p[...,1]*.72)**2)-7.5
    m=mesh(coao,(-60,320,-60),(60,385,60),2);W=np.zeros((len(m[0]),nB));W[:,idx['nguc']]=.8;W[:,idx['co']]=.2;them('coao',m,W,'vien',it=0)
    # ---------------- quần
    hy2=leg['ay']+26 if n['quan'] else leg['ky']-22
    hip=lambda q:smax(loft(q,[-70,-30,10,45],[84*k,86*k,83*k,76*k],[41,44,50,50],[0,0,0,0],2.5),np.abs(q[...,1]+5)-42,14)
    def ongq(q):
        e=q.copy();e[...,0]=np.abs(e[...,0]);a=V(leg['hx']-2,-8,0);
        if n['quan']:
            K=V(leg['kx'],leg['ky'],2);Z=V(leg['ax'],leg['ay']-10,0);f=smin(cone(e,a,K,39,39),cone(e,K,Z,41,44),8)
        else:
            Z=V(leg['kx']+4,hy2-40,2);f=cone(e,a,Z,41,52)
        f=smax(f,hy2-e[...,1],3);return smax(f,1.2-e[...,0],3)
    qu=lambda q:smin(hip(q),ongq(q),14)
    m=mesh(qu,(-135,hy2-12,-75),(135,50,75),3);v=m[0];W=np.zeros((len(v),nB));w=ss(14,-62,v[:,1])
    for b,sg in(('T',1),('P',-1)):
        sd=ss(-12,12,v[:,0]*sg);chuoi(leg['ky']-v[:,1],46,w*sd,W,0,0,'dui'+b,'goi'+b,'ong'+b)
    W[:,idx['hong']]+=1-w;them('quan',m,W,'mauQuan')
    # ---------------- tay trần + bàn tay (dựng trong hệ cánh tay rồi xoay về chỗ nghỉ)
    def tay_(q):
        f=cone(q,V(0,D+(60 if dai else 112),0),V(0,D,0),(27 if me else 29)*rb,25*rb);f=smin(f,cone(q,V(0,D,0),V(0,D-45,0),25*rb,25*rb),6);f=smin(f,cone(q,V(0,D-45,0),V(0,0,0),25*rb,15.5*rb),6)
        p=q/rb;g=smax(ell(p,V(1,-25,0),V(15,36,27)),-p[...,1]-50,10)
        for z,l in F:g=smin(g,smin(cone(p,V(0,-40,z*.95),V(-1,-46-l*.5,z),8.4,7.8),cone(p,V(-1,-46-l*.5,z),V(-3.5,-46-l+6,z*.97),7.8,6.8),3),4)
        c=smin(cone(p,V(-2,-10,12),V(-7,-34,31),11,8.6),cone(p,V(-7,-34,31),V(-9,-52,35),8.4,7.2),3);g=smin(g,c,6);return smin(f,g*rb,9)
    m=mesh(tay_,(-38,-100,-42),(38,D+(60 if dai else 110),52),1.9);v=m[0];W=np.zeros((len(v),nB));W0_=np.zeros((len(v),nB))
    chuoi(D-v[:,1],36,np.ones(len(v)),W,0,0,'trenT','khuyuT','duoiT');p=v/rb
    h=ss(16,-12,v[:,1]);W*=(1-h)[:,None];W[:,idx['tayT']]+=h
    near=[cone(p,V(0,-40,z),V(-3,-46-l,z),7,7) for z,l in F];nc=cone(p,V(-2,-10,12),V(-9,-52,35),9,7);jj=np.argmin(near,0)
    th=ss(7,-1,nc)*ss(-4,-20,p[:,1])*ss(13,21,p[:,2]+np.clip(-p[:,1]-40,0,9));W*=(1-th)[:,None];s=np.clip((p-V(-2,-10,12))@(V(-7,-34,31)-V(-2,-10,12))/np.sum((V(-7,-34,31)-V(-2,-10,12))**2),0,3)
    W[:,idx['caiaT']]+=th*(1-ss(.8,1.2,s));W[:,idx['caibT']]+=th*ss(.8,1.2,s)
    for i,(z,l) in enumerate(F):
        o=(jj==i)*(1-th)*ss(-38,-54,p[:,1]);c=ss(-46-l*.5+7,-46-l*.5-7,p[:,1]);W*=(1-o)[:,None];W[:,idx[f'n{i}aT']]+=o*(1-c);W[:,idx[f'n{i}bT']]+=o*c
    x=lambda v:np.stack([v[:,0]*G-v[:,1]*G,v[:,0]*G+v[:,1]*G,v[:,2]],-1)
    v2=x(v)+W0;n2=x(m[1]);
    def guong(ten,v,n,t,W,c,**k):
        them(ten+'T',(v,n,t),W,c,**dict(k))
        W2=W.copy()
        for b in B:
            if b['n'].endswith('T'):W2[:,idx[b['n'][:-1]+'P']]=W[:,idx[b['n']]];W2[:,idx[b['n']]]=0
        them(ten+'P',(v*V(-1,1,1),n*V(-1,1,1),t[:,::-1]),W2,c,**dict(k))
    guong('tay',v2,n2,m[2],W,'sk',it=3);guong('vaiao',*ao3,'mau',it=6)
    # ---------------- chân trần + bàn chân
    A=V(leg['ax'],leg['ay'],-4);K=V(leg['kx'],leg['ky'],3);sn=leg['san'];rf=min(rb,1)   # bàn chân không phóng theo bàn tay: rb > 1 làm ngón chân chập, lộ viền đen
    def chan_(q):
        f=smin(cone(q,K+V(-2,60,0),K,36*rb,32*rb),cone(q,K,K+(A-K)*.35,32*rb,32*rb),8);f=smin(f,cone(q,K+(A-K)*.35,A,32*rb,18*rb),8)
        p=(q-V(A[0],sn,0));p=p/rf;g=smin(ell(p,V(0,21,-14),V(21,22,23)),cone(p,V(0,42,-3),V(3,17,40),19,13),12);g=smin(g,ell(p,V(5,13,42),V(27,14,26)),10);g=smin(g,cone(p,V(1,15,-12),V(5,12,44),16,13),10)
        for i,(a,b,r) in enumerate([(-13,70,10),(2,72,7.8),(14,68,7.2),(23.5,62,6.8),(31,54,6.2)]):g=smin(g,ell(p,V(a,r*.95,b),V(r,r,r*1.35)),3.5)
        g=smax(g,-p[...,1],2.5);return smin(f,g*rf,12)
    m=mesh(chan_,(A[0]-48,sn-4,-48),(A[0]+50,leg['ky']+40,88),2.1);v=m[0];W=np.zeros((len(v),nB));chuoi(leg['ky']-v[:,1],40,np.ones(len(v)),W,0,0,'duiT','goiT','ongT')
    h=ss(leg['ay']+14,leg['ay']-16,v[:,1]);W*=(1-h)[:,None];z=ss(34,54,v[:,2]/rf)*h;W[:,idx['banT']]+=h-z;W[:,idx['ngonT']]+=z
    guong('chan',v,m[1],m[2],W,'sk',it=5)
    # ---------------- ghi
    buf=b'';ds=[]
    for t,(v,n,f),W,c,k in P:
        o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);e=dict(ten=t,mau=c,nv=len(v),nt=len(f),at=len(buf))
        for a,ty_ in((v,'f4'),(n,'f4'),(w,'f4'),(o,'u2'),(f,'u4')):buf+=a.astype(ty_).tobytes()
        ds.append(e);print(ten,t,len(v),len(f))
    open(ten+'.bin','wb').write(buf);json.dump(dict(ten=ten,xuong=B,phan=ds,H0=list(H0),hs=hs,sx=sx,sy=sy,san=sn,U=U,D=D,leg=leg,rb=rb),open(ten+'.json','w'))
if __name__=='__main__':
    import sys
    for t in sys.argv[1:] or ['me','teo']:dung(t)
