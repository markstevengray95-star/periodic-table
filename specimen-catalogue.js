/* Original specimen catalogue: approximate material appearance, not photographs.
   Representative fabricated specimen shapes, not natural crystal habits.
   Source context: https://periodic-table.rsc.org/ */
(function(root){
 const special={
 H:['gas','#d3e2e7','Colourless hydrogen gas · sealed display outline'],
 He:['gas','#d3e2e7','Colourless helium gas · sealed display outline'],
 N:['gas','#d3e2e7','Colourless nitrogen gas · sealed display outline'],
 O:['gas','#d3e2e7','Colourless oxygen gas · sealed display outline'],
 F:['gas','#d8d88b','Pale yellow fluorine gas · colour exaggerated for visibility'],
 Ne:['gas','#d3e2e7','Colourless neon gas · sealed display outline'],
 Cl:['gas','#a7ba55','Yellow-green chlorine gas · colour exaggerated for visibility'],
 Ar:['gas','#d3e2e7','Colourless argon gas · sealed display outline'],
 Kr:['gas','#d3e2e7','Colourless krypton gas · sealed display outline'],
 Xe:['gas','#d3e2e7','Colourless xenon gas · sealed display outline'],
 Rn:['gas','#d3e2e7','Colourless radioactive radon gas · symbolic sealed display'],
 Li:['cut','#c7cdd0','Silvery lithium metal · fresh cut'],
 Be:['rock','#87919b','Steel-grey beryllium metal'],
 B:['crystal','#34333a','Dark crystalline boron'],
 C:['layer','#35383b','Graphite allotrope · dark layered carbon; diamond available separately'],
 Na:['cut','#d2d5d7','Soft silvery sodium · fresh cut'],
 Mg:['ribbon','#c5ced6','Silvery magnesium ribbon'],
 Al:['bar','#bdc7d0','Silvery aluminium · fabricated metal bar'],
 Si:['crystal','#667382','Grey lustrous crystalline silicon'],
 P:['rock','#a34c3b','Red phosphorus allotrope · powder-like fragments'],
 S:['crystal','#e2c545','Yellow sulfur crystals'],
 K:['cut','#cbd2d6','Soft silvery potassium · fresh cut'],
 Ca:['rock','#a8a9a1','Silvery-grey calcium metal'],
 Ti:['bar','#8c9ba5','Grey-silver titanium · fabricated bar'],
 Cr:['crystal','#bac5cb','Lustrous silvery chromium fragments'],
 Mn:['rock','#8a9098','Grey brittle manganese'],
 Fe:['rock','#7d8994','Grey metallic iron'],
 Co:['bar','#899da9','Silvery-grey cobalt'],
 Ni:['bar','#b8bab0','Silvery nickel'],
 Cu:['coil','#c57942','Reddish copper wire coil'],
 Zn:['crystal','#9caebd','Bluish-silver zinc metal'],
 Ga:['droplet','#b7c5cd','Gallium metal near room temperature · rounded solid specimen; melts near 30 °C'],
 Ge:['crystal','#78828d','Grey crystalline germanium'],
 As:['layer','#7d8589','Grey arsenic allotrope · illustrative layers'],
 Se:['crystal','#555961','Grey selenium allotrope'],
 Br:['liquid','#8f3820','Deep red-brown bromine liquid in a sealed glass illustration'],
 Rb:['cut','#d1d1c7','Soft silvery rubidium · fresh cut'],
 Sr:['rock','#b9b9ab','Silvery strontium metal'],
 Mo:['bar','#8595a1','Grey metallic molybdenum'],
 Ag:['bar','#d9e2e5','Lustrous silver metal'],
 Cd:['bar','#a9bac6','Bluish-white cadmium metal'],
 In:['cut','#bec9d2','Soft silvery indium'],
 Sn:['bar','#bfc7ce','White tin allotrope · silvery metal'],
 Sb:['crystal','#a2a8b1','Silvery brittle antimony'],
 Te:['crystal','#adb1b4','Silvery-grey tellurium'],
 I:['crystal','#534a64','Dark lustrous iodine crystals'],
 Cs:['cut','#d4c18a','Pale gold caesium metal · solid below its melting point'],
 Ba:['rock','#b9b9ae','Silvery barium metal'],
 Hf:['bar','#a1abb2','Silvery-grey hafnium'],
 Ta:['bar','#81919f','Grey-blue tantalum'],
 W:['bar','#87929b','Grey tungsten metal'],
 Os:['crystal','#849eac','Bluish-grey osmium metal'],
 Pt:['bar','#c2c9ce','Silvery platinum'],
 Au:['bar','#d7ae43','Golden metallic gold'],
 Hg:['liquid','#bfcbd2','Silvery liquid mercury · sealed display'],
 Tl:['bar','#a1a8af','Bluish-grey thallium metal'],
 Pb:['cut','#8997a6','Bluish-grey lead metal'],
 Bi:['hopper','#c4b8ae','Recessed, stepped bismuth hopper crystal; coloured surface illustrates interference from a thin oxide film, not the intrinsic metal colour'],
 Tc:['pellets','#a8b0b7','Silvery-grey technetium metal; radioactive'],
 Pm:['pellets','#b8bdc4','Radioactive lanthanide metal; approximate silvery metallic appearance, not a documented sample shape'],
 Po:['shards','#a7aeb4','Silvery-grey radioactive polonium; illustrative metallic surface'],
 Ra:['cut','#c4cbd1','Shiny silver-coloured radium metal; radioactive'],
 Ac:['cut','#c2cbd2','Silvery-white actinium metal; radioactive'],
 Pa:['shards','#b8c2c9','Silver-coloured protactinium metal; radioactive'],
 Np:['shards','#acb5bf','Radioactive neptunium metal; representative silvery-grey finish'],
 Pu:['shards','#adb6bd','Silvery plutonium metal; radioactive'],
 Am:['pellets','#c6cdd1','Shiny silvery americium metal; radioactive'],
 Cm:['shards','#b8c0c8','Silver-coloured curium metal; fresh surface, radioactive'],
 Bk:['pellets','#bec6cb','Silvery berkelium metal; extremely rare and radioactive'],
 Cf:['pellets','#b6bfc5','Radioactive californium metal; approximate metallic finish, not a documented sample shape'],
 U:['bar','#92999b','Silvery-grey uranium metal · symbolic museum specimen, radioactive'],
 Th:['bar','#b6babc','Silvery thorium metal · symbolic museum specimen, radioactive']
 };
 // Fabricated display forms chosen for visual variety, not elemental fingerprints.
 // Many pure metals genuinely look similar. RSC appearance context: elements 57–71.
 const forms={
 Sc:['pellets','#aeb9c2'],V:['shards','#a0a9b0'],Y:['cut','#b9c4cb'],Zr:['rod','#a8b1b9'],Nb:['foil','#adb6bf'],
 Ru:['pellets','#b9bfc3'],Rh:['pellets','#c3cbd0'],Pd:['foil','#c4cbcd'],Re:['rod','#a0aab4'],Ir:['pellets','#c1c7ca'],
 La:['cut','#c4cbd0'],Ce:['shards','#abb3ba'],Pr:['shards','#b8c0c8'],Nd:['crystal','#bcc4ca'],
 Sm:['pellets','#c0c6c9'],Eu:['cut','#b4bcc1'],Gd:['rod','#b5bec4'],Tb:['shards','#afb7bd'],
 Dy:['foil','#c7cdd1'],Ho:['shards','#b4bdc4'],Er:['pellets','#c0c7cd'],Tm:['rod','#b9c1c8'],Yb:['cut','#c8cdd0'],Lu:['rod','#b9c2cb']
 };
 const noBulk=new Set(['At','Fr','Md','No','Lr','Rf','Db','Sg','Bh','Hs','Mt','Ds','Rg','Cn','Nh','Fl','Mc','Lv','Ts','Og']);
 // Fresh, pure elemental materials: similarity of metallic colours is scientifically appropriate.
 const radioactiveMetals=new Set(['Tc','Pm','Po','Ra','Ac','Th','Pa','U','Np','Pu','Am','Cm','Bk','Cf']);
 const approximateMetals=new Set(['Pm','Np','Cf']);
 const nonmetalFinish={B:[.08,.46],C:[.20,.48],P:[.02,.73],S:[.02,.38],I:[.10,.30],Se:[.18,.39],Si:[.32,.30],Ge:[.32,.30],As:[.38,.38],Te:[.42,.36],Sb:[.48,.34]};
 const predicted={
 Es:['pellets','#b8c0c8','Expected silvery-white or grey metal; visible appearance is not established.','https://www.webelements.com/einsteinium/index.html'],
 Fm:['pellets','#b7bfc7','Expected silvery-grey metal; samples have been too small to establish its appearance.','https://periodic-table.rsc.org/element/100/fermium']
 };
 const lowerNotes={
 Fr:'Extremely short-lived alkali metal; no macroscopic appearance established.',
 Md:'Late actinide metal; macroscopic appearance has not been established.',
 No:'Late actinide metal; macroscopic appearance has not been established.',
 Lr:'Late actinide metal; macroscopic appearance has not been established.',
 Rf:'Group 4 superheavy element; bulk appearance is unknown.',
 Db:'Group 5 superheavy element; bulk appearance is unknown.',
 Sg:'Group 6 superheavy element; bulk appearance is unknown.',
 Bh:'Group 7 superheavy element; bulk appearance is unknown.',
 Hs:'Group 8 superheavy element; bulk appearance is unknown.',
 Mt:'Group 9 superheavy element; bulk appearance is unknown.',
 Ds:'Group 10 superheavy element; bulk appearance is unknown.',
 Rg:'Group 11 superheavy element; bulk appearance is unknown, not necessarily gold-coloured.',
 Cn:'Group 12 superheavy element; chemical measurements do not establish visible bulk appearance.',
 Nh:'Group 13 superheavy element; bulk appearance is unknown.',
 Fl:'Group 14 superheavy element; chemical measurements do not establish visible bulk appearance.',
 Mc:'Group 15 superheavy element; bulk appearance is unknown.',
 Lv:'Group 16 superheavy element; bulk appearance is unknown.',
 Ts:'Group 17 superheavy element; bulk appearance is unknown.',
 Og:'Group 18 superheavy element; bulk state and appearance are not established. Do not assume it is a gas.'
 };
 // Surface finish presets describe illustrative fabrication, not measured elemental roughness.
 const rareFinish={cut:'fresh-cut',shards:'fractured',crystal:'fractured',pellets:'granular',rod:'machined',foil:'rolled',bar:'machined'};
 const surfaceFor=(e,kind)=>((e.z>=57&&e.z<=71)||(e.z>=89&&e.z<=100))?rareFinish[kind]:undefined;
 const revised=new Set([...radioactiveMetals,...Object.keys(nonmetalFinish),...Object.keys(predicted)]);
 function record(e){
 const source='https://periodic-table.rsc.org/element/'+e.z;
 if(predicted[e.s]){
 const [kind,colour,description,evidenceSource]=predicted[e.s];
 return {z:e.z,symbol:e.s,name:e.n,kind,colour,certainty:'Predicted material',evidence:'predicted',description:description+' Hypothetical enlarged metal proxy, not an observed specimen.',source,evidenceSource,materialRevision:3,surfaceFinish:surfaceFor(e,kind)};
 }
 if(noBulk.has(e.s)){
 const category=e.z>=104?'Superheavy element; macroscopic material properties remain uncertain.':e.z>=99?'Rare radioactive actinide; ordinary bulk appearance is not represented.':'Extremely rare radioactive element; bulk appearance is not represented.';
 return {z:e.z,symbol:e.s,name:e.n,kind:'symbolic',mass:e.iso,colour:'#9aafc2',certainty:'Symbolic model',description:(lowerNotes[e.s]||category)+' Symbolic reference-isotope nucleus, not to scale.',evidence:'unknown',source,materialRevision:0};
 }
 const form=forms[e.s],v=special[e.s]||(form?[form[0],form[1],'Representative silvery metallic '+({pellets:'pellets',shards:'fragments',foil:'foil strips',rod:'rods',cut:'cut pieces',crystal:'faceted fragments'}[form[0]])+' · fabricated exhibit shape, not a unique identifying property']:null);
 if(!v)throw Error('Missing explicit specimen material for '+e.s);
 const radioactive=radioactiveMetals.has(e.s),finish=nonmetalFinish[e.s],surfaceFinish=surfaceFor(e,v[0]);
 const description=v[2]+(radioactive?' · enlarged illustrative material proxy, not an actual specimen or scale model.':e.f==='Lanthanide'?' · pure elemental metal, not a coloured salt or oxide.':'');
 return {z:e.z,symbol:e.s,name:e.n,kind:v[0],colour:v[1],certainty:radioactive?(approximateMetals.has(e.s)?'Approximate radioactive-metal illustration':'Radioactive-metal illustration'):v[0]==='gas'?'Gas illustration':'Representative material',evidence:radioactive?(approximateMetals.has(e.s)?'approximate':'documented'):'representative',description,source,materialRevision:surfaceFinish?3:['gas','liquid','hopper'].includes(v[0])?2:revised.has(e.s)?1:0,...(surfaceFinish?{surfaceFinish}:{}),...(finish?{metallic:finish[0],roughness:finish[1]}:{})};
 }
 root.ElementSpecimenCatalogue={record};
})(globalThis);
