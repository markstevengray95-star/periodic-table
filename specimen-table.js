/* Material gallery table, retaining original selectors, filters and keyboard navigation. */
(()=>{
 const C=ElementSpecimenCatalogue,M=ElementSpecimenMesh,records=DATA.map(C.record),cache=new Map();
 const model=e=>{if(!cache.has(e.z)){if(cache.size>=8)cache.delete(cache.keys().next().value);cache.set(e.z,M.build(records[e.z-1]))}return cache.get(e.z)};
 const explore=$('explore'),scene=explore.querySelector('.scene'),stage=explore.querySelector('.stage'),toolbar=explore.querySelector('.toolbar');
 const controls=document.createElement('div');controls.className='specimen-table-tools';
 controls.innerHTML='<div><strong>Periodic table · material gallery</strong><p class="notice">118 interactive specimen models. Fabricated shapes are illustrative. Period 7 labels distinguish documented metal, approximate or predicted appearance, and unknown bulk appearance.</p></div><div class="specimen-table-actions"><label>Table style <select id="st-style"><option value="specimens">3D specimens</option><option value="cases">Museum display cases</option><option value="classic">Classic family colours</option></select></label><label>Inspect element <select id="st-element" aria-label="Choose material specimen"></select></label><button id="st-inspect">Inspect selected material</button><button id="st-presentation" aria-pressed="false">Fullscreen table</button><span id="st-render-status" class="notice" role="status">Local 3D previews</span><button id="st-load-all" hidden>Load all high-quality previews</button><label>Display <select id="st-density"><option value="gallery">Gallery</option><option value="compact">Compact</option></select></label></div>';
 scene.before(controls);
 const picker=$('st-element');for(const e of DATA)picker.add(new Option(e.z+' · '+e.n,e.z));picker.onchange=()=>{select(DATA[+picker.value-1]);};
 const notice=document.createElement('div');notice.className='specimen-summary';notice.id='st-summary';notice.setAttribute('aria-live','polite');scene.after(notice);
 const art=document.createElement('canvas');art.width=144;art.height=112;const ac=art.getContext('2d');
 for(const e of DATA){const rec=records[e.z-1],tile=$('e'+e.z),img=document.createElement('img');img.className='st-art';img.alt='';img.width=144;img.height=112;img.draggable=false;
 if(ac){ac.clearRect(0,0,144,112);M.paint(ac,model(e),144,112,.62,.32,.96);img.src=art.toDataURL('image/png')}
 tile.insertBefore(img,tile.querySelector('.name'));tile.dataset.specimen=rec.kind;tile.dataset.certainty=rec.certainty;tile.dataset.evidence=rec.evidence||'representative';if(e.z>=87){const tag=document.createElement('span');tag.className='st-material-tag';tag.textContent=({documented:'Metal',approximate:'Approx.',predicted:'Predicted',unknown:'Unknown'})[rec.evidence]||'Material';tile.append(tag);tile.title=rec.description;}tile.setAttribute('aria-label',e.n+', atomic number '+e.z+', '+rec.certainty.toLowerCase());cache.delete(e.z);}
 // Keep every local preview immediately available. Fetch only nearby high-quality
 // images, with at most four active image loads, unless the user requests all.
 const previewEntries=new Map(),queued=new Set(),attempted=new Set(),queue=[];let loaded=0,active=0,observer=null,allRequested=false;
 const loadAll=$('st-load-all'),renderStatus=$('st-render-status');
 function previewStatus(){renderStatus.textContent=loaded+' Blender-rendered previews · '+(118-loaded)+' local previews';loadAll.hidden=previewEntries.size===0||allRequested||loaded===previewEntries.size}
 function pump(){while(active<4&&queue.length){const z=queue.shift();queued.delete(z);if(attempted.has(z))continue;attempted.add(z);active++;const entry=previewEntries.get(z),target=$('e'+z).querySelector('.st-art'),image=new Image();image.decoding='async';
 const finish=()=>{active--;previewStatus();pump()};
 image.onload=()=>{if(image.naturalWidth>0){target.src=image.src;target.dataset.render='blender';loaded++}finish()};
 image.onerror=finish;image.src='assets/studio/'+entry.file;
 }}
 function enqueue(z){if(!previewEntries.has(z)||queued.has(z)||attempted.has(z))return;queued.add(z);queue.push(z);pump()}
 function enqueueAll(){allRequested=true;observer?.disconnect();for(const z of previewEntries.keys())enqueue(z);previewStatus()}
 loadAll.onclick=enqueueAll;
 async function studioPreviews(){if(location.protocol==='file:')return;try{
 const response=await fetch('assets/studio/manifest.json');if(!response.ok)return;const m=await response.json();if(m.renderer!=='Blender Cycles'||!Array.isArray(m.images))return;
 for(const item of m.images){if(!Number.isInteger(item.z)||item.z<1||item.z>118||previewEntries.has(item.z))continue;const rec=records[item.z-1],name=String(rec.z).padStart(3,'0')+'-'+rec.symbol+'.png';if(item.symbol!==rec.symbol||item.file!==name||(item.materialRevision??0)!==rec.materialRevision)continue;previewEntries.set(item.z,{file:name})}
 if(!previewEntries.size)return;previewStatus();
 if(typeof IntersectionObserver==='function'){observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);enqueue(Number(entry.target.id.slice(1)))}},{root:null,rootMargin:'150px',threshold:0});for(const z of previewEntries.keys())observer.observe($('e'+z))}
 else enqueueAll();
 enqueue(selected.z);
 }catch(e){/* optional asset library */}}
 studioPreviews();
 const bar=document.createElement('div');bar.className='st-model-tools controls';bar.id='st-model-tools';bar.hidden=true;
 const desc=document.createElement('p');desc.className='notice';desc.id='st-description';
 const exportBtn=document.createElement('button');exportBtn.id='st-export';exportBtn.textContent='Export 3D model (.glb)';
 bar.append(desc,exportBtn);document.querySelector('.visual').after(bar);
 exportBtn.onclick=()=>{const rec=records[selected.z-1],bytes=M.glb(model(selected),rec),url=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'})),a=document.createElement('a');a.href=url;a.download=String(rec.z).padStart(3,'0')+'-'+rec.symbol+'-illustrative.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 function sync(){enqueue(selected.z);const rec=records[selected.z-1];picker.value=String(selected.z);notice.replaceChildren();const title=document.createElement('strong');title.textContent=rec.symbol+' · '+rec.name;const detail=document.createElement('span');detail.textContent=rec.description;const source=document.createElement('a');source.href=rec.source;source.target='_blank';source.rel='noopener noreferrer';source.textContent='Element reference (RSC)';const evidence=document.createElement('strong');evidence.className='st-evidence';evidence.textContent=rec.certainty;notice.append(title,evidence,detail,source);if(rec.evidenceSource){const link=document.createElement('a');link.href=rec.evidenceSource;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Appearance evidence';notice.append(link)}bar.hidden=mode!=='sample';desc.textContent=rec.certainty+' · '+rec.description+'. The exported GLB is the procedural model shown on the table, not the separate curated Blender model.'}
 sample=function(){if(!W||!H)return;M.paint(ctx,model(selected),W,H,az,el,zoom*.93);};
 const oldUpdate=updateAtom;updateAtom=function(){oldUpdate();sync();if(mode==='sample'&&!canvas.hidden)$('visualtag').textContent=records[selected.z-1].certainty+' · 3D illustration';};
 const oldSelect=select;select=function(e){oldSelect(e);sync()};
 $('st-inspect').onclick=async()=>{if(explore.classList.contains('st-presentation'))await closePresentation();$('modes').querySelector('[data-mode="sample"]').click();document.querySelector('.workspace').scrollIntoView({block:'start',behavior:'auto'})};
 const present=$('st-presentation'),density=$('st-density');let fallbackPresentation=false;
 function updatePresentation(on){explore.classList.toggle('st-presentation',on);present.textContent=on?'Exit fullscreen table':'Fullscreen table';present.setAttribute('aria-pressed',String(on));if(on){explore.scrollTop=0;scene.scrollTop=0}else{resize();present.focus({preventScroll:true})}}
 async function closePresentation(){if(document.fullscreenElement===explore){try{await document.exitFullscreen()}catch{}}fallbackPresentation=false;updatePresentation(false)}
 present.onclick=async()=>{if(explore.classList.contains('st-presentation'))return closePresentation();updatePresentation(true);try{if(!explore.requestFullscreen)throw Error();await explore.requestFullscreen()}catch{fallbackPresentation=true}};
 document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement===explore){fallbackPresentation=false;updatePresentation(true)}else if(explore.classList.contains('st-presentation')&&!fallbackPresentation)updatePresentation(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallbackPresentation)closePresentation()});
 density.onchange=()=>{explore.classList.toggle('st-compact',density.value==='compact')};
 const beforePage=page;page=function(p){if(p!=='explore'&&explore.classList.contains('st-presentation'))closePresentation();beforePage(p)};
 const style=$('st-style');try{const saved=localStorage.getItem('element-table-style');if(['classic','cases','specimens'].includes(saved))style.value=saved}catch{}
 function apply(){explore.classList.toggle('specimen-table',style.value!=='classic');explore.classList.toggle('st-cases',style.value==='cases');if(style.value==='classic'&&is3d){is3d=false;camera();filter()}try{localStorage.setItem('element-table-style',style.value)}catch{}}
 style.onchange=apply;apply();
 // Keep standard data/trend colours when a property is selected. Preserve user filters.
 const oldFilter=filter;filter=function(){oldFilter();explore.classList.toggle('st-trend',!!$('trend').value)};
 // Capture the actual selected tile; avoid a pointer target changing as hover raises a tile.
 for(const e of DATA){const tile=$('e'+e.z);tile.onclick=()=>select(e);}
 // Default to a subtle perspective on desktop, with a flat mobile view for touch scrolling.
 if(style.value!=='classic'&&matchMedia('(min-width: 1000px) and (prefers-reduced-motion: no-preference)').matches){is3d=true;$('tilt').value='12';$('zoom').value='95';camera();filter()}
 // The original viewer still loads curated GLBs for its existing 21 elements.
 // For all other elements the shared procedural mesh is already available in Canvas.
 sync();draw();
})();
