import bpy, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
blend, out, spec, W, H, S = a[0], a[1], a[2], int(a[3]), int(a[4]), int(a[5])
bpy.ops.wm.open_mainfile(filepath=blend)
sc = bpy.context.scene
_e, _t, _f = spec.split(';')
cd = bpy.data.cameras.new('RefMatch'); cd.sensor_fit = 'HORIZONTAL'; cd.angle = math.radians(float(_f)); cd.clip_end = 5000
cam = bpy.data.objects.new('00_REF_MATCH', cd); sc.collection.objects.link(cam)
E = Vector([float(v) for v in _e.split(',')]); T = Vector([float(v) for v in _t.split(',')])
cam.location = E; cam.rotation_euler = (T - E).to_track_quat('-Z', 'Y').to_euler()
sc.camera = cam
r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
sc.cycles.samples = S; sc.cycles.use_denoising = True
r.filepath = out; bpy.ops.render.render(write_still=True)
