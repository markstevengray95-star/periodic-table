/* Rounded teaching data, selected elements. Source: NIH PubChem periodic table.
 https://pubchem.ncbi.nlm.nih.gov/periodic-table/density/
 https://pubchem.ncbi.nlm.nih.gov/periodic-table/melting-point/
 https://pubchem.ncbi.nlm.nih.gov/periodic-table/boiling-point/
 Values are representative, not uniform-temperature laboratory measurements.
 Carbon and helium phase temperatures omitted where pressure/allotrope caveats matter.
*/
(() => {
 const rows={
  1:[.00008988,13.81,20.28],2:[.0001785,null,4.22],3:[.534,453.65,1615],4:[1.85,1560,2744],5:[2.37,2348,4273],6:[2.267,null,null],7:[.0012506,63.15,77.36],8:[.001429,54.36,90.2],9:[.001696,53.53,85.03],10:[.0008999,24.56,27.07],
  11:[.97,370.95,1156],12:[1.74,923,1363],13:[2.70,933.437,2792],14:[2.3296,1687,3538],15:[1.82,317.3,553.65],16:[2.067,388.36,717.75],17:[.003214,171.65,239.11],18:[null,83.8,87.3],19:[.89,336.53,1032],20:[1.54,1115,1757],
  21:[2.99,1814,3109],22:[4.5,1941,3560],23:[6,2183,3680],24:[7.15,2180,2944],25:[7.3,1519,2334],26:[7.874,1811,3134],27:[8.86,1768,3200],28:[8.912,1728,3186],29:[8.933,1357.77,2835],30:[7.134,692.68,1180],
  31:[5.91,302.91,2477],32:[5.323,1211.4,3106],33:[5.776,null,null],34:[4.809,493.65,958],35:[3.11,265.95,331.95],36:[.003733,115.79,119.93],37:[1.53,312.46,961],38:[2.64,1050,1655],47:[10.501,1234.93,2435],53:[4.93,386.85,457.55],54:[.005887,161.36,165.03],55:[1.93,301.59,944],56:[3.62,1000,2170],74:[19.3,3695,5828],78:[21.46,2041.55,4098],79:[19.282,1337.33,3129],80:[13.5336,234.32,629.88],82:[11.342,600.61,2022],86:[.00973,202,211.45]
 };
 for(const e of DATA){const [density,melt,boil]=rows[e.z]||[null,null,null];Object.assign(e,{density,melt,boil,weight:/^\d+(?:\.\d+)?$/.test(String(e.m))?Number(e.m):null});}
 for(const [k,label,unit] of [['density','Representative density','g/cm³'],['melt','Melting point','K'],['boil','Boiling point','K'],['weight','Relative atomic weight','']]){
  prop[k]=[label,unit];$('trend').add(new Option(label+(unit?' ('+unit+')':''),k));
 }
})();
