/* Phase 4: electron configuration and rotatable hydrogenic orbital samples. */
(()=>{
 const cfg=ElementConfig, panel=document.createElement('section');panel.className='atom-advanced';
 panel.innerHTML='<h3>Atomic structure explorer</h3><div class="controls"><label>Learning level <select id="atomic-level"><option value="gcse">GCSE</option><option value="alevel">A-level / extension</option></select></label><label id="orbital-label" hidden>Orbital <select id="orbital-kind"><option value="s">1s — spherical</option><option value="px">2pₓ — dumbbell</option><option value="py">2pᵧ — dumbbell</option><option value="pz">2p_z — dumbbell</option><option value="dxy">3dₓᵧ — four lobes</option><option value="dz2">3d_z² — axial + torus</option><option value="f">4f — extension</option></select></label></div><div id="shell-counts" class="shell-counts"></div><div id="advanced-config" hidden><div id="config-line" class="config-line"></div><div id="core-line" class="notice"></div><div id="orbital-diagram" class="orbital-diagram" aria-label="Outer subshell orbital filling diagram"></div><p class="notice">Arrows show electron spin labels; boxes represent orbitals. Hund’s rule: singly occupy degenerate orbitals before pairing.</p></div><div id="orbital-explain" hidden><div class="orbital-key"><span>Positive wavefunction phase</span><span>Negative wavefunction phase</span></div><p class="notice">Dots sample a hydrogen-like orbital probability density. Colours indicate wavefunction phase, not electric charge. Each orbital is scaled separately for visibility; this is not the complete electron cloud of the selected element.</p></div><p id="config-note" class="notice"></p>';
 $('atominfo').after(panel);
 const orbitalButton=document.createElement('button');orbitalButton.dataset.mode='orbital';orbitalButton.textContent='Orbital cloud';orbitalButton.hidden=true;$('modes').insertBefore(orbitalButton,$('spin'));
 let kind='s',points=[];
 const definitions={s:[0,(x,y,z)=>1],px:[1,(x)=>x],py:[1,(x,y)=>y],pz:[1,(x,y,z)=>z],dxy:[2,(x,y)=>2*x*y],dz2:[2,(x,y,z)=>(3*z*z-1)/2],f:[3,(x,y,z)=>z*(5*z*z-3)/2]};
 function generate(){
   let [l,angular]=definitions[kind],raw=[],seed=1701;
   const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296};
   while(raw.length<1800){const z=2*rand()-1,a=rand()*Math.PI*2,r=Math.sqrt(1-z*z),x=r*Math.cos(a),y=r*Math.sin(a),amp=angular(x,y,z);
     if(rand()>amp*amp)continue;
     let rho=0;for(let i=0;i<2*l+3;i++)rho-=Math.log(rand())/2;
     raw.push({p:[x*rho,y*rho,z*rho],radius:rho,positive:amp>=0});
   }
   const max=raw.map(p=>p.radius).sort((a,b)=>a-b)[Math.floor(raw.length*.97)];
   points=raw.map(o=>({...o,p:o.p.map(v=>v/max*.88)}));
 }
 generate();
 const baseDraw=draw;draw=function(){
   if(mode!=='orbital'){baseDraw();return}
   if(!W||!H)return;ctx.clearRect(0,0,W,H);
   const ps=points.map(o=>({xy:project(o.p),positive:o.positive})).sort((a,b)=>a.xy[2]-b.xy[2]);
   for(const {xy,positive} of ps){ctx.fillStyle=positive?'rgba(109,226,215,.42)':'rgba(182,160,255,.42)';ctx.beginPath();ctx.arc(xy[0],xy[1],Math.max(1,Math.min(2.2,xy[3]*.012)),0,Math.PI*2);ctx.fill()}
   ball([0,0,0],.032,'#e17675');
 };
 const oldUpdate=updateAtom;
 function format(o){return o.map(s=>s.name+'<sup>'+s.count+'</sup>').join(' ')}
 function refresh(){
   const advanced=$('atomic-level').value==='alevel',isOrbital=mode==='orbital',e=selected,neutral=electrons===e.z;
   orbitalButton.hidden=!advanced;$('orbital-label').hidden=!isOrbital;$('orbital-explain').hidden=!isOrbital;$('advanced-config').hidden=!advanced;
   panel.hidden=mode==='sample';
   const arr=cfg.shellCounts(e.z);
   $('shell-counts').replaceChildren(...arr.map((n,i)=>{const b=document.createElement('span');b.className='shell-count';b.textContent='Shell '+(i+1)+': '+n+' e⁻';return b}));
   $('config-line').innerHTML='Neutral configuration: '+format(cfg.neutral(e.z));
   const abbreviated=cfg.core(e.z);$('core-line').innerHTML=abbreviated.symbol?'Noble gas notation: ['+abbreviated.symbol+'] '+format(abbreviated.orbitals):'Full configuration shown.';
   $('orbital-diagram').replaceChildren(...abbreviated.orbitals.map(o=>{const row=document.createElement('div');row.className='orbital-row';const label=document.createElement('small');label.textContent=o.name;const group=document.createElement('div');group.className='orbital-boxes';for(const [up,down] of cfg.boxes(o)){const b=document.createElement('span');b.className='orbital-box';b.textContent=(up?'↑':'')+(down?'↓':'');b.setAttribute('aria-label',up?(down?'Two electrons':'One electron'):'Empty orbital');group.append(b)}row.append(label,group);return row}));
   $('config-note').textContent=(neutral?'Shell totals refer to the neutral atom. ':'Shell totals and orbital boxes refer to the neutral atom, not this edited ion. ')+(e.z>=104?'Superheavy configurations are theoretical/model-dependent. ':'')+(e.z>20?'The original atom animation remains a schematic cloud beyond calcium; use the configuration diagram for shell populations.':'GCSE shell diagrams are simplified models, not electron paths.');
   if(isOrbital)$('visualtag').textContent=$('orbital-kind').selectedOptions[0].textContent+' · probability-density sample';
 }
 updateAtom=function(){oldUpdate();refresh()};
 $('atomic-level').onchange=()=>{if($('atomic-level').value==='gcse'&&mode==='orbital')$('modes').querySelector('[data-mode="atom"]').click();else refresh()};
 $('orbital-kind').onchange=()=>{kind=$('orbital-kind').value;generate();updateAtom()};
 refresh();
})();
