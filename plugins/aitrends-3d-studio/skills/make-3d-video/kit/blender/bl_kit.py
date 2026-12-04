"""blender/bl_kit.py — 3.5.0 builder used by every Blender set. Coordinates are the engine's (x right, y up, z toward the camera),
so numbers from a Three.js set can be copied as they are.

  from bl_kit import *
  box(w, h, d, MAT, x, y, z, ry=0, rx=0, uv='box', bev=.012, solid=None)   cyl(r_bottom, r_top, h, MAT, x, y, z)   ball(r, MAT, x, y, z)
  with at(x, z, yaw, y=0): ...     local frame for a prop          tex('wood') / col('#hex')
  solid=True keeps an invisible box for QC, seats and hand rests (automatic for big boxes; solid=False turns it off)
  lamp(x, y, z, watts, colour, size)   sun(direction, strength, colour)   sky(colour, strength)
"""
import bpy, bmesh, math, random, contextlib
from mathutils import Euler, Matrix, Vector
CFG = {'tex': ''}; M = {}; OBJS = []; SOLIDS = []; _F = [Matrix.Identity(4)]
random.seed(5)


def lin(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v] + [1]


def mat(n, c='#ffffff', img=None):
    if n in M: return M[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = .85; b.inputs['Base Color'].default_value = lin(c)
    if img:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f"{CFG['tex']}/{img}.jpg", check_existing=True)
        m.node_tree.links.new(t.outputs[0], b.inputs['Base Color'])
    M[n] = m; return m


def tex(img): return mat(img, img=img)
def col(c): return mat('c_' + c[1:], c)


@contextlib.contextmanager
def at(x=0, z=0, yaw=0, y=0, s=1):
    _F.append(_F[-1] @ Matrix.Translation((x, -z, y)) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Scale(s, 4))
    try: yield
    finally: _F.pop()


def _finish(bm, mw, m, uv, bev, solid):
    """4.0: straight bmesh, linked to the scene only here (bpy.ops per box made a street of 8,000 parts take an hour)"""
    if bev:
        es = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .5]
        bmesh.ops.bevel(bm, geom=es, offset=bev, segments=2, profile=.5, affect='EDGES', clamp_overlap=True)
    me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); me.materials.append(m)
    vs = [v.co for v in me.vertices]; ext = [max(v[i] for v in vs) - min(v[i] for v in vs) for i in range(3)]
    lng = max(range(3), key=lambda i: ext[i]); mw = _F[-1] @ mw; nm = mw.to_3x3()
    L = me.uv_layers.new(name='UVMap'); ou, ov = random.random(), random.random()
    for p in me.polygons:
        n = nm @ p.normal if uv != 'box' else p.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for li in p.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co; w = mw @ v
            if uv == 'wall': L.data[li].uv = ((w.x if abs(n.y) > abs(n.x) else w.y) / 9 + .5, w.z / 3.6)   # 9 x 3.6 m picture, repeats
            elif uv == 'floor': L.data[li].uv = (w.x / 9 + .5, w.y / 9 + .5)
            else:
                a, b = [i for i in range(3) if i != ax]
                if lng == a: a, b = b, a
                L.data[li].uv = (v[a] + ou, v[b] * .8 + ov)
        p.use_smooth = False
    if solid:
        loc, rot, sc = mw.decompose()
        SOLIDS.append([round(q, 3) for q in (loc.x, loc.z, -loc.y, ext[0] * sc.x, ext[2] * sc.z, ext[1] * sc.y, rot.to_euler('XYZ').z)])
    me.transform(mw); o = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(o)
    OBJS.append(o); return o


def _mw(loc, rot=(0, 0, 0)): return Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4()


def box(w, h, d, m, x=0, y=0, z=0, ry=0, rx=0, uv='box', bev=.012, solid=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((w, d, h, 1)))
    if solid is None: solid = not rx and (w > .3) + (h > .3) + (d > .3) >= 2
    return _finish(bm, _mw((x, -z, y), (rx, 0, ry)), m, uv, min(bev, min(w, h, d) * .3), solid)


def cyl(r0, r1, h, m, x=0, y=0, z=0, n=18, solid=False, rx=0, ry=0):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r0, radius2=r1, depth=h)
    return _finish(bm, _mw((x, -z, y), (rx, ry, 0)), m, 'box', 0, solid)


def ball(r, m, x=0, y=0, z=0, sy=1, sub=2):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r, matrix=Matrix.Diagonal((1, 1, sy, 1)))
    o = _finish(bm, _mw((x, -z, y)), m, 'box', 0, False); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o


def rod(a, b, r, m, n=8):
    A, B = Vector((a[0], -a[2], a[1])), Vector((b[0], -b[2], b[1])); d = B - A
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r, depth=d.length)
    return _finish(bm, _mw((A + B) / 2, d.to_track_quat('Z', 'Y').to_euler()), m, 'box', 0, False)


def ring(R, r, m, x=0, y=0, z=0, up=False):
    bm = bmesh.new(); N, K = 24, 6; V = [[bm.verts.new(((R + r * math.cos(k * 2 * math.pi / K)) * math.cos(i * 2 * math.pi / N), (R + r * math.cos(k * 2 * math.pi / K)) * math.sin(i * 2 * math.pi / N), r * math.sin(k * 2 * math.pi / K))) for k in range(K)] for i in range(N)]
    for i in range(N):
        for k in range(K): bm.faces.new((V[i][k], V[(i + 1) % N][k], V[(i + 1) % N][(k + 1) % K], V[i][(k + 1) % K]))
    bm.normal_update()
    return _finish(bm, _mw((x, -z, y), (0, 0, 0) if up else (math.pi / 2, 0, 0)), m, 'box', 0, False)


def wire(a, b, sag=.5, r=.012, n=10):
    p = None
    for i in range(n + 1):
        t = i / n; q = [a[k] + (b[k] - a[k]) * t for k in range(3)]; q[1] -= sag * 4 * t * (1 - t)
        if p: rod(p, q, r, col('#1e1c22'), 5)
        p = q


# ---- light (baked only)
def lamp(x, y, z, watts=20, colour='#fff2e0', size=(1.2, .3), rot=(0, 0, 0)):
    bpy.ops.object.light_add(type='AREA', location=(x, -z, y), rotation=rot); a = bpy.context.object
    a.data.shape = 'RECTANGLE'; a.data.size, a.data.size_y = size; a.data.energy = watts; a.data.color = lin(colour)[:3]


def sun(direction, strength=9, colour='#fff6e4', soft=.02):
    x, y, z = direction; bpy.ops.object.light_add(type='SUN'); L = bpy.context.object
    L.rotation_euler = Vector((x, -z, y)).to_track_quat('-Z', 'Y').to_euler(); L.data.energy = strength; L.data.angle = soft; L.data.color = lin(colour)[:3]


def sky(colour='#c4dcff', strength=1.6):
    wd = bpy.data.worlds.new('w'); bpy.context.scene.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes['Background']
    bg.inputs[0].default_value = lin(colour); bg.inputs[1].default_value = strength


# ---- rooms: a side wall with window holes; build(x, z, ww, wh, y) fills each hole
def wall_x(x, zs, depth=9.4, h=3.6, ww=1.3, wh=1.5, y=1.75, m=None, build=None):
    m = m or tex('wall'); y0, y1 = y - wh / 2, y + wh / 2
    box(.2, y0, depth, m, x, y0 / 2, 0, uv='wall', bev=0); box(.2, h - y1, depth, m, x, (h + y1) / 2, 0, uv='wall', bev=0)
    e = [-depth / 2] + [q for z in sorted(zs) for q in (z - ww / 2, z + ww / 2)] + [depth / 2]
    for a, b in zip(e[::2], e[1::2]): box(.2, wh, b - a, m, x, y, (a + b) / 2, uv='wall', bev=0)
    for z in zs:
        if build: build(x, z, ww, wh, y)
