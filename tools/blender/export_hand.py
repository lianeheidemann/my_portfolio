"""Export provisional hand clips from the existing rig; visual review required."""
import bpy
import math
from pathlib import Path
from mathutils import Vector

root = Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(root / "tools/blender/sources/hand/hand_rigged.blend"))
rig = bpy.data.objects["HandRig"]
scene = bpy.context.scene
scene.render.fps = 30
scene.unit_settings.system = "METRIC"
scene.unit_settings.scale_length = 1
rig.animation_data_clear()
for action in list(bpy.data.actions):
    bpy.data.actions.remove(action)
wrist = rig.pose.bones["Wrist"]
# World-up translated into wrist-local coordinates; glTF exporter converts axes.
up = wrist.bone.matrix_local.to_3x3().inverted() @ Vector((0, 0, 1))
fingers = ("Thumb", "Index", "Middle", "Ring", "Pinky")
# Angles are provisional local-axis FK poses, not validated anatomical grips.
clips = {
    "Hand_Enter": [(1, .06, 0), (12, 0, 0)],
    "Hand_GripCover": [(1, 0, 0), (8, 0, 28), (12, 0, 35)],
    "Hand_TurnPage": [(1, 0, 35), (10, 0, 18), (20, 0, 30)],
    "Hand_Exit": [(1, 0, 30), (7, .02, 0), (12, .08, 0)],
}
data = rig.animation_data_create()
for name, keys in clips.items():
    action = bpy.data.actions.new(name)
    data.action = action
    for frame, lift, curl in keys:
        for bone in rig.pose.bones:
            bone.rotation_mode = "XYZ"
            bone.rotation_euler = (0, 0, 0)
            bone.location = (0, 0, 0)
        wrist.location = (0, 0, 0)  # Runtime controller owns approach and retreat.
        wrist.keyframe_insert("location", frame=frame)
        for finger in fingers:
            for i in range(1, 4):
                bone = rig.pose.bones[f"{finger}_{i:02d}"]
                # Conservative FK until the scan's heuristic weights are reviewed.
                factor = (.40 if finger == "Thumb" else .65 if finger == "Index" else .25) * (1 if i == 1 else .5)
                bone.rotation_euler.x = math.radians(curl * factor)
                bone.keyframe_insert("rotation_euler", frame=frame)
    data.action = None
    track = data.nla_tracks.new()
    track.name = name
    track.strips.new(name, 1, action)
    track.mute = True
for bone in rig.pose.bones:
    bone.location = (0, 0, 0)
    bone.rotation_euler = (0, 0, 0)
out = root / "public/models"
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out / "hand_animated.blend"), compress=True)
for track in data.nla_tracks:
    track.mute = False
bpy.ops.export_scene.gltf(filepath=str(out / "hand.glb"), export_format="GLB", export_animations=True, export_animation_mode="NLA_TRACKS", export_yup=True)
