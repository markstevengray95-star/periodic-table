/* Phase 13: original practice questions and deterministic task generation. */
(function(root){
 const topics=['Atomic structure','Electron arrangements','Periodic trends','Bonding & materials','Reactions','History'];
 const staticQuestions=[
 ['Periodic trends','GCSE','Explain why potassium is more reactive than lithium.',['Its outer electron is farther from the nucleus and more shielded.','It has fewer protons.','Its outer shell is full.'],0,'Potassium has more occupied shells. Greater distance and shielding weaken the attraction to its outer electron.','families'],
 ['Periodic trends','GCSE','Why are noble gases usually unreactive?',['They have no electrons.','Their outer occupied electron shell is full.','They have no protons.'],1,'The familiar noble gases have filled outer shells, so gaining, losing or sharing electrons is generally unfavourable.','families'],
 ['Periodic trends','GCSE','Which halogen displaces bromide ions from a solution?',['Iodine','Bromine','Chlorine'],2,'Chlorine is more reactive than bromine, and oxidises bromide ions.','reactions'],
 ['Periodic trends','A-level','Why is the first ionisation energy of aluminium lower than magnesium?',['Al loses a 3p electron, which is higher in energy than Mg’s 3s electron.','Al has fewer protons.','Al has an additional occupied principal shell.'],0,'The electron removed from Al is in the higher-energy 3p subshell.','compare'],
 ['Periodic trends','A-level','Why is the first ionisation energy of sulfur lower than phosphorus?',['Sulfur has fewer protons.','Repulsion between paired 3p electrons makes removal easier.','Sulfur has an extra occupied shell.'],1,'Sulfur has a paired 3p electron; phosphorus has three singly occupied 3p orbitals.','compare'],
 ['Bonding & materials','GCSE','Why does molten sodium chloride conduct electricity?',['Electrons move through the ionic lattice.','Its ions are mobile.','Its neutrons are mobile.'],1,'Ions can move and carry charge when the ionic compound is molten.','bonding'],
 ['Bonding & materials','GCSE','Why does graphite conduct electricity?',['Its carbon nuclei move.','It contains sodium ions.','It has delocalised electrons within its layers.'],2,'Each carbon forms three covalent bonds; delocalised electrons can move along the layers.','crystals'],
 ['Bonding & materials','GCSE','Why are metals typically malleable?',['Layers of metal ions can slide while metallic bonding persists.','They are made of separate molecules.','They have no attraction between particles.'],0,'Non-directional attraction between positive ion cores and delocalised electrons can persist as layers slip.','bonding'],
 ['Bonding & materials','A-level','What is the shape of NH₃?',['Trigonal planar','Trigonal pyramidal','Tetrahedral molecular shape'],1,'Three bonding pairs and one lone pair surround nitrogen; the molecular shape is trigonal pyramidal.','bonding'],
 ['Bonding & materials','A-level','Why is the H–O–H angle in water smaller than the H–C–H angle in methane?',['Oxygen has no lone pairs.','Water has four bonding pairs.','Lone pairs repel bonding pairs more strongly.'],2,'Water has two lone pairs, which compress the bond angle to about 104.5°.','bonding'],
 ['Reactions','GCSE','What gas is formed when magnesium reacts with dilute hydrochloric acid?',['Hydrogen','Oxygen','Carbon dioxide'],0,'Reactive metals displace hydrogen from dilute acids.','reactions'],
 ['Reactions','GCSE','What conditions are required for ordinary rusting of iron?',['Water only','Oxygen and water','Oxygen only'],1,'Rusting is an electrochemical process requiring water and oxygen.','reactions'],
 ['Reactions','A-level','In Fe + Cu²⁺ → Fe²⁺ + Cu, which species is oxidised?',['Cu²⁺','Cu','Fe'],2,'Iron loses two electrons; loss of electrons is oxidation.','reactions'],
 ['History','GCSE','Why did Mendeleev leave gaps in his periodic table?',['To predict undiscovered elements.','To group all metals in one row.','To order elements alphabetically.'],0,'Mendeleev used recurring chemical properties to predict elements that were not yet known.','history'],
 ['History','GCSE','What determines the modern order of elements?',['Relative atomic mass','Atomic number','Density'],1,'Atomic number is the number of protons and determines element identity.','history']
 ];
 function normalize(s){return String(s).trim().toLowerCase().replace(/[−–]/g,'-').replace(/\s+/g,' ')}
 function generate(DATA,config,reactions){
  const qs=[],add=q=>qs.push(q);
  for(const e of DATA.slice(0,20)){
   add({id:'z'+e.z,topic:topics[0],level:'GCSE',type:'number',prompt:'How many protons are in a '+e.n.toLowerCase()+' atom?',correct:e.z,feedback:'Atomic number = proton number. '+e.n+' has atomic number '+e.z+'.',link:'explore',z:e.z});
   const mass=e.iso; if(Number.isInteger(mass)&&mass>=e.z)add({id:'n'+e.z,topic:topics[0],level:'GCSE',type:'number',prompt:'An atom of '+e.n+' has mass number '+mass+' and atomic number '+e.z+'. How many neutrons does it have?',correct:mass-e.z,feedback:'Neutrons = mass number − atomic number = '+mass+' − '+e.z+' = '+(mass-e.z)+'.',link:'explore',z:e.z});
   const shells=config.shellCounts(e.z);
   add({id:'shell'+e.z,topic:topics[1],level:'GCSE',type:'shell',prompt:'Build the neutral electron arrangement for '+e.n+' (atomic number '+e.z+').',correct:shells,feedback:'The neutral atom has '+e.z+' electrons. Its occupied shell populations are '+shells.join(', ')+'.',link:'explore',z:e.z});
   add({id:'id'+e.z,topic:topics[0],level:'GCSE',type:'text',prompt:'Identify the element with atomic number '+e.z+'. Enter its name or symbol.',correct:[e.n,e.s],feedback:e.n+' ('+e.s+') has '+e.z+' protons.',link:'explore',z:e.z});
  }
  for(const z of [6,7,8,9,10,11,12,13,15,16,17,18,19,20,21,24,26,29,30]){
   const e=DATA[z-1],cfg=config.neutral(z);const orbitalNames=['1s','2s','2p','3s','3p','4s','3d'];const values=orbitalNames.map(n=>cfg.find(o=>o.name===n)?.count||0);
   add({id:'orb'+z,topic:topics[1],level:'A-level',type:'orbital',prompt:'Complete the ground-state configuration of neutral '+e.n+' (Z = '+z+').',correct:values,orbitalNames,feedback:'Ground-state configuration: '+cfg.map(o=>o.name+'^'+o.count).join(' ')+'.'+([24,29].includes(z)?' Chromium and copper are exceptions to the simple filling pattern.':''),link:'explore',z});
  }
  for(const [i,q] of staticQuestions.entries()){const [topic,level,prompt,options,correct,feedback,link]=q;add({id:'fixed'+i,topic,level,type:'choice',prompt,options,correct,feedback,link})}
  let idx=0;for(const r of reactions.reactions)for(const v of r.variants){if(!v.rate)continue;const terms=[...v.reactants,...v.products],correct=terms.map(t=>t[0]);if(!correct.some(n=>n>1)||v.equation.includes('illustrative hydrate'))continue;add({id:'eq'+idx++,topic:topics[4],level:'GCSE',type:'balance',prompt:'Balance this equation using the smallest whole-number coefficients.',reactants:v.reactants.map(t=>t[1]),products:v.products.map(t=>t[1]),correct,feedback:'Balanced equation: '+v.equation+'. The number of atoms of each element is conserved.',link:'reactions'})}
  return qs;
 }
 function check(q,answer){if(q.type==='text')return q.correct.some(x=>normalize(x)===normalize(answer));if(q.type==='choice')return answer===q.correct;if(q.type==='number')return String(answer).trim()!==''&&Number(answer)===q.correct;if(!Array.isArray(answer)||answer.length!==q.correct.length)return false;return answer.every((v,i)=>String(v).trim()!==''&&Number(v)===q.correct[i])}
 function pick(pool,stats,seen,adaptive,random=Math.random){const available=pool.filter(q=>!seen.has(q.id));if(!available.length)return null;if(!adaptive)return available[Math.floor(random()*available.length)];const weight=q=>{const t=stats[q.topic]||{attempts:0,correct:0};return 1+3*(t.attempts?1-t.correct/t.attempts:.6)};let n=random()*available.reduce((a,q)=>a+weight(q),0);for(const q of available){n-=weight(q);if(n<0)return q}return available.at(-1)}
 root.ElementLearning={topics,generate,check,pick};
})(globalThis);
