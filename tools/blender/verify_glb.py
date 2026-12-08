"""Structural check of album.glb against docs/3d-contract.md.

Usage: python3 tools/blender/verify_glb.py public/models/album.glb
Exits non-zero with a message when the file breaks the contract.
"""
import json
import math
import struct
import sys
from pathlib import Path

ROOT_CHILDREN = ('BackCover', 'BindingStrip', 'CoverPivot', 'Screw_01', 'Screw_02', 'Screw_03')
MESHES = ('BackCover', 'BindingStrip', 'FrontCover', 'Screw_01', 'Screw_02', 'Screw_03')
PIVOT = (-0.095, 0.018, 0.0)


def read_gltf_json(path):
    data = Path(path).read_bytes()
    magic, version, size = struct.unpack_from('<4sII', data)
    if (magic, version, size) != (b'glTF', 2, len(data)):
        raise ValueError('not a glTF 2.0 binary or truncated file')
    length, kind = struct.unpack_from('<I4s', data, 12)
    if kind != b'JSON':
        raise ValueError('first chunk is not JSON')
    return json.loads(data[20:20 + length])


def transform(node):
    """Return (translation, scale) from either TRS fields or a column-major matrix."""
    if 'matrix' in node:
        m = node['matrix']
        scale = tuple(math.hypot(*m[c * 4:c * 4 + 3]) for c in range(3))
        return tuple(m[12:15]), scale
    return tuple(node.get('translation', (0, 0, 0))), tuple(node.get('scale', (1, 1, 1)))


def verify(path):
    doc = read_gltf_json(path)
    nodes = doc['nodes']
    ids = {node['name']: i for i, node in enumerate(nodes) if 'name' in node}
    missing = [name for name in ('BookRoot', 'FrontCover', *ROOT_CHILDREN) if name not in ids]
    if missing:
        raise ValueError('missing nodes: ' + ', '.join(missing))
    root = nodes[ids['BookRoot']]
    pivot = nodes[ids['CoverPivot']]
    for name in ROOT_CHILDREN:
        if ids[name] not in root.get('children', []):
            raise ValueError(name + ' is not a child of BookRoot')
    if ids['FrontCover'] not in pivot.get('children', []):
        raise ValueError('FrontCover is not a child of CoverPivot')
    translation = transform(pivot)[0]
    if not all(math.isclose(a, b, abs_tol=1e-6) for a, b in zip(translation, PIVOT)):
        raise ValueError('CoverPivot at %s, expected %s' % (translation, PIVOT))
    for name in ('BookRoot', 'CoverPivot', *MESHES):
        scale = transform(nodes[ids[name]])[1]
        if not all(math.isclose(s, 1, abs_tol=1e-6) for s in scale):
            raise ValueError(name + ' has non-unit scale %s' % (scale,))
    for name in MESHES:
        if 'mesh' not in nodes[ids[name]]:
            raise ValueError(name + ' has no mesh')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    try:
        verify(sys.argv[1])
    except (OSError, ValueError, KeyError, struct.error) as error:
        sys.exit('GLB verification failed: %s' % error)
    print('GLB hierarchy and pivot verified')
