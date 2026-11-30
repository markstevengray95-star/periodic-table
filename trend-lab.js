/* Phase 5: linked trend graphs, animated traversal and qualitative shell comparison. */
(()=>{
 const lab=document.createElement('section');lab.className='panel trend-lab';lab.hidden=true;
 lab.innerHTML='<div class="trend-heading"><div><div class="eyebrow">PERIODIC TRENDS LAB</div><h2 id="trend-title">Investigate the data</h2></div><button id="trend-3d">Show 3D columns</button></div><div class="controls"><label>Scope <select id="trend-scope"><option value="all">All elements</option><option value="period">Selected period</option><option value="group">Selected group</option><option value="compare">Comparison selection</option></select></label><label>Graph <select id="trend-graph"><option value="line">Line / points</option><option value="bar">Columns</option></select></label><button id="trend-play">Play sequence</button><button id="trend-prev" aria-label="Previous data point">←</button><button id="trend-next" aria-label="Next data point">→</button></div><div class="trend-grid"><div><div class="trend-plot" id="trend-plot"></div><p class="notice" id="trend-coverage"></p><details><summary>View numerical data</summary><div class="trend-data" id="trend-data"></div></details></div><div class="trend-detail"><h3 id="trend-focus"></h3><div id="trend-value" class="trend-big"></div><p id="trend-explanation"></p><div class="trend-compare" id="trend-comparison"></div><div class="trend-shell-pair" id="trend-shells"></div><p class="notice" id="trend-shell-note"></p></div></div><p class="notice" id="trend-source"></p>';
 $('explore').querySelector('.scene').after(lab);
 let playing=null, cursor=null, index=0, scopeKey='', list=[];
 const fmt=n=>Number.isFinite(n)?Number(n.toPrecision(5)).toString():'Unavailable';
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const descriptions={
 radius:'Across a period, increasing nuclear charge generally draws electrons closer while the number of occupied shells remains the same. Down a group, additional shells and shielding generally increase size. Covalent radius depends on bonding and is not a literal atomic boundary.',
 ie:'First ionisation energy generally increases across a period and decreases down a group. Subshell energies and paired-electron repulsion explain exceptions such as Mg → Al and P → S.',
 en:'Electronegativity describes attraction for shared electrons in a bond. It generally increases across a period and decreases down a group. Noble gas values are often unavailable on the Pauling scale.',
 density:'Density depends on atomic mass, spacing, structure, state and temperature. Gas values are much smaller than typical solids; these are representative reference values, not measurements at a common temperature.',
 melt:'Melting points depend on bonding, structure and pressure. Compare Group 1 or Period 3; do not assume one trend applies to all elements. Allotrope-dependent values need care.',
 boil:'Boiling points reflect the energy required to separate particles into the gas phase. Values depend on pressure and structure; some substances sublime or decompose instead.',
 weight:'Relative atomic weight is a weighted average of naturally occurring isotope masses, where defined. Bracketed isotope mass numbers are not relative atomic weights.'
 };
 function dataScope(){const scope=$('trend-scope').value;return DATA.filter(e=>scope==='period'?e.period===(period||selected.period):scope==='group'?e.g!=null&&e.g===(group||selected.g):scope==='compare'?comp.includes(e.z):true)}
 function stop(){if(playing!==null){clearInterval(playing);playing=null}$('trend-play').textContent='Play sequence'}
 function setCursor(e){if(!e)return;cursor=e.z;index=list.indexOf(e);document.querySelectorAll('.trend-cursor').forEach(b=>b.classList.remove('trend-cursor'));$('e'+e.z)?.classList.add('trend-cursor');render()}
 function move(delta){if(!list.length)return;setCursor(list[(Math.max(0,index)+delta+list.length)%list.length])}
 function shellsSvg(e){const a=ElementConfig.shellCounts(e.z),max=a.length;let markup='<svg viewBox="0 0 140 140" role="img" aria-label="'+esc(e.n)+' schematic occupied shells"><circle cx="70" cy="70" r="12" fill="#a65356"/><text x="70" y="74" text-anchor="middle" font-size="9" fill="white">'+e.z+'p</text>';
 for(let i=0;i<max;i++){const r=19+(i+1)*45/7;markup+='<circle cx="70" cy="70" r="'+r+'" fill="none" stroke="currentColor" opacity=".4"/>';for(let j=0;j<a[i];j++){let t=j/a[i]*Math.PI*2+i*.9;markup+='<circle cx="'+(70+r*Math.cos(t))+'" cy="'+(70+r*Math.sin(t))+'" r="1.8" fill="#70d9d2"/>'}}
 return markup+'<text x="70" y="135" text-anchor="middle" fill="currentColor" font-size="10">'+esc(e.s)+' · '+max+' shells</text></svg>'}
 function render(){
  const k=$('trend').value;lab.hidden=!k;if(!k){stop();document.querySelectorAll('.trend-cursor').forEach(b=>b.classList.remove('trend-cursor'));return}
  const scope=$('trend-scope').value,newKey=k+':'+scope+':'+(scope==='period'?(period||selected.period):scope==='group'?(group||selected.g):scope==='compare'?comp.join(','):'');
  list=dataScope();if(newKey!==scopeKey){scopeKey=newKey;stop();cursor=null;index=0}
  let focus=list.find(e=>e.z===cursor)||list.find(e=>e.z===selected.z)||list[0];
  if(focus){cursor=focus.z;index=list.indexOf(focus)}
  document.querySelectorAll('.trend-cursor').forEach(b=>b.classList.remove('trend-cursor'));if(focus)$('e'+focus.z)?.classList.add('trend-cursor');
  const [label,unit]=prop[k];$('trend-title').textContent=label;$('trend-3d').textContent=is3d?'Return to 2D table':'Show 3D columns';
  const valid=list.filter(e=>Number.isFinite(e[k])),hi=Math.max(0,...valid.map(e=>e[k])),top=hi||1;
  const w=740,h=265,left=64,right=20,y0=222,plotW=w-left-right,plotH=182;
  const x=i=>left+plotW*(i+.5)/Math.max(1,list.length),y=v=>y0-v/top*plotH;
  let svg='<svg viewBox="0 0 '+w+' '+h+'" role="group" aria-label="'+esc(label)+' graph">';
  for(let i=0;i<=4;i++){let v=top*i/4,yy=y(v);svg+='<line x1="'+left+'" x2="'+(w-right)+'" y1="'+yy+'" y2="'+yy+'" stroke="currentColor" opacity=".12"/><text x="'+(left-6)+'" y="'+(yy+4)+'" text-anchor="end" fill="currentColor" font-size="10">'+fmt(v)+'</text>'}
  svg+='<text x="12" y="16" fill="currentColor" font-size="10">'+esc(unit||'Relative value')+'</text>';
  let last=null;
  list.forEach((e,i)=>{const v=e[k],xx=x(i),available=Number.isFinite(v),yy=available?y(v):y0,highlight=e.z===cursor,bar=$('trend-graph').value==='bar',colour=highlight?'#f4bc69':'#69bfc9';if(!bar&&available&&last)svg+='<line x1="'+last[0]+'" y1="'+last[1]+'" x2="'+xx+'" y2="'+yy+'" stroke="#69bfc9" opacity=".65"/>';last=available?[xx,yy]:null;
  const common='class="point" tabindex="0" role="button" data-z="'+e.z+'" aria-label="'+esc(e.n+' '+fmt(v)+' '+unit)+'" fill="'+colour+'"';
  svg+=available?(bar?'<rect '+common+' x="'+(xx-Math.max(2,plotW/list.length*.32))+'" y="'+yy+'" width="'+Math.max(4,plotW/list.length*.64)+'" height="'+Math.max(1,y0-yy)+'">':'<circle '+common+' cx="'+xx+'" cy="'+yy+'" r="'+(highlight?6:list.length>40?3:5)+'">')+'<title>'+esc(e.s+': '+fmt(v)+' '+unit)+'</title>'+(bar?'</rect>':'</circle>'):'<text x="'+xx+'" y="'+(y0-3)+'" text-anchor="middle" font-size="10" fill="currentColor" opacity=".5">×</text>';
  if(list.length<=20||i%10===0||highlight)svg+='<text x="'+xx+'" y="'+(y0+16)+'" text-anchor="middle" font-size="'+(list.length>20?9:11)+'" fill="currentColor">'+esc(list.length>20?e.z:e.s)+'</text>';
  });
  svg+='<text x="'+(left+plotW/2)+'" y="259" text-anchor="middle" fill="currentColor" font-size="11">'+(list.length>20?'Atomic number':'Elements in atomic-number order')+'</text></svg>';
  $('trend-plot').innerHTML=svg;
  $('trend-coverage').textContent=valid.length+' of '+list.length+' elements have data in this view. × indicates unavailable data. Graph starts at zero.';
  $('trend-data').innerHTML='<table><thead><tr><th>Element</th><th>'+esc(label)+'</th></tr></thead><tbody>'+list.map(e=>'<tr><td>'+esc(e.s+' · '+e.n)+'</td><td>'+fmt(e[k])+(Number.isFinite(e[k])?' '+esc(unit):'')+'</td></tr>').join('')+'</tbody></table>';
  $('trend-focus').textContent=focus?focus.n+' · '+focus.s:'No elements in scope';$('trend-value').textContent=focus?fmt(focus[k])+(Number.isFinite(focus[k])?' '+unit:''):'—';
  $('trend-explanation').textContent=descriptions[k]||'';
  let previous=index>0?list[index-1]:null;
  $('trend-comparison').innerHTML=focus&&previous?'<div><small>'+esc(previous.s)+'</small><br><b>'+fmt(previous[k])+'</b></div><div><small>'+esc(focus.s)+'</small><br><b>'+fmt(focus[k])+'</b></div>':'';
  $('trend-shells').innerHTML=previous&&focus&&['radius','ie','en'].includes(k)?shellsSvg(previous)+shellsSvg(focus):'';
  $('trend-shell-note').textContent=$('trend-shells').innerHTML?'Compare proton number and occupied shells. Shell spacing is schematic, not scaled to actual atomic radius or shielding.':'';
  $('trend-source').textContent=['density','melt','boil'].includes(k)?'Selected representative reference values: NIH PubChem periodic table. Conditions and allotropes may vary; missing or unsuitable values are omitted.':'Original bundled introductory dataset; independent source audit pending.';
  $('trend-prev').disabled=$('trend-next').disabled=$('trend-play').disabled=list.length<2;
 }
 $('trend-plot').addEventListener('click',ev=>{const p=ev.target.closest('[data-z]');if(p)setCursor(DATA[+p.dataset.z-1])});
 $('trend-plot').addEventListener('keydown',ev=>{const p=ev.target.closest('[data-z]');if(p&&['Enter',' '].includes(ev.key)){ev.preventDefault();setCursor(DATA[+p.dataset.z-1]);$('trend-plot').querySelector('[data-z="'+p.dataset.z+'"]')?.focus()}});
 $('trend-play').onclick=()=>{if(playing!==null){stop();return}if(list.length<2)return;$('trend-play').textContent='Pause sequence';playing=setInterval(()=>move(1),950)};
 $('trend-prev').onclick=()=>{stop();move(-1)};$('trend-next').onclick=()=>{stop();move(1)};$('trend-3d').onclick=()=>$('view').click();$('trend-scope').onchange=render;$('trend-graph').onchange=render;
 const oldFilter=filter;filter=function(){oldFilter();render()};
 const oldPage=page;page=function(p){stop();oldPage(p);if(p==='explore')render()};
 $('enter-exhibit')?.addEventListener('click',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 render();
})();
