/* Phase 16 — grouped navigation, persistent theme and specimen lighting controls. */
(()=>{
 const nav=$('nav'),main=document.querySelector('main'),groups=[
 {id:'explore',title:'Explore',sub:'Elements, families and history',pages:['explore','museum','families','history','applications','objects']},
 {id:'lab',title:'Investigate',sub:'Reactions, bonding and structures',pages:['reactions','investigations','temperature','bonding','crystals','advancedatoms','massspec','compare']},
 {id:'learn',title:'Learn',sub:'Practice and chemistry games',pages:['learning','topics','games','curriculum','quiz']},
 {id:'teach',title:'Teach',sub:'Lessons and classroom resources',pages:['classroom','live','help']}
 ];
 const all=[...nav.querySelectorAll('button[data-page]')],known=new Set(all.map(b=>b.dataset.page));
 const navGroup=document.createElement('div');navGroup.className='element-navigation';
 const chooser=document.createElement('div');chooser.className='element-group-nav';chooser.setAttribute('role','group');chooser.setAttribute('aria-label','Explore app sections');navGroup.append(chooser);nav.before(navGroup);
 let currentGroup='explore';
 function sync(p){const g=groups.find(g=>g.pages.includes(p));if(g)currentGroup=g.id;for(const b of chooser.children)b.setAttribute('aria-pressed',String(b.dataset.group===currentGroup));for(const b of all){const group=groups.find(g=>g.pages.includes(b.dataset.page));b.hidden=!!group&&group.id!==currentGroup;b.setAttribute('aria-current',b.dataset.page===p?'page':'false')}const marker=$('element-page-marker');if(marker){marker.textContent='ELEMENT / '+(g?.title||'Explore')+' / '+(all.find(b=>b.dataset.page===p)?.textContent||'Periodic table')}}
 for(const g of groups){if(!g.pages.some(p=>known.has(p)))continue;const b=document.createElement('button');b.dataset.group=g.id;const title=document.createElement('strong');title.textContent=g.title;const sub=document.createElement('small');sub.textContent=g.sub;b.append(title,sub);b.onclick=()=>{if(g.id===currentGroup)return;const target=g.pages.find(p=>known.has(p));if(target)page(target)};chooser.append(b)}
 const marker=document.createElement('div');marker.id='element-page-marker';marker.className='element-page-marker';main.prepend(marker);
 const intro=document.createElement('div');intro.className='element-intro';intro.innerHTML='<div><div class="eyebrow">INTERACTIVE CHEMISTRY MUSEUM</div><h2>Explore the building blocks of matter.</h2><p>Select an element, examine its atomic structure and discover how its properties connect to chemistry and the world around us.</p></div><div class="element-intro-actions"><button id="element-start">Open selected element</button><button id="element-museum">Walk through museum</button><button id="element-practice">Start learning</button></div>';
 $('explore').prepend(intro);$('element-start').onclick=()=>$('enter-exhibit').click();$('element-practice').onclick=()=>page('learning');$('element-museum').onclick=()=>page('museum');
 const strip=document.createElement('div');strip.className='element-status-line';strip.innerHTML='<span>118 elements · interactive models · no account required</span><span>Click group or period labels to highlight patterns</span>';$('explore').querySelector('.toolbar').before(strip);
 const visual=document.querySelector('.visual'),studio=document.createElement('div');studio.className='element-studio-controls';
 studio.innerHTML='<label>Studio lighting <select id="element-lighting"><option value="studio">Museum studio</option><option value="bright">Bright background</option><option value="dark">Dark focus</option></select></label><label>Specimen exposure <select id="element-exposure"><option value=".75">Low</option><option value="1.15" selected>Balanced</option><option value="1.5">High</option></select></label>';
 visual.after(studio);
 function styleViewer(){const v=visual.querySelector('model-viewer');if(v){const value=$('element-exposure').value;if(v.getAttribute('exposure')!==value)v.setAttribute('exposure',value);if(v.getAttribute('shadow-softness')!=='.8')v.setAttribute('shadow-softness','.8')}}
 function lighting(){const v=$('element-lighting').value;visual.classList.toggle('element-view-bright',v==='bright');visual.classList.toggle('element-view-dark',v==='dark');styleViewer()}
 $('element-lighting').onchange=lighting;$('element-exposure').onchange=styleViewer;new MutationObserver(styleViewer).observe(visual,{childList:true});
 try{const t=localStorage.getItem('element-theme');if(t==='light'||t==='dark'){document.body.classList.toggle('light',t==='light');$('theme').textContent=t==='light'?'Dark theme':'Light theme'}}catch(e){}
 $('theme').addEventListener('click',()=>{try{localStorage.setItem('element-theme',document.body.classList.contains('light')?'light':'dark')}catch(e){}});
 const oldPage=page;page=function(p){oldPage(p);sync(p);if(p!=='explore'&&!document.fullscreenElement)window.scrollTo({top:0,behavior:'instant'})};
 sync('explore');lighting();
})();
