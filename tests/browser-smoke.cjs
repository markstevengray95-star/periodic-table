/* Run against local HTTP server with Playwright installed. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const errors=[],initialModels=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/\.glb(?:\?|$)/.test(r.url()))initialModels.push(r.url())});
 // Core interaction checks must not depend on the availability of an external CDN.
 await page.route('https://cdn.jsdelivr.net/**',route=>route.abort());
 page.setDefaultTimeout(12000);
 await page.goto('http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});
 await page.locator('#element-page-marker').waitFor({state:'visible'});
 assert.equal(await page.locator('#table .tile').count(),118);
 assert.equal(initialModels.length,0,'Initial load must not download specimen GLBs');
 await page.locator('#e11').click();assert.match(await page.locator('#atomtitle').innerText(),/Sodium/);
 await page.locator('#minus').click();assert.match(await page.locator('#atominfo').innerText(),/charge \+1/);
 await page.locator('#neutral').click();
 await page.locator('#enter-exhibit').click();await page.locator('#ex-back').waitFor({state:'visible'});
 await page.waitForFunction(()=>document.querySelector('.visual canvas').hidden===false);
 await page.locator('#ex-back').click();
 console.log('PASS atomic studio, ion editing and exhibition fallback');
 async function open(group,id){const g=page.locator('[data-group="'+group+'"]');if(await g.getAttribute('aria-pressed')!=='true')await g.click();await page.locator('#nav [data-page="'+id+'"]').click();await page.locator('#'+id).waitFor({state:'visible'});assert.equal(await page.locator('main > section:not(.hidden)').count(),1,'one visible page: '+id);console.log('PASS navigation '+id)}
 await page.locator('#trend').selectOption('radius');await page.locator('#trend-plot svg').waitFor({state:'visible'});
 await page.locator('#reset').click();
 await open('explore','museum');
 assert.equal(await page.locator('#mw-directory button[data-station]').count(),12);
 if(await page.locator('#mw-stage').isVisible()){
  const before=await page.locator('.mw-dot').evaluate(e=>e.style.top);
  await page.locator('#mw-controls [data-move="forward"]').click();
  assert.notEqual(await page.locator('.mw-dot').evaluate(e=>e.style.top),before);
  await page.locator('#mw-mode').click();
  console.log('PASS WebGL museum initialisation and movement');
 }else{console.log('Museum WebGL unavailable on CI runner; verifying guided mode');}
 assert.ok(await page.locator('#mw-guide').isVisible());
 await page.locator('[data-station="carbon"]').click();assert.match(await page.locator('#mw-detail-title').innerText(),/Carbon/);
 assert.match(await page.locator('#mw-progress').innerText(),/1 of 12/);
 await page.locator('#mw-open').click();assert.match(await page.locator('#atomtitle').innerText(),/Carbon/);
 await open('explore','museum');assert.match(await page.locator('#mw-detail-title').innerText(),/Carbon/);
 await page.locator('[data-station="reaction"]').click();await page.locator('#mw-open').click();assert.ok(await page.locator('#reactions').isVisible());
 await open('explore','museum');assert.match(await page.locator('#mw-progress').innerText(),/2 of 12/);
 console.log('PASS museum guided view, visit tracking, specimen and reaction links');
 await open('explore','families');await open('explore','history');await open('explore','applications');
 await open('explore','objects');
 assert.equal(await page.locator('#obj-parts button').count(),8);
 await page.locator('#obj-mode').selectOption('cutaway');assert.ok(await page.locator('#obj-separation').isDisabled());
 await page.locator('#obj-parts [data-part="chip"]').click();assert.match(await page.locator('#obj-title').innerText(),/Processor/);
 await page.locator('#obj-mode').selectOption('isolated');assert.equal(await page.locator('#obj-markers button').count(),1);
 await page.locator('#obj-right').click();await page.locator('#obj-in').click();
 await page.locator('#obj-element').click();assert.match(await page.locator('#atomtitle').innerText(),/Silicon/);
 await open('explore','objects');await page.locator('#obj-kind').selectOption('solar');assert.equal(await page.locator('#obj-parts button').count(),7);
 await page.locator('#obj-mode').selectOption('exploded');assert.ok(await page.locator('#obj-separation').isEnabled());
 await page.locator('#obj-separation').fill('85');await page.locator('#obj-answers button').first().click();assert.equal(await page.locator('#obj-feedback').innerText(),'Correct.');
 await page.locator('#obj-kind').selectOption('mri');assert.equal(await page.locator('#obj-parts button').count(),6);
 console.log('PASS 3D object components, isolated and cutaway views, material link and knowledge check');
 await open('lab','reactions');await open('lab','bonding');
 await open('lab','crystals');await page.locator('#crystal-kind').selectOption('graphite');await page.locator('#crystal-neighbours').click();assert.match(await page.locator('#crystal-overlay').innerText(),/3 nearest neighbours/);
 await open('lab','compare');await page.locator('#ac-property').selectOption('ie');assert.ok(await page.locator('#ac-table tr').count()>2);
 const download=page.waitForEvent('download');await page.locator('#ac-csv').click();assert.equal((await download).suggestedFilename(),'ELEMENT-comparison.csv');
 await open('learn','learning');await page.locator('#learn-level').selectOption('GCSE');await page.locator('#learn-topic').selectOption('Atomic structure');await page.locator('#learn-length').selectOption('5');await page.locator('#learn-start').click();await page.locator('#learn-task h3').waitFor({state:'visible'});assert.ok(await page.locator('#learn-check').isEnabled());
 const input=page.locator('#learn-task input');assert.equal(await input.count(),1);await input.fill('1');await page.locator('#learn-check').click();assert.ok(await page.locator('#learn-next').isEnabled());assert.equal(await page.locator('#learn-attempts').innerText(),'1');
 await open('learn','games');await page.locator('#game-start').click();await page.locator('#game-stage button').first().click();assert.ok(await page.locator('#game-next').isEnabled());
 await open('learn','curriculum');
 await page.locator('#cur-course').selectOption('combined');assert.equal(await page.locator('#cur-list article').count(),37);
 await page.locator('#cur-course').selectOption('chemistry');assert.equal(await page.locator('#cur-list article').count(),40);
 await page.locator('#cur-filter').selectOption('gap');assert.equal(await page.locator('#cur-list article').count(),10);
 await page.locator('#cur-course').selectOption('alevel');await page.locator('#cur-filter').selectOption('all');assert.equal(await page.locator('#cur-list article').count(),19);
 await page.locator('#cur-search').fill('3.1.1.3');assert.equal(await page.locator('#cur-list article').count(),1);
 await page.locator('#cur-list button').first().click();assert.equal(await page.locator('#learn-level').inputValue(),'A-level');assert.equal(await page.locator('#learn-topic').inputValue(),'Electron arrangements');
 console.log('PASS AQA curriculum filters and qualification-aware activity link');
 await open('learn','quiz');
 await open('teach','classroom');await page.locator('#class-reveal').click();assert.ok(await page.locator('#class-answer').isVisible());await page.locator('#class-generate').click();assert.ok(await page.locator('#class-print-answers').isEnabled());
 await page.locator('#class-demo').waitFor({state:'hidden'});await page.locator('#class-next').click();await page.locator('#class-demo').click();await page.locator('#class-return').waitFor({state:'visible'});await page.locator('#class-return').click();assert.match(await page.locator('#class-step-title').innerText(),/Model/);
 await open('teach','live');
 await page.route('**/api/element-live',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Live rooms are not configured yet.',configured:false})}));
 await page.locator('#live-code').fill('ABCD2345');await page.locator('#live-join').click();
 await page.waitForFunction(()=>document.querySelector('#live-status').textContent.includes('not configured'));
 assert.ok(await page.locator('#live-entry').isVisible());assert.ok(await page.locator('#live-room').isHidden());
 await page.unroute('**/api/element-live');
 console.log('PASS live classroom unavailable-service fallback');
 await open('teach','help');assert.match(await page.locator('#help').innerText(),/Privacy and local storage/);
 await page.setViewportSize({width:390,height:844});
 assert.ok(await page.locator('#help-clear').isVisible());assert.ok(await page.locator('#help').evaluate(e=>e.scrollWidth<=e.clientWidth+4));
 console.log('PASS privacy guide and mobile help layout');
await open('explore','explore');assert.equal(await page.locator('#table .tile').count(),118);
 await page.locator('#e1').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.locator(':focus').getAttribute('id'),'e2');
 assert.deepEqual(errors,[],'uncaught browser errors');console.log('Desktop navigation, basic interactions and mobile table smoke checks passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
