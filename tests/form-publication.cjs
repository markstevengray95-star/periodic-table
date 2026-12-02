/* Release gate for the actual alternate-form image library, not fixture PNGs. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
(async()=>{
 const root='assets/form-studio/',m=JSON.parse(fs.readFileSync(root+'manifest.json','utf8'));
 if(!m.complete){assert.equal(m.images.length,0);console.log('SKIP: alternate-form image library not published');return}
 assert.equal(m.renderer,'Blender Cycles');assert.equal(m.resolution,480);assert.equal(m.images.length,17);assert.match(m.source_commit,/^[a-f0-9]{40}$/);
 const seen=new Set();
 for(const r of m.images){
  assert.match(r.id,/^[a-z0-9-]+$/);assert.equal(r.file,String(r.z).padStart(3,'0')+'-'+r.symbol+'-'+r.id+'.png');assert.ok(!seen.has(r.file));seen.add(r.file);
  const b=fs.readFileSync(root+r.file);assert.equal(b.length,r.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);
 }
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://cdn.jsdelivr.net/**',r=>r.abort());
 const manifest=page.waitForResponse(r=>r.url().endsWith('/assets/form-studio/manifest.json')&&r.ok());
 await page.goto('http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});await manifest;
 const toggle=page.locator('#st-theatre-render-toggle'),image=page.locator('#st-theatre-render'),canvas=page.locator('#st-theatre-canvas');
 let prior=-1;
 for(const r of m.images){
  if(prior!==r.z){
   if(prior!==-1){await page.locator('#st-theatre-close').click();await page.locator('#st-theatre').waitFor({state:'hidden'})}
   await page.locator('#st-element').selectOption(String(r.z));await page.locator('#st-inspect').click();await page.locator('#st-open-theatre').click();
   prior=r.z;
  }
  const index=await page.evaluate(({z,id})=>ElementSpecimenForms.variants(DATA[z-1]).findIndex(v=>v.id===id),r);
  assert.ok(index>0,r.file+' maps to an existing alternate form');
  await page.locator('#st-theatre-form').selectOption(String(index));
  assert.ok(await canvas.isVisible());await toggle.waitFor({state:'visible'});await toggle.click();
  await image.waitFor({state:'visible'});await page.waitForFunction(()=>{const i=document.getElementById('st-theatre-render');return i.complete&&i.naturalWidth===480&&i.naturalHeight===480});
  assert.ok((await image.getAttribute('src')).endsWith('/'+r.file));
  assert.ok(await canvas.isHidden());await toggle.click();assert.ok(await canvas.isVisible());assert.ok(await image.isHidden());
  console.log('PASS form render',r.file);
 }
 await page.locator('#st-theatre-close').click();assert.deepEqual(errors,[]);
 console.log('PASS all 17 actual Blender alternate-form images and interactive return controls');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
