/* Phase 29: selected gas-phase successive ionisation data, rounded to nearest kJ/mol.
   Period 3 values from tabulated WebElements/CRC compilation; Group 2 selected entries.
   Ion configurations are curated common monatomic examples, not a general ionic ground-state predictor. */
(function(root){
 const energies=[
 [11,1,[496,4562,6910,9543,13354,16613,20117,25496,28932]],
 [12,2,[738,1451,7733,10543,13630,18020,21711,25661,31653]],
 [13,3,[578,1817,2745,11577,14842,18379,23326,27465,31853]],
 [14,4,[787,1577,3232,4356,16091,19805,23780,29287,33878]],
 [15,5,[1012,1907,2914,4964,6274,21267,25431,29872,35905]],
 [16,6,[1000,2252,3357,4556,7004,8496,27107,31719,36621]],
 [17,7,[1251,2298,3822,5159,6542,9362,11018,33604,38600]],
 [18,8,[1521,2666,3931,5771,7238,8781,11995,13842,40760]],
 [4,2,[900,1757,14849,21007]],
 [20,2,[590,1145,4912]],
 [38,2,[549,1064,4138]],
 [56,2,[503,965,3458]]
 ].map(([z,outer,values])=>({z,outer,values}));
 const ions=[
 [3,1],[4,2],[7,-3],[8,-2],[9,-1],[11,1],[12,2],[13,3],[15,-3],[16,-2],[17,-1],[19,1],[20,2],[21,3],[22,4],[23,3],[24,3],[25,2],[26,2],[26,3],[27,2],[28,2],[29,1],[29,2],[30,2]
 ].map(([z,q])=>({z,q}));
 function configuration(config,z,q){
 if(q===0)return config.neutral(z);
 if(!ions.some(i=>i.z===z&&i.q===q))return null;
 if(q<0)return config.neutral(z-q);
 const a=config.neutral(z).map(o=>({...o}));
 // For these selected cations remove highest principal quantum number first,
 // then highest angular momentum within that shell. In particular 4s before 3d.
 for(let i=0;i<q;i++){const target=a.filter(o=>o.count>0).sort((a,b)=>Number(b.name[0])-Number(a.name[0])||'spdf'.indexOf(b.name[1])-'spdf'.indexOf(a.name[1]))[0];target.count--}
 return a.filter(o=>o.count>0).sort((a,b)=>Number(a.name[0])-Number(b.name[0])||'spdf'.indexOf(a.name[1])-'spdf'.indexOf(b.name[1]));
 }
 function shells(orbs){const a=[];for(const o of orbs){const n=Number(o.name[0])-1;a[n]=(a[n]||0)+o.count}return a.map(x=>x||0)}
 const orbitals=[
 {id:'s',label:'s · spherical angular function',note:'No angular nodes. Radial nodes depend on the principal quantum number.'},
 {id:'px',label:'pₓ · x axis',note:'Nodal plane yz (x = 0). Two lobes of opposite wavefunction sign.'},
 {id:'py',label:'pᵧ · y axis',note:'Nodal plane xz (y = 0).'},
 {id:'pz',label:'p_z · z axis',note:'Nodal plane xy (z = 0).'},
 {id:'dxy',label:'d_xy · between x and y axes',note:'Two angular nodal planes: xz and yz.'},
 {id:'dxz',label:'d_xz · between x and z axes',note:'Two angular nodal planes: xy and yz.'},
 {id:'dyz',label:'d_yz · between y and z axes',note:'Two angular nodal planes: xy and xz.'},
 {id:'dx2y2',label:'d_(x²−y²) · along x and y axes',note:'Angular nodes occur where x = ±y.'},
 {id:'dz2',label:'d_z² · axial lobes and equatorial belt',note:'Two conical angular nodal surfaces. Opposite phase in the equatorial belt.'}
 ];
 function angular(id,x,y,z){switch(id){case's':return 1;case'px':return x;case'py':return y;case'pz':return z;case'dxy':return 2*x*y;case'dxz':return 2*x*z;case'dyz':return 2*y*z;case'dx2y2':return x*x-y*y;case'dz2':return (3*z*z-1)/2;default:return 0}}
 // Fibonacci sphere directions; radius is proportional to |angular wavefunction|.
 // It is an angular plot, not a probability-density isosurface or electron trajectory.
 function points(id,count=1800){const out=[],gold=Math.PI*(3-Math.sqrt(5));for(let i=0;i<count;i++){const z=1-2*(i+.5)/count,r=Math.sqrt(1-z*z),t=i*gold,x=r*Math.cos(t),y=r*Math.sin(t),v=angular(id,x,y,z),a=Math.abs(v);if(a>.015)out.push({x:x*a,y:y*a,z:z*a,phase:v>=0?1:-1})}return out}
 const questions=[
 ['What is the electron configuration of Na⁺?',['1s² 2s² 2p⁶','1s² 2s² 2p⁶ 3s¹','1s² 2s² 2p⁵'],0,'A sodium atom loses its single 3s electron.'],
 ['Which electrons are removed first when Fe forms Fe²⁺?',['3d','4s','3p'],1,'4s electrons are removed before 3d in the common iron cations.'],
 ['What is the shorthand configuration of Fe³⁺?',['[Ar] 3d⁶','[Ar] 3d⁵','[Ar] 3d⁵ 4s¹'],1,'Fe loses two 4s electrons and one 3d electron.'],
 ['How many electrons occupy the 3d subshell in Cu⁺?',['9','8','10'],2,'Neutral copper is [Ar] 3d¹⁰ 4s¹; Cu⁺ loses the 4s electron.'],
 ['A large jump occurs between the second and third ionisation energies. How many outer-shell electrons were present?',['1','2','3'],1,'Two relatively accessible valence electrons were removed before the core electron.'],
 ['Which equation represents the second ionisation energy of magnesium?',['Mg(g) → Mg²⁺(g) + 2e⁻','Mg⁺(g) → Mg²⁺(g) + e⁻','Mg²⁺(g) + e⁻ → Mg⁺(g)'],1,'Successive energies each remove one electron from a gaseous species.'],
 ['Why is the first ionisation energy of aluminium lower than magnesium?',['Al has fewer protons','Al has an extra principal shell','The 3p electron is higher in energy than a 3s electron'],2,'The first electron removed from aluminium occupies 3p.'],
 ['Why is sulfur’s first ionisation energy lower than phosphorus’s?',['Pairing creates electron–electron repulsion in a 3p orbital','Sulfur has fewer protons','Sulfur has an extra occupied principal shell'],0,'Removing a paired electron from sulfur requires less energy than removing an unpaired 3p electron from phosphorus.'],
 ['What does a node in an orbital represent?',['A fixed electron path','A location where the wavefunction is zero','A positive electric charge'],1,'A node has zero wavefunction and therefore zero probability density.'],
 ['How many orbitals are in a d subshell?',['3','7','5'],2,'A d subshell contains five orbitals and holds at most ten electrons.'],
 ['How do three electrons occupy three degenerate p orbitals in the ground state?',['Singly with parallel spins','Two pair and one is single','All three in one orbital'],0,'Hund’s rule favours singly occupied degenerate orbitals before pairing.'],
 ['What do the two colours on a p orbital angular plot indicate?',['Positive and negative electric charge','Wavefunction phase/sign','Different electron species'],1,'The electron charge is negative everywhere; colour distinguishes wavefunction sign.']
 ];
 root.ElementAdvancedAtoms={energies,ions,configuration,shells,orbitals,angular,points,questions};
})(globalThis);
