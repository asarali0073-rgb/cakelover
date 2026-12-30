// Run against a production server on port 3001.
const { chromium } = require('../.cache/qa/node_modules/playwright');
const assert = require('node:assert/strict');
(async () => {
 const browser = await chromium.launch({channel:'msedge',headless:true});
 const context = await browser.newContext();
 const page = await context.newPage();
 const errors = [];
 page.on('pageerror', e => errors.push(e.message));
 const go = path => page.goto('http://127.0.0.1:3001'+path);
 try {
  for (const width of [1360,768,390]) {
   await page.setViewportSize({width,height:900});
   for(const path of ['/','/occasions','/occasions/birthday','/cakes','/custom-cake','/cart','/about','/contact']) {
    assert.equal((await go(path)).status(),200);
    await page.locator('h1').first().waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' overflow');
   }
  }
  await go('/admin/occasions');
  await page.locator('[name=user]').fill('demo');
  await page.locator('[name=pass]').fill('demo');
  await page.getByRole('button',{name:'Login',exact:true}).click();
  await page.getByRole('button',{name:'Edit Birthday',exact:true}).click();
  await page.locator('input[type=file]').setInputFiles('public/2.webp');
  await page.locator('.preview').waitFor();
  await page.locator('textarea').last().fill('Chocolate test design');
  await page.getByRole('button',{name:'Save occasion',exact:true}).click();
  await page.getByRole('button',{name:'Edit Birthday',exact:true}).waitFor();
  await go('/occasions/birthday');
  await page.getByText('Chocolate test design',{exact:true}).waitFor();
  await page.getByRole('link',{name:'Customize this cake'}).click();
  assert.equal(await page.locator('[name="Cake description"]').inputValue(),'Chocolate test design');
  for(const path of ['/admin','/admin/cakes','/admin/categories','/admin/flavours','/admin/pricing','/admin/availability','/admin/gallery','/admin/settings']) {
   await go(path); await page.locator('.workspace h1').waitFor();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' overflow');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: 24 responsive page checks, 8 admin pages, photo upload, persistence and custom order details.');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
