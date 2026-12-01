/* Phase 17: keyboard access, explicit render quality, navigation and reduced-motion preferences. */
(()=>{
 const main=document.querySelector('main'),visual=document.querySelector('.visual'),motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
 main.id='element-main';main.tabIndex=-1;
 const skip=document.createElement('a');skip.href='#element-main';skip.className='element-skip';skip.textContent='Skip to main content';document.body.prepend(skip);skip.addEventListener('click',()=>main.focus());
 const controls=document.createElement('div');controls.className='element-access-controls';
 controls.innerHTML='<button id="element-zoom-out" aria-label="Zoom out atomic model">−</button><button id="element-zoom-in" aria-label="Zoom in atomic model">+</button><button id="element-turn-left" aria-label="Rotate atomic model left">←</button><button id="element-turn-right" aria-label="Rotate atomic model right">→</button><label>Graphics <select id="element-quality"><option value="1">Battery saver</option><option value="1.5">Balanced</option><option value="2">High detail</option></select></label><span class="element-access-note">Controls apply to the illustrative canvas; Blender models have their own camera controls.</span>';
 visual.after(controls);
 const prefs=document.createElement('div');prefs.className='element-access-controls';
 prefs.innerHTML='<label><input type="checkbox" id="element-reduce-motion"> Reduce automatic motion</label><label><input type="checkbox" id="element-large-text"> Larger text</label>';
 document.querySelector('.element-navigation').append(prefs);
 const state={};try{Object.assign(state,JSON.parse(localStorage.getItem('element-accessibility-v1')||'{}'))}catch(e){}
 const reduced=$('element-reduce-motion'),large=$('element-large-text'),quality=$('element-quality');
 reduced.checked=typeof state.motion==='boolean'?state.motion:motionQuery.matches;large.checked=!!state.large;quality.value=['1','1.5','2'].includes(String(state.quality))?String(state.quality):'1.5';
 function persist(){try{localStorage.setItem('element-accessibility-v1',JSON.stringify({motion:reduced.checked,large:large.checked,quality:quality.value}))}catch(e){}}
 function setMotion(){document.body.classList.toggle('element-reduced-motion',reduced.checked);document.body.classList.toggle('element-flat-tiles',reduced.checked);if(reduced.checked&&spin){$('spin').click()}for(const v of document.querySelectorAll('model-viewer'))if(reduced.checked)v.removeAttribute('auto-rotate');syncAtomAnimation()}
 function setQuality(){atomQuality=+quality.value;resize()}
 function apply(){setMotion();document.body.classList.toggle('element-large-text',large.checked);setQuality();persist()}
 reduced.onchange=apply;large.onchange=apply;quality.onchange=apply;
 function updateCamera(action){if(canvas.hidden)return;if(spin)$('spin').click();action();draw()}
 $('element-zoom-out').onclick=()=>updateCamera(()=>zoom=Math.max(.55,zoom/1.15));$('element-zoom-in').onclick=()=>updateCamera(()=>zoom=Math.min(2.4,zoom*1.15));$('element-turn-left').onclick=()=>updateCamera(()=>az-=.18);$('element-turn-right').onclick=()=>updateCamera(()=>az+=.18);
 canvas.addEventListener('keydown',e=>{const actions={ArrowLeft:()=>az-=.15,ArrowRight:()=>az+=.15,ArrowUp:()=>el=Math.max(-1.4,el-.15),ArrowDown:()=>el=Math.min(1.4,el+.15),'+':()=>zoom=Math.min(2.4,zoom*1.12),'=':()=>zoom=Math.min(2.4,zoom*1.12),'-':()=>zoom=Math.max(.55,zoom/1.12),Home:()=>{az=.5;el=.22;zoom=1}};if(actions[e.key]){e.preventDefault();updateCamera(actions[e.key])}});
 function visibleControls(){for(const b of controls.querySelectorAll('button'))b.disabled=canvas.hidden}
 new MutationObserver(visibleControls).observe(canvas,{attributes:true,attributeFilter:['hidden']});visibleControls();
 const map=new Map(DATA.map(e=>[e.r+':'+e.c,e]));
 table.addEventListener('keydown',e=>{const b=e.target.closest('.tile');if(!b||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;const z=+b.id.slice(1),a=DATA[z-1];if(!a)return;e.preventDefault();let target=null;if(e.key==='Home'||e.key==='End'){const row=DATA.filter(v=>v.r===a.r).sort((x,y)=>x.c-y.c);target=e.key==='Home'?row[0]:row.at(-1)}else{let dr=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0,dc=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;let r=a.r+dr,c=a.c+dc;while(r>=1&&r<=10&&c>=1&&c<=18){target=map.get(r+':'+c);if(target)break;r+=dr;c+=dc}}if(target)$('e'+target.z)?.focus()});
 const oldPage=page;page=function(p){oldPage(p);syncAtomAnimation();const heading=$(p)?.querySelector('h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}};
 const nav=$('nav');nav.setAttribute('aria-label','Chemistry explorer sections');document.querySelectorAll('canvas').forEach(c=>{if(!c.getAttribute('aria-label'))c.setAttribute('aria-label','Interactive scientific diagram')});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const v of document.querySelectorAll('model-viewer'))v.removeAttribute('auto-rotate')});
 // Keep reduced-motion preference in sync with newly created specimen viewers.
 new MutationObserver(records=>{if(!reduced.checked)return;for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1){if(n.matches('model-viewer'))n.removeAttribute('auto-rotate');n.querySelectorAll('model-viewer').forEach(v=>v.removeAttribute('auto-rotate'))}}).observe(visual,{childList:true,subtree:true});
 apply();
})();
