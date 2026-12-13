# 5.5.0: the rhythm of standing up and down, made in Blender. Each control is an empty with eased f-curves; every frame is baked into engine/nguoi2d_nhip.js.
#   blender -b --factory-startup -P blender/chuyen_dong.py -- engine/nguoi2d_nhip.js [keep.blend]
# To change a rhythm: edit the keys here (or open keep.blend and look at the graph editor), then bake again.
# channels, 0 = standing, 1 = in the pose (over 1 = overshoot, under 0 = the small wind-up before moving):
#   ngang hips travel sideways, cao hips go down, vong the detour of the hips (0..1..0), cui extra lean forward (0..1..0), than the back, dau nod in degrees,
#   tayG / tayX near and far hand, buoc the foot that has to move
import bpy, json, sys
args = sys.argv[sys.argv.index('--') + 1:]; FPS = 60
N = {
 'xom': {'xuong': (1.45, dict(ngang=[(0,0),(.25,-.03),(.6,.62),(.92,1.05),(1.2,.985),(1.45,1)], cao=[(0,0),(.25,-.03),(.6,.68),(.92,1.035),(1.22,.995),(1.45,1)], vong=[(0,0),(.5,.6),(1.0,0),(1.45,0)], cui=[(0,0),(.25,-.1),(.6,1),(1.0,.15),(1.35,0),(1.45,0)],
    than=[(0,0),(.3,-.05),(.7,.85),(1.05,1.1),(1.35,1),(1.45,1)], dau=[(0,0),(.2,10),(.5,6),(.8,-6),(1.12,5),(1.45,0)], tayG=[(0,0),(.32,-.04),(.75,.62),(1.1,1.04),(1.4,1),(1.45,1)], tayX=[(0,0),(.37,-.04),(.8,.58),(1.18,1.04),(1.45,1)], buoc=[(0,0),(.35,0),(1.0,1),(1.45,1)])),
   'len': (1.35, dict(ngang=[(0,1),(.2,1.03),(.5,.6),(.82,-.02),(1.1,0),(1.35,0)], cao=[(0,1),(.2,.97),(.5,.5),(.85,-.025),(1.15,0),(1.35,0)], vong=[(0,0),(.45,.6),(.85,0),(1.35,0)], cui=[(0,0),(.22,.7),(.5,.9),(.88,-.1),(1.2,0),(1.35,0)],
    than=[(0,1),(.25,1.08),(.65,.5),(.98,-.04),(1.3,0),(1.35,0)], dau=[(0,0),(.1,6),(.38,-8),(.72,-4),(1.02,5),(1.35,0)], tayG=[(0,1),(.25,.9),(.65,.22),(1.0,-.05),(1.35,0)], tayX=[(0,1),(.32,.9),(.72,.22),(1.08,-.05),(1.35,0)], buoc=[(0,1),(.3,.9),(.85,0),(1.35,0)]))},
 # on a seat: look, bend forward, the hips reach back, a soft landing, then the back straightens
 'ghe': {'xuong': (1.4, dict(ngang=[(0,0),(.2,0),(.55,.72),(.85,1.0),(1.4,1)], cao=[(0,0),(.22,-.03),(.6,.62),(.86,1.012),(1.0,.99),(1.2,1),(1.4,1)], vong=[(0,0),(1.4,0)], cui=[(0,0),(.22,.05),(.62,1),(.9,.75),(1.25,-.06),(1.4,0)],
    than=[(0,0),(.3,0),(.9,.7),(1.25,1.05),(1.4,1)], dau=[(0,0),(.2,9),(.55,2),(.9,-5),(1.15,4),(1.4,0)], tayG=[(0,0),(.3,-.04),(.78,.7),(1.1,1.03),(1.35,1),(1.4,1)], tayX=[(0,0),(.35,-.04),(.84,.68),(1.18,1.03),(1.4,1)], buoc=[(0,0),(.3,0),(.8,1),(1.4,1)])),
   'len': (1.3, dict(ngang=[(0,1),(.3,1),(.6,.5),(.9,-.02),(1.15,0),(1.3,0)], cao=[(0,1),(.32,1),(.62,.42),(.92,-.025),(1.15,0),(1.3,0)], vong=[(0,0),(1.3,0)], cui=[(0,0),(.32,1),(.6,.85),(.95,-.08),(1.2,0),(1.3,0)],
    than=[(0,1),(.35,.9),(.7,.35),(1.05,-.03),(1.3,0)], dau=[(0,0),(.15,5),(.45,-7),(.78,-3),(1.05,5),(1.3,0)], tayG=[(0,1),(.35,.95),(.72,.2),(1.02,-.05),(1.3,0)], tayX=[(0,1),(.4,.95),(.78,.2),(1.08,-.05),(1.3,0)], buoc=[(0,1),(.3,.9),(.85,0),(1.3,0)]))},
 # kneeling: the hips come forward over the knees, the knees touch, then the body sits back on the heels
 'quy': {'xuong': (1.7, dict(ngang=[(0,0),(.4,0),(1.3,1),(1.7,1)], cao=[(0,0),(.22,-.025),(.72,.55),(.86,.6),(1.25,1.02),(1.45,.99),(1.7,1)], vong=[(0,0),(.25,-.04),(.74,1),(.88,.95),(1.28,0),(1.7,0)], cui=[(0,0),(.25,-.1),(.7,.5),(1.05,1),(1.45,0),(1.7,0)],
    than=[(0,0),(.4,0),(1.0,.5),(1.4,1.08),(1.7,1)], dau=[(0,0),(.22,9),(.6,3),(.95,-3),(1.35,6),(1.7,0)], tayG=[(0,0),(.35,-.04),(1.0,.5),(1.42,1.04),(1.7,1)], tayX=[(0,0),(.4,-.04),(1.05,.48),(1.48,1.04),(1.7,1)], buoc=[(0,0),(.3,0),(.8,.45),(1.3,1),(1.7,1)])),
   'len': (1.6, dict(ngang=[(0,1),(.5,1),(1.15,0),(1.6,0)], cao=[(0,1),(.15,1.02),(.55,.6),(.7,.56),(1.15,-.02),(1.4,0),(1.6,0)], vong=[(0,0),(.55,.95),(.72,1),(1.15,-.02),(1.6,0)], cui=[(0,0),(.35,1),(.75,.6),(1.2,-.08),(1.6,0)],
    than=[(0,1),(.4,.85),(.9,.3),(1.3,-.03),(1.6,0)], dau=[(0,0),(.2,6),(.6,-6),(1.0,-2),(1.3,5),(1.6,0)], tayG=[(0,1),(.4,.75),(.95,.15),(1.3,-.04),(1.6,0)], tayX=[(0,1),(.46,.75),(1.0,.15),(1.36,-.04),(1.6,0)], buoc=[(0,1),(.3,1),(.75,.45),(1.2,0),(1.6,0)]))},
 # down to the ground: a squat first, the hips touch, then the legs find their place
 'san': {'xuong': (1.9, dict(ngang=[(0,0),(.25,-.02),(.7,.6),(1.1,1.0),(1.9,1)], cao=[(0,0),(.25,-.025),(.7,.66),(1.12,1.015),(1.28,.992),(1.5,1),(1.9,1)], vong=[(0,0),(.6,.6),(1.1,0),(1.9,0)], cui=[(0,0),(.25,-.08),(.75,1),(1.15,.7),(1.6,-.05),(1.9,0)],
    than=[(0,0),(.4,0),(1.0,.6),(1.55,1.06),(1.9,1)], dau=[(0,0),(.22,10),(.6,5),(1.0,-5),(1.3,6),(1.65,-1),(1.9,0)], tayG=[(0,0),(.35,-.04),(.8,.5),(1.12,1.0),(1.9,1)], tayX=[(0,0),(.4,-.04),(1.0,.5),(1.6,1.03),(1.9,1)], buoc=[(0,0),(.35,0),(.95,.35),(1.45,1.02),(1.65,1),(1.9,1)])),
   'len': (1.7, dict(ngang=[(0,1),(.45,1),(.85,.55),(1.25,-.02),(1.5,0),(1.7,0)], cao=[(0,1),(.4,1),(.8,.6),(1.25,-.025),(1.5,0),(1.7,0)], vong=[(0,0),(.75,.6),(1.2,0),(1.7,0)], cui=[(0,0),(.45,1),(.85,.9),(1.3,-.08),(1.55,0),(1.7,0)],
    than=[(0,1),(.4,.9),(.95,.4),(1.4,-.03),(1.7,0)], dau=[(0,0),(.2,6),(.55,-7),(1.0,-4),(1.4,5),(1.7,0)], tayG=[(0,1),(.5,.95),(1.0,.25),(1.4,-.04),(1.7,0)], tayX=[(0,1),(.4,.8),(1.0,.2),(1.46,-.04),(1.7,0)], buoc=[(0,1),(.12,1),(.6,.3),(1.0,0),(1.7,0)]))},
}
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = FPS; res = {}
def curves(o):
    for l in o.animation_data.action.layers:
        for s in l.strips:
            for b in s.channelbags: yield from b.fcurves
for ten, hai in N.items():
    for chieu, (dur, ch) in hai.items():
        o = bpy.data.objects.new(f'{ten}_{chieu}', None); sc.collection.objects.link(o); n = round(dur * FPS); out = {}
        for k, keys in ch.items():
            o[k] = 0.0
            for t, v in keys: o[k] = float(v); o.keyframe_insert(f'["{k}"]', frame=t * FPS)
        for f in curves(o):
            for kp in f.keyframe_points: kp.interpolation = 'BEZIER'; kp.handle_left_type = kp.handle_right_type = 'AUTO_CLAMPED'
            f.update(); out[f.data_path[2:-2]] = [round(f.evaluate(i), 4) for i in range(n + 1)]
        assert len(out) == 9, (ten, chieu, list(out)); res.setdefault(ten, {})[chieu] = out; sc.frame_end = max(sc.frame_end, n)
open(args[0], 'w', encoding='utf-8', newline='\n').write('// baked by blender/chuyen_dong.py (Blender), 60 frames a second. Do not edit by hand.\nexport const NHIP = ' + json.dumps(res, separators=(',', ':')) + ';\n')
if len(args) > 1: bpy.ops.wm.save_as_mainfile(filepath=args[1])
print('BAKED', {k: {c: len(v['cao']) for c, v in h.items()} for k, h in res.items()})
