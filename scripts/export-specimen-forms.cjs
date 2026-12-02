/* Export every additional selectable form, independently of the 118 base specimens. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),scope={TextEncoder};
vm.createContext(scope);
for(const p of ['specimen-catalogue.js','specimen-mesh.js','specimen-forms.js'])vm.runInContext(read(p),scope,{filename:p});
const data=JSON.parse(read('index.html').match(/const DATA\s*=\s*(\[[\s\S]*?\]);/)[1]),F=scope.ElementSpecimenForms,M=scope.ElementSpecimenMesh;
const out=path.resolve(process.argv[2]||'generated-forms');fs.mkdirSync(out,{recursive:true});
const entries=[];
for(const e of data)for(const r of F.variants(e).slice(1)){
 assert.match(r.id,/^[a-z0-9-]+$/);const file=String(r.z).padStart(3,'0')+'-'+r.symbol+'-'+r.id+'.glb',b=Buffer.from(M.glb(F.build(r),r));assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(8),b.length);
 fs.writeFileSync(path.join(out,file),b);entries.push({...r,file,bytes:b.length});
}
assert.equal(entries.length,17);assert.equal(new Set(entries.map(r=>r.file)).size,entries.length);
fs.writeFileSync(path.join(out,'catalogue.json'),JSON.stringify(entries,null,2));
console.log('Exported',entries.length,'alternate form GLBs');
