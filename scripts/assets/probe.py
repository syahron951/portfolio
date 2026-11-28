# Blender headless: cetak ringkasan geometri glTF (objek, segitiga, bounds, distribusi tinggi bagian atas).
# blender -b -P scripts/assets/probe.py -- <file.gltf>
import bpy, sys, mathutils

path = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=path)
print("BLENDER", bpy.app.version_string, "engines:", [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items])
for ob in bpy.context.scene.objects:
    if ob.type != "MESH":
        continue
    me = ob.data
    me.calc_loop_triangles()
    tris = len(me.loop_triangles)
    ws = [ob.matrix_world @ v.co for v in me.vertices]
    mn = mathutils.Vector((min(v.x for v in ws), min(v.y for v in ws), min(v.z for v in ws)))
    mx = mathutils.Vector((max(v.x for v in ws), max(v.y for v in ws), max(v.z for v in ws)))
    zs = sorted(v.z for v in ws)
    top = zs[int(len(zs) * 0.98)]
    flat = sum(1 for v in ws if v.z > top - 0.01 * (mx.z - mn.z))
    print(f"OBJ {ob.name} tris={tris} verts={len(me.vertices)} mats={[m.name for m in me.materials]} "
          f"min={tuple(round(x,3) for x in mn)} max={tuple(round(x,3) for x in mx)} z98={round(top,3)} nearTop={flat} uvs={len(me.uv_layers)}")
