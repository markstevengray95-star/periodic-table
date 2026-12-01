"""ELEMENT Phase 21: refined illustrative PBR specimens, separate from original assets.
Run with Blender 4.2+ in background mode. No external downloads.
"""
import bpy, math, random, json
from pathlib import Path
from mathutils import Vector
from array import array
import struct
ROOT=Path(__file__).resolve().parent
OUT=ROOT/'assets'/'refined'
OUT.mkdir(parents=True,exist_ok=True)
bpy.context.preferences.filepaths.save_version=0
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
    tmp.write_text('window.ELEMENT_REFINED_MODELS = '+json.dumps(manifest,indent=2)+';\n',encoding='utf-8')
    tmp.replace(manifest_path)

def clear():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    for collection in (bpy.data.meshes,bpy.data.curves,bpy.data.materials,bpy.data.images,bpy.data.lights,bpy.data.cameras):
        for block in list(collection):
            if block.users==0 and not getattr(block,'is_embedded_data',False): collection.remove(block)
def mat(name,color,metal=0,rough=.35,trans=0,emission=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*color,1)
    b=m.node_tree.nodes.get('Principled BSDF')
    for k,v in {'Base Color':(*color,1),'Metallic':metal,'Roughness':rough,'Transmission Weight':trans,'Emission Color':(*color,1),'Emission Strength':emission}.items():
        if k in b.inputs: b.inputs[k].default_value=v
    # UV-mapped roughness texture, packed into .blend and compatible with glTF PBR.
    # Only use it on opaque metallic and graphite surfaces.
    if trans==0 and (metal>=.7 or name=='Graphite') and name!='Copper':
        size=128
        image=bpy.data.images.new(name+' roughness',width=size,height=size,alpha=False)
        image.colorspace_settings.name='Non-Color'
        rng=random.Random(sum(map(ord,name)))
        pixels=array('f')
        for y in range(size):
            for x in range(size):
                v=max(.06,min(.94,rough+.075*math.sin(y*.8+math.sin(x*.08))+.035*rng.uniform(-1,1)))
                pixels.extend((v,v,v,1))
        image.pixels.foreach_set(pixels)
        image.update()
        image.pack()
        tex=m.node_tree.nodes.new('ShaderNodeTexImage');tex.image=image
        m.node_tree.links.new(tex.outputs['Color'],b.inputs['Roughness'])
    if trans>.5 and 'IOR' in b.inputs: b.inputs['IOR'].default_value=2.417 if name=='Diamond allotrope' else 1.46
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
        b=o.modifiers.new('Rounded edges','BEVEL'); b.width=bevel; b.segments=5
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return finish(o,name,m)
def cylinder(name,loc,r,depth,m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=depth,location=loc)
    return finish(bpy.context.object,name,m,True)
def crystal(name,loc,r,m,stretch=1.3):
    # Irregular faceted samples: distinct silhouettes for each specimen.
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=loc)
    o=bpy.context.object
    for v in o.data.vertices:
        v.co*=random.uniform(.80,1.17)
    o.scale=(random.uniform(.73,.95),random.uniform(.80,1.02),stretch)
    o.rotation_euler=tuple(random.uniform(-.65,.65) for _ in range(3))
    return finish(o,name,m)
def diamond(loc,r,m):
    # Stylised brilliant-cut gemstone; not a claim about natural diamond habit.
    n=16;verts=[];rings=[(.54,.40),(1.0,.07),(.97,-.03)]
    for rad,z in rings:
        verts.extend([(r*rad*math.cos(i*math.tau/n),r*rad*math.sin(i*math.tau/n),r*z) for i in range(n)])
    verts.append((0,0,-.80*r)); tip=len(verts)-1
    faces=[tuple(range(n))]
    for j in range(2):
        for i in range(n):
            k=(i+1)%n;a=j*n+i;b=j*n+k;c=(j+1)*n+k;d=(j+1)*n+i
            faces.extend([(a,d,b),(b,d,c)])
    faces.extend([(2*n+i,tip,2*n+(i+1)%n) for i in range(n)])
    mesh=bpy.data.meshes.new('Cut diamond mesh');mesh.from_pydata(verts,[],faces);mesh.update()
    o=bpy.data.objects.new('Cut diamond illustration',mesh);bpy.context.collection.objects.link(o);o.location=loc
    return finish(o,'Cut diamond illustration',m)
def flake(loc,r,m):
    # Layered graphite flakes with uneven outlines.
    n=11;outline=[(r*random.uniform(.82,1.13)*math.cos(i*math.tau/n),r*.65*random.uniform(.82,1.13)*math.sin(i*math.tau/n)) for i in range(n)]
    v=[(x,y,z) for z in (-.025,.025) for x,y in outline]
    f=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    mesh=bpy.data.meshes.new('Graphite flake mesh');mesh.from_pydata(v,[],f);mesh.update()
    uv=mesh.uv_layers.new(name='UVMap')
    for loop in mesh.loops:
        x,y,z=mesh.vertices[loop.vertex_index].co
        uv.data[loop.index].uv=(.5+x/(2.5*r),.5+y/(2.5*r))
    o=bpy.data.objects.new('Graphite flake',mesh);bpy.context.collection.objects.link(o);o.location=loc
    o.rotation_euler.z=random.uniform(-.20,.20)
    return finish(o,'Graphite flake',m)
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
    cylinder('Museum display plinth',(0,0,-.13),1.27,.20,m)
    cylinder('Upper display disc',(0,0,-.035),1.23,.035,mat('Satin exhibit surface',(.07,.085,.10),.1,.68))
    torus('Plinth rim',(0,0,-.025),1.17,.012,mat('Brushed rim',(.25,.3,.34),.8,.35))
def studio():
    # Blender-only camera and softbox lighting; not included in web GLBs.
    scene=bpy.context.scene
    scene.render.engine='CYCLES';scene.cycles.samples=64
    scene.render.resolution_x=1280;scene.render.resolution_y=960;scene.render.resolution_percentage=100
    scene.world=bpy.data.worlds.new('Museum studio world') if scene.world is None else scene.world
    scene.world.use_nodes=True
    scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.17,.19,.23,1)
    scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.45
    target=Vector((0,0,.55))
    for name,loc,power,size,color in [('Key softbox',(3,-4,5),700,4,(1,.95,.88)),('Fill softbox',(-4,-1,2.5),420,3,(.82,.91,1)),('Rim softbox',(1,4,4),850,3,(.95,.97,1))]:
        data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=size;data.color=color
        light=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(light);light.location=loc
        light.rotation_euler=(target-light.location).to_track_quat('-Z','Y').to_euler()
    cam=bpy.data.cameras.new('Specimen camera');cam.lens=48
    camera=bpy.data.objects.new('Specimen camera',cam);bpy.context.collection.objects.link(camera);camera.location=(3.5,-5,3.0)
    camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler();scene.camera=camera
    scene.view_settings.view_transform='AgX'
def export(symbol,key,label):
    blend=OUT/(key+'.blend')
    glb=OUT/(key+'.glb')
    studio()
    temp_blend=OUT/(key+'.tmp.blend')
    temp_glb=OUT/(key+'.tmp.glb')
    bpy.ops.wm.save_as_mainfile(filepath=str(temp_blend))
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.context.scene.objects:
        if o.type=='MESH': o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(temp_glb),export_format='GLB',export_apply=True,use_selection=True,export_cameras=False,export_lights=False)
    with temp_glb.open('rb') as f:
        magic,version,length=struct.unpack('<4sII',f.read(12))
    if magic!=b'glTF' or version!=2 or length!=temp_glb.stat().st_size:
        raise RuntimeError('Invalid GLB export: '+str(temp_glb))
    temp_glb.replace(glb);temp_blend.replace(blend)
    entry={'file':'assets/refined/'+glb.name,'label':label+' — refined','quality':'refined'}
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
        o=cube(label,(0,0,.29),(.70,.42,.18),m,.055)
        o.rotation_euler.z=.20
        if sym in ('Al','Au','Ag'):
            top=cube('Second specimen bar',(.18,.06,.48),(.48,.24,.09),m,.035)
            top.rotation_euler.z=-.23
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
        loc=(rr*math.cos(a),rr*math.sin(a),.28)
        r=random.uniform(.23,.39)
        if key=='diamond': diamond((loc[0],loc[1],.035+.80*r),r,m)
        else: crystal(label,loc,r,m,1.0 if key=='sulfur' else 1.35)
    export(sym,key,label)
clear(); stand(); m=mat('Graphite',(.055,.065,.075),.25,.47)
for i in range(7):
    flake((random.uniform(-.06,.06),random.uniform(-.04,.04),.045+i*.062),.68-i*.015,m)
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
    if kind in ('metal','liquid'):
        cylinder('Liquid sample',(0,0,.22),.47,.31,m)
        torus('Illustrative meniscus',(0,0,.375),.446,.018,m)
    if kind=='gas': cylinder('Stylised coloured gas volume',(0,0,.72),.43,1.18,mat('Gas tint illustration',col,0,.2,.9))
    if kind=='glow':
        cylinder('Excited gas glow illustration',(0,0,.72),.065,1.18,m)
        for z in (.15,1.29): cylinder('Electrode',(0,0,z),.11,.085,cap)
        # Colour is illustrative; this is not a calibrated emission spectrum.
        torus('Tube mounting collar',(0,0,.12),.45,.025,cap)
        torus('Tube mounting collar',(0,0,1.32),.45,.025,cap)
    export(sym,key,label)
publish_manifest()
print('Finished: %d element entries, %d models'%(len(manifest),sum(map(len,manifest.values()))),flush=True)
