/* Run with node tests/audit.cjs from the repository root. No dependencies. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const html=read('index.html'),data=JSON.parse(html.match(/const DATA\s*=\s*(\[[\s\S]*?\]);/)[1]);
const scope={};scope.globalThis=scope;scope.window=scope;vm.createContext(scope);
for(const p of ['atomic-config.js','reaction-data.js','bonding-data.js','crystal-data.js','family-data.js','learning-data.js','games-data.js','classroom-data.js','history-data.js','applications-data.js','assets/manifest.js','assets/crystals/manifest.js'])vm.runInContext(read(p),scope,{filename:p});
const C=scope.ElementConfig,R=scope.ElementReactions,B=scope.ElementBonding,X=scope.CrystalData,L=scope.ElementLearning,G=scope.ElementGames;
const tests=[];function check(name,fn){fn();tests.push(name);console.log('PASS '+name)}
check('118 unique ordered elements and unique grid positions',()=>{assert.equal(data.length,118);assert.equal(new Set(data.map(e=>e.s)).size,118);assert.equal(new Set(data.map(e=>e.r+':'+e.c)).size,118);data.forEach((e,i)=>{assert.equal(e.z,i+1);assert.ok(Number.isInteger(e.iso)&&e.iso>=e.z);assert.ok(e.isotopes.every(a=>Number.isInteger(a)&&a>=e.z));assert.ok(e.period>=1&&e.period<=7)})});
check('84 standard weights and 34 labelled isotope references',()=>{assert.equal(data.filter(e=>!e.m.startsWith('[')).length,84);assert.equal(data.filter(e=>e.m.startsWith('[')).length,34);assert.equal(data[39].m,'91.222');assert.equal(data[69].m,'173.05');assert.equal(data[70].m,'174.97')});
check('118 neutral configurations: electron conservation and orbital capacity',()=>{for(const e of data){const a=C.neutral(e.z);assert.equal(a.reduce((s,o)=>s+o.count,0),e.z);assert.ok(a.every(o=>o.count>0&&o.count<=o.capacity));assert.equal(C.shellCounts(e.z).reduce((s,n)=>s+n,0),e.z)}});
check('Selected ground-state exceptions and first ionisation-energy trend',()=>{const n=(z,o)=>C.neutral(z).find(x=>x.name===o)?.count||0;assert.equal(n(24,'3d'),5);assert.equal(n(24,'4s'),1);assert.equal(n(29,'3d'),10);assert.equal(n(29,'4s'),1);assert.equal(n(46,'5s'),0);assert.equal(n(46,'4d'),10);assert.equal(n(103,'7p'),1);assert.ok(data[11].ie>data[12].ie&&data[14].ie>data[15].ie)});
check('All reaction variants conserve atoms',()=>{let count=0;for(const r of R.reactions)for(const v of r.variants){assert.ok(R.balanced(v),r.id+' '+v.label);count++}assert.equal(count,16)});
check('Bonding examples satisfy teaching electron-count and charge checks',()=>{const x=B.validate();assert.equal(x.molecules,10);assert.equal(x.ionic,5)});
check('Eight crystals have correct interior coordination',()=>{assert.equal(X.records.length,8);for(const d of X.records){const g=X.build(d.id,2);assert.equal(g.coord,d.coord,d.id);assert.ok(g.edges.every(([i,j])=>i!==j&&g.atoms[i]&&g.atoms[j]))}});
check('Family default picks belong to their declared groups',()=>{for(const f of scope.ElementFamilies){assert.ok(f.picks.every(z=>f.match(data[z-1])),f.id);assert.ok(f.correct>=0&&f.correct<f.answers.length)}});
const questions=L.generate(data,C,R);
check('122 unique learning questions accept correct answers and reject blanks',()=>{assert.equal(questions.length,122);assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);for(const q of questions){assert.ok(L.check(q,q.type==='text'?q.correct[0]:q.correct),q.id);assert.ok(!L.check(q,''),q.id)}});
check('145 generated game questions and five mixed mission modules',()=>{const q=G.generate(data,C,questions,()=>.42);assert.equal(q.length,145);assert.equal(new Set(q.map(x=>x.id)).size,q.length);assert.ok(q.every(x=>x.mode==='map'?data[x.correct-1]?.z===x.correct:x.correct>=0&&x.correct<x.options.length&&new Set(x.options).size===x.options.length));assert.equal(G.mission(q,'mixed',()=>.42).length,5);assert.equal(G.points(false,5,true,90),0)});
check('Six lesson pathways have matching timings and known destinations',()=>{const pages=new Set(['explore','compare','families','reactions','bonding','crystals','applications','history','learning','games']);assert.equal(scope.ElementClassroom.length,6);for(const l of scope.ElementClassroom){assert.equal(l.steps.reduce((a,s)=>a+Number(s[0].match(/(\d+) min/)[1]),0),l.minutes);assert.ok(l.steps.every(s=>!s[3]||pages.has(s[3][0])))}});
check('History timeline chronology and application references',()=>{const h=scope.ElementHistory;assert.equal(h.milestones.length,15);assert.equal(h.discoveries.length,40);assert.ok(h.milestones.every((m,i)=>!i||m[0]>=h.milestones[i-1][0]));assert.ok(h.discoveries.every(r=>data[r[0]-1]));assert.equal(scope.ElementApplications.reduce((s,r)=>s+r.parts.length,0),36);for(const r of scope.ElementApplications)assert.ok(r.parts.every(p=>data.some(e=>e.s===p[3])))});
check('All referenced JavaScript and CSS files exist; scripts parse',()=>{for(const [,p] of html.matchAll(/<script src="([^"]+)"/g))new vm.Script(read(p),{filename:p});for(const [,p] of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g))assert.ok(read(p).length>0);new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1])});
check('22 specimen and eight crystal GLB manifest paths have valid headers',()=>{const files=[...Object.values(scope.ELEMENT_MODELS).flat().map(x=>x.file),...Object.values(scope.ELEMENT_CRYSTAL_MODELS)];assert.equal(files.length,30);for(const p of files){const b=fs.readFileSync(path.join(__dirname,'..',p));assert.equal(b.subarray(0,4).toString(),'glTF',p);assert.equal(b.readUInt32LE(4),2,p);assert.equal(b.readUInt32LE(8),b.length,p)}});
check('AQA curriculum map has unique sections and valid destinations',()=>{vm.runInContext(read('curriculum-data.js'),scope,{filename:'curriculum-data.js'});const D=scope.ElementCurriculum,valid=new Set(['explore','compare','families','reactions','bonding','crystals','applications','history','learning','topics','massspec','advancedatoms','investigations']);for(const [id,rows] of Object.entries(D.rows)){assert.equal(rows.length,{combined:37,chemistry:40,alevel:19}[id]);assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);assert.equal(new Set(rows.map(r=>r.section)).size,rows.length);for(const r of rows){assert.ok(r.section.startsWith(id==='combined'?'5.':id==='chemistry'?'4.':'3.'));assert.ok(['covered','partial','gap'].includes(r.status));assert.ok(r.status==='gap'?!r.page:valid.has(r.page));assert.ok(r.note.length>10);}}});
check('Refined model registry preserves originals and validates optional upgrades',()=>{
 const ctx={ELEMENT_MODELS:scope.ELEMENT_MODELS};ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(read('assets/refined/manifest.js'),ctx);
 vm.runInContext(read('refined-models.js'),ctx);
 const originals=Object.values(scope.ELEMENT_MODELS).flat();const refined=Object.entries(ctx.ELEMENT_REFINED_MODELS||{});
 const merged=Object.values(ctx.ELEMENT_MODELS).flat();
 assert.equal(originals.length,22);assert.ok(originals.every(o=>merged.some(m=>m.file===o.file)));
 let count=0;for(const [symbol,items] of refined){assert.ok(Array.isArray(items));for(const item of items){count++;assert.equal(item.quality,'refined');assert.ok(/^assets\/refined\/[a-z0-9_-]+\.glb$/i.test(item.file));assert.ok(scope.ELEMENT_MODELS[symbol]?.some(o=>o.file.replace('assets/','assets/refined/')===item.file));const b=fs.readFileSync(path.join(__dirname,'..',item.file));assert.equal(b.subarray(0,4).toString(),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);assert.ok(merged.some(m=>m.file===item.file));}}
 assert.equal(merged.length,originals.length+count);
 const original={C:[{file:'assets/diamond.glb',label:'Diamond'}]};
 const upgrade={C:[{file:'assets/refined/diamond.glb',label:'Refined',quality:'refined'},{file:'assets/refined/unknown.glb',label:'Unknown',quality:'refined'}]};
 const example=ctx.ElementSpecimenRegistry.merge(original,upgrade);
 assert.equal(example.C.length,2);assert.equal(example.C[0].file,'assets/refined/diamond.glb');assert.equal(example.C[1].file,'assets/diamond.glb');
});
check('Four museum halls, twelve stations and collision-safe navigation',()=>{
 vm.runInContext(read('museum-map.js'),scope,{filename:'museum-map.js'});const M=scope.ElementMuseum;
 assert.equal(M.zones.length,4);assert.equal(M.stations.length,12);assert.equal(new Set(M.stations.map(s=>s.id)).size,12);
 const valid=new Set(['explore','compare','families','reactions','bonding','crystals','applications','history','learning']);
 for(const s of M.stations){assert.ok(valid.has(s.page));assert.ok(s.z===null||data[s.z-1]?.z===s.z);const c=M.visit(s.id);assert.equal(M.zoneAt(c),s.zone);assert.equal(M.nearest(c).id,s.id);assert.ok(M.canMove(c.x,c.z));assert.ok(!M.canMove(s.x,s.depth));}
 assert.ok(!M.canMove(5,12));assert.ok(M.canMove(0,12));
 let c=M.initial();for(let i=0;i<200;i++)c=M.move(c,.4,0);assert.ok(c.z>46&&c.z<=M.bounds.far);
 c=M.visit('carbon');for(let i=0;i<40;i++)c=M.move(c,.1,0);assert.ok(M.canMove(c.x,c.z));assert.ok(c.x>-2.46);
});
check('Four engineering assemblies, 28 material components and valid cutaway states',()=>{
 vm.runInContext(read('object-data.js'),scope,{filename:'object-data.js'});const O=scope.ElementObjects;
 assert.equal(O.objects.length,4);assert.equal(O.objects.reduce((n,o)=>n+o.parts.length,0),28);
 for(const o of O.objects){assert.equal(new Set(o.parts.map(p=>p.id)).size,o.parts.length);assert.ok(o.correct>=0&&o.correct<o.choices.length);
 for(const p of o.parts){assert.ok(data.some(e=>e.s===p.symbol));assert.ok(p.size.every(v=>v>0));assert.ok(p.position.concat(p.explode,p.color).every(Number.isFinite));assert.deepEqual(Array.from(O.center(p,0)),Array.from(p.position));assert.ok(O.center(p,1).every((v,i)=>v===p.position[i]+p.explode[i]));assert.equal(O.visible(o,'isolated',p.id)[0].id,p.id);}
 assert.ok(O.visible(o,'cutaway').every(p=>!p.cover));assert.ok(O.visible(o,'cutaway').length<o.parts.length);assert.equal(O.visible(o,'exploded').length,o.parts.length);}
});
check('Eight guided chemistry lessons, 32 practice questions and formula calculators',()=>{
 vm.runInContext(read('chemistry-content.js'),scope,{filename:'chemistry-content.js'});const C=scope.ElementContent;
 assert.equal(C.lessons.length,8);assert.equal(new Set(C.lessons.map(l=>l.id)).size,8);assert.equal(C.lessons.reduce((n,l)=>n+l.quiz.length,0),32);
 for(const l of C.lessons)for(const q of l.quiz){const answer=Array.isArray(q[1])?q[2]:q[1];assert.ok(C.check(q,answer));assert.ok(!C.check(q,''));assert.ok(!C.check(q,null));assert.ok(!C.check(q,Array.isArray(q[1])?(q[2]+1)%q[1].length:q[1]+100))}
 for(const c of C.ions.positive)for(const a of C.ions.negative){const [n,m]=C.ratio(c,a);assert.equal(n*c[1],m*a[1]);assert.ok(Number.isInteger(n)&&Number.isInteger(m));assert.ok(n>0&&m>0);}
 assert.equal(C.formula(['Al',3],['O',2]),'Al2O3');assert.equal(C.formula(['Ca',2],['OH',1]),'Ca(OH)2');assert.equal(C.formula(['NH4',1],['SO4',2]),'(NH4)2SO4');
 assert.equal(C.weighted(35,37,75),35.5);assert.equal(C.weighted(35,37,0),37);assert.equal(C.weighted(35,37,100),35);
 const rows=Object.values(scope.ElementCurriculum.rows).flat();assert.equal(rows.filter(r=>r.lesson).length,19);assert.ok(rows.filter(r=>r.lesson).every(r=>C.lessons.some(l=>l.id===r.lesson)));assert.equal(rows.filter(r=>r.status==='gap').length,12);
});
check('Museum geometry normals, material classes and bounded triangle budget',()=>{
 vm.runInContext(read('museum-geometry.js'),scope,{filename:'museum-geometry.js'});const G=scope.ElementMuseumGeometry.build(scope.ElementMuseum),a=G.vertices;
 assert.equal(G.stride,10);assert.equal(a.length,G.triangles*30);assert.ok(G.triangles>2000&&G.triangles<35000);
 const material=new Set();for(let i=0;i<a.length;i+=10){assert.ok(a.subarray(i,i+10).every(Number.isFinite));assert.ok(Math.abs(Math.hypot(a[i+6],a[i+7],a[i+8])-1)<.00001);assert.ok(Math.abs(a[i])<6.2&&a[i+1]>=-.25&&a[i+1]<=4.8&&a[i+2]>=-.2&&a[i+2]<=48.2);material.add(a[i+9]);}
 assert.equal(material.size,4);console.log('Museum geometry: '+G.triangles+' triangles, '+a.byteLength+' vertex bytes');
});
check('TOF spectra, weighted means, flight times and inverse mass calculations',()=>{
 vm.runInContext(read('mass-spectrometry-data.js'),scope,{filename:'mass-spectrometry-data.js'});const T=scope.ElementTOF;
 assert.equal(T.samples.length,6);assert.equal(T.questions.length,12);
 for(const s of T.samples){assert.equal(s.masses.length,s.weights.length);assert.ok(Math.abs(T.normalize(s.weights).reduce((a,b)=>a+b,0)-100)<1e-8);const avg=T.average(s.masses,s.weights);assert.ok(avg>=Math.min(...s.masses)&&avg<=Math.max(...s.masses));for(const m of s.masses)for(const z of [1,2]){const f=T.flight(m,z,2000,1);assert.ok(Math.abs(T.inverseMass(f.time,z,2000,1)-m)<1e-9);assert.equal(f.mz,m/z);assert.ok(Math.abs(.5*f.kg*f.velocity**2/f.energy-1)<1e-9)}}
 assert.equal(T.average([35,37],[75,25]),35.5);assert.ok(Math.abs(T.average([63,65],[100,50])-63.6666666667)<1e-8);assert.equal(T.average([35,37],[0,0]),null);
 assert.ok(T.flight(35,1,2000,1).time<T.flight(37,1,2000,1).time);
 assert.ok(Math.abs(T.flight(64,1,2000,1).time/T.flight(16,1,2000,1).time-2)<1e-9);
 for(const q of T.questions){assert.ok(T.correct(q,q.answer));assert.ok(!T.correct(q,''));assert.ok(!T.correct(q,null));assert.ok(!T.correct(q,q.options?(q.answer+1)%q.options.length:q.answer+1000));}
 assert.equal(scope.ElementCurriculum.rows.alevel.find(r=>r.id==='tof').page,'massspec');
});
check('Selected ionic configurations, successive ionisation data and orbital angular nodes',()=>{
 vm.runInContext(read('advanced-atoms-data.js'),scope,{filename:'advanced-atoms-data.js'});const A=scope.ElementAdvancedAtoms;
 assert.equal(A.ions.length,25);assert.equal(new Set(A.ions.map(i=>i.z+':'+i.q)).size,25);
 for(const i of A.ions){const a=A.configuration(C,i.z,i.q);assert.equal(a.reduce((n,o)=>n+o.count,0),i.z-i.q);assert.ok(a.every(o=>o.count>0&&o.count<=o.capacity));assert.equal(A.shells(a).reduce((n,v)=>n+v,0),i.z-i.q);}
 const occ=(z,q,k)=>A.configuration(C,z,q).find(o=>o.name===k)?.count||0;
 assert.equal(occ(26,2,'4s'),0);assert.equal(occ(26,2,'3d'),6);assert.equal(occ(26,3,'3d'),5);assert.equal(occ(29,1,'3d'),10);assert.equal(occ(29,2,'3d'),9);assert.equal(occ(17,-1,'3p'),6);assert.equal(A.configuration(C,26,-1),null);
 assert.equal(A.energies.length,12);assert.equal(new Set(A.energies.map(e=>e.z)).size,12);for(const e of A.energies){assert.ok(e.values.every((v,i)=>v>0&&(i===0||v>e.values[i-1])));assert.ok(e.values[e.outer]/e.values[e.outer-1]>2);}
 assert.equal(A.orbitals.length,9);assert.equal(A.angular('px',0,1,0),0);assert.equal(A.angular('dxy',1,0,0),0);assert.equal(A.angular('dx2y2',.5,.5,0),0);assert.ok(Math.abs(A.angular('dz2',Math.sqrt(2/3),0,Math.sqrt(1/3)))<1e-9);
 for(const o of A.orbitals){const p=A.points(o.id,1200);assert.ok(p.length>700);assert.ok(p.every(x=>[x.x,x.y,x.z].every(Number.isFinite)&&Math.hypot(x.x,x.y,x.z)<=1.000001));assert.ok(p.some(x=>x.phase===1));if(o.id!=='s')assert.ok(p.some(x=>x.phase===-1));}
 assert.equal(A.questions.length,12);assert.ok(A.questions.every(q=>q[2]>=0&&q[2]<q[1].length&&q[3].length>0));assert.equal(scope.ElementCurriculum.rows.alevel.find(r=>r.id==='config').page,'advancedatoms');
});
check('Five virtual investigations, monotonic kinetics, neutralisation and conserved equilibrium',()=>{
 vm.runInContext(read('investigations-data.js'),scope,{filename:'investigations-data.js'});const V=scope.ElementInvestigations;
 assert.equal(V.models.length,5);assert.equal(V.tests.length,4);assert.equal(V.electrolytes.length,2);
 assert.equal(new Set(V.models.map(m=>m.id)).size,5);assert.ok(V.models.every(m=>m.correct>=0&&m.correct<m.options.length));
 assert.equal(V.rate(0,1),0);assert.ok(V.rate(10,2)>V.rate(10,1));assert.ok(V.rate(100,1)>V.rate(20,1));assert.ok(V.rate(1000,1)>99.999);assert.equal(V.initialRate(2),11);
 assert.equal(V.neutral(2,2).ph,7);assert.ok(V.neutral(2,1).ph<7);assert.ok(V.neutral(1,2).ph>7);
 for(const k of [.25,1,4])for(const t of [0,10,100,1000]){const a=V.equilibrium(t,k,1),b=V.equilibrium(t,k,3);assert.ok(Math.abs(a.a+a.b-100)<1e-8);assert.ok(a.b<=a.target);assert.equal(a.target,b.target);assert.ok(b.b+1e-8>=a.b);if(t===1000)assert.ok(Math.abs(a.forward-a.reverse)<1e-7)}
 assert.equal(V.tests.find(t=>t.id==='i').result,'Yellow precipitate');assert.equal(V.electrolytes.find(e=>e.id==='aqueous').anode,'Oxygen');
 for(const r of Object.values(scope.ElementCurriculum.rows).flat().filter(r=>r.investigation))assert.ok(V.models.some(m=>m.id===r.investigation));
});
check('118 complete specimen geometries and valid binary glTF exports',()=>{
 scope.TextEncoder=TextEncoder;
 for(const p of ['specimen-catalogue.js','specimen-mesh.js'])vm.runInContext(read(p),scope,{filename:p});
 const C=scope.ElementSpecimenCatalogue,M=scope.ElementSpecimenMesh,records=data.map(C.record);assert.equal(records.length,118);assert.equal(new Set(records.map(r=>r.symbol)).size,118);
 assert.equal(records.find(r=>r.symbol==='Au').colour,'#d7ae43');assert.equal(records.find(r=>r.symbol==='Cu').kind,'coil');assert.equal(records.find(r=>r.symbol==='S').kind,'crystal');assert.equal(records.find(r=>r.symbol==='Hg').kind,'liquid');assert.equal(records.find(r=>r.symbol==='Og').kind,'symbolic');assert.ok(records.filter(r=>r.z>=104).every(r=>r.kind==='symbolic'));
 let total=0;for(const r of records){const faces=M.build(r);assert.ok(faces.length>30&&faces.length<4000);assert.ok(faces.every(f=>f.p.length>=3&&f.p.every(p=>p.length===3&&p.every(Number.isFinite))&&f.c.every(c=>c>=0&&c<=1)&&f.alpha>0&&f.alpha<=1));
 const b=Buffer.from(M.glb(faces,r));total+=b.length;assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);const n=b.readUInt32LE(12);assert.equal(b.readUInt32LE(16),0x4e4f534a);const j=JSON.parse(b.toString('utf8',20,20+n));assert.equal(j.extras.atomicNumber,r.z);assert.equal(j.extras.symbol,r.symbol);assert.equal(j.asset.version,'2.0');assert.equal(b.readUInt32LE(20+n),j.buffers[0].byteLength);assert.equal(b.readUInt32LE(24+n),0x004e4942);assert.ok(j.meshes[0].primitives.length>0);for(const p of j.meshes[0].primitives){const pos=j.accessors[p.attributes.POSITION],normal=j.accessors[p.attributes.NORMAL];assert.equal(pos.count,normal.count);assert.ok(pos.count%3===0&&pos.min.every(Number.isFinite)&&pos.max.every(Number.isFinite));}assert.ok(j.bufferViews.every(v=>v.byteOffset+v.byteLength<=j.buffers[0].byteLength));}
 assert.ok(total<30*1024*1024);console.log('Complete specimen library: '+records.length+' meshes, '+(total/1048576).toFixed(2)+' MiB');
});
check('Embedded brushed metal textures, UV coordinates and translucent ampoules',()=>{
 const M=scope.ElementSpecimenMesh,C=scope.ElementSpecimenCatalogue,zlib=require('node:zlib');
 for(const rough of [false,true]){const png=Buffer.from(M.brushPNG(rough));assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(png.readUInt32BE(16),32);assert.equal(png.readUInt32BE(20),64);const parts=[];let p=8;while(p<png.length){const n=png.readUInt32BE(p),type=png.toString('ascii',p+4,p+8);if(type==='IDAT')parts.push(png.subarray(p+8,p+8+n));p+=12+n;}const raw=zlib.inflateSync(Buffer.concat(parts));assert.equal(raw.length,64*(1+32*3));assert.ok(new Set(raw).size>10);}
 const rec=C.record(data[78]),b=Buffer.from(M.glb(M.build(rec),rec)),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));assert.equal(j.images.length,2);assert.equal(j.textures.length,2);
 for(const im of j.images){const view=j.bufferViews[im.bufferView];assert.equal(im.mimeType,'image/png');assert.equal(b.subarray(28+n+view.byteOffset,36+n+view.byteOffset).toString('hex'),'89504e470d0a1a0a');}
 for(const p of j.meshes[0].primitives.filter(p=>j.materials[p.material].pbrMetallicRoughness.baseColorTexture)){const uv=j.accessors[p.attributes.TEXCOORD_0];assert.equal(uv.type,'VEC2');assert.equal(uv.count,j.accessors[p.attributes.POSITION].count);}
 for(const z of [2,9,17,35,80]){const rec=C.record(data[z-1]),faces=M.build(rec);assert.ok(faces.filter(f=>f.alpha<.1).length>100);const bytes=Buffer.from(M.glb(faces,rec)),len=bytes.readUInt32LE(12),g=JSON.parse(bytes.toString('utf8',20,20+len));assert.ok(g.materials.some(m=>m.alphaMode==='BLEND'));}
});
check('Curated transition and lanthanide specimen variety',()=>{
 const M=scope.ElementSpecimenMesh,C=scope.ElementSpecimenCatalogue,records=data.map(C.record);
 const named=['Sc','V','Y','Zr','Nb','Ru','Rh','Pd','Re','Ir','La','Ce','Pr','Nd','Sm','Eu','Gd','Tb','Dy','Ho','Er','Tm','Yb','Lu'];
 const selected=records.filter(r=>named.includes(r.symbol));assert.equal(selected.length,24);assert.ok(new Set(selected.map(r=>r.kind)).size>=6);for(const r of selected){assert.match(r.description,/fabricated exhibit shape/);assert.ok(M.build(r).length>100)}
 assert.equal(records.find(r=>r.symbol==='Pm').kind,'pellets');
});
check('Specimen lighting presets and optional Blender image manifest',()=>{
 const M=scope.ElementSpecimenMesh,C=scope.ElementSpecimenCatalogue,faces=M.build(C.record(data[78]));
 const neutral=M.project(faces,.62,.32,'neutral'),soft=M.project(faces,.62,.32,'soft'),contrast=M.project(faces,.62,.32,'contrast');
 assert.equal(neutral.length,soft.length);assert.equal(neutral.length,contrast.length);
 assert.ok(neutral.some((v,i)=>v.c.join(',')!==soft[i].c.join(',')));
 assert.ok(neutral.some((v,i)=>v.c.join(',')!==contrast[i].c.join(',')));
 const manifest=JSON.parse(read('assets/studio/manifest.json'));assert.equal(manifest.renderer,'Blender Cycles');assert.ok(Array.isArray(manifest.images));assert.equal(manifest.complete,manifest.images.length===118);
 for(const r of manifest.images){assert.equal(r.symbol,data[r.z-1].s);assert.equal(r.file,String(r.z).padStart(3,'0')+'-'+r.symbol+'.png');}
});
check('glTF base colour factors use linear colour space',()=>{
 const M=scope.ElementSpecimenMesh,C=scope.ElementSpecimenCatalogue;
 for(const z of [6,16,29,79]){const r=C.record(data[z-1]),faces=M.build(r),b=Buffer.from(M.glb(faces,r)),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));const srgb=[1,3,5].map(i=>parseInt(r.colour.slice(i,i+2),16)/255);const linear=srgb.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 assert.ok(j.materials.some(m=>linear.every((v,i)=>Math.abs(m.pbrMetallicRoughness.baseColorFactor[i]-v)<1e-9)),r.symbol+' colour must be linearised');
 }
});
check('Alternate specimen forms preserve default geometry and produce valid GLBs',()=>{
 vm.runInContext(read('specimen-forms.js'),scope,{filename:'specimen-forms.js'});
 const F=scope.ElementSpecimenForms,C=scope.ElementSpecimenCatalogue,M=scope.ElementSpecimenMesh;
 let extra=0;for(const e of data){const forms=F.variants(e);assert.equal(forms[0].id,'default');assert.equal(JSON.stringify(F.build(forms[0])),JSON.stringify(M.build(C.record(e))));assert.equal(new Set(forms.map(r=>r.id)).size,forms.length);
 for(const r of forms.slice(1)){extra++;const faces=F.build(r);assert.ok(faces.length>120&&faces.length<5000,r.id);assert.ok(faces.every(f=>f.p.every(p=>p.every(Number.isFinite))&&f.alpha>0&&f.alpha<=1));const b=Buffer.from(M.glb(faces,r));assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(8),b.length);const n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));assert.equal(j.extras.atomicNumber,e.z);assert.ok(j.meshes[0].primitives.length>0)}
 }assert.equal(extra,17);assert.equal(F.variants(data[5]).length,4);assert.equal(F.variants(data[117]).length,1);
});
check('Unit cell models use conventional corner, centre and diamond interior sites',()=>{
 const F=scope.ElementSpecimenForms,M=scope.ElementSpecimenMesh;
 for(const [z,id,count] of [[26,'bcc-lattice',9],[29,'fcc-lattice',14],[6,'diamond-lattice',18],[14,'diamond-lattice',18]]){
  const r=F.variants(data[z-1]).find(v=>v.id===id);assert.ok(r);const faces=F.build(r);
  // Every site is represented by the 8x12 sphere mesh. Frame and bond strips are additional faces.
  const atomFaces=faces.slice(120).filter(f=>f.rough===.3&&f.metal===0);
  assert.equal(atomFaces.length,count*96);
  assert.match(r.certainty,/structural diagram/);
  assert.ok(M.glb(faces,r).byteLength>10000);
 }
});
check('Irregular sulfur and silicon clusters are bounded deterministic distinct meshes',()=>{
 const F=scope.ElementSpecimenForms,C=scope.ElementSpecimenCatalogue,M=scope.ElementSpecimenMesh;
 for(const [z,id] of [[16,'sulfur-cluster'],[14,'silicon-fragments']]){
 const r=F.variants(data[z-1]).find(v=>v.id===id);assert.ok(r);
 const faces=F.build(r);assert.ok(faces.length>200&&faces.length<500);
 assert.equal(JSON.stringify(faces),JSON.stringify(F.build(r)));assert.notEqual(JSON.stringify(faces),JSON.stringify(M.build(C.record(data[z-1]))));
 assert.ok(new Set(faces.slice(120).map(f=>f.c.join(','))).size>15);
 assert.ok(faces.every(f=>f.p.every(p=>p.every(x=>Number.isFinite(x)&&Math.abs(x)<1.3))));
 }
});
check('Rounded nuggets and bevelled metal rods are closed manifold specimen meshes',()=>{
 const F=scope.ElementSpecimenForms;
 for(const [z,id,count] of [[79,'gold-nuggets',1000],[26,'iron-rod',360]]){
  const r=F.variants(data[z-1]).find(v=>v.id===id),all=F.build(r),faces=all.slice(120);
  assert.equal(faces.length,count,id);
  assert.equal(JSON.stringify(all),JSON.stringify(F.build(r)));
  const edges=new Map();
  const key=p=>p.map(x=>Math.round(x*1e8)).join(',');
  for(const f of faces){
   assert.ok(f.p.every(p=>p.every(x=>Number.isFinite(x)&&Math.abs(x)<1.3)));
   for(let j=0;j<f.p.length;j++){const a=key(f.p[j]),b=key(f.p[(j+1)%f.p.length]);assert.notEqual(a,b);const k=[a,b].sort().join('|'),v=edges.get(k)||[0,0];v[0]++;v[1]+=a<b?1:-1;edges.set(k,v)}
  }
  assert.ok([...edges.values()].every(([n,d])=>n===2&&d===0),id+' has no open or incorrectly wound edges');
  assert.ok(faces.every(f=>f.metal>=.95));
 }
});
check('All 118 elements have explicit material evidence and scientifically appropriate shaders',()=>{
 const C=scope.ElementSpecimenCatalogue,M=scope.ElementSpecimenMesh;
 const records=data.map(C.record);assert.equal(records.length,118);
 for(const r of records){assert.equal(r.source,'https://periodic-table.rsc.org/element/'+r.z);assert.ok([0,1,2,3].includes(r.materialRevision));assert.ok(r.description.trim().length>0);}
 for(const symbol of ['Tc','Pm','Po','Ra','Ac','Th','Pa','U','Np','Pu','Am','Cm','Bk','Cf']){const r=records.find(r=>r.symbol===symbol);assert.notEqual(r.kind,'symbolic');assert.match(r.certainty,/radioactive-metal illustration/i);assert.match(r.description,/not an actual specimen/);}
 for(const r of records.filter(r=>Number.isFinite(r.metallic))){assert.ok(M.build(r).slice(120).every(f=>f.metal===r.metallic&&f.rough===r.roughness));}
 assert.equal(records.filter(r=>r.kind==='symbolic').length,20);
 for(const r of records.filter(r=>r.z>=104))assert.match(r.description,/unknown|not establish/);
});
check('Period 7 and all 15 actinides have explicit evidence categories',()=>{
 const C=scope.ElementSpecimenCatalogue,M=scope.ElementSpecimenMesh,lower=data.filter(e=>e.z>=87).map(C.record);
 assert.equal(lower.length,32);assert.equal(data.filter(e=>e.z>=89&&e.z<=103).length,15);
 for(const r of lower){assert.ok(['documented','approximate','predicted','unknown'].includes(r.evidence));assert.equal(r.evidence==='unknown',r.kind==='symbolic');assert.ok(M.build(r).length>100);}
 for(const symbol of ['Es','Fm']){const r=lower.find(r=>r.symbol===symbol);assert.equal(r.evidence,'predicted');assert.match(r.description,/not an observed specimen/);assert.match(r.evidenceSource,/^https:\/\//);}
 for(const symbol of ['Fr','Md','No','Lr',...lower.filter(r=>r.z>=104).map(r=>r.symbol)])assert.equal(lower.find(r=>r.symbol===symbol).evidence,'unknown');
});
check('Sealed optical materials and recessed hopper geometry are closed and correctly labelled',()=>{
 const C=scope.ElementSpecimenCatalogue,M=scope.ElementSpecimenMesh;
 const mesh=z=>M.build(C.record(data[z-1]));
 function closed(faces){
  const edges=new Map(),key=p=>p.map(x=>Math.round(x*1e7)).join(',');
  for(const f of faces)for(let j=0;j<f.p.length;j++){const a=key(f.p[j]),b=key(f.p[(j+1)%f.p.length]);assert.notEqual(a,b);const k=[a,b].sort().join('|'),v=edges.get(k)||[0,0];v[0]++;v[1]+=a<b?1:-1;edges.set(k,v);}
  assert.ok([...edges.values()].every(([n,d])=>n===2&&d===0));
 }
 for(const z of [1,2,9,17,35,80]){const glass=mesh(z).filter(f=>f.material==='glass');assert.ok(glass.length>500);closed(glass);assert.ok(glass.every(f=>f.alpha<.1&&f.metal===0));}
 for(const [z,kind] of [[35,'bromine'],[80,'mercury']]){const r=C.record(data[z-1]),faces=mesh(z),liquid=faces.filter(f=>f.material===kind);assert.ok(liquid.length>200);closed(liquid);const b=Buffer.from(M.glb(faces,r)),g=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));assert.ok(g.materials.some(m=>m.name==='glass'&&m.alphaMode==='BLEND'));const mat=g.materials.find(m=>m.name===kind);assert.ok(mat&&!mat.pbrMetallicRoughness.baseColorTexture);assert.equal(mat.pbrMetallicRoughness.metallicFactor,z===80?.98:0);}
 const bi=mesh(83).slice(120);closed(bi);assert.ok(bi.some(f=>f.p.every(p=>Math.abs(p[0])<=.11&&Math.abs(p[2])<=.11&&p[1]<-.4)));assert.ok(bi.some(f=>f.material==='oxide-illustration'));
});
check('Rare-earth and actinide finishes preserve neutral elemental colours and bounded materials',()=>{
 const C=scope.ElementSpecimenCatalogue,M=scope.ElementSpecimenMesh;
 const records=data.map(C.record).filter(r=>r.surfaceFinish);
 assert.equal(records.length,27);
 assert.equal(new Set(records.map(r=>r.surfaceFinish)).size,5);
 for(const r of records){
  assert.equal(r.materialRevision,3);assert.notEqual(r.kind,'symbolic');
  const faces=M.build(r),sample=faces.slice(120);
  assert.ok(sample.every(f=>f.metal===.95&&f.material==='rare-metal-'+r.surfaceFinish&&f.rough>=.19&&f.rough<=.53));
  const base=[1,3,5].map(i=>parseInt(r.colour.slice(i,i+2),16)/255);
  for(const f of sample)assert.ok(f.c.every((v,i)=>Math.abs(v-base[i])<.031));
  const keys=new Set(sample.map(f=>JSON.stringify([f.c,f.metal,f.rough])));
  assert.ok(keys.size<=12);
  assert.equal(JSON.stringify(faces),JSON.stringify(M.build(r)));
  const b=Buffer.from(M.glb(faces,r)),g=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));assert.ok(g.materials.filter(m=>m.name==='rare-metal-'+r.surfaceFinish).length<=12);
  if(r.kind==='rod'){
   const edges=new Map(),key=p=>p.map(x=>Math.round(x*1e7)).join(',');
   for(const f of sample)for(let j=0;j<f.p.length;j++){const a=key(f.p[j]),b=key(f.p[(j+1)%f.p.length]),k=[a,b].sort().join('|'),v=edges.get(k)||[0,0];v[0]++;v[1]+=a<b?1:-1;edges.set(k,v)}
   assert.ok([...edges.values()].every(([n,d])=>n===2&&d===0),r.symbol+' closed rods');
  }
 }
 for(const r of data.map(C.record).filter(r=>r.kind==='symbolic'))assert.ok(!r.surfaceFinish);
});
console.log(tests.length+' regression groups passed. Browser and full scientific review are separate requirements.');
