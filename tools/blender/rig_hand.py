"""Generate an editable, automatically weighted hand rig from the licensed GLB.

This is an initial deformation rig, not an anatomically validated hand rig.
Manual finger placement / weight-paint review is mandatory before animation.
Run: blender -b --python-exit-code 1 --python tools/blender/rig_hand.py
"""
import json
import math
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "tools/blender/sources/hand/female_hand.glb"
TARGET = ROOT / "tools/blender/sources/hand/hand_rigged.blend"
REPORT = ROOT / "tools/blender/sources/hand/hand_rig_report.json"
FINGER_NAMES = ("Thumb", "Index", "Middle", "Ring", "Pinky")


def fail(message):
    raise RuntimeError(message)


def main():
    if not SOURCE.is_file():
        fail("Missing source GLB: " + str(SOURCE))
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=str(SOURCE))
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if not meshes:
        fail("Source GLB has no mesh objects")

    # Bake transforms into independent meshes to put every vertex in world space.
    for obj in meshes:
        obj.data = obj.data.copy()
        world = obj.matrix_world.copy()
        obj.parent = None
        obj.data.transform(world)
        obj.matrix_world = Matrix.Identity(4)

    bpy.ops.object.select_all(action="DESELECT")
    for obj in meshes:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1:
        bpy.ops.object.join()
    hand = bpy.context.view_layer.objects.active
    hand.name = "FemaleHand"
    hand.data.name = "FemaleHand_Mesh"
    hand.parent = None
    hand.matrix_world = Matrix.Identity(4)

    vertices = np.asarray([tuple(v.co) for v in hand.data.vertices], dtype=float)
    if len(vertices) < 100 or not np.all(np.isfinite(vertices)):
        fail("Unexpected or invalid geometry")
    # This scan has no reliable physical units. Set an *approximate* adult
    # hand length, subject to manual validation against the album contacts.
    # Blender Unit Scale stays 1, so this makes the mesh about 0.18 metres.
    nominal_length_m = 0.18
    original_center = vertices.mean(axis=0)
    _, original_axes = np.linalg.eigh(np.cov(vertices - original_center, rowvar=False))
    original_along = (vertices - original_center) @ original_axes[:, 2]
    original_lo, original_hi = np.percentile(original_along, [0.5, 99.5])
    original_length = float(original_hi - original_lo)
    if original_length <= 0:
        fail("Cannot determine source hand length")
    source_scale = nominal_length_m / original_length
    hand.data.transform(Matrix.Scale(source_scale, 4))
    vertices = np.asarray([tuple(v.co) for v in hand.data.vertices], dtype=float)
    center = vertices.mean(axis=0)
    centered = vertices - center
    covariance = np.cov(centered, rowvar=False)
    values, vectors = np.linalg.eigh(covariance)
    longitudinal = vectors[:, 2]
    lateral = vectors[:, 1]
    depth_axis = np.cross(lateral, longitudinal)
    depth_axis /= np.linalg.norm(depth_axis)
    length_projection = centered @ longitudinal
    lo, hi = np.percentile(length_projection, [0.5, 99.5])
    length = hi - lo
    if length <= 0:
        fail("Degenerate model extent")

    # The finger end is generally less densely meshed than the wrist/forearm.
    # This is a heuristic. See report and inspect the resulting rig in Blender.
    low_count = int(np.count_nonzero(length_projection < lo + .18 * length))
    high_count = int(np.count_nonzero(length_projection > hi - .18 * length))
    flipped = high_count > low_count
    if flipped:
        longitudinal = -longitudinal
        depth_axis = -depth_axis
        length_projection = centered @ longitudinal
        lo, hi = np.percentile(length_projection, [0.5, 99.5])
        length = hi - lo
    side_projection = centered @ lateral
    side_center = float(np.median(side_projection))
    side_extent = float(np.percentile(side_projection, 99) - np.percentile(side_projection, 1))
    if side_extent <= 0:
        fail("Degenerate hand width")
    depth_center = float(np.median(centered @ depth_axis))
    pose_scale = max(length, side_extent)
    scene_center = center + lateral * side_center + depth_axis * depth_center

    def pos(side, along, depth=0):
        return Vector(tuple(scene_center + lateral * (side * side_extent)
                            + longitudinal * (lo + along * length)
                            + depth_axis * (depth * pose_scale)))

    arm_data = bpy.data.armatures.new("FemaleHand_Armature")
    armature = bpy.data.objects.new("HandRig", arm_data)
    bpy.context.collection.objects.link(armature)
    bpy.ops.object.select_all(action="DESELECT")
    armature.select_set(True)
    bpy.context.view_layer.objects.active = armature
    bpy.ops.object.mode_set(mode="EDIT")

    def bone(name, a, b, parent=None, connect=False):
        new = arm_data.edit_bones.new(name)
        new.head = a
        new.tail = b
        if parent:
            new.parent = arm_data.edit_bones[parent]
            new.use_connect = connect
        new.use_deform = True
        return new

    bone("Wrist", pos(0, .03), pos(0, .26))
    bone("Palm", pos(0, .26), pos(0, .60), "Wrist", True)

    # These positions are initial estimates from the overall bounding shape.
    # Thumb orientation and fingertip endpoints require human review.
    finger_specs = {
        "Thumb":  (-.39, .39, -.54, .74),
        "Index":  (-.27, .59, -.29, .94),
        "Middle": (-.08, .59, -.08, .99),
        "Ring":   (.12, .59, .15, .95),
        "Pinky":  (.30, .57, .34, .84),
    }
    segments = {}
    for name, (root_side, root_y, tip_side, tip_y) in finger_specs.items():
        chain = []
        points = [pos(root_side + (tip_side - root_side) * t,
                      root_y + (tip_y - root_y) * t)
                  for t in (0, .38, .72, 1)]
        for idx in range(3):
            current = name + "_" + str(idx + 1).zfill(2)
            previous = name + "_" + str(idx).zfill(2) if idx else "Palm"
            bone(current, points[idx], points[idx + 1], previous, idx > 0)
            chain.append((current, np.array(points[idx]), np.array(points[idx + 1])))
        segments[name] = chain

    bpy.ops.object.mode_set(mode="OBJECT")
    for item in arm_data.bones:
        item.use_deform = True
    groups = {b.name: hand.vertex_groups.new(name=b.name) for b in arm_data.bones}
    all_segments = [
        ("Wrist", np.array(pos(0, .03)), np.array(pos(0, .26))),
        ("Palm", np.array(pos(0, .26)), np.array(pos(0, .60))),
    ]
    for chain in segments.values():
        all_segments.extend(chain)

    def segment_distance(vertex, start, end):
        delta = end - start
        frac = float(np.dot(vertex - start, delta) / max(np.dot(delta, delta), 1e-12))
        nearest = start + min(max(frac, 0), 1) * delta
        return float(np.linalg.norm(vertex - nearest))

    # Deterministic, non-destructive initial skin weights. Each vertex gets
    # two nearest segment influences; body vertices can favor Palm/Wrist.
    for vertex in hand.data.vertices:
        v = np.array(vertex.co, dtype=float)
        ranked = sorted(((segment_distance(v, start, end), name)
                         for name, start, end in all_segments))
        near = ranked[:2]
        inverse = [1 / max(distance, pose_scale * .018) ** 2
                   for distance, _ in near]
        total = sum(inverse)
        for (_, name), w in zip(near, inverse):
            groups[name].add([vertex.index], float(w / total), "REPLACE")

    modifier = hand.modifiers.new(name="HandArmature", type="ARMATURE")
    modifier.object = armature
    hand.parent = armature
    hand.matrix_parent_inverse = Matrix.Identity(4)
    armature.show_in_front = True
    armature.display_type = "WIRE"
    bpy.context.scene.unit_settings.system = "METRIC"
    bpy.context.scene.unit_settings.scale_length = 1.0
    bpy.context.view_layer.objects.active = armature
    bpy.ops.object.select_all(action="DESELECT")
    armature.select_set(True)

    # Make the downloaded glTF images self-contained in the .blend.
    bpy.ops.file.pack_all()
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(TARGET), compress=True)
    report = {
        "source": "tools/blender/sources/hand/female_hand.glb",
        "output": "tools/blender/sources/hand/hand_rigged.blend",
        "license": "CC BY-NC: permission required for commercial use",
        "vertices": len(vertices),
        "original_source_extent_units": original_length,
        "applied_scale_factor": source_scale,
        "nominal_hand_length_m": nominal_length_m,
        "armature": armature.name,
        "bones": [b.name for b in arm_data.bones],
        "length_axis_flipped": flipped,
        "end_vertex_counts": {"low": low_count, "high": high_count},
        "source_extent_in_m": {"longitudinal": float(length), "lateral": side_extent},
        "status": "initial automatic rig; visual and anatomical acceptance pending",
    }
    REPORT.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
