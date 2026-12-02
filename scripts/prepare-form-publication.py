"""Check image pack completeness, size and provenance before staging."""
import json, pathlib, re, sys, hashlib
p=pathlib.Path(sys.argv[1])
revision=sys.argv[2]
assert re.fullmatch(r"[a-f0-9]{40}",revision)
m=json.loads((p/"manifest.json").read_text(encoding="utf-8"))
assert m["renderer"]=="Blender Cycles" and m["complete"] is True and m["resolution"]==480
assert len(m["images"])==17
names={"manifest.json"}
total=0
for r in m["images"]:
    assert type(r["z"]) is int and 1<=r["z"]<=118
    assert re.fullmatch(r"[A-Z][a-z]?",r["symbol"]) and re.fullmatch(r"[a-z0-9-]+",r["id"])
    name=f'{r["z"]:03d}-{r["symbol"]}-{r["id"]}.png'
    assert r["file"]==name and name not in names
    names.add(name)
    f=p/name
    assert f.is_file() and not f.is_symlink()
    b=f.read_bytes()
    assert len(b)==r["bytes"] and 1000<len(b)<1000000
    assert hashlib.sha256(b).hexdigest()==r["sha256"]
    total+=len(b)
assert {f.name for f in p.iterdir()}==names
assert total<17*1024*1024
m["source_commit"]=revision
(p/"manifest.json").write_text(json.dumps(m,indent=2)+"\n",encoding="utf-8")
print("PUBLICATION_READY",len(m["images"]),total,revision)
