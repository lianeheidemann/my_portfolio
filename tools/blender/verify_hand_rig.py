"""Validate generated editable Blender hand rig (not visual correctness)."""
import bpy
import sys

expected = {"Wrist", "Palm"}
for finger in ("Thumb", "Index", "Middle", "Ring", "Pinky"):
    expected.update(f"{finger}_{i:02d}" for i in range(1, 4))
arm = bpy.data.objects.get("HandRig")
mesh = bpy.data.objects.get("FemaleHand")
assert arm and arm.type == "ARMATURE", "Missing armature"
assert mesh and mesh.type == "MESH", "Missing hand mesh"
bones = {bone.name for bone in arm.data.bones}
assert expected.issubset(bones), f"Missing bones: {expected - bones}"
assert len(mesh.data.vertices) >= 100, "Empty imported geometry"
assert any(mod.type == "ARMATURE" and mod.object == arm for mod in mesh.modifiers)
assert {g.name for g in mesh.vertex_groups}.issuperset(expected)
assert all(bool(v.groups) for v in mesh.data.vertices), "Unweighted vertices"
assert bpy.context.scene.unit_settings.system == "METRIC"
assert abs(bpy.context.scene.unit_settings.scale_length - 1) < 1e-6
print(f"Validated {len(mesh.data.vertices)} vertices and {len(bones)} bones.")
print("NOTICE: finger anatomy, IK/FK and weight quality require manual inspection.")
