"""Run with Blender in background mode; no external assets required."""
import bpy
from pathlib import Path
import sys

args = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
out = Path(args[0] if args else "public/models").resolve()
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0

def material(name, color, roughness, metallic=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metallic
    return m

linen = material('Linen_placeholder', (.48,.37,.24), .85)
metal = material('Metal_placeholder', (.40,.38,.35), .5, .35)

def empty(name, parent=None, location=(0,0,0)):
    obj = bpy.data.objects.new(name, None)
    scene.collection.objects.link(obj)
    obj.parent = parent
    obj.location = location
    return obj

def finish(obj, name, parent, location, mat, bevel):
    obj.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    obj.parent = parent
    obj.location = location
    obj.data.materials.append(mat)
    mod = obj.modifiers.new('Rounded edges', 'BEVEL')
    mod.width = bevel
    mod.segments = 3
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mod = obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj

def box(name, size, parent, location):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj = bpy.context.object
    obj.dimensions = size
    return finish(obj,name,parent,location,linen,.00035)

root = empty('BookRoot')
# Blender X right, Y toward upper edge, Z up. glTF exporter converts to Y-up.
box('BackCover',(.24,.32,.003),root,(0,0,.0015))
box('BindingStrip',(.025,.32,.003),root,(-.1075,0,.0195))
pivot = empty('CoverPivot',root,(-.095,0,.018))
box('FrontCover',(.215,.32,.003),pivot,(.1075,0,.0015))
for i,z in enumerate((-.12,0,.12),1):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.004,depth=.001)
    finish(bpy.context.object,f'Screw_{i:02}',root,(-.1075,-z,.0215),metal,.00015)

bpy.ops.wm.save_as_mainfile(filepath=str(out/'album.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'album.glb'),export_format='GLB',export_yup=True)
print('Exported',out/'album.glb')
