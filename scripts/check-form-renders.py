"""Validate alternate-form Blender image artifact against exported catalogue."""
import json, pathlib, struct, hashlib, zlib, sys
p=pathlib.Path(sys.argv[1])
catalogue=json.loads(pathlib.Path(sys.argv[2]).read_text(encoding="utf-8"))
m=json.loads((p/"manifest.json").read_text(encoding="utf-8"))
expected={(e["z"],e["id"]):e for e in catalogue}
assert m["renderer"]=="Blender Cycles" and m["complete"] and len(m["images"])==len(expected)==17
seen=set()
for e in m["images"]:
    key=(e["z"],e["id"])
    assert key in expected and key not in seen
    seen.add(key)
    assert e["symbol"]==expected[key]["symbol"]
    name=f'{e["z"]:03d}-{e["symbol"]}-{e["id"]}.png'
    assert e["file"]==name
    b=(p/name).read_bytes()
    assert b[:8]==b"\x89PNG\r\n\x1a\n" and len(b)==e["bytes"] and 1000<len(b)<1000000
    w,h,depth,color=struct.unpack(">IIBB",b[16:26])
    assert w==h==m["resolution"] and depth==8 and color==6
    pos=8; parts=[]
    while pos<len(b):
        n=struct.unpack(">I",b[pos:pos+4])[0]; kind=b[pos+4:pos+8]; data=b[pos+8:pos+8+n]
        assert zlib.crc32(kind+data)==struct.unpack(">I",b[pos+8+n:pos+12+n])[0]
        if kind==b"IDAT": parts.append(data)
        pos+=12+n
    raw=zlib.decompress(b"".join(parts))
    assert len(raw)==h*(1+w*4) and len(set(raw))>64
    e["sha256"]=hashlib.sha256(b).hexdigest()
    print("PASS",name,w,h,len(b))
assert seen==set(expected)
(p/"manifest.json").write_text(json.dumps(m,indent=2)+"\n",encoding="utf-8")
print("PASS",len(seen),"alternate-form renders")
