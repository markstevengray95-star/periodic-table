/* Shared deterministic 3D triangle/quad geometry, rendered locally with no model downloads.
   Coordinates use y-up. Models represent appearance, not crystallographic measurements. */
(function(root){
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 // Catalogue colours are display-referred sRGB; glTF material factors must be linear.
 const srgbToLinear=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);
 function build(r){
 const faces=[],base=rgb(r.colour);let seed=r.z*1009+17;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function face(p,c=base,metal=.5,rough=.38,alpha=1,material){faces.push({p,c,metal,rough,alpha,...(material?{material}:{})})}
 function box(x,y,z,w,h,d,c=base,m=.7,rough=.32){const a=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([u,v,t])=>[x+u*w/2,y+v*h/2,z+t*d/2]);for(const f of [[3,2,1,0],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]])face(f.map(i=>a[i]),c,m,rough)}
 // Bevelled metal ingot: real chamfered edges instead of a rectangular block.
 function ingot(x,y,z,w,h,d,c=base){const b=Math.min(w,h,d)*.16;
 const ring=(W,D,Y,B)=>[[-W/2+B,Y,-D/2],[W/2-B,Y,-D/2],[W/2,Y,-D/2+B],[W/2,Y,D/2-B],[W/2-B,Y,D/2],[-W/2+B,Y,D/2],[-W/2,Y,D/2-B],[-W/2,Y,-D/2+B]].map(v=>[v[0]+x,v[1]+y,v[2]+z]);
 const rings=[ring(w-2*b,d-2*b,-h/2,b*.6),ring(w,d,-h/2+b,b),ring(w*.94,d*.94,h/2-b,b),ring(w*.94-2*b,d*.94-2*b,h/2,b*.6)];
 for(let k=0;k<3;k++)for(let j=0;j<8;j++)face([rings[k][j],rings[k][(j+1)%8],rings[k+1][(j+1)%8],rings[k+1][j]],c,.96,k===1?.31:.20);
 for(let j=1;j<7;j++){face([rings[3][0],rings[3][j+1],rings[3][j]],c,.96,.24);face([rings[0][0],rings[0][j],rings[0][j+1]],c,.96,.34)}
 }
 // Faceted prism fragment, not a claim of exact natural crystal habit.
 function prism(x,y,z,r,h,c,m,n,angle){const rings=[-.36,.05,.70,1].map((a,k)=>Array.from({length:n},(_,j)=>{const t=j*2*Math.PI/n+angle,rr=r*[.60,1,.83,.32][k];return [x+rr*Math.cos(t),y+h*a,z+rr*Math.sin(t)]}));for(let k=0;k<3;k++)for(let j=0;j<n;j++){const next=(j+1)%n;face([rings[k][j],rings[k][next],rings[k+1][next],rings[k+1][j]],c,m,k===1?.27:.22)}for(let j=1;j<n-1;j++){face([rings[3][0],rings[3][j+1],rings[3][j]],c,m,.26);face([rings[0][0],rings[0][j],rings[0][j+1]],c,m,.40)}}
 function cylinder(x,y,z,r,h,c=base,m=.5,n=16,alpha=1,cap=true){const p=(i,v)=>[x+r*Math.cos(i*Math.PI*2/n),y+v,z+r*Math.sin(i*Math.PI*2/n)];for(let i=0;i<n;i++){face([p(i,-h/2),p(i,h/2),p(i+1,h/2),p(i+1,-h/2)],c,m,.3,alpha);if(cap){face([[x,y+h/2,z],p(i+1,h/2),p(i,h/2)],c,m,.3,alpha);face([[x,y-h/2,z],p(i,-h/2),p(i+1,-h/2)],c,m,.3,alpha)}}}
 function ampoule(){
 // Closed outer and inner walls with sealed rounded neck and thick glass base.
 // Transparent display glass is distinct from the elemental contents.
 const glass=[.91,.95,.97],n=32;
 const outer=[[-.615,0],[-.615,.33],[-.59,.43],[-.53,.49],[-.44,.51],[.37,.51],[.46,.48],[.55,.36],[.64,.18],[.75,.105],[.82,.08],[.85,0]];
 const inner=[[-.55,0],[-.55,.32],[-.52,.40],[-.45,.465],[.36,.465],[.44,.43],[.52,.32],[.61,.145],[.72,.065],[.78,.035],[.79,0]];
 function surface(profile,reverse){const point=(k,j)=>{const [y,r]=profile[k],t=j*Math.PI*2/n;return [r*Math.cos(t),y,r*Math.sin(t)]};
 for(let k=0;k<profile.length-1;k++)for(let j=0;j<n;j++){
 const a=point(k,j),b=point(k+1,j),c=point(k+1,j+1),d=point(k,j+1);
 const p=profile[k][1]===0?[a,b,c]:profile[k+1][1]===0?[a,b,d]:[a,b,c,d];
 face(reverse?p.reverse():p,glass,0,.08,.085,'glass');
 }}
 surface(outer,false);surface(inner,true);
 }
 function liquidSample(){
 // A closed liquid volume with a curved meniscus inside the glass cavity.
 const hg=r.symbol==='Hg',n=40,metal=hg?.98:0,rough=hg?.12:.23;
 const colour=hg?base:[.38,.072,.034];
 const profile=[[-.548,0],[-.548,.30],[-.515,.395],[-.45,.462],[-.24,.462],[hg?-.235:-.218,.454],[hg?-.214:-.232,.39],[hg?-.201:-.244,.26],[hg?-.198:-.246,0]];
 const pt=(k,j)=>{const [y,rad]=profile[k],a=j*2*Math.PI/n;return [rad*Math.cos(a),y,rad*Math.sin(a)]};
 for(let k=0;k<profile.length-1;k++)for(let j=0;j<n;j++){
 const a=pt(k,j),b=pt(k+1,j),c=pt(k+1,j+1),d=pt(k,j+1);
 face(profile[k][1]===0?[a,b,c]:profile[k+1][1]===0?[a,b,d]:[a,b,c,d],colour,metal,rough,1,hg?'mercury':'bromine');
 }
 }
 function hopper(){
 // A single connected terraced shell with a recessed central face.
 const colours=[[.62,.66,.69],[.70,.58,.35],[.49,.43,.65],[.35,.57,.64],[.61,.48,.62],[.66,.67,.70]];
 const ring=(w,y)=>[[-w/2,y,-w/2],[w/2,y,-w/2],[w/2,y,w/2],[-w/2,y,w/2]];
 const bottom=ring(1.24,-.70),top=ring(1.40,.42),rings=[bottom,top];
 for(let k=0;k<5;k++){const w=1.40-(k+1)*.24,y=.42-k*.17;rings.push(ring(w,y),ring(w,y-.17))}
 for(let k=0;k<rings.length-1;k++)for(let j=0;j<4;j++){const q=(j+1)%4;face([rings[k][j],rings[k+1][j],rings[k+1][q],rings[k][q]],colours[Math.min(5,Math.floor(k/2))],.92,.25,1,'oxide-illustration')}
 face(bottom,base,.9,.36);face(rings.at(-1).slice().reverse(),colours[5],.9,.30);
 }
 function sphere(x,y,z,r,c=base,m=.3,stretch=[1,1,1],rows=6,cols=12){const p=(i,j)=>{let a=i*Math.PI/rows,b=j*2*Math.PI/cols;return [x+r*Math.sin(a)*Math.cos(b)*stretch[0],y+r*Math.cos(a)*stretch[1],z+r*Math.sin(a)*Math.sin(b)*stretch[2]]};for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)face([p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],c,m,.32)}
 function rock(x,y,z,r,h=1,c=base,m=.6,n=7){const phase=random()*Math.PI,ring=Array.from({length:n},(_,i)=>{let a=i*2*Math.PI/n+phase,k=.76+random()*.35;return [x+r*k*Math.cos(a),y+(random()-.5)*r*.45,z+r*k*Math.sin(a)]});const top=[x+r*(random()-.5)*.4,y+r*h,z+r*(random()-.5)*.4],bottom=[x,y-r*.55,z];for(let i=0;i<n;i++){face([top,ring[i],ring[(i+1)%n]],c,m,.43);face([bottom,ring[(i+1)%n],ring[i]],c,m,.48)}}
 function beam(a,b,r,c=base,m=.7,n=6,cap=false){const d=b.map((x,i)=>x-a[i]),len=Math.hypot(...d);if(!len)return;const v=d.map(x=>x/len),ref=Math.abs(v[1])>.9?[1,0,0]:[0,1,0],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],u=cross(v,ref),ul=Math.hypot(...u);for(let j=0;j<3;j++)u[j]/=ul;const w=cross(v,u),p=(p,i)=>p.map((x,j)=>x+r*(u[j]*Math.cos(i*2*Math.PI/n)+w[j]*Math.sin(i*2*Math.PI/n)));for(let i=0;i<n;i++){face([p(a,i),p(b,i),p(b,i+1),p(a,i+1)],c,m,.28);if(cap){face([a,p(a,i),p(a,i+1)],c,m,.31);face([b,p(b,i+1),p(b,i)],c,m,.31)}}}
 function ring(x,y,z,r,t,c,m=.7,n=24){for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;beam([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],t,c,m,5)}}
 const stand=[.15,.21,.26],rim=[.44,.50,.55];
 cylinder(0,-.83,0,.96,.14,stand,.3,20);cylinder(0,-.735,0,.91,.05,rim,.6,20);
 switch(r.kind){
 case'pellets':for(let j=0;j<7;j++){const a=j*2.39996,rad=.18+random()*.04,x=.52*Math.cos(a),z=.52*Math.sin(a);sphere(x,-.70+rad,z,rad,base,.82,[1,.78,1],6,10)}sphere(0,-.47,0,.24,base,.85,[1,.8,1],8,12);break;
 case'shards':for(let j=0;j<5;j++){const a=j*2.39996;prism(.43*Math.cos(a),-.52,.43*Math.sin(a),.23+random()*.08,.28+random()*.36,base,.78,3+j%3,a)}break;
 case'rod':for(let j=0;j<3;j++){const a=.15+j*.27;beam([-.65,-.50,-.45+a],[.65,-.50+a*.30,.20+a*.22],.12,base,.93,r.surfaceFinish?28:16,!!r.surfaceFinish)}break;
 case'foil':for(let j=0;j<3;j++){const p=Array.from({length:19},(_,i)=>[-.76+i*.085,-.64+j*.13+.12*Math.sin(i*.42+j),-.37+j*.28]);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];face([[a[0],a[1],a[2]-.15],[b[0],b[1],b[2]-.15],[b[0],b[1]+.018,b[2]+.15],[a[0],a[1]+.018,a[2]+.15]],base,.94,.24)}}break;
 case'bar':ingot(-.14,-.40,0,1.26,.50,.84);ingot(.19,-.065,.05,.94,.18,.61);break;
 case'cut':ingot(-.17,-.41,0,.96,.56,.81);rock(.41,-.43,.14,.40,.8,base,.72,6);break;
 case'ribbon':for(let j=0;j<3;j++){const pts=Array.from({length:15},(_,i)=>[-.69+i*.10,-.51+j*.10+.13*Math.sin(i*.45+j),-.26+j*.25]);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];face([[a[0],a[1],a[2]-.09],[b[0],b[1],b[2]-.09],[b[0],b[1],b[2]+.09],[a[0],a[1],a[2]+.09]],base,.9,.27)}}break;
 case'coil':{const pts=Array.from({length:145},(_,i)=>[.56*Math.cos(i*.17),-.61+i*.006,.56*Math.sin(i*.17)]);for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],.045,base,.95,6);break}
 case'layer':for(let i=0;i<7;i++)cylinder((random()-.5)*.14,-.64+i*.085,(random()-.5)*.12,.72-i*.024,.065,base,.35,7+i%3);break;
 case'crystal':for(let i=0;i<5;i++){const a=i*2.4,k=.22+random()*.14;prism(.46*Math.cos(a),-.45+random()*.13,.46*Math.sin(a),k,k*(1.5+random()*.6),base,r.symbol==='S'?.08:.63,4+i%3,a)}prism(0,-.36,0,.36,.63,base,r.symbol==='S'?.05:.65,6,.35);break;
 case'hopper':hopper();break;
 case'droplet':sphere(0,-.37,0,.61,base,.94,[1,.55,.85],8,16);break;
 case'gas':case'liquid':{
 const steel=[.52,.60,.65];cylinder(0,-.67,0,.56,.075,steel,.85,24);ampoule();
 if(r.kind==='liquid'){liquidSample()}
 else if(['F','Cl'].includes(r.symbol)){cylinder(0,-.02,0,.44,.91,base,0,20,.18,false)}
 // Colourless gases deliberately contain no visible coloured particles.
 break}
 case'symbolic':{
 // Reference-isotope nucleus: one octahedral marker per proton or neutron.
 // The packing is purely symbolic, not a nuclear structure or electron orbit model.
 const count=r.mass||r.z,rad=.085;for(let i=0;i<count;i++){
 const angle=i*2.39996323,yy=1-2*(i+.5)/count,rr=.64*Math.cbrt((i+.5)/count),xz=Math.sqrt(1-yy*yy);
 const x=rr*xz*Math.cos(angle),y=-.01+rr*yy,z=rr*xz*Math.sin(angle),c=i<r.z?[.78,.36,.30]:[.53,.65,.75];
 const v=[[x,y+rad,z],[x+rad,y,z],[x,y,z+rad],[x-rad,y,z],[x,y,z-rad],[x,y-rad,z]];
 for(const f of [[0,1,2],[0,2,3],[0,3,4],[0,4,1],[5,2,1],[5,3,2],[5,4,3],[5,1,4]])face(f.map(j=>v[j]),c,.1,.55)
 }break}
 default:for(let i=0;i<4;i++){let a=i*2.4;rock(.40*Math.cos(a),-.44,.40*Math.sin(a),.31+random()*.12,.75+random()*.75,base,.7,6+i%3)}rock(0,-.32,0,.43,.9+random()*.7,base,.73,7);
 }
 // Rare-earth and actinide finishes are visual examples, not measured material constants.
 // Keep the existing pedestal and nominal colour. Vary only the specimen's roughness and
 // very small neutral reflectance variation; distinguish finished faces from fracture facets.
 if((!r.id||r.id==='default')&&r.surfaceFinish){
 const finish=r.surfaceFinish,settings={'fresh-cut':[.26,.44],'fractured':[.34,.53],'granular':[.30,.43],'machined':[.19,.31],'rolled':[.23,.33]}[finish];
 if(settings)for(const f of faces.slice(120)){
 const t=Math.floor(random()*4)/3,factor=.97+.03*Math.floor(random()*3);
 f.c=f.c.map(x=>Math.min(1,x*factor));f.metal=.95;f.rough=settings[0]+(settings[1]-settings[0])*t;
 f.material='rare-metal-'+finish;
 }
 }
 // The pedestal is the first 120 faces. Do not give elemental non-metals an artificial metal finish.
 if((!r.id||r.id==='default')&&Number.isFinite(r.metallic))for(const f of faces.slice(120)){f.metal=r.metallic;f.rough=r.roughness}
 return faces;
 }
 const lighting={neutral:{ambient:.32,key:.57,fill:.12,shine:1},soft:{ambient:.48,key:.39,fill:.17,shine:.65},contrast:{ambient:.17,key:.74,fill:.09,shine:1.35}};
 function project(faces,yaw=.62,pitch=.32,style='neutral'){
 const light=lighting[style]||lighting.neutral;
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),rot=p=>{const x=p[0]*cy-p[2]*sy,z=p[0]*sy+p[2]*cy;return [x,p[1]*cp-z*sp,z*cp+p[1]*sp]};
 const out=[];for(const f of faces){const p=f.p.map(rot),u=p[1].map((v,i)=>v-p[0][i]),v=p[2].map((v,i)=>v-p[0][i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);if(l<1e-8)continue;const N=n.map(v=>v/l),lit=light.ambient+light.key*Math.abs(N[0]*-.36+N[1]*.72+N[2]*.59)+light.fill*Math.abs(N[0]*.82+N[1]*.31-N[2]*.48),shine=light.shine*(.10+.48*f.metal)*Math.pow(Math.abs(N[1]*.35+N[2]*.94),Math.max(4,24*(1-f.rough)));out.push({p,d:p.reduce((s,v)=>s+v[2],0)/p.length,c:f.c.map(v=>Math.round(255*Math.min(1,v*lit+shine))),alpha:f.alpha,metal:f.metal,rough:f.rough})}return out.sort((a,b)=>a.d-b.d);
 }
 function paint(ctx,faces,w,h,yaw=.62,pitch=.32,zoom=1,style='neutral'){const s=Math.min(w/2.15,h/2.0)*zoom;
 // A soft projected contact-shadow approximation; Blender renders use a true shadow catcher.
 if(pitch>=0&&s>5){ctx.save();ctx.translate(w/2,h*.48+Math.cos(pitch)*.87*s);ctx.scale(1,Math.max(.13,Math.sin(pitch)*.58));const shadow=ctx.createRadialGradient(0,0,s*.32,0,0,s*1.1);shadow.addColorStop(0,'rgba(0,0,0,.45)');shadow.addColorStop(.65,'rgba(0,0,0,.21)');shadow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(0,0,s*1.1,0,Math.PI*2);ctx.fill();ctx.restore()}
 for(const f of project(faces,yaw,pitch,style)){ctx.beginPath();f.p.forEach((p,i)=>{const x=w/2+p[0]*s,y=h*.48-p[1]*s;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();const rgba=(v,a)=>'rgba('+v.map(x=>Math.max(0,Math.min(255,Math.round(x)))).join(',')+','+a+')';const xs=f.p.map(p=>w/2+p[0]*s),ys=f.p.map(p=>h*.48-p[1]*s),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);let fill=rgba(f.c,f.alpha);if(f.metal>.45&&Math.hypot(x1-x0,y1-y0)>5){const g=ctx.createLinearGradient(x0,y0,x1+.001,y1+.001),k=f.metal*.16;g.addColorStop(0,rgba(f.c.map(v=>v*(1-k)),f.alpha));g.addColorStop(.38,rgba(f.c.map(v=>v*(1+k)+12*k),f.alpha));g.addColorStop(.57,rgba(f.c.map(v=>v*(1+k*.5)),f.alpha));g.addColorStop(1,rgba(f.c.map(v=>v*(1-k)),f.alpha));fill=g}ctx.fillStyle=fill;ctx.fill();if(f.metal>.75&&Math.min(x1-x0,y1-y0)>12){ctx.save();ctx.clip();ctx.strokeStyle='rgba(245,245,245,.055)';ctx.lineWidth=.65;for(let j=0;j<6;j++){const y=y0+(j+.5)*(y1-y0)/6;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y+(x1-x0)*.07);ctx.stroke()}ctx.restore()}if(f.alpha===1){ctx.strokeStyle=rgba(f.c,1);ctx.lineWidth=.35;ctx.stroke()}}}
 // glTF 2.0 binary exporter with flat triangle normals and PBR metallic/roughness materials.
 // Portable deterministic RGB PNG, with machining grain and scratches.
 function brushPNG(roughnessMap=false){
 const w=32,h=64,raw=new Uint8Array(h*(1+w*3));let seed=4219;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<h;y++){const streak=rnd(),scratch=y===11||y===42;for(let x=0;x<w;x++){const k=y*(1+w*3)+1+x*3,grain=.93+.05*Math.sin(y*1.7)+.025*(rnd()-.5),v=Math.round(255*Math.min(1,grain-(scratch?.13:0)));if(roughnessMap){raw[k]=255;raw[k+1]=Math.round(255*Math.min(1,.76+.22*streak+(scratch?.08:0)));raw[k+2]=255}else raw[k]=raw[k+1]=raw[k+2]=v}}
 const be=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],crc=a=>{let c=0xffffffff;for(const b of a){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0};
 const chunk=(type,bytes)=>{const data=[...type].map(c=>c.charCodeAt(0)).concat(Array.from(bytes));return [...be(bytes.length),...data,...be(crc(data))]};
 let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521}const n=raw.length,z=[0x78,0x01,1,n&255,n>>>8,(~n)&255,((~n)>>>8)&255,...raw,...be((b<<16)|a)];
 return new Uint8Array([137,80,78,71,13,10,26,10,...chunk('IHDR',[...be(w),...be(h),8,2,0,0,0]),...chunk('IDAT',z),...chunk('IEND',[])]);
 }
 function textureUV(p,n){const a=n.map(Math.abs),axis=a.indexOf(Math.max(...a));return axis===1?[p[0]*1.4,p[2]*1.8]:axis===0?[p[2]*1.4,p[1]*1.8]:[p[0]*1.4,p[1]*1.8]}
 function glb(faces,record){const groups=new Map();for(const f of faces){const key=JSON.stringify([f.c,f.metal,f.rough,f.alpha,f.material||'']);if(!groups.has(key))groups.set(key,{f,positions:[],normals:[],uv:[]});const g=groups.get(key);for(let i=1;i<f.p.length-1;i++){const a=f.p[0],b=f.p[i],c=f.p[i+1],u=b.map((v,j)=>v-a[j]),v=c.map((v,j)=>v-a[j]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);if(l<1e-8)continue;g.positions.push(...a,...b,...c);const normal=n.map(v=>v/l);for(const p of [a,b,c]){g.normals.push(...normal);g.uv.push(...textureUV(p,normal))}}}
 const j={asset:{version:'2.0',generator:'ELEMENT specimen geometry'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name:record?record.name+' ('+record.symbol+')':'Illustrative specimen'}],meshes:[{primitives:[],name:record?record.name:'Illustrative specimen'}],materials:[],accessors:[],bufferViews:[],buffers:[{byteLength:0}]},chunks=[];let bytes=0;
 function accessor(values,bounds,components=3){const a=new Float32Array(values),raw=new Uint8Array(a.buffer);const view=j.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:raw.length,target:34962})-1;chunks.push(raw);bytes+=raw.length;const item={bufferView:view,componentType:5126,count:a.length/components,type:components===2?'VEC2':'VEC3'};if(bounds){item.min=[Infinity,Infinity,Infinity];item.max=[-Infinity,-Infinity,-Infinity];for(let k=0;k<a.length;k++){let i=k%3;item.min[i]=Math.min(item.min[i],a[k]);item.max[i]=Math.max(item.max[i],a[k])}}return j.accessors.push(item)-1}
 function addImage(raw){const size=(raw.length+3)&~3,padded=new Uint8Array(size);padded.set(raw);const view=j.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:raw.length})-1;chunks.push(padded);bytes+=size;return j.images.push({bufferView:view,mimeType:'image/png'})-1}
 let textured=false;
 for(const g of groups.values()){if(!g.positions.length)continue;const f=g.f,material={pbrMetallicRoughness:{baseColorFactor:[...f.c.map(srgbToLinear),f.alpha],metallicFactor:f.metal,roughnessFactor:f.rough},doubleSided:true};if(f.material)material.name=f.material;if(f.alpha<1)material.alphaMode='BLEND';const useTexture=f.metal>=.6&&f.alpha===1&&!f.material;if(useTexture){if(!textured){j.images=[];j.samplers=[{magFilter:9729,minFilter:9729,wrapS:10497,wrapT:10497}];j.textures=[{sampler:0,source:addImage(brushPNG(false))},{sampler:0,source:addImage(brushPNG(true))}];textured=true}material.pbrMetallicRoughness.baseColorTexture={index:0};material.pbrMetallicRoughness.metallicRoughnessTexture={index:1}}const m=j.materials.push(material)-1;const attributes={POSITION:accessor(g.positions,true),NORMAL:accessor(g.normals,false)};if(useTexture)attributes.TEXCOORD_0=accessor(g.uv,false,2);j.meshes[0].primitives.push({attributes,material:m,mode:4})}
 if(record)j.extras={symbol:record.symbol,atomicNumber:record.z,representation:record.certainty,description:record.description};j.buffers[0].byteLength=bytes;const json=new TextEncoder().encode(JSON.stringify(j)),n=(json.length+3)&~3,total=12+8+n+8+bytes,out=new Uint8Array(total),dv=new DataView(out.buffer);dv.setUint32(0,0x46546c67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,n,true);dv.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+n);out.set(json,20);dv.setUint32(20+n,bytes,true);dv.setUint32(24+n,0x004e4942,true);let off=28+n;for(const a of chunks){out.set(a,off);off+=a.length}return out;
 }
 root.ElementSpecimenMesh={build,project,paint,glb,brushPNG};
})(globalThis);
