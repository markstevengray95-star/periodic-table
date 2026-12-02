/* Equilibrium teaching model at about 1 atm. Reuse existing trend data rather than invent missing measurements.
 Sources: NIH PubChem (melting/boiling-point tables); RSC element references.
 Values are rounded; transitions and particle pictures are illustrative, not experiments. */
(function(root){
 const added={57:[1193,3737],58:[1072,3716],92:[1408,4404]};
 function record(e){
  const source='https://periodic-table.rsc.org/element/'+e.z+'/';
  if(e.z===2)return {z:2,mode:'no-solid',melt:null,boil:4.22,source,note:'Helium does not freeze at ordinary atmospheric pressure. Its solid phase requires higher pressure.'};
  if(e.z===33)return {z:33,mode:'sublime',melt:null,boil:null,sublime:889,source,note:'Grey arsenic sublimes at about 889 K at ordinary atmospheric pressure; the liquid phase requires higher pressure.'};
  if(e.z===6)return {z:6,mode:'unknown',melt:null,boil:null,source,note:'Graphite sublimes at very high temperatures at ordinary pressure. A single ordinary melting/boiling pair is inappropriate; this model omits a numerical boundary.'};
  const a=added[e.z]||[e.melt,e.boil],melt=a[0],boil=a[1];
  if(!Number.isFinite(melt)||!Number.isFinite(boil)||melt>=boil)return {z:e.z,mode:'unknown',melt:null,boil:null,source,note:'A reliable ordinary-pressure transition pair has not been included in this teaching dataset. No state is inferred at the chosen temperature.'};
  return {z:e.z,mode:'normal',melt,boil,source,note:e.z===15?'Values refer to white phosphorus, not the red phosphorus specimen in the material gallery.':e.z===16?'Rounded values for elemental sulfur; its allotropes and liquid molecular structure are not modelled.':'Approximate equilibrium boundaries at ordinary atmospheric pressure.'};
 }
 function state(r,T){
  if(!Number.isFinite(T)||T<=0)return 'Unknown';
  if(r.mode==='unknown')return 'Unknown';
  if(r.mode==='no-solid')return Math.abs(T-r.boil)<1e-8?'Liquid + gas':T<r.boil?'Liquid':'Gas';
  if(r.mode==='sublime')return Math.abs(T-r.sublime)<1e-8?'Solid + gas':T<r.sublime?'Solid':'Gas';
  if(Math.abs(T-r.melt)<1e-8)return 'Solid + liquid';
  if(Math.abs(T-r.boil)<1e-8)return 'Liquid + gas';
  return T<r.melt?'Solid':T<r.boil?'Liquid':'Gas';
 }
 const kelvin=(v,unit)=>unit==='C'?v+273.15:v;
 const display=(v,unit)=>unit==='C'?v-273.15:v;
 const colours={'Solid':'#527caa','Liquid':'#2b8b86','Gas':'#c18c46','Solid + liquid':'#7763a4','Liquid + gas':'#7763a4','Solid + gas':'#7763a4','Unknown':'#68717b'};
 root.ElementTemperature={record,state,kelvin,display,colours};
})(globalThis);
