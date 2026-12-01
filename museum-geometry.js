/* Phase 27: original museum geometry, vertex normals and material identifiers.
   All specimens in the walkthrough remain schematic; detailed GLBs are separate. */
(function(root){
 function build(M){
 const a=[];let material=0;
 const palette={wall:[.51,.53,.53],stone:[.59,.61,.60],trim:[.13,.17,.19],wood:[.35,.23,.15],floor:[.31,.35,.37],brass:[.68,.49,.24],white:[.93,.90,.80]};
 const shade=(c,f)=>c.map(v=>Math.min(1,v*f));
 function tri(p,q,r,c,m=material){const u=q.map((v,i)=>v-p[i]),v=r.map((v,i)=>v-p[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n);if(len<1e-8)return;for(const x of [p,q,r])a.push(...x,...c,...n.map(v=>v/len),m)}
 function quad(p,q,r,s,c,m){tri(p,q,r,c,m);tri(p,r,s,c,m)}
 function box(x,y,z,w,h,l,c,m=0){const A=x-w/2,B=x+w/2,C=y-h/2,D=y+h/2,E=z-l/2,F=z+l/2,v=[[A,C,E],[B,C,E],[B,D,E],[A,D,E],[A,C,F],[B,C,F],[B,D,F],[A,D,F]];for(const idx of [[3,2,1,0],[5,6,7,4],[4,7,3,0],[1,2,6,5],[7,6,2,3],[0,1,5,4]])quad(...idx.map(i=>v[i]),c,m)}
 function cylinder(x,y,z,r,h,c,m=0,n=24){for(let i=0;i<n;i++){let t=i*2*Math.PI/n,s=(i+1)*2*Math.PI/n;const p=(t,Y)=>[x+r*Math.cos(t),Y,z+r*Math.sin(t)],lo=y-h/2,hi=y+h/2;quad(p(t,lo),p(t,hi),p(s,hi),p(s,lo),c,m);tri([x,hi,z],p(s,hi),p(t,hi),c,m);tri([x,lo,z],p(t,lo),p(s,lo),c,m)}}
 function sphere(x,y,z,r,c,m=0,rows=10,cols=20){const p=(i,j)=>{let t=i*Math.PI/rows,s=j*2*Math.PI/cols;return [x+r*Math.sin(t)*Math.cos(s),y+r*Math.cos(t),z+r*Math.sin(t)*Math.sin(s)]};for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),c,m)}
 function gem(x,y,z,r,c){const pt=(i,rad,Y)=>[x+r*rad*Math.cos(i*Math.PI/4),y+r*Y,z+r*rad*Math.sin(i*Math.PI/4)];for(let i=0;i<8;i++){let j=(i+1)%8;tri([x,y+r*.58,z],pt(j,.52,.58),pt(i,.52,.58),shade(c,1.05),2);quad(pt(i,.52,.58),pt(j,.52,.58),pt(j,1,0),pt(i,1,0),shade(c,.87+(i%4)*.10),2);tri(pt(i,1,0),pt(j,1,0),[x,y-r*.85,z],shade(c,.7+(i%3)*.12),2)}}
 function beam(p,q,r,c,m=0){const d=q.map((v,i)=>v-p[i]),l=Math.hypot(...d);if(l<1e-8)return;const n=d.map(v=>v/l),ref=Math.abs(n[1])>.9?[1,0,0]:[0,1,0],cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],u=cross(n,ref),ul=Math.hypot(...u);for(let i=0;i<3;i++)u[i]/=ul;const v=cross(n,u),at=(p,t)=>p.map((x,i)=>x+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));for(let i=0;i<8;i++){let t=i*Math.PI/4,s=(i+1)*Math.PI/4;quad(at(p,t),at(q,t),at(q,s),at(p,s),c,m)}}
 // Architectural envelope, inset wall bays, stone tile seams and central brass inlays.
 box(0,-.12,24,12,.24,48,palette.floor,1);box(0,4.62,24,12,.24,48,palette.trim);
 box(-6,2.25,24,.2,4.5,48,palette.wall,1);box(6,2.25,24,.2,4.5,48,palette.wall,1);
 box(0,2.25,0,12,4.5,.18,palette.stone,1);box(0,2.25,48,12,4.5,.18,palette.stone,1);
 for(let z=1;z<48;z+=2)for(let x=-5;x<=5;x+=2)box(x,.009,z,1.975,.018,1.975,shade(palette.floor,1+Math.sin(x*3+z*2)*.045),1);
 for(const side of [-1,1]){box(side*1.28,.026,24,.035,.012,47.5,palette.brass,2);box(side*5.83,.18,24,.15,.33,47.5,palette.trim);box(side*5.81,3.68,24,.14,.18,47.5,palette.wood,1);}
 for(let i=0;i<4;i++){
 const z=i*12,c=M.zones[i].color;
 for(const side of [-1,1]){
 box(side*5.85,2.28,z+6,.14,2.76,11.68,shade(c,.44),1);
 for(let j=0;j<3;j++){let zz=z+2+j*4;box(side*5.73,2.18,zz,.15,2.58,3.72,palette.stone,1);box(side*5.62,3.44,zz,.10,.07,3.6,c,3);}
 box(side*5.75,4.22,z+6,.10,.07,11.5,palette.white,3);
 }
 // Ceiling coffers and luminous linear fixtures; all above walking clearance.
 for(let j=0;j<4;j++){const zz=z+1.5+j*3;box(0,4.40,zz,11.6,.18,.22,palette.wood,1);box(0,4.29,zz,4.6,.10,.34,palette.trim);box(0,4.22,zz,4.34,.045,.23,palette.white,3);}
 box(0,.031,z+.8,2.5,.015,.08,c,3);
 if(i>0){for(const side of [-1,1]){box(side*4.75,2.2,z,2.35,4.4,.35,palette.trim);box(side*3.64,1.77,z,.25,3.54,.46,palette.wood,1);box(side*3.64,.17,z,.34,.34,.54,palette.brass,2);}
 box(0,4.07,z,7.1,.78,.35,palette.trim);box(0,3.65,z,7.1,.12,.42,c,3);box(0,3.91,z-.22,3.0,.32,.06,shade(c,.5));}
 }
 for(const s of M.stations){const c=M.zones[s.zone].color,x=s.x,z=s.depth,side=Math.sign(x);
 // Layered plinth, illuminated recessed sign panel, and museum display frame.
 box(x,.055,z,2.12,.11,1.86,palette.trim);box(x,.49,z,1.93,.78,1.65,palette.wood,1);
 box(x,.76,z,1.98,.055,1.69,c,3);box(x,.92,z,2.12,.14,1.90,palette.stone,1);
 box(x-side*1.0,.49,z,.055,.43,1.32,palette.trim);
 box(side*5.49,1.98,Math.min(z,46.65),.17,1.56,2.62,palette.trim);
 box(side*5.37,1.98,Math.min(z,46.65),.05,1.36,2.42,shade(c,.31));
 box(side*5.32,2.62,Math.min(z,46.65),.04,.075,2.30,c,3);
 for(let j=0;j<4;j++)box(side*5.32,2.27-j*.16,Math.min(z,46.65),.045,.025,1.55-j*.18,shade(palette.white,.62));
 // Open metal display frames, no simulated physical glass or refraction.
 if(['crystal','metal','vessel'].includes(s.shape)){
 for(const dx of [-.94,.94])for(const dz of [-.81,.81])box(x+dx,1.59,z+dz,.038,1.22,.038,palette.brass,2);
 for(const dz of [-.81,.81])box(x,2.19,z+dz,1.91,.045,.045,palette.brass,2);
 for(const dx of [-.94,.94])box(x+dx,2.19,z,.045,.045,1.65,palette.brass,2);
 }
 if(s.shape==='crystal'){
 cylinder(x-.36,1.04,z,.42,.10,palette.trim);gem(x-.36,1.48,z,.48,[.65,.83,.94]);for(let j=0;j<6;j++)box(x+.40+(j%2)*.04,1.05+j*.055,z+.13,.58-j*.025,.045,.48,[.20,.24,.27],1);
 }else if(s.shape==='metal'){
 box(x-.14,1.16,z,.92,.31,.66,[.78,.42,.19],2);box(x+.13,1.40,z+.10,.65,.18,.48,[.87,.59,.34],2);cylinder(x+.63,1.13,z-.30,.16,.27,[.67,.70,.72],2);
 }else if(s.shape==='vessel'){
 cylinder(x,1.10,z,.42,.19,palette.trim);cylinder(x,1.56,z,.29,.78,[.30,.58,.64],2);cylinder(x,1.59,z,.075,.72,c,3);cylinder(x,1.96,z,.32,.085,palette.brass,2);cylinder(x,1.17,z,.32,.085,palette.brass,2);
 if(s.id==='reaction')for(const dz of [-.54,.54]){cylinder(x,1.19,z+dz,.16,.39,[.48,.65,.70],2);cylinder(x,1.42,z+dz,.09,.09,palette.white);}
 }else if(s.shape==='atom'){
 sphere(x,1.49,z,.23,[.80,.29,.27]);sphere(x+.18,1.61,z+.10,.16,[.48,.58,.69]);for(let k=0;k<2;k++)for(let j=0;j<32;j++){const pt=t=>[x+.70*Math.cos(t),1.49+(k?.42:0)*Math.sin(t),z+.70*Math.sin(t)*(k?.65:1)];beam(pt(j*Math.PI/16),pt((j+1)*Math.PI/16),.012,c,3)}
 for(let j=0;j<4;j++){let t=j*Math.PI/2;sphere(x+.70*Math.cos(t),1.49,z+.70*Math.sin(t),.075,c,3);}
 }else if(s.shape==='chart'){
 box(x,1.03,z,1.6,.075,1.15,palette.trim);for(let j=0;j<5;j++){let h=.17+j*.17;box(x-.65+j*.32,1.09+h/2,z,.23,h,.44,shade(c,.85+j*.05),2);}
 }else{for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(x-.49+i*.49,1.15+j*.31,z,.41,.26,.20,shade(c,.72+.11*i+.07*j),2);}
 }
 return {vertices:new Float32Array(a),stride:10,triangles:a.length/30};
 }
 root.ElementMuseumGeometry={build};
})(globalThis);
