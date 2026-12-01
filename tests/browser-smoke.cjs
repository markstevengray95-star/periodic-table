/* Run against local HTTP server with Playwright installed. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});
 await page.locator('#element-page-marker').waitFor({state:'visible'});
 assert.equal(await page.locator('#table .tile').count(),118);
 await page.locator('#e11').click();assert.match(await page.locator('#atomtitle').innerText(),/Sodium/);
 await page.locator('#minus').click();assert.match(await page.locator('#atominfo').innerText(),/charge \+1/);
 await page.locator('#neutral').click();
 await page.locator('#enter-exhibit').click();await page.locator('#ex-back').waitFor({state:'visible'});await page.locator('#ex-back').click();
 async function open(group,id){const g=page.locator('[data-group="'+group+'"]');if(await g.getAttribute('aria-pressed')!=='true')await g.click();await page.locator('#nav [data-page="'+id+'"]').click();await page.locator('#'+id).waitFor({state:'visible'});assert.equal(await page.locator('main > section:not(.hidden)').count(),1,'one visible page: '+id)}
 await page.locator('#trend').selectOption('radius');await page.locator('#trend-plot svg').waitFor({state:'visible'});
 await page.locator('#reset').click();
 await open('explore','families');await open('explore','history');await open('explore','applications');
 await open('lab','reactions');await open('lab','bonding');
 await open('lab','crystals');await page.locator('#crystal-kind').selectOption('graphite');await page.locator('#crystal-neighbours').click();assert.match(await page.locator('#crystal-overlay').innerText(),/3 nearest neighbours/);
 await open('lab','compare');await page.locator('#ac-property').selectOption('ie');assert.ok(await page.locator('#ac-table tr').count()>2);
 await open('learn','learning');await page.locator('#learn-length').selectOption('5');await page.locator('#learn-start').click();await page.locator('#learn-task h3').waitFor({state:'visible'});assert.ok(await page.locator('#learn-check').isEnabled());
 await open('learn','games');await page.locator('#game-start').click();await page.locator('#game-stage button').first().click();assert.ok(await page.locator('#game-next').isEnabled());
 await open('learn','quiz');
 await open('teach','classroom');await page.locator('#class-reveal').click();assert.ok(await page.locator('#class-answer').isVisible());await page.locator('#class-generate').click();assert.ok(await page.locator('#class-print-answers').isEnabled());
 await page.setViewportSize({width:390,height:844});await open('explore','explore');assert.equal(await page.locator('#table .tile').count(),118);
 assert.deepEqual(errors,[],'uncaught browser errors');console.log('Desktop navigation, basic interactions and mobile table smoke checks passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
