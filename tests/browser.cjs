// Run against a production server on port 3001.
const { chromium } = require('../.cache/qa/node_modules/playwright');
const assert = require('node:assert/strict');
(async () => {
 const browser = await chromium.launch({channel:'msedge',headless:true});
 const context = await browser.newContext();
 const page = await context.newPage();
 const errors = [];
 page.on('pageerror', e => errors.push(e.message));
 const go = path => page.goto((process.env.TEST_URL || 'http://127.0.0.1:3001')+path,{waitUntil:'domcontentloaded',timeout:60000});
 try {
  for (const width of (process.env.MOBILE_ONLY ? [390] : [1360,768,390])) {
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
  const fill = (name,value) => page.locator('form [name="'+name+'"]').fill(value);
  await fill('Customer name','Demo Customer');
  await fill('Phone number','03001234567');
  const flavour = p.locator('form [name="Flavour"]');
  if(await flavour.evaluate(e=>e.tagName==='SELECT')) await flavour.selectOption('Chocolate');
  else await flavour.fill('Chocolate');
  await fill('Weight (lb)','2');
  await fill('Street address','Test address');
  await fill('Area / locality','Test locality');
  const date = await page.locator('[name="Order date"]').getAttribute('min');
  await fill('Order date',date);
  await page.getByRole('button',{name:'Review Order',exact:true}).click();
  await page.getByRole('heading',{name:'Review your order'}).waitFor();
  const message = new URL(await page.getByRole('link',{name:'Continue to WhatsApp'}).getAttribute('href')).searchParams.get('text');
  assert(message.includes('Chocolate test design') && message.includes('Demo Customer'));
  await page.getByRole('button',{name:'Edit details',exact:true}).click();
  assert.equal(await page.locator('[name="Weight (lb)"]').inputValue(),'2');
  for(const path of ['/admin','/admin/cakes','/admin/categories','/admin/flavours','/admin/pricing','/admin/availability','/admin/gallery','/admin/settings']) {
   await go(path); await page.locator('.workspace h1').waitFor();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' overflow');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: responsive storefront pages, 8 admin pages, photo upload, saved design, order review, WhatsApp message and edit-details flow.');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
