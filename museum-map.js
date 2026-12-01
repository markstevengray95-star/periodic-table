/* Phase 22: spatial museum plan and movement; independent of WebGL. */
(function(root){
 const zones=[
  {name:'Hall of Elements',color:[.29,.68,.68],intro:'Explore real specimens and atomic structure.'},
  {name:'Patterns & Reactions',color:[.84,.58,.25],intro:'Investigate periodic behaviour and chemical change.'},
  {name:'Materials & Structures',color:[.53,.53,.83],intro:'Discover how bonding and structure determine properties.'},
  {name:'Discovery & Learning',color:[.33,.69,.46],intro:'Connect discoveries, applications and classroom learning.'}
 ];
 const entries=[
 ['carbon','Carbon collection',6,'explore','sample','Compare diamond and graphite, two allotropes of carbon.','crystal'],
 ['metals','Metal specimen gallery',29,'explore','sample','Inspect the copper specimen and relate metallic structure to electrical conductivity.','metal'],
 ['atom','Inside an atom',11,'explore','atom','Explore protons, neutrons, electron shells and ion formation.','atom'],
 ['families','Periodic families',null,'families',null,'Compare the properties and reactivity of related elements.','tiles'],
 ['reaction','Reaction laboratory',null,'reactions',null,'Investigate selected chemical changes in a virtual laboratory.','vessel'],
 ['compare','Periodic trends',null,'compare',null,'Use data to compare elements and investigate trends.','chart'],
 ['bonding','Chemical bonds',null,'bonding',null,'Explore ionic, covalent and metallic bonding.','atom'],
 ['crystal','Crystal structures',null,'crystals',null,'Rotate model lattices and connect structure with properties.','crystal'],
 ['noble','Noble gas collection',10,'explore','sample','Inspect an illustrative neon discharge tube; emission colour is not a calibrated spectrum.','vessel'],
 ['history','History of discovery',null,'history',null,'Trace the development of periodic classification.','tiles'],
 ['applications','Chemistry in the world',null,'applications',null,'Explore materials in everyday and scientific technologies.','metal'],
 ['learning','Learning station',null,'learning',null,'Practise chemistry questions and review your understanding.','chart']
 ];
 const stations=entries.map(([id,title,z,page,mode,description,shape],i)=>({id,title,z,page,mode,description,shape,zone:Math.floor(i/3),x:i%2===0?-3.8:3.8,depth:4+Math.floor(i/3)*12+(i%3)*3.5}));
 const bounds={left:-5.6,right:5.6,near:.6,far:47.4};
 const initial=()=>({x:0,z:1.6,yaw:0,pitch:0});
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function canMove(x,z){return x>=bounds.left&&x<=bounds.right&&z>=bounds.near&&z<=bounds.far&&![12,24,36].some(d=>Math.abs(z-d)<.45&&Math.abs(x)>3.25)&&!stations.some(s=>Math.abs(x-s.x)<1.35&&Math.abs(z-s.depth)<1.25)}
 function move(cam,forward,side){const dx=Math.sin(cam.yaw)*forward+Math.cos(cam.yaw)*side,dz=Math.cos(cam.yaw)*forward-Math.sin(cam.yaw)*side;let x=cam.x,z=cam.z;if(canMove(x+dx,z))x+=dx;if(canMove(x,z+dz))z+=dz;return {...cam,x,z}}
 function visit(id){const s=stations.find(v=>v.id===id);if(!s)return initial();return {x:s.x>0?1.75:-1.75,z:s.depth,yaw:s.x>0?Math.PI/2:-Math.PI/2,pitch:0}}
 function nearest(cam,range=3.2){return stations.map(s=>({s,d:Math.hypot(s.x-cam.x,s.depth-cam.z)})).filter(o=>o.d<=range).sort((a,b)=>a.d-b.d)[0]?.s||null}
 function zoneAt(cam){return clamp(Math.floor(cam.z/12),0,3)}
 root.ElementMuseum={zones,stations,bounds,initial,move,visit,nearest,zoneAt,canMove,clamp};
})(globalThis);
