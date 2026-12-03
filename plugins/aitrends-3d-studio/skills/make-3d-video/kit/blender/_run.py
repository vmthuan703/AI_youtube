# runs inside Blender (called by build_set.py)
import bpy, sys, json, os, time, importlib
J = json.load(open(sys.argv[sys.argv.index('--') + 1])); sys.dont_write_bytecode = True
sys.path[:0] = [J['here'], os.path.join(J['here'], 'sets')]
bpy.ops.wm.read_factory_settings(use_empty=True)
import bl_kit as K
K.CFG['tex'] = os.path.join(J['here'], 'tex').replace('\\', '/'); S = bpy.context.scene


def gpu():
    S.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA', 'HIP', 'METAL'):
        try:
            p.compute_device_type = t; p.get_devices()
            if any(d.type == t for d in p.devices): S.cycles.device = 'GPU'; break
        except Exception: continue
    for d in p.devices: d.use = d.type != 'CPU'


if J['props']:
    import props_vn as P
    BIG = {'nha_ong': .24, 'cot_dien': .3, 'den_duong': .4, 'cay': .45, 'cua_cuon': .6, 'cua_go': .75, 'bep': .75, 'giuong': .8, 'sofa': .8, 'xe_day': .75}
    K.sky('#dfe8ff', .9); K.sun((.5, -1, -.6), 3)
    for i, f in enumerate(P.PROPS):
        with K.at((i % 9) * 2.1, (i // 9) * 2.6, .45, 0, BIG.get(f.__name__, 1)): f()
    K.box(80, .1, 80, K.col('#e8dcc8'), 8, -.05, 6, bev=0)
    bpy.ops.object.camera_add(location=(8.4, -25.5, 13.5), rotation=(.98, 0, 0)); c = bpy.context.object; S.camera = c; c.data.lens = 41
    S.render.resolution_x, S.render.resolution_y = 1920, 1080; S.render.engine = 'BLENDER_EEVEE'; out = os.path.join(J['tmp'], 'props_sheet.png')
    S.render.filepath = out; bpy.ops.render.render(write_still=True); json.dump(dict(sheet=out), open(J['tmp'] + '/result.json', 'w')); sys.exit()
mod = importlib.import_module(J['id']); mod.build()
bpy.ops.object.select_all(action='DESELECT')
for o in K.OBJS: o.select_set(True)
bpy.context.view_layer.objects.active = K.OBJS[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = J['id']
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
o.data.uv_layers.active = o.data.uv_layers.new(name='lm')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.2, island_margin=.0008, area_weight=0); bpy.ops.object.mode_set(mode='OBJECT')
import numpy as np
N = J['size']; img = bpy.data.images.new('lm', N, N, float_buffer=True); nodes = []
for m in o.data.materials:
    n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n; n.select = True; nodes.append((m, n))
gpu(); S.cycles.samples = J['samples']; S.cycles.max_bounces = 6; S.cycles.diffuse_bounces = 5
want = J['states'].split(',') if J['states'] else list(mod.STATES); bt = 0
for st in want:
    for l in [x for x in bpy.data.objects if x.type == 'LIGHT']: bpy.data.objects.remove(l)
    mod.lights(st); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    t = time.time(); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=4, use_clear=True); bt += time.time() - t
    b = np.empty(N * N * 4, np.float32); img.pixels.foreach_get(b); np.save(f"{J['tmp']}/lm_{st}.npy", b.reshape(N, N, 4)[::-1, :, :3])
for m, n in nodes: m.node_tree.nodes.remove(n)
o.data.uv_layers.active_index = 0; o.data.uv_layers['UVMap'].active_render = True; o.select_set(True)
bpy.ops.export_scene.gltf(filepath=J['out'] + '/set.glb', use_selection=True, export_image_format='JPEG')
json.dump(dict(baked=want, bake=bt, tris=sum(len(p.vertices) - 2 for p in o.data.polygons), mats=len(o.data.materials), spec=dict(solids=K.SOLIDS, **mod.SPEC)), open(J['tmp'] + '/result.json', 'w'))
