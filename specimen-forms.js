/* Additional physical forms; default published specimen geometry is unchanged.
 RSC appearance context: https://periodic-table.rsc.org/element/6/carbon
 and https://periodic-table.rsc.org/element/15/phosphorus
 Distinguish allotropes, molecular diagrams and manufactured shapes. */
(function(root){
 const extras={
 C:[['diamond-lattice','Diamond crystal lattice','diamond-lattice','#75818e','Structural diagram: the conventional cubic diamond cell has a face-centred cubic framework and four additional internal atoms. Each atom has four nearest neighbours in the extended lattice. Boundary bonds outside this cell are omitted.'],['diamond','Diamond','diamond','#cbdfe8','Allotrope: each carbon forms four covalent bonds in a three-dimensional network. Very hard; pure diamond is an electrical insulator. Cut gem shape is illustrative.'],['graphene','Graphene','graphene','#41474e','Allotrope: one sheet of carbon atoms in a hexagonal network, with three bonds per atom and delocalised electrons. Atom-and-bond diagram, not a bulk specimen.']],
 P:[['white-phosphorus','White phosphorus (P₄)','tetrahedron','#ede3b8','Allotrope: discrete tetrahedral P₄ molecules. Highly hazardous; molecular diagram only.'],['black-phosphorus','Black phosphorus','layer','#30353b','Allotrope: layered black phosphorus has puckered sheets of covalently bonded atoms. The bulk layers are schematic.']],
 Cu:[['fcc-lattice','Face-centred cubic lattice','fcc-lattice','#c57942','Structural diagram: copper at ordinary conditions has an FCC lattice. Eight corner sites and six face-centre sites contribute four atoms per conventional cubic unit cell.'],['copper-bar','Copper bar','bar','#c57942','Fabricated shape: the same elemental copper as the wire coil, not a different allotrope.']],
 Au:[['gold-nuggets','Gold nuggets','rounded-nuggets','#d7ae43','Representative irregular gold pieces; the same elemental gold as a fabricated bar.']],
 Al:[['aluminium-foil','Aluminium foil','foil','#bdc7d0','Fabricated shape: thin sheets of elemental aluminium.']],
 Fe:[['bcc-lattice','Body-centred cubic lattice','bcc-lattice','#7d8994','Structural diagram: alpha iron at room temperature has a BCC lattice. Eight corner sites and one body-centre site contribute two atoms per cubic unit cell.'],['iron-rod','Iron rods','solid-rods','#7d8994','Fabricated shape: elemental iron rods, not steel or a new allotrope.']],
 S:[['sulfur-cluster','Sulfur crystal cluster','faceted-cluster','#e2c545','Representative yellow sulfur crystal cluster. The varied facets and cluster shapes are illustrative, not a crystallographic reconstruction.']],
 Si:[['silicon-fragments','Fractured silicon','faceted-cluster','#667382','Representative lustrous grey silicon fragments with irregular faceted fracture surfaces; not an exact natural crystal habit.'],['diamond-lattice','Silicon crystal lattice','diamond-lattice','#667382','Structural diagram: crystalline silicon has the diamond cubic structure, with four nearest neighbours per atom in the extended covalent network. Boundary bonds outside the cell are omitted.']],
 Ag:[['silver-granules','Silver granules','pellets','#d9e2e5','Fabricated shape: small pieces of elemental silver.']],
 O:[['dioxygen','Dioxygen (O₂)','dioxygen','#dae8ed','Molecular allotrope: two oxygen atoms bonded together. Colourless gas; the model uses artificial atom colours.'],['ozone','Ozone (O₃)','ozone','#7d9bd0','Molecular allotrope: three oxygen atoms in a bent molecule. Pale blue gas at sufficient concentration; toxic. Molecular diagram, not a visible gas sample.']]
 };
 const labels={C:'Graphite',P:'Red phosphorus',O:'Oxygen gas',Cu:'Copper wire',Au:'Gold bars',Al:'Aluminium bars',Fe:'Iron fragments',Ag:'Silver bars'};
 function variants(e){const base=root.ElementSpecimenCatalogue.record(e);return [{...base,id:'default',label:labels[e.s]||'Standard specimen'},...(extras[e.s]||[]).map(([id,label,kind,colour,description])=>({...base,id,label,kind,colour,description,certainty:['graphene','tetrahedron','dioxygen','ozone','diamond-lattice','fcc-lattice','bcc-lattice'].includes(kind)?'Molecular / structural diagram':'Representative material'}))]}
 function build(r){
 const M=root.ElementSpecimenMesh;
 if(!['rounded-nuggets','solid-rods','faceted-cluster','diamond','graphene','tetrahedron','dioxygen','ozone','diamond-lattice','fcc-lattice','bcc-lattice'].includes(r.kind))return M.build(r);
 // Reuse only the pedestal from a standard specimen, not its material.
 const faces=M.build({...r,kind:'rock'}).slice(0,120);
 const add=(p,c,metal=0,rough=.32,alpha=1)=>faces.push({p,c,metal,rough,alpha});
 const rgb=[1,3,5].map(i=>parseInt(r.colour.slice(i,i+2),16)/255);
 function atom(p,radius,c=rgb){const rows=8,cols=12,pt=(i,j)=>[p[0]+radius*Math.sin(i*Math.PI/rows)*Math.cos(j*2*Math.PI/cols),p[1]+radius*Math.cos(i*Math.PI/rows),p[2]+radius*Math.sin(i*Math.PI/rows)*Math.sin(j*2*Math.PI/cols)];for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)add([pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j)],c,0,.3)}
 function bond(a,b,radius=.035){const v=b.map((x,i)=>x-a[i]),l=Math.hypot(...v);if(l<.00001)return;const n=v.map(x=>x/l),ref=Math.abs(n[1])>.9?[1,0,0]:[0,1,0],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],u=cross(n,ref),ul=Math.hypot(...u),w=cross(n,u.map(x=>x/ul)),pt=(p,i)=>p.map((x,j)=>x+radius*(u[j]/ul*Math.cos(i*Math.PI/4)+w[j]*Math.sin(i*Math.PI/4)));for(let i=0;i<8;i++)add([pt(a,i),pt(b,i),pt(b,i+1),pt(a,i+1)],[.66,.71,.76],0,.5)}
 if(r.kind==='rounded-nuggets'){
 // Closed, rounded irregular bodies. Smoothly varying radius and asymmetric lobes.
 const count=20,levels=10;
 for(let k=0;k<5;k++){
 const a=k*2.399963,dist=k===0?0:.49,x=dist*Math.cos(a),z=dist*Math.sin(a),radius=k===0?.33:.22+.025*(k%3),height=radius*.78,y=-.709+height*1.12;
 const point=(i,j)=>{const t=i*Math.PI/levels,p=j*2*Math.PI/count,st=Math.sin(t),ct=Math.cos(t),d=1+.13*Math.sin(3*p+k*.8)*st+.08*Math.cos(5*p+2*t+k)*st;
 return [x+radius*d*st*Math.cos(p),y+height*ct*(1+.06*Math.cos(4*p+k)*st),z+radius*.86*d*st*Math.sin(p)]};
 const rings=Array.from({length:levels-1},(_,i)=>Array.from({length:count},(_,j)=>point(i+1,j)));
 const top=[x,y+height,z],bottom=[x,y-height,z];
 for(let j=0;j<count;j++){const q=(j+1)%count;add([top,rings[0][q],rings[0][j]],rgb,.96,.29);for(let i=0;i<rings.length-1;i++){add([rings[i][j],rings[i][q],rings[i+1][q],rings[i+1][j]],rgb,.96,.30+.025*((i+j+k)%3))}add([bottom,rings.at(-1)[j],rings.at(-1)[q]],rgb,.96,.34)}
 }
 }else if(r.kind==='solid-rods'){
 // Closed cylinders with bevelled rims and separately shaded machined end caps.
 const sides=24;
 for(let k=0;k<3;k++){
 const a=[-.68,-.54,-.41+k*.36],b=[.68,-.54+(k===1?.09:0),-.37+k*.36],d=b.map((x,i)=>x-a[i]),length=Math.hypot(...d),n=d.map(x=>x/length);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],u0=cross(n,[0,1,0]),ul=Math.hypot(...u0),u=u0.map(x=>x/ul),v=cross(n,u),radius=.13,bevel=.023;
 const ring=(offset,rad)=>Array.from({length:sides},(_,j)=>a.map((x,i)=>x+n[i]*offset+rad*(u[i]*Math.cos(j*2*Math.PI/sides)+v[i]*Math.sin(j*2*Math.PI/sides))));
 const rings=[ring(0,radius-bevel),ring(bevel,radius),ring(length-bevel,radius),ring(length,radius-bevel)];
 for(let j=0;j<sides;j++){const q=(j+1)%sides;for(let i=0;i<3;i++)add([rings[i][j],rings[i][q],rings[i+1][q],rings[i+1][j]],rgb,.95,i===1?.25:.19);add([a,rings[0][q],rings[0][j]],rgb.map(x=>Math.min(1,x*1.10)),.95,.34);add([b,rings[3][j],rings[3][q]],rgb.map(x=>Math.min(1,x*1.10)),.95,.34)}
 }
 }else if(r.kind==='faceted-cluster'){
 // Deterministic irregular clusters with individual asymmetric bevels and facets.
 let seed=r.z*7919+37;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const silicon=r.symbol==='Si';
 for(let k=0;k<8;k++){
 const a=k*2.399963,dist=k===0?0:.28+random()*.27,x=Math.cos(a)*dist,z=Math.sin(a)*dist,rad=.16+random()*.18,h=.28+random()*.46,n=silicon?5:4,angle=random()*Math.PI;
 const jitter=Array.from({length:n},()=>.80+random()*.35);
 const ring=(y,scale,shift)=>Array.from({length:n},(_,j)=>{const t=j*2*Math.PI/n+angle;return [x+Math.cos(t)*rad*scale*jitter[j]+shift,y,z+Math.sin(t)*rad*scale*jitter[j]]});
 const rings=[ring(-.70,.65,0),ring(-.59,1,0),ring(-.70+h,.78,.04),ring(-.60+h,.28,.08)];
 for(let j=0;j<n;j++){const q=(j+1)%n;for(let i=0;i<3;i++){const factor=.88+random()*.12,col=rgb.map(v=>v*factor);add([rings[i][j],rings[i+1][j],rings[i+1][q],rings[i][q]],col,silicon?.55:.02,i===1?.28:.20)}}
 for(let j=1;j<n-1;j++){add([rings[3][0],rings[3][j+1],rings[3][j]],rgb,silicon?.55:.02,.2);add([rings[0][0],rings[0][j],rings[0][j+1]],rgb,silicon?.55:.02,.42)}
 }
 }else if(r.kind==='diamond'){
 // 16-sided brilliant-cut-style exhibit: table, crown facets, girdle and pavilion.
 const ring=(y,rad,offset=0)=>Array.from({length:16},(_,i)=>[rad*Math.cos(i*Math.PI/8+offset),y,rad*Math.sin(i*Math.PI/8+offset)]);
 const rings=[ring(.38,.36),ring(.10,.68,Math.PI/16),ring(-.01,.70,Math.PI/16),ring(-.62,.025)];
 for(let k=0;k<3;k++)for(let j=0;j<16;j++){const n=(j+1)%16;add([rings[k][j],rings[k+1][j],rings[k+1][n]],rgb,0,.12,.78);add([rings[k][j],rings[k+1][n],rings[k][n]],rgb,0,.18,.78)}
 for(let j=1;j<15;j++)add([rings[0][0],rings[0][j+1],rings[0][j]],rgb,0,.1,.82);
 }else if(['diamond-lattice','fcc-lattice','bcc-lattice'].includes(r.kind)){
 // Conventional cubic cell, expressed as fractional coordinates.
 const corners=[];for(const x of [0,1])for(const y of [0,1])for(const z of [0,1])corners.push([x,y,z]);
 const centres=[];for(let axis=0;axis<3;axis++)for(const end of [0,1]){const p=[.5,.5,.5];p[axis]=end;centres.push(p)}
 const interior=[[.25,.25,.25],[.25,.75,.75],[.75,.25,.75],[.75,.75,.25]];
 const points=r.kind==='bcc-lattice'?[...corners,[.5,.5,.5]]:[...corners,...centres,...(r.kind==='diamond-lattice'?interior:[])];
 const world=p=>p.map((v,i)=>(v-.5)*1.06+(i===1?-.08:0));
 // Only the unit-cell boundary is drawn in metallic structures; lines are not covalent bonds.
 for(let i=0;i<corners.length;i++)for(let j=i+1;j<corners.length;j++)if(corners[i].filter((v,k)=>v!==corners[j][k]).length===1)bond(world(corners[i]),world(corners[j]),.009);
 if(r.kind==='diamond-lattice')for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){const d2=points[i].reduce((sum,v,k)=>sum+(v-points[j][k])**2,0);if(Math.abs(d2-3/16)<1e-9)bond(world(points[i]),world(points[j]),.022)}
 for(const p of points)atom(world(p),r.kind==='diamond-lattice'?.087:.13,rgb);
 }else if(r.kind==='graphene'){
 const points=new Map(),edges=new Set(),side=.23;
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const cx=1.5*side*i,cz=Math.sqrt(3)*side*(j+i/2);const keys=[];for(let k=0;k<6;k++){const a=k*Math.PI/3,p=[cx+side*Math.cos(a),-.20,cz+side*Math.sin(a)],key=p.map(x=>Math.round(x*10000)).join(',');points.set(key,p);keys.push(key)}for(let k=0;k<6;k++)edges.add([keys[k],keys[(k+1)%6]].sort().join('|'))}
 for(const edge of edges){const [a,b]=edge.split('|');bond(points.get(a),points.get(b),.023)}for(const p of points.values())atom(p,.073,[.35,.4,.46]);
 }else{
 const p=r.kind==='tetrahedron'?[[.37,.35,.37],[-.37,.35,-.37],[-.37,-.39,.37],[.37,-.39,-.37]]:r.kind==='dioxygen'?[[-.29,-.1,0],[.29,-.1,0]]:[[0,.29,0],[-.48,-.12,0],[.48,-.12,0]];
 if(r.kind==='tetrahedron'){for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)bond(p[i],p[j])}else if(r.kind==='dioxygen'){for(const y of [-.045,.045])bond(p[0].map((v,i)=>v+(i===1?y:0)),p[1].map((v,i)=>v+(i===1?y:0)),.025)}else{bond(p[0],p[1]);bond(p[0],p[2])}for(const a of p)atom(a,.19,r.kind==='tetrahedron'?rgb:[.78,.27,.27]);
 }
 return faces;
 }
 root.ElementSpecimenForms={variants,build};
})(globalThis);
