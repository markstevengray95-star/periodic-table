/* Export all procedural GLBs from the same catalogue and mesh engine used by the website. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const scope={TextEncoder};vm.createContext(scope);
for(const p of ['specimen-catalogue.js','specimen-mesh.js'])vm.runInContext(read(p),scope,{filename:p});
const data=JSON.parse(read('index.html').match(/const DATA\s*=\s*(\[[\s\S]*?\]);/)[1]);
const output=process.argv[2]?path.resolve(process.argv[2]):path.join(root,'generated-specimens');
fs.mkdirSync(output,{recursive:true});let bytes=0;const manifest=[];
for(const e of data){const r=scope.ElementSpecimenCatalogue.record(e),faces=scope.ElementSpecimenMesh.build(r),glb=Buffer.from(scope.ElementSpecimenMesh.glb(faces,r));assert.equal(glb.toString('ascii',0,4),'glTF');assert.equal(glb.readUInt32LE(4),2);assert.equal(glb.readUInt32LE(8),glb.length);
const file=String(e.z).padStart(3,'0')+'-'+e.s+'-illustrative.glb';fs.writeFileSync(path.join(output,file),glb);manifest.push({...r,file,bytes:glb.length});bytes+=glb.length;}
assert.equal(manifest.length,118);fs.writeFileSync(path.join(output,'catalogue.json'),JSON.stringify(manifest,null,2));fs.writeFileSync(path.join(output,'README.txt'),'ELEMENT: 118 illustrative GLB specimens. Import into Blender using File > Import > glTF 2.0. Shapes are representative, not photographs or crystallographic measurements. Symbolic nuclear models do not claim observable bulk appearance. Existing curated Blender models are separate.\n');
console.log('Exported '+manifest.length+' GLB models, '+(bytes/1024/1024).toFixed(2)+' MiB to '+output);
