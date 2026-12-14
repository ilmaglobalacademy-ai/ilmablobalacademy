import bpy, sys, os
src, out = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=src)
sc = bpy.context.scene
for ob in list(bpy.data.objects):
    if ob.type in ('LIGHT', 'CAMERA', 'EMPTY'): bpy.data.objects.remove(ob, do_unlink=True)
# curves & text -> mesh
bpy.ops.object.select_all(action='DESELECT')
cur = [o for o in sc.objects if o.type in ('CURVE', 'FONT')]
for o in cur: o.select_set(True)
if cur:
    bpy.context.view_layer.objects.active = cur[0]; bpy.ops.object.convert(target='MESH')
# join everything into one mesh (one draw call per material in the browser)
bpy.ops.object.select_all(action='DESELECT')
ms = [o for o in sc.objects if o.type == 'MESH']
for o in ms:                      # identical UV layout on every mesh, so join() keeps the image UVs
    me = o.data
    if me.users > 1: o.data = me = me.copy()
    while len(me.uv_layers) > 1: me.uv_layers.remove(me.uv_layers[-1])
    if len(me.uv_layers) == 0: me.uv_layers.new(name='UVMap')
    else: me.uv_layers[0].name = 'UVMap'
for o in ms: o.select_set(True)
bpy.context.view_layer.objects.active = ms[0]; bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active; ob.name = 'ILMA_Campus'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
print('VERTS', len(ob.data.vertices), 'FACES', len(ob.data.polygons), 'MATS', len(ob.data.materials))
kw = dict(filepath=out, export_format='GLB', use_selection=False, export_apply=True, export_yup=True, export_lights=False, export_cameras=False)
try:
    bpy.ops.export_scene.gltf(**kw, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
    print('DRACO OK')
except Exception as e:
    print('DRACO FAIL', e); bpy.ops.export_scene.gltf(**kw)
print('SIZE', os.path.getsize(out))
