"""Check Blender output identity, dimensions, alpha channel and completeness."""
import json, os, pathlib, struct, sys, zlib
p=pathlib.Path(sys.argv[1])
m=json.loads((p/"manifest.json").read_text(encoding="utf-8"))
rows=m["images"]
assert m["renderer"]=="Blender Cycles"
assert len(rows)==(118 if os.getenv("FULL_LIBRARY")=="true" else 16)
assert m["complete"]==(len(rows)==118)
assert len({r["z"] for r in rows})==len(rows)
assert {r["z"] for r in rows}==(set(range(1,119)) if m["complete"] else {1,6,16,29,35,60,61,79,80,83,89,95,97,99,100,118})
for r in rows:
    assert r["file"]==f'{r["z"]:03d}-{r["symbol"]}.png'
    b=(p/r["file"]).read_bytes()
    assert len(b)==r["bytes"] and b[:8]==b"\x89PNG\r\n\x1a\n"
    w,h,depth,colour=struct.unpack(">IIBB",b[16:26])
    assert w==h==m["resolution"] and depth==8 and colour==6
    offset=8; parts=[]
    while offset<len(b):
        n=struct.unpack(">I",b[offset:offset+4])[0]
        kind=b[offset+4:offset+8]
        body=b[offset+8:offset+8+n]
        assert zlib.crc32(kind+body)==struct.unpack(">I",b[offset+8+n:offset+12+n])[0]
        if kind==b"IDAT":parts.append(body)
        offset+=12+n
    raw=zlib.decompress(b"".join(parts))
    assert len(raw)==h*(1+w*4) and len(set(raw))>64
    # PNG scanline filters can change stored alpha; reconstruct actual bytes.
    prior=bytearray(w*4); alphas=[]
    for y in range(h):
        start=y*(1+w*4); typ=raw[start]; row=bytearray(raw[start+1:start+1+w*4])
        for x in range(len(row)):
            left=row[x-4] if x>=4 else 0
            above=prior[x]; diag=prior[x-4] if x>=4 else 0
            if typ==1:v=left
            elif typ==2:v=above
            elif typ==3:v=(left+above)//2
            elif typ==4:
                pred=left+above-diag
                v=min((left,above,diag),key=lambda t:abs(pred-t))
            else:
                assert typ==0; v=0
            row[x]=(row[x]+v)&255
        alphas.extend(row[3::4]); prior=row
    assert min(alphas)<20 and max(alphas)>230
    assert sum(a>128 for a in alphas)>w*h*.03
    print("PASS",r["file"],w,h,len(b))
print("PASS",len(rows),"Blender rendered specimens")
