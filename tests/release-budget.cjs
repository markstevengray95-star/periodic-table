/* Repeatable launch budget report. Raw sizes are not network performance timings. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(dir,p)),html=read('index.html').toString();
const startup=new Set(['index.html',...[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]),...[...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1])]);
let raw=0,gzip=0;for(const p of startup){const b=read(p);raw+=b.length;gzip+=zlib.gzipSync(b).length;}
const fmt=b=>(b/1024/1024).toFixed(2)+' MiB';
console.log('STARTUP: '+startup.size+' files; '+fmt(raw)+' raw; '+fmt(gzip)+' estimated separately gzipped');
assert.ok(raw<=2*1024*1024,'Initial HTML/JS/CSS exceeds 2 MiB budget');
const scope={};scope.window=scope;vm.createContext(scope);
for(const p of ['assets/manifest.js','assets/refined/manifest.js','assets/crystals/manifest.js','assets/lab/manifest.js'])vm.runInContext(read(p).toString(),scope,{filename:p});
const names=[...Object.values(scope.ELEMENT_MODELS).flat().map(x=>x.file),...Object.values(scope.ELEMENT_REFINED_MODELS).flat().map(x=>x.file),...Object.values(scope.ELEMENT_CRYSTAL_MODELS),...Object.values(scope.ELEMENT_LAB_MODELS)];
const assets=[...new Set(names)].map(p=>{const b=read(p);assert.equal(b.subarray(0,4).toString(),'glTF',p);assert.equal(b.readUInt32LE(4),2,p);assert.equal(b.readUInt32LE(8),b.length,p);return {p,bytes:b.length}}).sort((a,b)=>b.bytes-a.bytes);
console.log('ASSETS: '+assets.length+' registered GLBs, '+fmt(assets.reduce((n,x)=>n+x.bytes,0))+' total, largest: '+assets[0].p+' '+fmt(assets[0].bytes));
for(const a of assets.filter(x=>x.bytes>8*1024*1024))console.warn('ASSET SIZE REVIEW: '+a.p+' '+fmt(a.bytes));
assert.ok(assets.every(x=>x.bytes<25*1024*1024),'Individual GLB exceeds 25 MiB safety budget');
console.log('PASS startup size budget and all registered GLB headers');
