# Blender: mốc → đường cong F-curve (vận tốc liền mạch qua các mốc, không khựng), đầu và tay trễ nhịp kiểu lò xo → ra/cong_<tên>.json (120 mẫu/giây)
import bpy,json,math,sys,os
RA_=sys.argv[-1]
A=json.load(open(f'ra/moc_{RA_}.json'));F=120;T0=-.5;bpy.ops.wm.read_factory_settings(use_empty=True);RA={}
for id_,A_ in A.items():
    D=A_['D'];T1=A_['dur']+.5;N=int(round((T1-T0)*F))+1;R=dict(F=F,T0=T0,N=N)
    for ten,C in D.items():
        o=bpy.data.objects.new(id_+'_'+ten,None);bpy.context.scene.collection.objects.link(o);out={}
        for k,ks in C.items():
            p='k_'+k.replace('.','_');o[p]=0.0;path=f'["{p}"]'
            for t,v,e in ks:
                o[p]=float(v);o.keyframe_insert(path,frame=t*F)
        act=o.animation_data.action
        try:fcs=list(act.fcurves)
        except AttributeError:fcs=[f for l in act.layers for s in l.strips for b in s.channelbags for f in b.fcurves]
        M={f.data_path:f for f in fcs}
        for k,ks in C.items():
            f=M[f'["k_{k.replace(".","_")}"]'];kp=f.keyframe_points;dau=0
            for q in kp:q.interpolation='BEZIER';q.handle_left_type=q.handle_right_type='AUTO_CLAMPED'
            for i,(t,v,e) in enumerate(ks):
                if i and e=='vao' and k.startswith(('chan','hong.','noi.')):kp[i].handle_left_type='VECTOR'    # chạm đất: dừng gắt
                if i and e=='ra3':kp[i-1].handle_right_type='VECTOR'    # bật đi ngay
            f.update();a=[f.evaluate((T0+i/F)*F) for i in range(N)]
            h=(4.2,.5) if k.startswith('dau.') else (6.5,.62) if k.startswith('lung') else (6.5,.6) if k.startswith('tay') and '.at.' in k else None
            if h:   # lò xo đuổi theo đường cong
                w=2*math.pi*h[0];z=h[1];x=a[0];vv=0;b=[]
                for i in range(N):
                    for _ in range(4):
                        dt=1/F/4;vv+=dt*(w*w*(a[i]-x)-2*z*w*vv);x+=dt*vv
                    b.append(x)
                tre=int(2*z/w*F*.55);mix=b[tre:]+[b[-1]]*tre;a=mix    # bù bớt độ trễ để vẫn đúng nhịp
            out[k]=[round(x,3) for x in a]
        R[ten]=out
    RA[id_]=R
json.dump(RA,open(f'ra/cong_{RA_}.json','w'));bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('ra/cong_mau.blend'));print('XONG',{k:v['N'] for k,v in RA.items()})
