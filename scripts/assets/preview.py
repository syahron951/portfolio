# Pratinjau cepat glTF (EEVEE): sudut 3/4 + atas. blender -b -P preview.py -- <in.gltf|glb> <out_prefix> [hdr]
import bpy, sys, math, mathutils

args = sys.argv[sys.argv.index("--") + 1:]
src, out = args[0], args[1]
hdr = args[2] if len(args) > 2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
sc = bpy.context.scene
meshes = [o for o in sc.objects if o.type == "MESH"]
pts = [o.matrix_world @ mathutils.Vector(c) for o in meshes for c in o.bound_box]
mn = mathutils.Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
mx = mathutils.Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
ctr = (mn + mx) / 2
rad = (mx - mn).length / 2

world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
nt = world.node_tree
if hdr:
    env = nt.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(hdr)
    nt.links.new(env.outputs["Color"], nt.nodes["Background"].inputs["Color"])
else:
    nt.nodes["Background"].inputs["Color"].default_value = (0.8, 0.82, 0.78, 1)
sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x = sc.render.resolution_y = 900
sc.render.film_transparent = True

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 50
def shoot(name, direction):
    d = mathutils.Vector(direction).normalized()
    cam.location = ctr + d * rad * 3.2
    cam.rotation_euler = (ctr - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = f"{out}-{name}.png"
    bpy.ops.render.render(write_still=True)
shoot("34", (1.0, -1.1, 0.8))
shoot("top", (0.001, -0.15, 1.0))
print("PREVIEW_DONE", tuple(round(x, 3) for x in ctr), round(rad, 3))
