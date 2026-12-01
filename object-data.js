/* Phase 23: original illustrative engineering assemblies. Dimensions/positions are schematic. */
(function(root){
 const part=(id,title,symbol,form,description,shape,position,size,color,explode,extra={})=>({id,title,symbol,form,description,shape,position,size,color,explode,...extra});
 const p=part;
 const objects=[
 {id:'phone',name:'Smartphone',category:'Electronics',intro:'A simplified layered smartphone, not a specific commercial model.',parts:[
 p('glass','Display glass','Si','Silicon dioxide and silicates','Silica-based glass is transparent and electrically insulating. It is not elemental silicon.','box',[0,0,.48],[2.05,3.65,.10],[.28,.55,.72],[0,0,2.4],{cover:true}),
 p('screen','Display assembly','In','Indium-containing conductive oxide','Some touchscreens use indium tin oxide, a transparent conducting oxide. Other technologies are possible.','box',[0,0,.35],[1.97,3.54,.09],[.14,.22,.36],[0,0,1.65],{cover:true}),
 p('board','Circuit board','Cu','Copper tracks on composite board','Conductive copper carries signals and electrical power across the board.','box',[0,.88,.08],[1.82,1.45,.10],[.16,.42,.28],[0,1.35,.6]),
 p('chip','Processor','Si','Crystalline silicon semiconductor','Controlled doping of silicon enables semiconductor devices in integrated circuits.','box',[-.42,.88,.21],[.73,.72,.16],[.30,.32,.39],[-1.0,1.7,1.15]),
 p('contacts','Electrical contacts','Au','Gold coating','Gold is conductive and resists corrosion, useful for reliable small contacts.','box',[.63,.87,.23],[.35,.9,.10],[.90,.66,.16],[1.0,1.1,1.0]),
 p('battery','Rechargeable battery','Li','Lithium compounds and electrolyte','Lithium ions move between electrode materials during charging and discharging. Most lithium-ion batteries do not contain bulk lithium metal.','box',[0,-.68,.03],[1.75,1.62,.31],[.55,.60,.64],[0,-1.35,.7]),
 p('motor','Vibration motor','Nd','Neodymium-containing magnet','Some miniature motors use neodymium-iron-boron magnets to provide a strong magnetic field.','cylinder',[.62,-1.61,.05],[.48,.24,.48],[.54,.59,.68],[1.1,-1.0,.25]),
 p('case','Rear housing','Al','Aluminium alloy','Lightweight aluminium alloys are used in some device housings. Designs vary.','box',[0,0,-.30],[2.16,3.78,.16],[.52,.58,.64],[0,0,-1.9],{cover:true})
 ],question:'Which material is the semiconductor in the processor?',choices:['Gold coating','Crystalline silicon','Lithium compounds'],correct:1},
 {id:'ev',name:'Electric vehicle drivetrain',category:'Transport',intro:'A simplified electric vehicle chassis and powertrain; motor and battery chemistry vary between vehicles.',parts:[
 p('body','Body shell','Al','Aluminium alloy','Some vehicles use aluminium alloy panels to reduce mass.','box',[0,.91,0],[2.66,.34,4.38],[.22,.50,.69],[0,1.8,0],{cover:true}),
 p('frame','Chassis frame','Fe','Steel alloy','Iron-based steel provides strength and stiffness in structural components.','box',[0,.0,0],[2.52,.24,4.30],[.47,.52,.58],[0,-1.1,0]),
 p('pack','Battery pack','Li','Lithium-ion electrode compounds','Lithium ions move between electrodes to store and deliver energy.','box',[0,.29,.34],[1.83,.36,2.63],[.42,.51,.58],[0,.55,1.2]),
 p('electrode','Negative electrode','C','Graphite','Graphite is a common lithium-ion negative electrode; lithium is stored between graphite layers during charging.','box',[0,.52,.34],[1.73,.09,2.43],[.17,.22,.27],[0,1.25,.55]),
 p('motor','Motor windings','Cu','Copper conductor','Copper windings carry current and help create a magnetic field.','cylinder',[-.64,.38,-1.55],[.81,.54,.81],[.78,.37,.17],[-1.5,.7,-1.1]),
 p('magnet','Motor magnet','Nd','Neodymium-based alloy','Some permanent-magnet motors use Nd-Fe-B magnets; other motor types do not.','cylinder',[.48,.38,-1.55],[.65,.50,.65],[.55,.60,.68],[1.45,.65,-1.1]),
 p('wheels','Wheel assemblies','C','Carbon-containing rubber and polymers','Rubber compounds, often reinforced with carbon black or silica, provide grip.','wheels',[0,-.14,0],[.66,.66,.66],[.13,.16,.19],[0,-.5,0])
 ],question:'Why is copper used for motor windings?',choices:['It is an insulator','It is strongly radioactive','It conducts electricity well'],correct:2},
 {id:'solar',name:'Solar panel',category:'Clean energy',intro:'An illustrative crystalline-silicon photovoltaic module, shown as separated layers.',parts:[
 p('glass','Protective front glass','Si','Silica-based glass','Transparent glass protects cells while allowing sunlight through.','box',[0,.36,0],[3.35,.09,2.36],[.36,.65,.79],[0,1.6,0],{cover:true}),
 p('encap','Encapsulant','C','Carbon-based polymer','An encapsulant such as EVA can protect cells from moisture and mechanical damage.','box',[0,.24,0],[3.26,.08,2.27],[.67,.67,.55],[0,.9,0],{cover:true}),
 p('cells','Photovoltaic cells','Si','Doped crystalline silicon','Photons can generate electron-hole pairs; the device separates charge to deliver current.','cells',[0,.12,0],[3.0,.08,2.08],[.16,.31,.57],[0,.25,0]),
 p('tracks','Cell contacts','Ag','Silver-containing conductor','Silver pastes are commonly used for conductive cell contacts, though alternative designs exist.','tracks',[0,.18,0],[2.98,.035,2.05],[.76,.80,.82],[0,.55,0]),
 p('back','Backsheet','C','Polymer composite','A protective backsheet provides electrical insulation in many modules; glass-glass modules also exist.','box',[0,-.03,0],[3.28,.10,2.29],[.71,.73,.71],[0,-.8,0],{cover:true}),
 p('frame','Module frame','Al','Aluminium alloy','An aluminium frame can support the module and provide corrosion resistance.','frame',[0,.06,0],[3.48,.19,2.48],[.50,.57,.65],[0,-1.4,0]),
 p('wiring','Output cable','Cu','Copper conductor','Copper conducts generated electrical current to the external circuit.','box',[.3,-.23,.81],[1.45,.12,.16],[.77,.37,.16],[0,-1.75,.5])
 ],question:'Which component converts light into electrical energy?',choices:['Silicon cells','Aluminium frame','Backsheet'],correct:0},
 {id:'mri',name:'MRI scanner',category:'Medical technology',intro:'A conceptual cutaway of a superconducting MRI system, not an engineering drawing or clinical operating guide.',parts:[
 p('housing','Outer housing','C','Carbon-based polymer or composite','Protective housings can incorporate polymer or composite materials.','ring',[0,0,0],[3.8,1.72,.33],[.67,.72,.77],[0,0,-1.3],{cover:true}),
 p('shield','Thermal shield','Al','Aluminium alloy','Conductive aluminium can be used in thermal shields in cryogenic equipment.','ring',[0,0,0],[3.30,1.56,.19],[.50,.62,.70],[0,0,-.65],{cover:true}),
 p('magnet','Superconducting magnet','Nb','Niobium-titanium alloy','Many superconducting MRI magnets use niobium-titanium wire cooled to cryogenic temperatures.','ring',[0,0,0],[2.96,1.41,.32],[.52,.45,.74],[0,0,.45]),
 p('cool','Cryogenic region','He','Helium coolant','Liquid helium cools many superconducting MRI magnets, though newer designs may use very little helium.','ring',[0,0,0],[2.62,1.24,.16],[.35,.70,.80],[0,0,1.25]),
 p('grad','Gradient coil region','Cu','Copper conductor','Gradient coils alter the magnetic field in a controlled way for spatial encoding.','ring',[0,0,0],[2.33,1.13,.18],[.78,.39,.18],[0,0,2.05]),
 p('bed','Patient support','C','Carbon-containing composite/polymer','Non-ferromagnetic materials are used where appropriate. MRI compatibility depends on the complete device.','box',[0,-.92,1.25],[1.05,.17,3.0],[.48,.57,.63],[0,-1.1,1.1])
 ],question:'What is the role of helium in many superconducting MRI systems?',choices:['It is the main magnetic conductor','It provides cryogenic cooling','It produces X-rays'],correct:1}
 ];
 function visible(object,mode,selected){return object.parts.filter(p=>mode==='cutaway'?!p.cover:mode==='isolated'?p.id===selected:true)}
 function center(p,amount){return p.position.map((v,i)=>v+p.explode[i]*amount)}
 root.ElementObjects={objects,visible,center};
})(globalThis);
