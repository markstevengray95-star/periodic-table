/* Optional refined specimens. Retain all original models and prefer valid refined counterparts. */
(function(root){
 function merge(original,refined){
  const result={};
  for(const [symbol,items] of Object.entries(original||{})){
   if(!Array.isArray(items))continue;
   const upgrades=Array.isArray(refined?.[symbol])?refined[symbol]:[];
   const entries=[],seen=new Set();
   for(const item of items){
    if(!item||typeof item.file!=='string'||typeof item.label!=='string')continue;
    const name=item.file.match(/^assets\/([a-z0-9_-]+\.glb)$/i)?.[1];
    const high=name&&upgrades.find(x=>x&&x.file==='assets/refined/'+name&&x.quality==='refined'&&typeof x.label==='string');
    if(high&&!seen.has(high.file)){entries.push({...high});seen.add(high.file)}
    if(!seen.has(item.file)){entries.push({...item,label:high?item.label+' — original':item.label});seen.add(item.file)}
   }
   result[symbol]=entries;
  }
  return result;
 }
 root.ElementSpecimenRegistry={merge};
 root.ELEMENT_MODELS=merge(root.ELEMENT_MODELS,root.ELEMENT_REFINED_MODELS);
})(globalThis);
