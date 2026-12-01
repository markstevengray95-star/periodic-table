/* Material gallery table, retaining original selectors, filters and keyboard navigation. */
(()=>{
 const C=ElementSpecimenCatalogue,M=ElementSpecimenMesh,records=DATA.map(C.record),cache=new Map();
 const model=e=>{if(!cache.has(e.z))cache.set(e.z,M.build(records[e.z-1]));return cache.get(e.z)};
 const explore=$('explore'),scene=explore.querySelector('.scene'),stage=explore.querySelector('.stage'),toolbar=explore.querySelector('.toolbar');
 const controls=document.createElement('div');controls.className='specimen-table-tools';
 controls.innerHTML='<div><strong>Periodic table · material gallery</strong><p class="notice">118 interactive specimen models. Fabricated shapes are illustrative; symbolic exhibits do not claim a known bulk appearance.</p></div><div class="specimen-table-actions"><label>Table style <select id="st-style"><option value="specimens">3D specimens</option><option value="classic">Classic family colours</option></select></label><button id="st-inspect">Inspect selected material</button></div>';
 scene.before(controls);
 const notice=document.createElement('div');notice.className='specimen-summary';notice.id='st-summary';notice.setAttribute('aria-live','polite');scene.after(notice);
 const art=document.createElement('canvas');art.width=144;art.height=112;const ac=art.getContext('2d');
 for(const e of DATA){const rec=records[e.z-1],tile=$('e'+e.z),img=document.createElement('img');img.className='st-art';img.alt='';img.width=144;img.height=112;img.draggable=false;
 if(ac){ac.clearRect(0,0,144,112);M.paint(ac,model(e),144,112,.62,.32,.96);img.src=art.toDataURL('image/png')}
 tile.insertBefore(img,tile.querySelector('.name'));tile.dataset.specimen=rec.kind;tile.dataset.certainty=rec.certainty;tile.setAttribute('aria-label',e.n+', atomic number '+e.z+', '+rec.certainty.toLowerCase());cache.delete(e.z);}
 const bar=document.createElement('div');bar.className='st-model-tools controls';bar.id='st-model-tools';bar.hidden=true;
 const desc=document.createElement('p');desc.className='notice';desc.id='st-description';
 const exportBtn=document.createElement('button');exportBtn.id='st-export';exportBtn.textContent='Export 3D model (.glb)';
 bar.append(desc,exportBtn);document.querySelector('.visual').after(bar);
 exportBtn.onclick=()=>{const rec=records[selected.z-1],bytes=M.glb(model(selected),rec),url=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'})),a=document.createElement('a');a.href=url;a.download=String(rec.z).padStart(3,'0')+'-'+rec.symbol+'-illustrative.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 function sync(){const rec=records[selected.z-1];notice.replaceChildren();const title=document.createElement('strong');title.textContent=rec.symbol+' · '+rec.name;const detail=document.createElement('span');detail.textContent=rec.description;notice.append(title,detail);bar.hidden=mode!=='sample';desc.textContent=rec.certainty+' · '+rec.description+'. The exported GLB is the procedural model shown on the table, not the separate curated Blender model.'}
 const oldSample=sample;sample=function(){if(!W||!H)return;M.paint(ctx,model(selected),W,H,az,el,zoom*.93);};
 const oldUpdate=updateAtom;updateAtom=function(){oldUpdate();sync();if(mode==='sample'&&!canvas.hidden)$('visualtag').textContent=records[selected.z-1].certainty+' · 3D illustration';};
 $('st-inspect').onclick=()=>{$('modes').querySelector('[data-mode="sample"]').click();document.querySelector('.workspace').scrollIntoView({block:'start',behavior:'auto'})};
 const style=$('st-style');try{if(localStorage.getItem('element-table-style')==='classic')style.value='classic'}catch{}
 function apply(){explore.classList.toggle('specimen-table',style.value==='specimens');try{localStorage.setItem('element-table-style',style.value)}catch{}}
 style.onchange=apply;apply();
 // Keep standard data/trend colours when a property is selected. Preserve user filters.
 const oldFilter=filter;filter=function(){oldFilter();explore.classList.toggle('st-trend',!!$('trend').value)};
 // Default to a subtle perspective on desktop, with a flat mobile view for touch scrolling.
 if(style.value==='specimens'&&matchMedia('(min-width: 1000px)').matches){is3d=true;$('tilt').value='12';$('zoom').value='95';camera();filter()}
 // The original viewer still loads curated GLBs for its existing 21 elements.
 // For all other elements the shared procedural mesh is already available in Canvas.
 sync();draw();
})();
