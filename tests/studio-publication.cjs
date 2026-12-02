/* Test the published real Blender image pack, not mocked assets. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
(async()=>{
 const m=JSON.parse(fs.readFileSync('assets/studio/manifest.json','utf8'));
 if(!m.complete){console.log('SKIP: full studio pack not published');return}
 assert.equal(m.images.length,118);
 assert.equal(m.resolution,320);
 for(const r of m.images){
  const b=fs.readFileSync('assets/studio/'+r.file);
  assert.equal(b.length,r.bytes);
  assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);
 }
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/**',r=>r.abort());
  await page.goto('http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});
  await page.locator('#st-load-all').waitFor({state:'visible'});
  assert.ok(await page.locator('#table .st-art[data-render="blender"]').count()<118,'Do not eagerly load the entire image pack');
  await page.locator('#st-load-all').click();
  const revisions=await page.evaluate(()=>Object.fromEntries(DATA.map(e=>[e.z,ElementSpecimenCatalogue.record(e).materialRevision])));
  const compatible=m.images.filter(r=>(r.materialRevision??0)===revisions[r.z]);
  await page.waitForFunction(n=>document.querySelectorAll('#table .st-art[data-render="blender"]').length===n,compatible.length,{timeout:60000});
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('#table .st-art[data-render="blender"]')).every(i=>i.complete&&i.naturalWidth===320&&i.naturalHeight===320));
  assert.equal(await page.locator('#table .tile').count(),118);
  assert.equal(await page.locator('#st-render-status').innerText(),compatible.length+' Blender-rendered previews · '+(118-compatible.length)+' local previews');
  for(const r of m.images.filter(r=>(r.materialRevision??0)!==revisions[r.z]))assert.equal(await page.locator('#e'+r.z+' .st-art').getAttribute('data-render'),null);
  await page.locator('#st-element').selectOption('79');
  assert.match(await page.locator('#st-summary').innerText(),/Gold/);
  await page.locator('#st-inspect').click();
  await page.locator('#st-open-theatre').click();
  assert.match(await page.locator('#st-theatre-title').innerText(),/Gold/);
  await page.locator('#st-theatre-close').click();
  assert.deepEqual(errors,[]);
  console.log('PASS original Blender PNG hashes, compatible preview loading and stale material rejection; specimen inspection preserved');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
