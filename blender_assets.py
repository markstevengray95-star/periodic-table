"""ELEMENT phase 2: generate illustrative, browser-ready specimen assets.
Run with Blender 4.2+ in background mode. No external downloads.
"""
import bpy, math, random, json
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parent
OUT=ROOT/'assets'
OUT.mkdir(exist_ok=True)
random.seed(118)
manifest={}
# Preserve any previously registered, existing GLBs if a rerun stops midway.
manifest_path=OUT/'manifest.js'
if manifest_path.exists():
    try:
        raw=manifest_path.read_text(encoding='utf-8').strip()
        prior=json.loads(raw.split('=',1)[1].strip().rstrip(';'))
        manifest={symbol:[item for item in items if (ROOT/item['file']).is_file()] for symbol,items in prior.items()}
    except (ValueError, KeyError, TypeError, IndexError):
        manifest={}
def publish_manifest():
    tmp=OUT/'manifest.tmp'
    tmp.write_text('window.ELEMENT_MODELS = '+json.dumps(manifest,indent=2)+';\n',encoding='utf-8')
    tmp.replace(manifest_path)

def clear():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
def mat(name,color,metal=0,rough=.35,trans=0,emission=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*color,1)
    b=m.node_tree.nodes.get('Principled BSDF')
    for k,v in {'Base Color':(*color,1),'Metallic':metal,'Roughness':rough,'Transmission Weight':trans,'Emission Color':(*color,1),'Emission Strength':emission}.items():
        if k in b.inputs: b.inputs[k].default_value=v
    return m
def finish(o,name,m,smooth=False):
    o.name=name
    o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
    return o
def cube(name,loc,scale,m,bevel=.04):
    bpy.ops.mesh.primitive_cube_add(size=2,location=loc)
    o=bpy.context.object
    o.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        b=o.modifiers.new('Rounded edges','BEVEL'); b.width=bevel; b.segments=3
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return finish(o,name,m)
def cylinder(name,loc,r,depth,m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=depth,location=loc)
    return finish(bpy.context.object,name,m,True)
def crystal(name,loc,r,m,stretch=1.3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=loc)
    o=bpy.context.object; o.scale=(.8,.85,stretch)
    o.rotation_euler=tuple(random.uniform(-.65,.65) for _ in range(3))
    return finish(o,name,m)
def torus(name,loc,major,minor,m):
    bpy.ops.mesh.primitive_torus_add(major_radius=major,minor_radius=minor,major_segments=64,minor_segments=12,location=loc)
    return finish(bpy.context.object,name,m,True)
def tube(name,points,r,m):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3
    s=c.splines.new('POLY'); s.points.add(len(points)-1)
    for p,xyz in zip(s.points,points): p.co=(*xyz,1)
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    bpy.ops.object.convert(target='MESH')
    o.select_set(False)
def stand():
    m=mat('Graphite display base',(.045,.06,.08),.45,.43)
    cylinder('Museum display plinth',(0,0,-.12),1.27,.20,m)
    torus('Plinth rim',(0,0,-.025),1.17,.015,mat('Brushed rim',(.25,.3,.34),.8,.35))
def export(symbol,key,label):
    blend=OUT/(key+'.blend')
    glb=OUT/(key+'.glb')
    bpy.ops.wm.save_as_mainfile(filepath=str(blend))
    bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',export_apply=True)
    if not glb.is_file() or glb.stat().st_size<20:
        raise RuntimeError('GLB export missing: '+str(glb))
    entry={'file':'assets/'+glb.name,'label':label}
    previous=manifest.setdefault(symbol,[])
    previous[:]=[item for item in previous if item['file']!=entry['file']]
    previous.append(entry)
    publish_manifest()
    print('Generated',glb,flush=True)
metals=[
('Li','lithium','Lithium metal',(.62,.65,.67),.76,.30),
('Na','sodium','Sodium: cut face and dull surface',(.66,.69,.7),.8,.32),
('Al','aluminium','Aluminium ingots',(.68,.73,.78),.92,.26),
('Fe','iron','Iron metal and filings',(.26,.30,.34),.92,.43),
('Zn','zinc','Zinc granules',(.44,.53,.62),.85,.32),
('Ag','silver','Silver metal',(.85,.87,.89),1,.19),
('Au','gold','Gold nuggets and bar',(.88,.55,.10),1,.22)]
for sym,key,label,col,metal,rough in metals:
    clear(); stand(); m=mat(label,col,metal,rough)
    if sym in ('Zn','Au','Ag','Fe'):
        for i in range(14 if sym=='Fe' else 8):
            a=i*2.4; rr=.22+.55*(i%5)/4
            crystal(label,(rr*math.cos(a),rr*math.sin(a),.12),random.uniform(.09,.22),m,.7)
    if sym!='Zn':
        o=cube(label,(0,0,.30),(.70,.42,.19),m,.07)
        o.rotation_euler.z=.20
    if sym=='Na':
        dull=mat('Illustrative surface tarnish',(.32,.35,.37),.3,.75)
        cube('Dull outer surface',(0,0,.49),(.69,.41,.012),dull,.009)
    export(sym,key,label)
for sym,key,label,col,metal,rough,trans,count in [
('C','diamond','Diamond allotrope',(.82,.95,1),0,.10,.88,3),
('S','sulfur','Yellow sulfur crystals',(.95,.70,.025),0,.31,0,8),
('Si','silicon','Crystalline silicon',(.20,.26,.33),.72,.27,0,6),
('I','iodine','Dark iodine crystals',(.10,.065,.14),.43,.23,0,8)]:
    clear(); stand(); m=mat(label,col,metal,rough,trans)
    for i in range(count):
        a=i*2.4; rr=.16+.52*(i%5)/4
        crystal(label,(rr*math.cos(a),rr*math.sin(a),.27),random.uniform(.23,.39),m)
    export(sym,key,label)
clear(); stand(); m=mat('Graphite',(.055,.065,.075),.25,.47)
for i in range(7):
    o=cube('Graphite flake',(0,0,.045+i*.062),(.65,.45,.025),m,.012)
    o.rotation_euler.z=.035*i
export('C','graphite','Graphite allotrope')
clear(); stand(); m=mat('Copper',(.79,.29,.12),1,.24)
tube('Continuous copper wire',[(.65*math.cos(t),.65*math.sin(t),.08+.018*t) for t in [i*.075 for i in range(580)]],.045,m)
export('Cu','copper','Copper wire coil')
clear(); stand(); m=mat('Magnesium',(.69,.72,.75),.92,.31)
for i in range(3):
    o=cube('Magnesium ribbon',(0,(i-1)*.18,.06+i*.065),(.82,.065,.014),m,.009)
    o.rotation_euler.z=.13*i
export('Mg','magnesium','Magnesium ribbon')
# Containers show a stylised bulk sample or discharge, not literal visible atoms.
for sym,key,label,col,kind in [
('Hg','mercury','Liquid mercury in a sealed vessel',(.62,.66,.72),'metal'),
('Br','bromine','Bromine liquid and vapour illustration',(.28,.045,.012),'liquid'),
('Cl','chlorine','Pale yellow-green chlorine gas illustration',(.60,.72,.15),'gas'),
('He','helium','Helium discharge tube illustration',(1,.32,.18),'glow'),
('Ne','neon','Neon discharge tube illustration',(1,.13,.025),'glow'),
('Ar','argon','Argon discharge tube illustration',(.30,.16,1),'glow'),
('Kr','krypton','Krypton discharge tube illustration',(.65,.70,.88),'glow'),
('Xe','xenon','Xenon discharge tube illustration',(.20,.36,1),'glow')]:
    clear(); stand()
    glass=mat('Clear vessel',(.92,.97,1),0,.10,.95)
    cap=mat('Sealed cap',(.16,.19,.22),.8,.31)
    # Open surface shell with caps avoids a solid glass cylinder filling the interior.
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.50,depth=1.34,location=(0,0,.72),end_fill_type='NOTHING')
    vessel=finish(bpy.context.object,'Glass vessel',glass,True)
    solid=vessel.modifiers.new('Glass wall','SOLIDIFY'); solid.thickness=.018
    for z in (.055,1.385): cylinder('Sealed end',(0,0,z),.52,.065,cap)
    m=mat(label,col,1 if kind=='metal' else 0,.18, .25 if kind=='liquid' else 0,2.5 if kind=='glow' else 0)
    if kind in ('metal','liquid'): cylinder('Liquid sample',(0,0,.22),.47,.31,m)
    if kind=='gas': cylinder('Stylised coloured gas volume',(0,0,.72),.43,1.18,mat('Gas tint illustration',col,0,.2,.9))
    if kind=='glow': cylinder('Excited gas glow illustration',(0,0,.72),.10,1.18,m)
    export(sym,key,label)
publish_manifest()
print('Finished: %d element entries, %d models'%(len(manifest),sum(map(len,manifest.values()))),flush=True)
