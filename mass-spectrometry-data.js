/* Educational TOF model: mononuclear positive ions, fixed accelerating voltage,
   negligible starting kinetic energy and field-free drift. Rounded isotope data. */
(function(root){
 const u=1.66053906660e-27,e=1.602176634e-19;
 const samples=[
 {id:'cl',name:'Chlorine',symbol:'Cl',masses:[35,37],weights:[75,25]},
 {id:'mg',name:'Magnesium',symbol:'Mg',masses:[24,25,26],weights:[79,10,11]},
 {id:'cu',name:'Copper',symbol:'Cu',masses:[63,65],weights:[69,31]},
 {id:'br',name:'Bromine',symbol:'Br',masses:[79,81],weights:[50,50]},
 {id:'ne',name:'Neon',symbol:'Ne',masses:[20,21,22],weights:[90,1,9]},
 {id:'x',name:'Unknown element (synthetic data)',symbol:'X',masses:[28,29,30],weights:[90,5,5]}
 ];
 function normalize(weights){const w=weights.map(v=>Math.max(0,Number(v)||0)),sum=w.reduce((a,b)=>a+b,0);return sum?w.map(x=>x/sum*100):w.map(()=>0)}
 function average(masses,weights){const p=normalize(weights);return p.some(x=>x>0)?masses.reduce((a,m,i)=>a+m*p[i],0)/100:null}
 function flight(mass,z,voltage,length){
 if(![mass,z,voltage,length].every(v=>Number.isFinite(v)&&v>0)||!Number.isInteger(z))return null;
 const kg=mass*u,charge=z*e,energy=charge*voltage,velocity=Math.sqrt(2*energy/kg);
 return {kg,charge,energy,velocity,time:length/velocity,mz:mass/z};
 }
 function inverseMass(time,z,voltage,length){return 2*z*e*voltage*(time/length)**2/u}
 const questions=[
 {prompt:'A sample has isotopes 35 (75%) and 37 (25%). Calculate its relative atomic mass.',answer:35.5,tolerance:.01,unit:'',explain:'(35 × 75 + 37 × 25) / 100 = 35.5.'},
 {prompt:'A spectrum has peaks at m/z 63 and 65 with relative intensities 100 and 50. Calculate Ar to 2 decimal places.',answer:63.67,tolerance:.015,unit:'',explain:'(63 × 100 + 65 × 50) / 150 = 63.67. Base-peak intensities do not necessarily total 100.'},
 {prompt:'At equal kinetic energy, which singly charged ion reaches the detector first?',options:['²⁴Mg⁺','²⁵Mg⁺','²⁶Mg⁺'],answer:0,explain:'The lighter ion has the greater speed, so it arrives first.'},
 {prompt:'Which stage records the arrival of ions?',options:['Ionisation','Detection','Acceleration'],answer:1,explain:'The detector records ion arrival; data analysis converts flight time to mass-to-charge ratio.'},
 {prompt:'A singly charged ion has mass 40 u. What is its m/z?',answer:40,tolerance:0,unit:'',explain:'m/z = 40/1 = 40.'},
 {prompt:'A doubly charged ion has mass 40 u. What is its m/z?',answer:20,tolerance:0,unit:'',explain:'m/z = 40/2 = 20. AQA elemental spectra commonly use singly charged ions.'},
 {prompt:'A 40 u singly charged ion is accelerated through 2000 V and drifts 1.00 m. Calculate its flight time in microseconds.',answer:flight(40,1,2000,1).time*1e6,tolerance:.08,unit:'µs',explain:'m = 40u; E = eV; v = √(2E/m); t = L/v. The result is approximately '+(flight(40,1,2000,1).time*1e6).toFixed(2)+' µs.'},
 {prompt:'If the drift length doubles while all other conditions stay fixed, what happens to flight time?',options:['Halves','Doubles','Stays the same'],answer:1,explain:'t = L/v, so time is directly proportional to drift length.'},
 {prompt:'A sample contains 10% mass 20, 20% mass 21 and 70% mass 22. Calculate Ar.',answer:21.6,tolerance:.01,unit:'',explain:'(20 × 10 + 21 × 20 + 22 × 70) / 100 = 21.6.'},
 {prompt:'Why must the acceleration stage give singly charged ions the same kinetic energy?',options:['To make mass-dependent speed comparisons valid','To make all ion masses equal','To remove neutrons'],answer:0,explain:'With equal kinetic energy, speed depends on mass, and flight time provides mass information.'},
 {prompt:'A singly charged ion of mass 16 u takes time t. At the same voltage and length, an ion of mass 64 u takes how long?',options:['t/4','2t','4t'],answer:1,explain:'t is proportional to √m for equal charge and acceleration conditions; √(64/16) = 2.'},
 {prompt:'An ion travels 1.20 m in 15.0 µs. Calculate its speed in m/s.',answer:80000,tolerance:100,unit:'m/s',explain:'v = 1.20/(15.0 × 10⁻⁶) = 8.00 × 10⁴ m/s.'}
 ];
 function correct(q,v){return v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(Number(v))&&(q.options?Number(v)===q.answer:Math.abs(Number(v)-q.answer)<=q.tolerance+1e-9)}
 root.ElementTOF={u,e,samples,normalize,average,flight,inverseMass,questions,correct};
})(globalThis);
