"""Renders cards 14 (lecture hall) and 15 (printed report beside an iPad) in Blender Cycles.
  blender -b --python scenes.py -- <hall|desk> <artwork folder> <out.png> <width> <samples> <threads>
Artwork folder holds slide.png, impact.png and page.png from shots.sh."""
import bpy, bmesh, math, random, sys
from mathutils import Vector
which, ART, OUT, WID, SPP, THR = sys.argv[sys.argv.index('--') + 1:]
random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles
c.samples = int(SPP); c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.sample_clamp_indirect = 4; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
sc.render.threads_mode = 'FIXED'; sc.render.threads = int(THR)
sc.render.resolution_x = int(WID); sc.render.resolution_y = int(WID) * 10 // 16; sc.render.filepath = OUT
sc.view_settings.view_transform = 'Standard'
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
def world(col, s): b = sc.world.node_tree.nodes['Background']; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = s
def lin(h): return tuple(((v / 255 + .055) / 1.055) ** 2.4 if v > 10 else v / 255 / 12.92 for v in bytes.fromhex(h))
def mat(name, col, rough=.6, metal=0, bump=0, scale=200, coat=0, var=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(col), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Clearcoat'].default_value = coat
    if bump or var:
        co = n.nodes.new('ShaderNodeTexCoord'); t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 6; n.links.new(co.outputs['Object'], t.inputs['Vector'])
        if bump: q = n.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .002; n.links.new(t.outputs['Fac'], q.inputs['Height']); n.links.new(q.outputs['Normal'], b.inputs['Normal'])
        if var:
            r = n.nodes.new('ShaderNodeValToRGB'); k = lin(col); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
            r.color_ramp.elements[0].color = (*[v * (1 - var) for v in k], 1); r.color_ramp.elements[1].color = (*[min(1, v * (1 + var)) for v in k], 1); n.links.new(t.outputs['Fac'], r.inputs['Fac']); n.links.new(r.outputs['Color'], b.inputs['Base Color'])
    return m
def picture(name, f, emit=0, rough=.6, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{ART}/{f}')
    b.inputs['Roughness'].default_value = rough; b.inputs['Clearcoat'].default_value = coat
    if emit: b.inputs['Base Color'].default_value = (.01, .01, .01, 1); n.links.new(t.outputs['Color'], b.inputs['Emission']); b.inputs['Emission Strength'].default_value = emit
    else: n.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m
def box(sx, sy, sz, loc, m, bev=0, rot=(0, 0, 0), seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = seg; o.data.use_auto_smooth = True; [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    o.data.materials.append(m); return o
def quad(pts, m, uv=((0, 0), (1, 0), (1, 1), (0, 1))):
    me = bpy.data.meshes.new('q'); me.from_pydata(pts, [], [(0, 1, 2, 3)]); l = me.uv_layers.new()
    for i, q in enumerate(uv): l.data[i].uv = q
    o = bpy.data.objects.new('q', me); sc.collection.objects.link(o); me.materials.append(m); return o
def area(loc, target, sx, sy, power, col='FFFFFF'):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = power; l.color = lin(col)
    o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); return o
def camera(loc, target, lens, fstop=0, focus=None, up='Y'):
    d = bpy.data.cameras.new('c'); d.lens = lens; o = bpy.data.objects.new('c', d); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', up).to_euler()
    if fstop: d.dof.use_dof = True; d.dof.aperture_fstop = fstop; d.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    sc.collection.objects.link(o); sc.camera = o

if which == 'hall':
    world((.5, .6, .8), .03)
    wall = mat('wall', '8E8A84', .85, bump=.1, scale=60); floor = mat('floor', '3A3B40', .7, bump=.3, scale=300); oak = mat('oak', 'A9835A', .45, var=.12, scale=5, coat=.15); slat = mat('slat', '8A6A48', .5, var=.12, scale=4)
    cloth = mat('cloth', '4A6186', .95, bump=.5, scale=700); dark = mat('dark', '17181B', .5); steel = mat('steel', '9A9DA3', .35, 1)
    WX, D, HT = 7.6, 15, 7.2                                   # half width, depth, height; screen wall at y = 0
    box(2 * WX, .2, HT, (0, -.1, HT / 2), wall); box(2 * WX, .2, HT, (0, D, HT / 2), wall); box(2 * WX, D, .2, (0, D / 2, HT + .1), mat('ceil', '2A2B2E', .9)); box(2 * WX, D, .2, (0, D / 2, -.1), floor)
    for s in (-1, 1):
        box(.2, D, HT, (s * (WX + .1), D / 2, HT / 2), dark)
        for i in range(int(D / .16)): box(.07, .075, HT - .3, (s * (WX - .035), .1 + i * .16, HT / 2), slat)
    sw, sh, z0 = 8.6, 8.6 * 9 / 16, 1.55
    box(sw + .14, .08, sh + .14, (0, .05, z0 + sh / 2), dark, .01); quad([(-sw / 2, .1, z0), (sw / 2, .1, z0), (sw / 2, .1, z0 + sh), (-sw / 2, .1, z0 + sh)][::1], picture('slide', 'slide.png', .92, .8), ((1, 0), (0, 0), (0, 1), (1, 1)))
    # camera looks toward -y, so +x is on the left of the picture
    box(.75, .5, 1.12, (5.6, 1.5, .56), oak, .02); box(.8, .55, .04, (5.6, 1.5, 1.14), dark, .01)
    lamp = bpy.data.materials.new('lamp'); lamp.use_nodes = True; e = lamp.node_tree.nodes['Principled BSDF']; e.inputs['Emission'].default_value = (*lin('FFD9A8'), 1); e.inputs['Emission Strength'].default_value = 5
    for x in (-5.4, 5.4): box(.09, D - 3, .03, (x, D / 2 + .8, HT - .02), lamp)
    lap = picture('lap', 'slide.png', .38, .4)
    rise, pitch, y1 = .36, 1.32, 4.2
    for r in range(7):
        y, z = y1 + r * pitch, r * rise
        if r: box(2 * WX, D - y + .75, rise, (0, (y - .75 + D) / 2, z - rise / 2), floor)
        for s in (-1, 1):
            cx = s * 3.75; box(5.9, .46, .045, (cx, y - .28, z + .76), oak, .012); box(5.9, .03, .5, (cx, y - .48, z + .5), oak, .006)
            for lx in (-2.7, 0, 2.7): box(.05, .36, .74, (cx + lx, y - .28, z + .37), steel, .006)
            for k in range(9):
                x = cx - 2.62 + k * .655; a = random.uniform(-.03, .03)
                box(.5, .085, .52, (x, y + .42, z + .74), cloth, .04, (-.16 + a, 0, a), 4); box(.5, .46, .09, (x, y + .18, z + .45), cloth, .035, (.05, 0, 0), 4); box(.05, .05, .42, (x, y + .24, z + .21), steel, .01)
                if random.random() < .09 and r < 6:
                    box(.3, .21, .012, (x, y - .22, z + .79), steel, .004); w = .15; quad([(x + w + .008, y - .332, z + .792), (x - w - .008, y - .332, z + .792), (x - w - .008, y - .405, z + 1.01), (x + w + .008, y - .405, z + 1.01)], dark)
                    quad([(x + w, y - .326, z + .8), (x - w, y - .326, z + .8), (x - w, y - .398, z + 1.0), (x + w, y - .398, z + 1.0)], lap, ((0, 0), (1, 0), (1, 1), (0, 1)))
    area((0, 2.2, 6.9), (0, 0, 3), 6, .4, 10, 'FFE2BC'); area((0, 11.5, 7.1), (0, 8, 1), 11, 5, 210, 'FFE6C8')
    camera((.9, 14.2, 5.15), (-.05, 0, 3.05), 27, 5.6, (0, 2, 3))
else:
    world((.8, .88, 1), .5)
    desk = mat('desk', '9A8F80', .62, bump=.25, scale=420, var=.05)
    paper = mat('paper', 'F4F0E7', .9, bump=.08, scale=900); alu = mat('alu', 'B9BBBF', .32, 1); black = mat('black', '08090A', .12, coat=1); white = mat('white', 'EEEDEA', .3, coat=.4)
    box(4, 4, .04, (0, 0, -.02), desk)
    def place(o, piv, ang): # group rotate about z
        for q in o: q.rotation_mode = 'XYZ'; v = Vector(q.location) ; v.rotate(__import__('mathutils').Euler((0, 0, ang))); q.location = v + Vector(piv); q.rotation_euler.z += ang
    # report: a stack of letter pages, top page slightly lifted at one corner, wire bound on the left
    pw, ph = .216, .216 * 984 / 760; g = []
    for i in range(14):
        g.append(box(pw + random.uniform(-.0006, .0006), ph + random.uniform(-.0006, .0006), .0004, (random.uniform(-.0005, .0005), random.uniform(-.0005, .0005), .0003 + i * .00055), paper))
    N = 30; vs = []; fs = []
    for j in range(N + 1):
        for i in range(N + 1):
            u, v = i / N, j / N; q = max(0, u * .62 + (1 - v) * .5 - .72); vs.append(((u - .5) * pw, (v - .5) * ph, .0084 + .16 * q * q))
    for j in range(N):
        for i in range(N): a = j * (N + 1) + i; fs.append((a, a + 1, a + N + 2, a + N + 1))
    me = bpy.data.meshes.new('top'); me.from_pydata(vs, [], fs); uv = me.uv_layers.new()
    for l in me.loops: a = l.vertex_index; uv.data[l.index].uv = ((a % (N + 1)) / N, (a // (N + 1)) / N)
    for p in me.polygons: p.use_smooth = True
    top = bpy.data.objects.new('top', me); sc.collection.objects.link(top); me.materials.append(picture('page', 'page.png', 0, .85)); g.append(top)
    for i in range(27):
        y = -ph / 2 + .012 + i * (ph - .024) / 26
        bpy.ops.mesh.primitive_torus_add(location=(-pw / 2 + .001, y, .0055), rotation=(math.pi / 2, 0, 0), major_radius=.0062, minor_radius=.00055, major_segments=28, minor_segments=8); o = bpy.context.object; o.data.materials.append(black); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; g.append(o)
    place(g, (-.165, .004, 0), .045)
    # iPad Pro 13 inch, landscape
    iw, ih = .2816, .2155; g = []
    def slab(w, h, r, z0, z1, m, bev):
        bm = bmesh.new(); pts = []
        for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
            for k in range(17): t = math.radians(a0 + k * 90 / 16); pts.append(bm.verts.new((cx + r * math.cos(t), cy + r * math.sin(t), z0)))
        f = bm.faces.new(pts); q = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in q['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, z1 - z0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new('s'); bm.to_mesh(me); o = bpy.data.objects.new('s', me); sc.collection.objects.link(o); me.materials.append(m)
        if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; b.limit_method = 'ANGLE'; me.use_auto_smooth = True; [setattr(p, 'use_smooth', True) for p in me.polygons]
        return o
    g.append(slab(iw, ih, .0125, .0005, .0056, alu, .0008)); g.append(slab(iw - .0022, ih - .0022, .0115, .0055, .0059, black, 0))
    sx = iw - .017; sy = sx * 1024 / 1366; r = .005; m = picture('ipad', 'impact.png', .95, .1); o = slab(sx, sy, r, .0059, .00592, m, 0); uv = o.data.uv_layers.new()
    for l in o.data.loops: v = o.data.vertices[l.vertex_index].co; uv.data[l.index].uv = (v.x / sx + .5, v.y / sy + .5)
    g.append(o); place(g, (.15, .035, 0), -.05)
    # pencil
    bpy.ops.mesh.primitive_cylinder_add(radius=.00445, depth=.15, vertices=48, location=(.13, -.118, .0046), rotation=(0, math.pi / 2, .1)); o = bpy.context.object; o.data.materials.append(white); o.data.use_auto_smooth = True; [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    d = Vector((math.cos(.1), math.sin(.1), 0)); bpy.ops.mesh.primitive_cone_add(radius1=.00445, radius2=.0009, depth=.016, vertices=48, location=Vector((.13, -.118, .0046)) + d * .083, rotation=(0, math.pi / 2, .1)); o = bpy.context.object; o.data.materials.append(white); o.data.use_auto_smooth = True; [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    # window light from the upper left, with bars for soft shadows
    area((-1.5, 1.2, 1.5), (0, 0, 0), .5, .5, 76, 'FFF1DC'); area((.9, -.4, 1.6), (0, 0, 0), 1.5, 1.5, 9, 'DCE8FF')
    for i in range(3): box(.05, .012, 1.4, (-.86 + i * .22, .62 + i * .1, .75), black, 0, (0, .75, .67))
    camera((-.005, -.15, .84), (-.005, .008, 0), 50, 8)
bpy.ops.render.render(write_still=True)
