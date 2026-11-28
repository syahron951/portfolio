# Blender headless: tunggul hutan → aset web (GLB 2k & 1k).
#   blender -b --factory-startup -P scripts/assets/process_stump.py -- <src.gltf> <outdir> [--tris 38000]
#
# 1. Potong atas (rata) & bawah (buang sisa tanah), tutup kedua lubang.
# 2. Decimate ≤ target segitiga, UV atlas baru.
# 3. Tutup atas: tekstur lingkar tahun PROSEDURAL (cincin tak beraturan, retakan, kayu hangat).
# 4. Bake (Cycles): base color (albedo asli + lingkar tahun), normal (high → low), AO.
# 5. Ekspor GLB dengan material PBR (baseColor, normal, occlusion) — 2048 & 1024.

import bpy, bmesh, sys, os, math, json, mathutils

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = argv[0], argv[1]
TRIS = int(argv[argv.index("--tris") + 1]) if "--tris" in argv else 38000
Z_TOP, Z_BOT = 0.21 * 1.5, 0.0          # tinggi potong (koordinat Blender, Z-up) — dari analisis penampang
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
sc = bpy.context.scene
high = [o for o in sc.objects if o.type == "MESH"][0]
high.name = "stump_high"
bpy.ops.object.select_all(action="DESELECT")
high.select_set(True)
bpy.context.view_layer.objects.active = high
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
# Tunggul scan ini pendek & lebar → tinggikan 1,5× (serat kulit kayu vertikal, tetap alami).
Z_STRETCH = 1.5
high.scale = (1, 1, Z_STRETCH)
bpy.ops.object.transform_apply(scale=True)

def weld_and_clean(ob, keep_ratio=0.02):
    """Gabungkan verteks yang terpisah di jahitan UV, buang serpihan kecil yang terlepas."""
    bm = bmesh.new(); bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bm.verts.ensure_lookup_table()
    seen, comps = set(), []
    for v in bm.verts:
        if v.index in seen:
            continue
        stack, comp = [v], []
        seen.add(v.index)
        while stack:
            x = stack.pop(); comp.append(x)
            for e in x.link_edges:
                o = e.other_vert(x)
                if o.index not in seen:
                    seen.add(o.index); stack.append(o)
        comps.append(comp)
    biggest = max(len(c) for c in comps)
    junk = [v for c in comps if len(c) < biggest * keep_ratio for v in c]
    bmesh.ops.delete(bm, geom=junk, context="VERTS")
    bm.to_mesh(ob.data); bm.free(); ob.data.update()
    return len(comps), len(junk)

def cut_and_cap(ob, z, keep_below, bins=96):
    """Potong di bidang z. Tutup = poligon dari keliling TERLUAR garis potong (per sudut),
    jadi selalu cakram utuh yang menyatu dengan kulit kayu, walau mesh scan berantakan."""
    bm = bmesh.new(); bm.from_mesh(ob.data)
    res = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z),
                                 plane_no=(0, 0, 1), clear_outer=keep_below, clear_inner=not keep_below)
    cut = [v for v in res["geom_cut"] if isinstance(v, bmesh.types.BMVert) and v.is_valid]
    if len(cut) < 3:
        bm.to_mesh(ob.data); bm.free(); return 0
    mx = sum(v.co.x for v in cut) / len(cut); my = sum(v.co.y for v in cut) / len(cut)
    best = {}
    for v in cut:
        a = math.atan2(v.co.y - my, v.co.x - mx); r = math.hypot(v.co.x - mx, v.co.y - my)
        k = int((a + math.pi) / (2 * math.pi) * bins) % bins
        if k not in best or r > best[k][0]:
            best[k] = (r, v)
    ring = [best[k][1] for k in sorted(best)]
    if not keep_below:
        ring.reverse()  # normal tutup bawah menghadap ke bawah
    try:
        face = bm.faces.new(ring)
    except ValueError:
        face = None
    n = 0
    if face is not None:
        tri = bmesh.ops.triangulate(bm, faces=[face])
        n = len(tri["faces"])
    bm.normal_update()
    bm.to_mesh(ob.data); bm.free(); ob.data.update()
    return n

# — low: salinan, dibersihkan, dipotong & ditutup —
low = high.copy(); low.data = high.data.copy(); low.name = "stump"
sc.collection.objects.link(low)
comps, junk = weld_and_clean(low)
cut_and_cap(low, Z_TOP, keep_below=True)
cut_and_cap(low, Z_BOT, keep_below=False)
weld_and_clean(low)  # serpihan baru akibat potongan bawah
print(f"STUMP components={comps} junk_verts={junk}")
# high juga dipotong di atas (tanpa tutup) supaya bake normal tutup tidak mengenai sisa lumut di atas potongan
bm = bmesh.new(); bm.from_mesh(high.data)
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, Z_TOP + 0.002),
                       plane_no=(0, 0, 1), clear_outer=True)
bm.to_mesh(high.data); bm.free()

# Decimate low
low.data.calc_loop_triangles()
tris0 = len(low.data.loop_triangles)
if tris0 > TRIS:
    m = low.modifiers.new("dec", "DECIMATE"); m.ratio = TRIS / tris0
    bpy.context.view_layer.objects.active = low
    bpy.ops.object.modifier_apply(modifier=m.name)
low.data.calc_loop_triangles()
tris = len(low.data.loop_triangles)
print(f"STUMP tris {tris0} -> {tris}")

# Tandai tutup atas (material 1) & bawah (material 2)
orig_mat = low.data.materials[0]
def principled_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m

rings = principled_mat("rings")
base_cap = principled_mat("soil")
base_cap.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.16, 0.11, 0.07, 1)
low.data.materials.append(rings)
low.data.materials.append(base_cap)
for f in low.data.polygons:
    c = f.center
    if f.normal.z > 0.9 and abs(c.z - Z_TOP) < 0.004:
        f.material_index = 1
    elif f.normal.z < -0.9 and abs(c.z - Z_BOT) < 0.004:
        f.material_index = 2

# Pusat & radius tutup atas (untuk cincin)
cap = [f.center for f in low.data.polygons if f.material_index == 1]
cx = sum(p.x for p in cap) / len(cap); cy = sum(p.y for p in cap) / len(cap)
cr = max(math.hypot(p.x - cx, p.y - cy) for p in cap)
print(f"STUMP cap center=({cx:.3f},{cy:.3f}) radius={cr:.3f} faces={len(cap)}")

# — Shader lingkar tahun prosedural —
nt = rings.node_tree; N = nt.nodes; L = nt.links
bsdf = N["Principled BSDF"]
tc = N.new("ShaderNodeTexCoord")
sep = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Object"], sep.inputs[0])
def math_node(op, a=None, b=None, va=None, vb=None):
    n = N.new("ShaderNodeMath"); n.operation = op
    if a is not None: L.new(a, n.inputs[0])
    elif va is not None: n.inputs[0].default_value = va
    if b is not None: L.new(b, n.inputs[1])
    elif vb is not None: n.inputs[1].default_value = vb
    return n
dx = math_node("SUBTRACT", sep.outputs["X"], vb=cx)
dy = math_node("SUBTRACT", sep.outputs["Y"], vb=cy)
dx2 = math_node("MULTIPLY", dx.outputs[0], dx.outputs[0])
dy2 = math_node("MULTIPLY", dy.outputs[0], dy.outputs[0])
r = math_node("SQRT", math_node("ADD", dx2.outputs[0], dy2.outputs[0]).outputs[0])
ang = math_node("ARCTAN2", dy.outputs[0], dx.outputs[0])
# Cincin realistis (kayu potongan segar, sedikit lapuk):
# - jarak cincin tak seragam: noise memodulasi radius DAN fase (tahun lebar/sempit),
# - kayu akhir gelap & tegas, kayu awal oranye-tan hangat,
# - pori halus, bekas gergaji samar, retakan radial gelap tipis, tepi lapuk,
# - bump: kayu akhir sedikit menonjol (untuk foto close-up offline).
def noise_tex(scale, detail, rough=0.55, vec=None):
    n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail; n.inputs["Roughness"].default_value = rough
    L.new(vec if vec is not None else tc.outputs["Object"], n.inputs["Vector"])
    return n
def ramp2(fac, p0, c0, p1, c1):
    r_ = N.new("ShaderNodeValToRGB")
    r_.color_ramp.elements[0].position = p0; r_.color_ramp.elements[0].color = c0
    r_.color_ramp.elements[1].position = p1; r_.color_ramp.elements[1].color = c1
    L.new(fac, r_.inputs["Fac"]); return r_
def mul_rgb(a, b):
    m = N.new("ShaderNodeMix"); m.data_type = "RGBA"; m.blend_type = "MULTIPLY"; m.inputs["Factor"].default_value = 1.0
    L.new(a, m.inputs[6]); L.new(b, m.inputs[7]); return m.outputs[2]

n_low = noise_tex(3.0, 5.0)
n_mid = noise_tex(16.0, 3.0)
warp = math_node("ADD", math_node("MULTIPLY", n_low.outputs["Fac"], vb=0.04).outputs[0],
                 math_node("MULTIPLY", n_mid.outputs["Fac"], vb=0.005).outputs[0])
rw = math_node("ADD", r.outputs[0], warp.outputs[0])
rr = math_node("POWER", rw.outputs[0], vb=0.82)
comb_r = N.new("ShaderNodeCombineXYZ"); L.new(math_node("MULTIPLY", rr.outputs[0], vb=6.0).outputs[0], comb_r.inputs["X"])
n_year = noise_tex(1.0, 2.0, vec=comb_r.outputs[0])
phase = math_node("ADD", math_node("MULTIPLY", rr.outputs[0], vb=2 * math.pi * 55).outputs[0],
                  math_node("MULTIPLY", n_year.outputs["Fac"], vb=9.0).outputs[0])
ring01 = math_node("MULTIPLY", math_node("ADD", math_node("SINE", phase.outputs[0]).outputs[0], vb=1.0).outputs[0], vb=0.5)
late = math_node("POWER", ring01.outputs[0], vb=3.0)
wood = ramp2(late.outputs[0], 0.0, (0.56, 0.34, 0.16, 1), 0.8, (0.22, 0.11, 0.045, 1))
radial = math_node("DIVIDE", r.outputs[0], vb=cr)
heart = N.new("ShaderNodeValToRGB")
heart.color_ramp.elements[0].position = 0.0; heart.color_ramp.elements[0].color = (0.70, 0.52, 0.38, 1)
heart.color_ramp.elements[1].position = 0.3; heart.color_ramp.elements[1].color = (0.92, 0.84, 0.74, 1)
e = heart.color_ramp.elements.new(0.82); e.color = (0.9, 0.8, 0.68, 1)
e = heart.color_ramp.elements.new(0.95); e.color = (0.62, 0.50, 0.40, 1)
e = heart.color_ramp.elements.new(1.0); e.color = (0.40, 0.30, 0.22, 1)
L.new(radial.outputs[0], heart.inputs["Fac"])
col = mul_rgb(wood.outputs["Color"], heart.outputs["Color"])
comb = N.new("ShaderNodeCombineXYZ")
L.new(math_node("MULTIPLY", ang.outputs[0], vb=5.0).outputs[0], comb.inputs["X"])
L.new(math_node("MULTIPLY", r.outputs[0], vb=0.6).outputs[0], comb.inputs["Y"])
n_crack = noise_tex(1.0, 4.0, vec=comb.outputs[0])
crack = ramp2(n_crack.outputs["Fac"], 0.33, (0.18, 0.11, 0.07, 1), 0.36, (1, 1, 1, 1))
col = mul_rgb(col, crack.outputs["Color"])
saw_n = noise_tex(2.0, 1.0)
saw_coord = math_node("ADD", math_node("MULTIPLY", sep.outputs["X"], vb=220.0).outputs[0],
                      math_node("MULTIPLY", saw_n.outputs["Fac"], vb=4.0).outputs[0])
saw01 = math_node("MULTIPLY", math_node("ADD", math_node("SINE", saw_coord.outputs[0]).outputs[0], vb=1.0).outputs[0], vb=0.5)
saw = ramp2(saw01.outputs[0], 0.0, (0.9, 0.88, 0.86, 1), 1.0, (1, 1, 1, 1))
col = mul_rgb(col, saw.outputs["Color"])
pores = ramp2(noise_tex(160.0, 2.0, 0.7).outputs["Fac"], 0.35, (0.84, 0.8, 0.76, 1), 0.6, (1, 1, 1, 1))
col = mul_rgb(col, pores.outputs["Color"])
L.new(col, bsdf.inputs["Base Color"])
bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.35; bump.inputs["Distance"].default_value = 0.002
inv = math_node("SUBTRACT", va=1.0, b=late.outputs[0])
L.new(inv.outputs[0], bump.inputs["Height"])
L.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
bsdf.inputs["Roughness"].default_value = 0.72

# — UV atlas baru untuk bake —
uv_orig = low.data.uv_layers[0]; uv_orig.name = "orig"
uv_bake = low.data.uv_layers.new(name="bake")
low.data.uv_layers.active = uv_bake      # target tulis bake
uv_orig.active_render = True             # tekstur asli tetap dibaca lewat UV asli
bpy.ops.object.select_all(action="DESELECT"); low.select_set(True); bpy.context.view_layer.objects.active = low
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(86), island_margin=0.003, area_weight=1.0)
bpy.ops.object.mode_set(mode="OBJECT")
# Jatah tekstur: tutup atas (close-up lingkar tahun) ×2,2; tutup bawah (jarang terlihat) ×0,2; lalu pack ulang.
bm = bmesh.new(); bm.from_mesh(low.data)
uvl = bm.loops.layers.uv["bake"]
for idx, k in ((1, 2.2), (2, 0.2)):
    faces = [f for f in bm.faces if f.material_index == idx]
    pts = [l[uvl].uv.copy() for f in faces for l in f.loops]
    if not pts:
        continue
    c = sum(pts, mathutils.Vector((0, 0))) / len(pts)
    for f in faces:
        for l in f.loops:
            l[uvl].uv = c + (l[uvl].uv - c) * k
bm.to_mesh(low.data); bm.free()
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.select_all(action="SELECT")
bpy.ops.uv.pack_islands(margin=0.003, rotate=True, scale=True)
bpy.ops.object.mode_set(mode="OBJECT")

# — Bake (Cycles) —
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = 32
sc.render.bake.margin = 12
SIZE = 2048

def target_image(name, colorspace="sRGB", float_=False):
    img = bpy.data.images.new(name, SIZE, SIZE, alpha=False, float_buffer=float_)
    img.colorspace_settings.name = colorspace
    for mat in low.data.materials:
        n = mat.node_tree.nodes.new("ShaderNodeTexImage"); n.image = img; n.name = "BAKE_TARGET"
        mat.node_tree.nodes.active = n
    return img

def drop_targets():
    for mat in low.data.materials:
        for n in [n for n in mat.node_tree.nodes if n.name.startswith("BAKE_TARGET")]:
            mat.node_tree.nodes.remove(n)

def save(img, path):
    img.filepath_raw = path; img.file_format = "PNG"; img.save()

# base color (warna saja, tanpa cahaya)
img = target_image("stump_basecolor")
bpy.ops.object.bake(type="DIFFUSE", pass_filter={"COLOR"}, use_selected_to_active=False)
save(img, os.path.join(OUT, "stump_basecolor.png")); drop_targets()

# AO
sc.cycles.samples = 96
img = target_image("stump_ao", "Non-Color")
bpy.ops.object.bake(type="AO", use_selected_to_active=False)
save(img, os.path.join(OUT, "stump_ao.png")); drop_targets()

# normal (detail kulit kayu dari versi high)
img = target_image("stump_normal", "Non-Color")
bpy.ops.object.select_all(action="DESELECT")
high.select_set(True); low.select_set(True); bpy.context.view_layer.objects.active = low
bpy.ops.object.bake(type="NORMAL", normal_space="TANGENT", use_selected_to_active=True,
                    cage_extrusion=0.015, max_ray_distance=0.04)
save(img, os.path.join(OUT, "stump_normal.png")); drop_targets()

# Simpan scene prosedural (resolusi penuh) untuk foto offline — sebelum material diganti hasil bake.
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "stump_procedural.blend"), copy=True)

# — Material akhir & ekspor —
bpy.data.objects.remove(high, do_unlink=True)
low.data.uv_layers.remove(low.data.uv_layers["orig"])
final = bpy.data.materials.new("stump"); final.use_nodes = True
nt = final.node_tree; N = nt.nodes; L = nt.links; bsdf = N["Principled BSDF"]
def tex(path, colorspace):
    n = N.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(path); n.image.colorspace_settings.name = colorspace
    return n
bc = tex(os.path.join(OUT, "stump_basecolor.png"), "sRGB"); L.new(bc.outputs["Color"], bsdf.inputs["Base Color"])
nm = tex(os.path.join(OUT, "stump_normal.png"), "Non-Color")
nmap = N.new("ShaderNodeNormalMap"); L.new(nm.outputs["Color"], nmap.inputs["Color"]); L.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
bsdf.inputs["Roughness"].default_value = 0.86
# occlusion lewat grup "glTF Material Output" (dikenali exporter glTF)
grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
grp.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
gn = N.new("ShaderNodeGroup"); gn.node_tree = grp
ao = tex(os.path.join(OUT, "stump_ao.png"), "Non-Color")
sepc = N.new("ShaderNodeSeparateColor"); L.new(ao.outputs["Color"], sepc.inputs["Color"]); L.new(sepc.outputs["Red"], gn.inputs["Occlusion"])
low.data.materials.clear(); low.data.materials.append(final)

# Pusatkan: dasar di z=0, sumbu di tengah tutup
low.location = (-cx, -cy, -Z_BOT)
bpy.ops.object.select_all(action="DESELECT"); low.select_set(True); bpy.context.view_layer.objects.active = low
bpy.ops.object.transform_apply(location=True)
bpy.ops.object.shade_smooth()

def export(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True,
                              export_image_format="AUTO", export_yup=True, export_apply=True)

export(os.path.join(OUT, "stump-2k.glb"))
# versi HP: tekstur 1024
for n in N:
    if n.type == "TEX_IMAGE":
        n.image.scale(1024, 1024)
export(os.path.join(OUT, "stump-1k.glb"))

json.dump({"tris": tris, "source_tris": tris0, "cap_radius": cr, "height": Z_TOP - Z_BOT},
          open(os.path.join(OUT, "stump.json"), "w"))
print("STUMP_DONE", tris)
