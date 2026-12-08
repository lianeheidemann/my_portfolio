import json
import struct
import sys
from pathlib import Path

p = Path(sys.argv[1])
raw = p.read_bytes()
assert len(raw) <= 2_000_000, "GLB exceeds 2 MB"
magic, version, size = struct.unpack_from("<4sII", raw)
assert magic == b"glTF" and version == 2 and size == len(raw)
length, kind = struct.unpack_from("<I4s", raw, 12)
assert kind == b"JSON"
g = json.loads(raw[20:20+length])
expected = {"Hand_Enter", "Hand_GripCover", "Hand_TurnPage", "Hand_Exit"}
assert {a["name"] for a in g["animations"]} == expected
assert all(a["channels"] and a["samplers"] for a in g["animations"])
nodes = g["nodes"]
joints = {nodes[i]["name"] for skin in g["skins"] for i in skin["joints"]}
assert {"Wrist", "Palm"}.issubset(joints)
assert len(joints) >= 17
for n in nodes:
    assert all(abs(x-1)<1e-4 for x in n.get("scale", [1,1,1])), n.get("name")
assert any("skin" in n and "mesh" in n for n in nodes)
print("Verified four clips, skin, joints, unit node scales and size:", len(raw))
