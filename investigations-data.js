/* Phase 30 — idealised virtual investigations, not measured experimental results or laboratory instructions. */
(function(root){
 const tests=[
 {id:'cl',ion:'Chloride',formula:'Cl⁻',reagent:'Acidified silver nitrate',result:'White precipitate',colour:'#edf0e7',equation:'Ag⁺(aq) + Cl⁻(aq) → AgCl(s)',explain:'Silver chloride is sparingly soluble.'},
 {id:'br',ion:'Bromide',formula:'Br⁻',reagent:'Acidified silver nitrate',result:'Cream precipitate',colour:'#e6d6ad',equation:'Ag⁺(aq) + Br⁻(aq) → AgBr(s)',explain:'Silver bromide is sparingly soluble.'},
 {id:'i',ion:'Iodide',formula:'I⁻',reagent:'Acidified silver nitrate',result:'Yellow precipitate',colour:'#d9c65b',equation:'Ag⁺(aq) + I⁻(aq) → AgI(s)',explain:'Silver iodide is sparingly soluble.'},
 {id:'so4',ion:'Sulfate',formula:'SO₄²⁻',reagent:'Acidified barium chloride',result:'White precipitate',colour:'#edf0e7',equation:'Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)',explain:'Barium sulfate is sparingly soluble.'}
 ];
 const electrolytes=[
 {id:'molten',label:'Molten sodium chloride',cation:'Na⁺',anion:'Cl⁻',cathode:'Sodium',anode:'Chlorine',catEq:'Na⁺ + e⁻ → Na',anEq:'2Cl⁻ → Cl₂ + 2e⁻',overall:'2NaCl(l) → 2Na + Cl₂(g)',note:'In the molten compound there are mobile sodium and chloride ions. This is a conceptual diagram, not a preparation procedure.'},
 {id:'aqueous',label:'Aqueous copper(II) sulfate · inert electrodes',cation:'Cu²⁺',anion:'SO₄²⁻',cathode:'Copper',anode:'Oxygen',catEq:'Cu²⁺ + 2e⁻ → Cu',anEq:'4OH⁻ → O₂ + 2H₂O + 4e⁻',overall:'2CuSO₄(aq) + 2H₂O(l) → 2Cu(s) + O₂(g) + 2H₂SO₄(aq)',note:'Water also contributes ions. Copper is deposited at the cathode, oxygen is formed at the anode and the remaining solution becomes more acidic.'}
 ];
 const models=[{id:'rates',title:'Rate of reaction',level:'GCSE',ref:'8462 4.6 / 8464 5.6',question:'Which change increases the initial rate without increasing the amount of limiting reactant?',options:['Use a greater surface area','Add more limiting reactant','Reduce the temperature'],correct:0,feedback:'Increasing surface area provides more exposed reacting particles. With the same limiting amount, final yield is unchanged.'},
 {id:'neutral',title:'Acid–base neutralisation',level:'GCSE / A-level extension',ref:'8462 4.4 / 8464 5.4',question:'What is the net ionic equation for acid–alkali neutralisation?',options:['H⁺ + OH⁻ → H₂O','H⁺ + H⁺ → H₂','Na⁺ + Cl⁻ → NaCl(s)'],correct:0,feedback:'Hydrogen ions combine with hydroxide ions to form water. Sodium and chloride ions are spectators in this model.'},
 {id:'equilibrium',title:'Dynamic equilibrium',level:'GCSE Higher / A-level',ref:'8462 4.6 / 8464 5.6 / 7405 3.1.6',question:'What happens when a catalyst is added to a reversible reaction at equilibrium?',options:['The equilibrium shifts to products','Both rates increase; equilibrium composition is unchanged','The reverse reaction stops'],correct:1,feedback:'A catalyst increases the rates of both directions without changing the equilibrium constant.'},
 {id:'electrolysis',title:'Electrolysis and redox',level:'GCSE',ref:'8462 4.4 / 8464 5.4',question:'What happens at the cathode during electrolysis?',options:['Oxidation','Reduction','Neither'],correct:1,feedback:'Positive ions gain electrons at the negative electrode: reduction.'},
 {id:'ions',title:'Identifying anions',level:'GCSE Chemistry / A-level',ref:'8462 4.8.3 / 7405 3.2.2, 3.2.3',question:'Which precipitate indicates iodide in the silver-halide test?',options:['White','Cream','Yellow'],correct:2,feedback:'Silver iodide forms a yellow precipitate.'}];
 // Synthetic dimensionless rate curve. Equal fixed yield, different k values.
 function rate(t,factor=1){return 100*(1-Math.exp(-.055*Math.max(0,t)*factor))}
 function initialRate(factor){return 5.5*factor}
 // Ideal strong monoprotic acid/base at 25 C. Inputs are amount of substance (mmol)
 // in a fixed abstract solution volume of 0.1 L; no practical recipe.
 function neutral(acid,base){const excess=(acid-base)/100,kw=1e-14;const h=excess>=0?(excess+Math.sqrt(excess*excess+4*kw))/2:2*kw/(Math.sqrt(excess*excess+4*kw)-excess);return {ph:-Math.log10(h),water:Math.min(acid,base),acid:Math.max(0,acid-base),base:Math.max(0,base-acid)}}
 // Closed ideal A ⇌ B, equal stoichiometry, pseudo first-order in both directions.
 function equilibrium(t,k,catalyst=1){const target=100*k/(1+k),b=target*(1-Math.exp(-.045*(1+k)*catalyst*Math.max(0,t)));return {a:100-b,b,target,forward:.045*k*catalyst*(100-b),reverse:.045*catalyst*b}}
 root.ElementInvestigations={models,tests,electrolytes,rate,initialRate,neutral,equilibrium};
})(globalThis);
