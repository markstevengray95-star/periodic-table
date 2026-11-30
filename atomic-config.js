/* Neutral ground-state configuration teaching model. Superheavy configurations are predictions. */
(function(root){
 const order=['1s','2s','2p','3s','3p','4s','3d','4p','5s','4d','5p','6s','4f','5d','6p','7s','5f','6d','7p'];
 const capacity={s:2,p:6,d:10,f:14};
 const changes={24:{'4s':1,'3d':5},29:{'4s':1,'3d':10},41:{'5s':1,'4d':4},42:{'5s':1,'4d':5},44:{'5s':1,'4d':7},45:{'5s':1,'4d':8},46:{'5s':0,'4d':10},47:{'5s':1,'4d':10},57:{'4f':0,'5d':1},58:{'4f':1,'5d':1},64:{'4f':7,'5d':1},78:{'6s':1,'5d':9},79:{'6s':1,'5d':10},89:{'5f':0,'6d':1},90:{'5f':0,'6d':2},91:{'5f':2,'6d':1},92:{'5f':3,'6d':1},93:{'5f':4,'6d':1},96:{'5f':7,'6d':1},103:{'6d':0,'7p':1},110:{'7s':1,'6d':9},111:{'7s':1,'6d':10}};
 function neutral(z){
   if(!Number.isInteger(z)||z<1||z>118)throw new RangeError('Atomic number must be 1–118');
   let remaining=z;const a={};
   for(const k of order){const n=Math.min(remaining,capacity[k[1]]);a[k]=n;remaining-=n}
   Object.assign(a,changes[z]||{});
   return order.filter(k=>a[k]>0).map(k=>({name:k,count:a[k],capacity:capacity[k[1]]}));
 }
 function shellCounts(z){const a=Array(7).fill(0);for(const o of neutral(z))a[+o.name[0]-1]+=o.count;while(a.length&&!a.at(-1))a.pop();return a}
 function core(z){const n=[2,10,18,36,54,86].filter(x=>x<z).at(-1);if(!n)return {symbol:null,orbitals:neutral(z)};const a=Object.fromEntries(neutral(n).map(o=>[o.name,o.count]));return {symbol:({2:'He',10:'Ne',18:'Ar',36:'Kr',54:'Xe',86:'Rn'})[n],orbitals:neutral(z).map(o=>({...o,count:o.count-(a[o.name]||0)})).filter(o=>o.count>0)}}
 function boxes(o){const count=o.capacity/2;return Array.from({length:count},(_,i)=>[o.count>i?1:0,o.count>i+count?1:0])}
 root.ElementConfig={neutral,shellCounts,core,boxes};
})(globalThis);
