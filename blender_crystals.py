"""Generate idealised crystal fragments from the shared browser geometry (Blender 4.2+)."""
import bpy, json, math
from mathutils import Vector
from pathlib import Path
ROOT=Path(__file__).resolve().parent
OUT=ROOT/'assets'/'crystals'
OUT.mkdir(parents=True,exist_ok=True)
records=json.loads((ROOT/'crystal-geometry.json').read_text(encoding='utf-8'))
palette={'C':(.28,.47,.62),'Na':(.54,.31,.73),'Cl':(.22,.65,.31),'Mg':(.48,.44,.73),'O':(.77,.18,.19),'Cu':(.72,.30,.11),'Fe':(.42,.48,.53),'Si':(.48,.37,.65)}
manifest={}
path=OUT/'manifest.js'
if path.exists():
    try:
        existing=json.loads(path.read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
        manifest={k:v for k,v in existing.items() if (ROOT/v).is_file()}
    except (ValueError,TypeError,IndexError):pass
def publish():
    tmp=OUT/'manifest.tmp'
    tmp.write_text('window.ELEMENT_CRYSTAL_MODELS = '+json.dumps(manifest,indent=2)+';\n',encoding='utf-8')
    tmp.replace(path)
def material(name,color,metal=0):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color=(*color,1);m.use_nodes=True
    node=m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*color,1)
    node.inputs['Metallic'].default_value=metal
    node.inputs['Roughness'].default_value=.26
    return m
mats={s:material('Crystal '+s,c,.55 if s in ('Fe','Cu') else .08) for s,c in palette.items()}
bond=material('Nearest-neighbour connections',(.58,.67,.75),.25)
def instance(name,mesh,position,scale):
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.location=position;obj.scale=scale
    return obj
for g in records:
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    atoms=g['atoms'];coords=[Vector(a['p']) for a in atoms]
    mins=Vector([min(p[k] for p in coords) for k in range(3)])
    maxs=Vector([max(p[k] for p in coords) for k in range(3)])
    mid=(mins+maxs)*.5;scale=4/max(maxs-mins)
    coords=[(p-mid)*scale for p in coords]
    mesh_by_s={}
    for s in sorted({a['s'] for a in atoms}):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=1)
        o=bpy.context.object;mesh=o.data;mesh.materials.append(mats[s])
        for p in mesh.polygons:p.use_smooth=True
        mesh_by_s[s]=mesh;bpy.data.objects.remove(o,do_unlink=True)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=1,depth=1)
    o=bpy.context.object;rod=o.data;rod.materials.append(bond)
    for p in rod.polygons:p.use_smooth=True
    bpy.data.objects.remove(o,do_unlink=True)
    base=.29 if g['id'] in ('graphite','graphene') else .10 if g['id']=='silica' else .13 if g['id']=='diamond' else .17 if g['bond']=='ionic' else .23
    for i,a in enumerate(atoms):
        radius=base*scale*(.8 if a['s'] in ('O','Na','Mg') else 1)
        instance(a['s']+' '+str(i+1),mesh_by_s[a['s']],coords[i],(radius,)*3)
    for i,j in g['edges']:
        a,b=coords[i],coords[j];delta=b-a
        if delta.length<1e-8:continue
        o=instance('Nearest neighbour',rod,(a+b)*.5,(base*scale*.20,base*scale*.20,delta.length))
        o.rotation_mode='QUATERNION';o.rotation_quaternion=delta.to_track_quat('Z','Y')
    stem=OUT/g['id'];glb=stem.with_suffix('.glb')
    bpy.ops.wm.save_as_mainfile(filepath=str(stem.with_suffix('.blend')))
    bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB')
    if not glb.is_file() or glb.stat().st_size<20:raise RuntimeError('Export missing: '+str(glb))
    manifest[g['id']]='assets/crystals/'+glb.name;publish()
    print('Exported',g['name'],flush=True)
print('Crystal assets ready.',flush=True)
