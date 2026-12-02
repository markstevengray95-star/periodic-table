"""Build an offline visual audit of all 118 elemental specimens.

No external libraries; opens the actual published PNGs in a labelled contact sheet.
Review status describes image provenance, not scientific approval.
"""
import csv, html, hashlib, json, pathlib, sys
root=pathlib.Path(__file__).resolve().parent.parent
catalogue=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else root/"generated-specimens/catalogue.json"
pack=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else root/"assets/studio"
out=pathlib.Path(sys.argv[3]) if len(sys.argv)>3 else root/"material-review"
rows=json.loads(catalogue.read_text(encoding="utf-8"))
assert len(rows)==118 and {r["z"] for r in rows}==set(range(1,119))
manifest=json.loads((pack/"manifest.json").read_text(encoding="utf-8"))
images={r["z"]:r for r in manifest["images"]}
out.mkdir(parents=True,exist_ok=True)
review=[]
for row in sorted(rows,key=lambda x:x["z"]):
    z=row["z"]; img=images.get(z)
    expected=f'{z:03d}-{row["symbol"]}.png'
    status="Missing preview"
    if img:
        assert img["symbol"]==row["symbol"] and img["file"]==expected
        p=pack/expected
        if p.is_file():
            b=p.read_bytes()
            assert len(b)==img["bytes"]
            assert b[:8]==b"\x89PNG\r\n\x1a\n"
            if img.get("sha256"):
                assert hashlib.sha256(b).hexdigest()==img["sha256"]
            status="Current revision" if img.get("materialRevision",0)==row.get("materialRevision",0) else "Outdated revision"
    review.append({"z":z,"symbol":row["symbol"],"name":row["name"],"shape":row["kind"],
      "colour":row["colour"],"evidence":row.get("evidence","representative"),
      "description":row["description"],"reference":row["source"],"evidence_source":row.get("evidenceSource",""),
      "material_revision":row.get("materialRevision",0),"image_status":status,"image":expected,
      "visual_review":"Not yet signed off","review_notes":""})
with (out/"material-review.csv").open("w",newline="",encoding="utf-8") as stream:
    writer=csv.DictWriter(stream,fieldnames=list(review[0]));writer.writeheader();writer.writerows(review)
(out/"material-review.json").write_text(json.dumps(review,indent=2)+"\n",encoding="utf-8")
from collections import Counter
counts=Counter(r["image_status"] for r in review)
esc=lambda s:html.escape(str(s),quote=True)
cards=[]
for r in review:
    img=pack/r["image"]
    if img.is_file():
        import base64
        uri="data:image/png;base64,"+base64.b64encode(img.read_bytes()).decode("ascii")
        picture=f'<img src="{uri}" loading="lazy" alt="Illustration of {esc(r["name"])}">'
    else: picture='<div class="missing">No render available</div>'
    cards.append(f'<article data-evidence="{esc(r["evidence"])}" data-status="{esc(r["image_status"])}"><h2>{r["z"]} · {esc(r["symbol"])} — {esc(r["name"])}</h2>{picture}<div class="meta">{esc(r["evidence"])} · {esc(r["image_status"])}</div><p>{esc(r["description"])}</p><p><a href="{esc(r["reference"])}" target="_blank" rel="noopener">RSC reference</a></p><label>Visual review <select><option>Not reviewed</option><option>Accept illustration</option><option>Needs correction</option></select></label><label>Review notes <textarea rows="2"></textarea></label></article>')
head="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ELEMENT — material review</title><style>body{font:15px system-ui;background:#f2f4f6;color:#18232d;margin:24px}header{max-width:1200px;margin:auto}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;max-width:1500px;margin:auto}article{background:white;border:1px solid #c9d2d9;border-radius:10px;padding:12px}article[data-status="Outdated revision"]{border:2px solid #ac6829}h2{font-size:16px}img,.missing{width:100%;aspect-ratio:1;object-fit:contain;background:#e8edf1;border-radius:6px}.meta{font-weight:600;font-size:13px;margin-top:8px}p{font-size:13px;line-height:1.45}label{display:block;margin:8px 0}select,textarea{width:100%;box-sizing:border-box}button{padding:8px}article[hidden]{display:none}</style><header><h1>ELEMENT · 118-element material review</h1><p>Current revision means file provenance matches the catalogue. It is not a scientific or visual approval. Compare illustrations with linked references; pay particular attention to the lower rows and uncertain elements.</p>"""
summary="; ".join(f"{v} {k.lower()}" for k,v in sorted(counts.items()))
filters="""<p><label>Review focus <select id="focus"><option value="all">All elements</option><option value="lower">Period 7 (87–118)</option><option value="revised">Outdated/missing previews</option></select></label><button id="export">Export review notes (JSON)</button></p></header><main>"""
script="""</main><script>const cards=[...document.querySelectorAll('article')];document.getElementById('focus').onchange=e=>cards.forEach((c,i)=>c.hidden=e.target.value==='lower'?i<86:e.target.value==='revised'?c.dataset.status==='Current revision':false);document.getElementById('export').onclick=()=>{const a=document.createElement('a');const u=URL.createObjectURL(new Blob([JSON.stringify(cards.map((c,i)=>({atomicNumber:i+1,status:c.querySelector('select').value,notes:c.querySelector('textarea').value})),null,2)],{type:'application/json'}));a.href=u;a.download='element-visual-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};</script></html>"""
(out/"material-review.html").write_text(head+"<p>"+esc(summary)+"</p>"+filters+"".join(cards)+script,encoding="utf-8")
print("MATERIAL_REVIEW",len(review),dict(counts))
