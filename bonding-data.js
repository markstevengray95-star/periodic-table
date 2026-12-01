/* Phase 8: curated bonding models. Coordinates are schematic, not experimental geometry. */
(function(root){
 const atoms={H:{v:1,c:'#dce8f0'},C:{v:4,c:'#475a69'},N:{v:5,c:'#5f8fe2'},O:{v:6,c:'#dd6a70'},F:{v:7,c:'#92ca75'},Cl:{v:7,c:'#8dbc59'},Na:{v:1,c:'#b09bd9'},Mg:{v:2,c:'#b6c6d2'},Ca:{v:2,c:'#b1bcca'},Al:{v:3,c:'#b1bcca'},Cu:{v:1,c:'#cb8a58'}};
 const molecules=[
 {name:'Hydrogen',formula:'H₂',a:[['H',-0.62,0,0],['H',0.62,0,0]],b:[[0,1,1]],shape:'Linear',angle:'Not applicable to two atoms',note:'Each hydrogen shares one electron to achieve a filled first shell.'},
 {name:'Chlorine',formula:'Cl₂',a:[['Cl',-.72,0,0],['Cl',.72,0,0]],b:[[0,1,1]],shape:'Linear',angle:'Not applicable to two atoms',note:'Each chlorine contributes one electron to a shared pair and has three lone pairs.'},
 {name:'Oxygen',formula:'O₂',a:[['O',-.63,0,0],['O',.63,0,0]],b:[[0,1,2]],shape:'Linear',angle:'Not applicable to two atoms',note:'Two shared pairs form a double bond in the introductory Lewis model.'},
 {name:'Nitrogen',formula:'N₂',a:[['N',-.58,0,0],['N',.58,0,0]],b:[[0,1,3]],shape:'Linear',angle:'Not applicable to two atoms',note:'Three shared pairs form a triple bond.'},
 {name:'Hydrogen chloride',formula:'HCl',a:[['H',-.65,0,0],['Cl',.65,0,0]],b:[[0,1,1]],shape:'Linear',angle:'Not applicable to two atoms',note:'The shared pair is attracted more strongly towards chlorine; the bond is polar.'},
 {name:'Water',formula:'H₂O',a:[['O',0,0,0],['H',-.79,-.61,0],['H',.79,-.61,0]],b:[[0,1,1],[0,2,1]],shape:'Bent',angle:'104.5°',note:'Two bonding pairs and two lone pairs surround oxygen. Lone pair repulsion reduces the bond angle.'},
 {name:'Ammonia',formula:'NH₃',a:[['N',0,.32,0],['H',.93,-.24,0],['H',-.465,-.24,.805],['H',-.465,-.24,-.805]],b:[[0,1,1],[0,2,1],[0,3,1]],shape:'Trigonal pyramidal',angle:'107°',note:'Three bonding pairs and one lone pair surround nitrogen.'},
 {name:'Methane',formula:'CH₄',a:[['C',0,0,0],['H',.65,.65,.65],['H',-.65,-.65,.65],['H',-.65,.65,-.65],['H',.65,-.65,-.65]],b:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],shape:'Tetrahedral',angle:'109.5°',note:'Four bonding pairs arrange as far apart as possible.'},
 {name:'Carbon dioxide',formula:'CO₂',a:[['C',0,0,0],['O',-1,0,0],['O',1,0,0]],b:[[0,1,2],[0,2,2]],shape:'Linear',angle:'180°',note:'Two double bonds give two regions of electron density around carbon.'},
 {name:'Hydrogen fluoride',formula:'HF',a:[['H',-.58,0,0],['F',.58,0,0]],b:[[0,1,1]],shape:'Linear',angle:'Not applicable to two atoms',note:'A strongly polar covalent bond forms between hydrogen and fluorine.'}
 ];
 const ionic=[
 {name:'Sodium chloride',formula:'NaCl',metal:'Na',nonmetal:'Cl',donors:1,acceptors:1,transfer:1,note:'One electron transfers from sodium to chlorine. Oppositely charged Na⁺ and Cl⁻ ions attract in a giant lattice.'},
 {name:'Magnesium oxide',formula:'MgO',metal:'Mg',nonmetal:'O',donors:1,acceptors:1,transfer:2,note:'Magnesium loses two electrons and oxygen gains two, forming Mg²⁺ and O²⁻.'},
 {name:'Magnesium chloride',formula:'MgCl₂',metal:'Mg',nonmetal:'Cl',donors:1,acceptors:2,transfer:2,note:'One magnesium transfers one electron to each of two chlorine atoms.'},
 {name:'Sodium oxide',formula:'Na₂O',metal:'Na',nonmetal:'O',donors:2,acceptors:1,transfer:2,note:'Two sodium atoms each transfer one electron to oxygen.'},
 {name:'Calcium fluoride',formula:'CaF₂',metal:'Ca',nonmetal:'F',donors:1,acceptors:2,transfer:2,note:'Calcium loses two electrons; each fluorine gains one.'}
 ];
 function validate(){
  for(const m of molecules){const sums=m.a.map(()=>0);for(const [i,j,n] of m.b){if(!m.a[i]||!m.a[j]||i===j||n<1||n>3)throw Error('Invalid bond '+m.name);sums[i]+=n;sums[j]+=n}m.a.forEach(([s],i)=>{if(atoms[s].v+sums[i] !== (s==='H'?2:8))throw Error('Invalid introductory octet '+m.name)})}
  for(const i of ionic){if(i.donors*atoms[i.metal].v!==i.transfer||i.acceptors*(8-atoms[i.nonmetal].v)!==i.transfer)throw Error('Charge mismatch '+i.name)}
  return {molecules:molecules.length,ionic:ionic.length};
 }
 root.ElementBonding={atoms,molecules,ionic,validate};
})(globalThis);
