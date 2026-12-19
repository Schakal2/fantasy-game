import bpy, sys, os
args=sys.argv[sys.argv.index('--')+1:]
for src in args:
    dst='glb/'+os.path.basename(src).replace('.usda','.glb')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.usd_import(filepath=src)
    skinned = any(o.type=='ARMATURE' for o in bpy.data.objects)
    bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', export_animations=False, export_yup=True)
    print('DONE',dst,skinned)
