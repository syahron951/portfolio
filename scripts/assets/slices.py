# Lebar penampang mesh per ketinggian (untuk memilih tinggi potong atas/bawah).
# blender -b -P slices.py -- <in.gltf>
import bpy, sys, mathutils, math

src = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
ob = [o for o in bpy.context.scene.objects if o.type == "MESH"][0]
ws = [ob.matrix_world @ v.co for v in ob.data.vertices]
zmin, zmax = min(v.z for v in ws), max(v.z for v in ws)
top = [v for v in ws if v.z > zmax - 0.04]
cx = sum(v.x for v in top) / len(top); cy = sum(v.y for v in top) / len(top)
print(f"SLICE center_top=({cx:.3f},{cy:.3f}) zmin={zmin:.3f} zmax={zmax:.3f}")
n = 24
for i in range(n + 1):
    z = zmin + (zmax - zmin) * i / n
    band = [v for v in ws if abs(v.z - z) < (zmax - zmin) / n / 2]
    if not band:
        continue
    r = [math.hypot(v.x - cx, v.y - cy) for v in band]
    r.sort()
    print(f"SLICE z={z:.3f} n={len(band)} r_med={r[len(r)//2]:.3f} r_min={r[0]:.3f} r_max={r[-1]:.3f}")
