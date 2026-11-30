"""ELEMENT: generate a separate illustrative laboratory equipment scene in Blender 4.2+."""
import bpy, math, json
from pathlib import Path
ROOT=Path(__file__).resolve().parent
OUT=ROOT/'assets'/'lab'
OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def material(name,color,metal=0,rough=.35,trans=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    for key,value in {'Base Color':(*color,1),'Metallic':metal,'Roughness':rough,'Transmission Weight':trans}.items():
        if key in p.inputs:p.inputs[key].default_value=value
    m.diffuse_color=(*color,1)
    return m
def finish(o,name,m):
    o.name=name;o.data.materials.append(m)
    return o
def box(name,xyz,scale,m,bevel=.04):
    bpy.ops.mesh.primitive_cube_add(size=2,location=xyz)
    o=bpy.context.object;o.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        b=o.modifiers.new('Edge bevel','BEVEL');b.width=bevel;b.segments=3
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return finish(o,name,m)
def cylinder(name,xyz,r,depth,m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=depth,location=xyz)
    o=finish(bpy.context.object,name,m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def ring(name,xyz,r,minor,m):
    bpy.ops.mesh.primitive_torus_add(major_segments=48,minor_segments=12,location=xyz,major_radius=r,minor_radius=minor)
    return finish(bpy.context.object,name,m)
def glassware(name,x,y,z,r,h):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=h,location=(x,y,z+h/2),end_fill_type='NOTHING')
    o=finish(bpy.context.object,name+' wall',glass)
    for p in o.data.polygons:p.use_smooth=True
    mod=o.modifiers.new('Glass thickness','SOLIDIFY');mod.thickness=.018
    cylinder(name+' base',(x,y,z+.025),r,.05,glass)
    ring(name+' rim',(x,y,z+h),r,.022,glass)
    return o
wood=material('Dark lab worktop',(.095,.13,.16),.05,.5)
frame=material('Powder coated frame',(.13,.17,.20),.4,.5)
steel=material('Brushed stainless steel',(.56,.63,.69),.95,.32)
glass=material('Clear glass',(.93,.98,1),0,.12,.94)
white=material('Ceramic',(.83,.85,.82),0,.3)
blue=material('Blue polymer',(.07,.22,.38),0,.4)
black=material('Rubber',(.04,.05,.055),0,.65)
marks=material('Graduation marks',(.85,.89,.91),0,.5)
# Bench, support frame and demonstration equipment. Not a live experiment setup.
box('Laboratory worktop',(0,0,.08),(3.25,1.45,.11),wood)
for x in (-2.85,2.85):
    for y in (-1.13,1.13):box('Bench leg',(x,y,-.65),(.085,.085,.72),frame)
box('Lower brace',(0,.9,-.8),(2.85,.06,.06),frame)
glassware('Beaker',-.55,-.18,.19,.49,1.0)
glassware('Gas jar',.8,.18,.19,.34,1.25)
glassware('Measuring cylinder',-1.8,.26,.24,.16,1.38)
cylinder('Measuring cylinder foot',(-1.8,.26,.22),.29,.06,blue)
for i in range(10):box('Graduation',(-1.69,.26-.13,.36+i*.115),(.055 if i%5==0 else .025,.012,.006),marks,.002)
# Test tube rack with empty tubes
box('Rack base',(1.9,.54,.24),(.8,.40,.05),blue)
for x in (1.17,2.63):box('Rack support',(x,.54,.59),(.045,.36,.36),blue)
box('Rack back',(1.9,.87,.82),(.72,.04,.055),blue)
for x in (1.43,1.90,2.37):glassware('Test tube',x,.50,.30,.105,.91)
# Unlit burner, crucible and stand as separate equipment displays
cylinder('Unlit burner base',(-2.52,-.68,.23),.29,.07,steel)
cylinder('Unlit burner barrel',(-2.52,-.68,.57),.085,.66,steel)
ring('Air collar',(-2.52,-.68,.39),.092,.022,black)
cylinder('Retort stand foot',(2.6,-.78,.24),.29,.08,steel)
cylinder('Retort stand rod',(2.6,-.78,.9),.04,1.3,steel)
box('Stand clamp',(2.28,-.78,1.14),(.31,.035,.035),steel)
glassware('Protective screen supports',-0.25,1.04,.19,.08,.7)
box('Protective screen',(0,1.1,.85),(1.3,.035,.65),glass,.02)
bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=.25,location=(1.25,-.75,.34))
o=bpy.context.object;o.scale=(1,1,.48);finish(o,'Ceramic crucible with lid',white)
cylinder('Crucible lid knob',(1.25,-.75,.49),.055,.07,white)
blend=OUT/'laboratory.blend';glb=OUT/'laboratory.glb'
bpy.ops.wm.save_as_mainfile(filepath=str(blend))
bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',export_apply=True)
if not glb.is_file() or glb.stat().st_size<20:raise RuntimeError('Lab GLB export missing')
tmp=OUT/'manifest.tmp'
tmp.write_text('window.ELEMENT_LAB_MODELS = '+json.dumps({'lab':'assets/lab/laboratory.glb'})+';\n',encoding='utf-8')
tmp.replace(OUT/'manifest.js')
print('Lab equipment ready:',glb,flush=True)
