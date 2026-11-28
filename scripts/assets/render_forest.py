# Blender headless: render foto HD & frame turntable tunggul (EEVEE, latar transparan).
#   blender -b --factory-startup -P render_forest.py -- <stump.glb> <hdr> <outdir> stills|turntable
import bpy, sys, os, math, mathutils

argv = sys.argv[sys.argv.index("--") + 1:]
GLB, HDR, OUT, MODE = argv[0], argv[1], argv[2], argv[3]
os.makedirs(OUT, exist_ok=True)

if GLB.endswith(".blend"):
    # scene prosedural dari process_stump.py: shader lingkar tahun & tekstur kulit kayu resolusi penuh
    bpy.ops.wm.open_mainfile(filepath=GLB)
    sc = bpy.context.scene
    for o in list(sc.objects):
        if o.name != "stump":
            bpy.data.objects.remove(o, do_unlink=True)
    stump = sc.objects["stump"]
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=GLB)
    sc = bpy.context.scene
    stump = [o for o in sc.objects if o.type == "MESH"][0]
pts = [stump.matrix_world @ mathutils.Vector(c) for c in stump.bound_box]
mn = mathutils.Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
mx = mathutils.Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
ctr = (mn + mx) / 2
rad = (mx - mn).length / 2
top_z = mx.z

sc.render.engine = "BLENDER_EEVEE"
sc.render.film_transparent = True
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
try:
    sc.eevee.taa_render_samples = 64
    sc.eevee.use_shadows = True
except Exception:
    pass

world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
wn = world.node_tree.nodes; wl = world.node_tree.links
env = wn.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(HDR)
bg = wn["Background"]; wl.new(env.outputs["Color"], bg.inputs["Color"])

def light(name, kind, loc, energy, color, size=1.0):
    l = bpy.data.lights.new(name, kind); l.energy = energy; l.color = color
    if kind == "AREA": l.size = size
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (ctr - mathutils.Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam

def aim(pos, target, lens):
    cam.location = pos; cam.data.lens = lens
    cam.rotation_euler = (mathutils.Vector(target) - mathutils.Vector(pos)).to_track_quat("-Z", "Y").to_euler()

def morning():
    bg.inputs["Strength"].default_value = 0.75
    return [light("key", "SUN", (2, -2, 4), 2.0, (1.0, 0.93, 0.82)), light("fill", "AREA", (-3, 1, 2), 120, (0.85, 0.92, 1.0), 4)]

def amber():
    bg.inputs["Strength"].default_value = 0.08
    return [light("rim", "AREA", (-0.4, 2.6, 1.6), 900, (0.85, 0.64, 0.36), 2.5),   # #D9A35B dari belakang
            light("rim2", "AREA", (2.2, 1.6, 0.9), 260, (0.85, 0.64, 0.36), 1.5),
            light("fill", "AREA", (1.5, -3, 1.2), 25, (0.55, 0.65, 0.6), 3)]

def clear(lights):
    for o in lights: bpy.data.objects.remove(o, do_unlink=True)

def shoot(name, w, h):
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.filepath = os.path.join(OUT, f"{name}.png")
    bpy.ops.render.render(write_still=True)

target = (ctr.x, ctr.y, ctr.z + rad * 0.05)
if MODE == "stills":
    L = morning()
    d = mathutils.Vector((1.0, -1.15, 0.62)).normalized()
    aim(mathutils.Vector(target) + d * rad * 3.4, target, 55); shoot("stump-34", 2560, 1440)
    # poster hero: tunggul di tengah, sedikit dari atas, ruang lega di sekeliling
    d = mathutils.Vector((0.0, -1.0, 0.5)).normalized()
    aim(mathutils.Vector(target) + d * rad * 4.6, target, 55); shoot("hero-poster", 2560, 1440)
    # makro lingkar tahun: dekat di atas potongan, miring
    cap = (ctr.x, ctr.y, top_z)
    aim((ctr.x + 0.04, ctr.y - 0.30, top_z + 0.30), (ctr.x, ctr.y + 0.02, top_z), 70); shoot("rings-macro", 2560, 1440)
    clear(L); L = amber()
    d = mathutils.Vector((0.9, -1.2, 0.45)).normalized()
    aim(mathutils.Vector(target) + d * rad * 3.6, target, 55); shoot("stump-amber", 2560, 1440)
elif MODE == "turntable":
    morning()
    d = mathutils.Vector((0.0, -1.0, 0.5)).normalized()
    aim(mathutils.Vector(target) + d * rad * 3.9, target, 55)
    sc.render.resolution_x = sc.render.resolution_y = 1080
    pivot = bpy.data.objects.new("pivot", None); sc.collection.objects.link(pivot)
    pivot.location = (ctr.x, ctr.y, 0)
    stump.parent = pivot; stump.matrix_parent_inverse = pivot.matrix_world.inverted()
    N = 180  # 6 dtk @ 30 fps, 360° → loop mulus
    for i in range(N):
        pivot.rotation_euler = (0, 0, 2 * math.pi * i / N)
        sc.render.filepath = os.path.join(OUT, f"tt_{i:04d}.png")
        bpy.ops.render.render(write_still=True)
print("RENDER_DONE", MODE)
