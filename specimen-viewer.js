/* Phase 2: optional Blender GLB renderer; existing canvas is the fallback. */
(() => {
  const models = window.ELEMENT_MODELS || {};
  const visual = document.querySelector('.visual');
  const options = document.createElement('div');
  options.className = 'controls';
  options.hidden = true;
  const choice = document.createElement('select');
  choice.setAttribute('aria-label', 'Select specimen');
  const fallback = document.createElement('button');
  fallback.textContent = 'Use illustration';
  const status = document.createElement('span');
  status.className = 'notice';
  status.setAttribute('aria-live', 'polite');
  options.append(choice, fallback, status);
  visual.after(options);
  let viewer, generation = 0, key = '', element = '', useFallback = false, modulePromise, timeout, objectURL;
  const showCanvas = () => {
    clearTimeout(timeout); timeout = null;
    canvas.hidden = false;
    if (viewer) { viewer.remove(); viewer = null; }
    if (objectURL) { URL.revokeObjectURL(objectURL); objectURL = null; }
    visual.querySelector('.hint').hidden = false;
  };
  function library() {
    if (!modulePromise) modulePromise = import('https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js')
      .then(() => customElements.whenDefined('model-viewer'))
      .catch(error => { modulePromise = null; throw error; });
    return modulePromise;
  }
  async function render() {
    const version = ++generation;
    showCanvas();
    const curated = Array.isArray(models[selected.s]) ? models[selected.s] : [];
    const generated = window.ElementSpecimenCatalogue && window.ElementSpecimenMesh ? window.ElementSpecimenCatalogue.record(selected) : null;
    const entries = generated ? [...curated, {label: generated.name+' · procedural PBR model', generated}] : curated;
    options.hidden = mode !== 'sample';
    if (mode !== 'sample') return;
    choice.hidden = entries.length < 2;
    fallback.hidden = !entries.length;
    if (!entries.length) {
      status.textContent = 'Interactive 3D specimen illustration available. Drag to rotate or export its GLB. Curated Blender specimen not available for this element.';
      return;
    }
    if (element !== selected.s) {
      element = selected.s;
      useFallback = curated.length === 0;
      choice.replaceChildren(...entries.map((item,i) => new Option(item.label, i)));
    }
    fallback.textContent = useFallback ? 'Open enhanced 3D viewer' : 'Use local 3D illustration';
    if (useFallback) { status.textContent = 'Local rotatable 3D model. Enhanced lighting is available in the optional 3D viewer.'; return; }
    if (location.protocol === 'file:') {
      status.textContent = 'Open via the local web server or a deployed site to view GLB assets.';
      return;
    }
    const entry = entries[Number(choice.value) || 0];
    status.textContent = 'Loading 3D specimen…';
    timeout = setTimeout(() => { if (version === generation) { generation++; showCanvas(); status.textContent = 'Model loading timed out. Showing the original illustration.'; } }, 20000);
    try {
      await library();
      if (version !== generation) return;
      const v = document.createElement('model-viewer');
      viewer = v;
      v.setAttribute('alt', entry.label + ' — illustrative 3D model');
      v.setAttribute('camera-controls','');
      v.setAttribute('loading','eager');
      v.setAttribute('interaction-prompt','none');
      v.setAttribute('shadow-intensity','0.8');
      v.setAttribute('exposure','1');
      v.setAttribute('environment-image','neutral');
      v.setAttribute('camera-orbit','35deg 70deg auto');
      if (spin && !document.hidden && !document.body.classList.contains('element-reduced-motion')) v.setAttribute('auto-rotate','');
      v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;';
      visual.append(v);
      v.addEventListener('load', () => {
        if (version !== generation) return;
        clearTimeout(timeout); timeout = null;
        v.style.opacity = '1'; v.style.pointerEvents = 'auto';
        canvas.hidden = true; visual.querySelector('.hint').hidden = true;
        $('visualtag').textContent = entry.generated ? 'Procedural PBR specimen · '+entry.generated.certainty : 'Blender specimen · illustrative, not a photograph';
        status.textContent = entry.label + ' · drag to orbit, scroll or pinch to zoom';
      }, {once:true});
      v.addEventListener('error', () => {
        if (version !== generation) return;
        showCanvas(); status.textContent = 'Model unavailable. Showing the original illustration.';
      }, {once:true});
      if(entry.generated){const bytes=ElementSpecimenMesh.glb(ElementSpecimenMesh.build(entry.generated),entry.generated);objectURL=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));v.src=objectURL;}else v.src = entry.file;

    } catch (error) {
      if (version !== generation) return;
      showCanvas(); status.textContent = '3D viewer could not load. The original illustration remains available.';
    }
  }
  function sync() {
    const current = mode + ':' + selected.s;
    if (key !== current) { key = current; render(); }
    else if (viewer && canvas.hidden) $('visualtag').textContent = objectURL ? 'Procedural PBR specimen · illustrative' : 'Blender specimen · illustrative, not a photograph';
  }
  const baseUpdate = updateAtom;
  updateAtom = function() { baseUpdate(); sync(); };
  choice.addEventListener('change', () => { useFallback=false; render(); });
  fallback.addEventListener('click', () => { useFallback = !useFallback; render(); });
  $('spin').addEventListener('click', () => { if(viewer) viewer.toggleAttribute('auto-rotate',spin); });
  $('resetatom').addEventListener('click', () => {
    if (viewer) { viewer.cameraOrbit = '35deg 70deg auto'; viewer.fieldOfView = 'auto'; viewer.cameraTarget = 'auto auto auto'; viewer.jumpCameraToGoal(); }
  });
  const oldPage=page;
  page=function(p){
    if(p!=='explore'){generation++;showCanvas();key='';}
    oldPage(p);
    if(p==='explore')sync();
  };
  sync();
})();
