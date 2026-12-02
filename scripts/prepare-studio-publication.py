"""Strictly validate a complete Blender artifact against this checkout's catalogue."""
import json, os, pathlib, re, subprocess, sys, hashlib
root=pathlib.Path(__file__).resolve().parent.parent
pack=pathlib.Path(sys.argv[1]).resolve()
revision=sys.argv[2]
assert re.fullmatch(r"[0-9a-f]{40}",revision)
m=json.loads((pack/"manifest.json").read_text(encoding="utf-8"))
assert m["renderer"]=="Blender Cycles" and m["complete"] is True
assert m["resolution"]==320 and len(m["images"])==118
data=json.loads(re.search(r"const DATA\s*=\s*(\[[\s\S]*?\]);",(root/"index.html").read_text(encoding="utf-8")).group(1))
symbols={e["z"]:e["s"] for e in data}
expected={"manifest.json"}
total=0
for r in m["images"]:
    assert type(r["z"]) is int and symbols[r["z"]]==r["symbol"]
    name=f'{r["z"]:03d}-{r["symbol"]}.png'
    assert r["file"]==name and name not in expected
    expected.add(name)
    f=pack/name
    assert f.is_file() and not f.is_symlink()
    assert 1000<f.stat().st_size<=500000
    total+=f.stat().st_size
assert {f.name for f in pack.iterdir()}==expected
assert total<=25*1024*1024
env=dict(os.environ,FULL_LIBRARY="true")
subprocess.run([sys.executable,str(root/"scripts/check-studio-renders.py"),str(pack)],check=True,env=env)
m["source_commit"]=revision
for r in m["images"]:
    r["sha256"]=hashlib.sha256((pack/r["file"]).read_bytes()).hexdigest()
(pack/"manifest.json").write_text(json.dumps(m,indent=2)+"\n",encoding="utf-8")
print("PUBLICATION_READY",len(m["images"]),total,revision)
