"""Render ELEMENT's 118 generated GLBs in Blender 4.x.
blender -b -t 2 --python blender_specimen_studio.py -- --input generated-specimens --output assets/studio
Rendered illustrations, not photographs of real element samples.
"""
import argparse, json, pathlib, sys, struct
import bpy
from mathutils import Vector
parser=argparse.ArgumentParser()
parser.add_argument("--input",default="generated-specimens")
parser.add_argument("--output",default="assets/studio")
parser.add_argument("--only",nargs="*",type=int)
parser.add_argument("--resolution",type=int,default=320)
parser.add_argument("--samples",type=int,default=24)
parser.add_argument("--no-denoise",action="store_true",help="For Blender builds without OpenImageDenoiser")
args=parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
source,out=pathlib.Path(args.input).resolve(),pathlib.Path(args.output).resolve()
out.mkdir(parents=True,exist_ok=True)
entries=json.loads((source/"catalogue.json").read_text(encoding="utf-8"))
assert len(entries)==118
chosen=[e for e in entries if not args.only or e["z"] in args.only]
assert chosen
def area(name,location,energy,size,target,colour):
    light=bpy.data.lights.new(name,"AREA")
    light.energy,light.shape,light.size,light.color=energy,"DISK",size,colour
    ob=bpy.data.objects.new(name,light)
    bpy.context.collection.objects.link(ob)
    ob.location=location
    ob.rotation_euler=(target-ob.location).to_track_quat("-Z","Y").to_euler()
def render(entry):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.engine="CYCLES"
    scene.render.threads_mode="FIXED"
    scene.render.threads=2
    scene.cycles.samples=max(8,min(128,args.samples))
    scene.cycles.use_denoising=not args.no_denoise
    scene.cycles.max_bounces=6
    scene.cycles.transparent_max_bounces=12
    scene.render.resolution_x=scene.render.resolution_y=max(144,min(1024,args.resolution))
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"
    scene.render.image_settings.color_mode="RGBA"
    scene.render.image_settings.color_depth="8"
    scene.render.film_transparent=True
    scene.world=bpy.data.worlds.new("Neutral studio")
    scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value=(.32,.36,.40,1)
    bg.inputs["Strength"].default_value=.50
    try: scene.view_settings.view_transform="AgX"
    except TypeError: scene.view_settings.view_transform="Filmic"
    f=source/entry["file"]
    with f.open("rb") as stream:
        magic,version,length=struct.unpack("<4sII",stream.read(12))
    assert magic==b"glTF" and version==2 and length==f.stat().st_size
    bpy.ops.import_scene.gltf(filepath=str(f))
    meshes=[o for o in scene.objects if o.type=="MESH"]
    assert meshes,"No imported mesh: "+str(f)
    # Named optical surfaces are distinct from the decorative display stand.
    for mat in bpy.data.materials:
        if not mat.use_nodes:
            continue
        name=mat.name.split(".")[0]
        if name not in ("glass","mercury","bromine","oxide-illustration") and not name.startswith("rare-metal-"):
            continue
        nodes=mat.node_tree.nodes
        bsdf=next((n for n in nodes if n.type=="BSDF_PRINCIPLED"),None)
        if bsdf is None:
            continue
        def set_input(key,value):
            socket=bsdf.inputs.get(key)
            if socket is not None:
                for link in list(socket.links):
                    mat.node_tree.links.remove(link)
                socket.default_value=value
        if name.startswith("rare-metal-"):
            finish=name.removeprefix("rare-metal-")
            strength,scale,distance={
                "fresh-cut":(.14,115,.009),
                "fractured":(.27,62,.015),
                "granular":(.21,90,.012),
                "machined":(.09,155,.006),
                "rolled":(.08,175,.005)
            }[finish]
            tex=nodes.new("ShaderNodeTexNoise")
            tex.inputs["Scale"].default_value=scale
            tex.inputs["Detail"].default_value=3
            coord=nodes.new("ShaderNodeTexCoord")
            mapping=nodes.new("ShaderNodeMapping")
            if finish in ("machined","rolled"):
                mapping.inputs["Scale"].default_value=(.12,2.5,2.5)
            mat.node_tree.links.new(coord.outputs["Object"],mapping.inputs["Vector"])
            mat.node_tree.links.new(mapping.outputs["Vector"],tex.inputs["Vector"])
            bump=nodes.new("ShaderNodeBump")
            bump.inputs["Strength"].default_value=strength
            bump.inputs["Distance"].default_value=distance
            mat.node_tree.links.new(tex.outputs["Fac"],bump.inputs["Height"])
            mat.node_tree.links.new(bump.outputs["Normal"],bsdf.inputs["Normal"])
            set_input("Metallic",.95)
        elif name=="glass":
            set_input("Alpha",1.0)
            set_input("Base Color",(.96,.98,1.0,1.0))
            set_input("Metallic",0.0)
            set_input("Roughness",.055)
            set_input("IOR",1.45)
            set_input("Transmission Weight",1.0)
        elif name=="mercury":
            set_input("Metallic",.99)
            set_input("Roughness",.11)
        elif name=="bromine":
            set_input("Metallic",0.0)
            set_input("Roughness",.19)
            set_input("IOR",1.5)
            set_input("Transmission Weight",.16)
    scene.cycles.max_bounces=12
    scene.cycles.transmission_bounces=8
    points=[o.matrix_world @ Vector(p) for o in meshes for p in o.bound_box]
    low=Vector([min(p[i] for p in points) for i in range(3)])
    high=Vector([max(p[i] for p in points) for i in range(3)])
    target=(low+high)*.5
    extent=max(high-low)
    assert extent>.01
    cam=bpy.data.cameras.new("Gallery camera")
    camera=bpy.data.objects.new("Gallery camera",cam)
    bpy.context.collection.objects.link(camera)
    camera.location=target+Vector((3.5,-5.4,3.0))*extent/2
    camera.rotation_euler=(target-camera.location).to_track_quat("-Z","Y").to_euler()
    cam.type="ORTHO"
    cam.ortho_scale=extent*1.60
    scene.camera=camera
    scale=extent/2
    for name,offset,energy,size,colour in [
        ("Key softbox",(3,-4,5),850,3.0,(1,.96,.90)),
        ("Fill softbox",(-4,-2,2.5),500,3.5,(.84,.92,1)),
        ("Rim softbox",(1,4,4),1050,2.6,(.94,.97,1))]:
        area(name,target+Vector(offset)*scale,energy*scale*scale,size*scale,target,colour)
    bpy.ops.mesh.primitive_plane_add(size=extent*20,location=(target.x,target.y,low.z-.005))
    floor=bpy.context.object
    floor.name="Studio contact shadow catcher"
    floor.is_shadow_catcher=True
    name=f'{entry["z"]:03d}-{entry["symbol"]}.png'
    file=out/name
    temp=out/(name+".tmp.png")
    scene.render.filepath=str(temp)
    try:
        bpy.ops.render.render(write_still=True)
    except RuntimeError as error:
        if "Build without OpenImageDenoiser" not in str(error) or not scene.cycles.use_denoising:
            raise
        print("Denoiser unavailable; retrying with additional samples",flush=True)
        scene.cycles.use_denoising=False
        scene.cycles.samples=max(48,scene.cycles.samples)
        bpy.ops.render.render(write_still=True)
    assert temp.stat().st_size>1000
    temp.replace(file)
    print("STUDIO_RENDER_OK",entry["z"],name,file.stat().st_size,flush=True)
    return {"z":entry["z"],"symbol":entry["symbol"],"file":name,"bytes":file.stat().st_size,"materialRevision":entry.get("materialRevision",0)}
results=[render(e) for e in chosen]
manifest={"renderer":"Blender Cycles","version":bpy.app.version_string,"resolution":args.resolution,"complete":len(results)==118,"requested_samples":args.samples,"denoising_requested":not args.no_denoise,"images":results}
(out/"manifest.json").write_text(json.dumps(manifest,indent=2),encoding="utf-8")
print("STUDIO_RENDER_COMPLETE",len(results),flush=True)
