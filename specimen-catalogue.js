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
 Br:['liquid','#8f3820','Red-brown bromine liquid · sealed display'],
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
 Bi:['hopper','#c4b8ae','Bismuth metal · stepped crystal; coloured oxide surface is illustrative'],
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
 const noBulk=new Set(['Tc','Pm','Po','At','Fr','Ra','Ac','Pa','Np','Pu','Am','Cm','Bk','Cf','Es','Fm','Md','No','Lr','Rf','Db','Sg','Bh','Hs','Mt','Ds','Rg','Cn','Nh','Fl','Mc','Lv','Ts','Og']);
 function record(e){
 if(noBulk.has(e.s))return {z:e.z,symbol:e.s,name:e.n,kind:'symbolic',mass:e.iso,colour:'#9aafc2',certainty:'Symbolic model',description:'Symbolic reference-isotope nucleus, not to scale. No bulk specimen appearance is claimed for this radioactive element.'};
 const form=forms[e.s];
 const v=special[e.s]||(form?[form[0],form[1],'Representative silvery metallic '+({pellets:'pellets',shards:'fragments',foil:'foil strips',rod:'rods',cut:'cut pieces',crystal:'faceted fragments'}[form[0]])+' · fabricated exhibit shape, not a unique identifying property']:null)||['rock',e.f==='Lanthanide'?'#a9b3bd':'#9da9b4','Representative silvery-grey metallic specimen; fabricated shape'];
 return {z:e.z,symbol:e.s,name:e.n,kind:v[0],colour:v[1],certainty:v[0]==='gas'?'Gas illustration':'Representative material',description:v[2]};
 }
 root.ElementSpecimenCatalogue={record};
})(globalThis);
