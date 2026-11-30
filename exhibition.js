/* Phase 3: accessible exhibition mode using the existing scientific studio. */
(() => {
 const section=$('explore'), workspace=section.querySelector('.workspace'), profile=workspace.children[1];
 const entries={
 H:['Hydrogen occurs mainly in compounds such as water and hydrocarbons.','Hydrogen is used in ammonia manufacture and fuel cells.','Hydrogen is a flammable gas; its combustion forms water.','Hydrogen gas was identified by Henry Cavendish in 1766.'],
 He:['Helium occurs in some natural gas deposits and is recovered during gas processing.','Liquid helium cools superconducting magnets in MRI machines.','Helium is a noble gas with very low chemical reactivity.','Helium was identified in the solar spectrum before it was isolated on Earth.'],
 Li:['Lithium is obtained from lithium-bearing minerals and brines.','Lithium compounds are used in rechargeable batteries.','Lithium is a Group 1 metal that forms Li⁺ ions.','Lithium was identified in the mineral petalite in 1817.'],
 C:['Carbon occurs in minerals, living organisms and fossil carbon deposits.','Diamond is used in cutting tools; graphite conducts electricity and is used in electrodes.','Diamond and graphite are allotropes: different structures of the same element.','Carbon has been known since antiquity.'],
 N:['Nitrogen makes up about 78% of dry air by volume.','Nitrogen is used in ammonia manufacture and inert atmospheres.','Nitrogen molecules contain a strong triple covalent bond.','Daniel Rutherford described nitrogen in 1772.'],
 O:['Oxygen is present in air, water and many minerals.','Oxygen is used in medical care and steelmaking.','Oxygen supports combustion and reacts with many elements to form oxides.','Oxygen was investigated independently by Scheele and Priestley in the eighteenth century.'],
 Na:['Sodium occurs in compounds such as sodium chloride, not normally as free metal in nature.','Sodium compounds are used in glass manufacture and many industrial processes.','Sodium forms Na⁺ ions; its reaction with water produces sodium hydroxide and hydrogen.','Humphry Davy isolated sodium in 1807 by electrolysis.'],
 Mg:['Magnesium occurs in minerals and seawater as compounds.','Light magnesium alloys are useful in transport and engineering.','Magnesium forms Mg²⁺ ions and burns in oxygen to form magnesium oxide.','Magnesium metal was isolated by Humphry Davy in 1808.'],
 Al:['Aluminium is extracted from aluminium-containing ores, principally bauxite.','Low density and a protective oxide layer make aluminium useful in aircraft and packaging.','Aluminium forms a protective oxide layer and commonly forms Al³⁺ ions.','Aluminium became widely available after electrolytic production developed in the nineteenth century.'],
 Si:['Silicon occurs mainly in silica and silicate minerals.','Silicon is a semiconductor used in computer chips and solar cells.','Silicon dioxide has a giant covalent structure.','Jöns Jacob Berzelius prepared relatively pure silicon in 1824.'],
 S:['Sulfur occurs naturally and in sulfide and sulfate minerals.','Sulfur is used in sulfuric acid manufacture.','Sulfur can react with oxygen to form sulfur dioxide.','Sulfur has been known since ancient times.'],
 Cl:['Chlorine occurs in chloride compounds, including common salt.','Chlorine and chlorine compounds are used in water treatment and chemical manufacture.','Chlorine is a reactive halogen; it commonly forms chloride ions.','Carl Wilhelm Scheele prepared chlorine in 1774; Davy recognised it as an element in 1810.'],
 Ar:['Argon is present in the atmosphere and is separated from air.','Argon provides an inert atmosphere in welding.','Argon is a Group 0/18 noble gas.','Argon was identified in 1894 by Rayleigh and Ramsay.'],
 K:['Potassium occurs in minerals and dissolved salts.','Potassium compounds are used in fertilisers.','Potassium forms K⁺ ions and is more reactive with water than sodium under comparable conditions.','Humphry Davy isolated potassium in 1807.'],
 Ca:['Calcium occurs in limestone, gypsum and other minerals.','Calcium compounds are important in cement, agriculture and biological systems.','Calcium commonly forms Ca²⁺ ions.','Humphry Davy isolated calcium in 1808.'],
 Fe:['Iron is extracted from ores such as hematite and magnetite.','Iron and its alloys are important in construction, tools and transport.','Iron can form Fe²⁺ and Fe³⁺ ions; rusting requires water and oxygen.','Iron has been used for thousands of years.'],
 Cu:['Copper is obtained from copper-bearing ores and recycled metal.','Copper conducts electricity well and is used in wiring and motors.','Copper forms compounds with different oxidation states, commonly +1 and +2.','Copper is one of the earliest metals used by humans.'],
 Zn:['Zinc is extracted from ores such as sphalerite.','Zinc protects steel from corrosion through galvanising.','Zinc commonly forms Zn²⁺ ions.','Zinc-containing alloys were used long before modern zinc production.'],
 Br:['Bromine is obtained from bromide-rich brines.','Bromine compounds have specialist chemical and industrial applications.','Bromine is a reddish-brown liquid halogen near room temperature.','Antoine Jérôme Balard announced the discovery of bromine in 1826.'],
 Ag:['Silver occurs in ores and sometimes as native metal.','Silver is used in electrical contacts, jewellery and specialist coatings.','Silver is a highly conducting metal; sulfur compounds can tarnish its surface.','Silver has been known since ancient times.'],
 I:['Iodine is recovered from iodine-containing brines and minerals.','Iodine compounds have uses in nutrition, medicine and chemical analysis.','Iodine is a dark solid halogen and can form purple vapour.','Bernard Courtois discovered iodine in 1811.'],
 Au:['Gold occurs in native deposits and gold-bearing ores.','Gold is useful in electrical contacts and jewellery because of its conductivity and resistance to corrosion.','Gold is relatively unreactive compared with many common metals.','Gold has been used since prehistoric times.'],
 Hg:['Mercury occurs in ores such as cinnabar.','Historically mercury was used in instruments; its toxicity has led to many restrictions.','Mercury is a liquid metal near room temperature and its vapour is hazardous.','Mercury has been known since ancient times.']
 };
 const entry=document.createElement('div');entry.className='exhibit-entry';
 entry.innerHTML='<span class="notice">Explore the selected element in a dedicated museum-style display.</span><button id="enter-exhibit">Enter element exhibition →</button>';
 section.querySelector('.scene').after(entry);
 const banner=document.createElement('div');banner.className='exhibit-banner';banner.hidden=true;
 banner.innerHTML='<div class="exhibit-profile"><div class="exhibit-symbol" id="ex-symbol"></div><div><div class="eyebrow" id="ex-kicker"></div><h2 id="ex-title"></h2><span class="muted" id="ex-subtitle"></span></div></div><div class="exhibit-nav"><button id="ex-prev" aria-label="Previous element">←</button><button id="ex-next" aria-label="Next element">→</button><button id="ex-back">Back to table</button></div>';
 workspace.before(banner);
 const extra=document.createElement('div');extra.className='exhibit-footer';extra.hidden=true;
 extra.innerHTML='<div class="eyebrow">INTERACTIVE EXHIBITS</div><div class="exhibit-hotspots" role="group" aria-label="Exhibition topics"></div><div class="exhibit-text" aria-live="polite"><h3 id="ex-topic"></h3><p id="ex-copy"></p></div><p class="notice">Models are illustrative, not to scale. Do not handle hazardous substances outside supervised laboratories.</p>';
 profile.append(extra);
 const topics=[['Specimen','Material sample','sample'],['Structure','Atomic model','atom'],['Structure','Inside the nucleus','nucleus'],['Applications','Real-world uses',null],['Origins','Natural occurrence',null],['Chemistry','Chemical behaviour',null],['History','Discovery',null],['Safety','Handling and hazards',null]];
 let active=0, room=false, lastFocus=null;
 const grid=extra.querySelector('.exhibit-hotspots');
 topics.forEach(([category,title],i)=>{const b=document.createElement('button');b.innerHTML='<small></small><span></span>';b.firstChild.textContent=category;b.lastChild.textContent=title;b.addEventListener('click',()=>show(i,true));grid.append(b)});
 function show(i,changeView=false){
   active=i;const e=selected, t=topics[i], data=entries[e.s], available=(window.ELEMENT_MODELS||{})[e.s];
   [...grid.children].forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',String(j===i))});
   $('ex-topic').textContent=t[1];
   const fallback='A curated explanation for this element has not been added yet. Use its verified identity and available property data above.';
   const content=[
     available?.length?'Inspect the generated specimen using the 3D viewer. Rotate it to examine shape and surface.':'No generated Blender specimen is listed for this element. A schematic sample is shown where available; unknown appearances are not fabricated.',
     'Atomic number '+e.z+' means every atom of '+e.n+' contains '+e.z+' protons. Change the electron count to explore charge. The shell model is simplified.',
     'Select an isotope to compare neutron numbers. Isotopes of an element have the same proton number but different neutron numbers.',
     data?.[1]||(e.notes?e.notes[0]+'.':fallback),
     data?.[0]||fallback,
     data?.[2]||(e.notes?e.notes[1]+'.':fallback),
     data?.[3]||fallback,
     'This is a virtual specimen, not a practical procedure. '+({Hg:'Mercury and its vapour are toxic.',Br:'Bromine is corrosive and its vapour is harmful.',Cl:'Chlorine gas is toxic.',Na:'Sodium reacts vigorously with water.',K:'Potassium reacts vigorously with water.',Li:'Lithium reacts with water.',H:'Hydrogen is highly flammable.',O:'Oxygen supports combustion.'}[e.s]||'Check a current safety data sheet and school risk assessment before any real laboratory use.')
   ];
   $('ex-copy').textContent=content[i];
   if(changeView&&t[2]){const b=$('modes').querySelector('[data-mode="'+t[2]+'"]');if(b)b.click()}
 }
 function refresh(){if(!room)return;let e=selected;$('ex-symbol').textContent=e.s;$('ex-symbol').style.borderColor=colors[e.f]||'var(--edge)';$('ex-title').textContent=e.n;$('ex-kicker').textContent='ELEMENT EXHIBITION / '+String(e.z).padStart(3,'0');$('ex-subtitle').textContent=e.f+' · Period '+e.period+' · '+e.state;$('ex-prev').disabled=e.z===1;$('ex-next').disabled=e.z===118;show(active)}
 function enter(){lastFocus=document.activeElement;room=true;section.classList.add('exhibit-room');banner.hidden=extra.hidden=false;show(0,true);refresh();banner.scrollIntoView({block:'start',behavior:'instant'});$('ex-back').focus({preventScroll:true});resize()}
 function leave(restore=true){if(!room)return;room=false;section.classList.remove('exhibit-room');banner.hidden=extra.hidden=true;resize();if(restore){section.querySelector('.scene').scrollIntoView({block:'start',behavior:'instant'});lastFocus?.focus({preventScroll:true})}}
 $('enter-exhibit').onclick=enter;$('ex-back').onclick=()=>leave();
 function step(n){const e=DATA[selected.z-1+n];if(e){select(e);show(active,true);refresh()}}
 $('ex-prev').onclick=()=>step(-1);$('ex-next').onclick=()=>step(1);
 const originalSelect=select;select=function(e){originalSelect(e);refresh()};
 const originalPage=page;page=function(p){if(p!=='explore')leave(false);originalPage(p)};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&room&&!document.fullscreenElement)leave()});
})();
