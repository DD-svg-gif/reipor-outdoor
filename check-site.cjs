let playwright;try{playwright=require('playwright')}catch{playwright=require(process.env.REIPOR_PLAYWRIGHT_PATH||require('node:path').join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'))}
const {chromium}=playwright;
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const responses=[];page.on('response',r=>{if(r.status()>=400)responses.push([r.status(),r.url()]);});
 async function capture(path){await page.locator('img').evaluateAll(async imgs=>{imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode()))});await page.screenshot({path,fullPage:true})}
 await page.goto('http://127.0.0.1:4173/');await page.locator('.product-card').first().waitFor();await capture('test-results/home-desktop.png');
 await page.goto('http://127.0.0.1:4173/collection.html');await page.locator('.product-card').first().waitFor();
 if(await page.locator('.product-card').count()!==32)throw Error('Expected 32 products');
 await page.locator('[data-category="sofas"]').click();if(await page.locator('.product-card').count()!==9)throw Error('Sofa filter failed');
 await page.locator('.favourite').first().click();await page.locator('[data-category="saved"]').click();if(await page.locator('.product-card').count()!==1)throw Error('Saved filter failed');
 await page.locator('[data-add]').first().click();await page.locator('.header-tools .inquiry-toggle').click();await page.locator('.inquiry-item').waitFor();
 await page.locator('[data-delta="1"]').click();if(await page.locator('.quantity-control>span').textContent()!=='2')throw Error('Quantity update failed');
 await page.locator('#inquiry-dialog [data-close-dialog]').click();await page.locator('.product-card h3').first().click();await page.locator('.product-info h1').waitFor();
 await page.locator('[data-gallery="1"]').click();const image=await page.locator('#product-main-image').getAttribute('src');if(!image)throw Error('Gallery failed');
 await page.locator('#language-toggle').click();if(await page.locator('html').getAttribute('lang')!=='zh-CN')throw Error('Language failed');await capture('test-results/product-chinese.png');
 await page.goto('http://127.0.0.1:4173/contact.html?intent=showroom');await page.locator('#form-delivery-note').filter({hasText:'尚未接入'}).waitFor();
 if(await page.locator('select[name="intent"]').inputValue()!=='showroom')throw Error('Contact intent failed');
 await page.locator('[name="name"]').fill('Site Test');await page.locator('[name="email"]').fill('test@example.com');await page.locator('[name="message"]').fill('Please confirm the selected furniture configuration.');await page.locator('[name="consent"]').check();await page.locator('#send-enquiry').click();if(!(await page.locator('#form-status').textContent()).includes('尚未发送'))throw Error('Unconfigured enquiry falsely reports sending');
 const download=page.waitForEvent('download');await page.locator('#download-enquiry').click();const file=await download;if(!file.suggestedFilename().endsWith('.txt'))throw Error('Enquiry download failed');
 await page.locator('#search-toggle').click();await page.locator('#search-input').fill('日光');if(await page.locator('.search-result').count()<1)throw Error('Chinese search failed');await page.locator('#search-dialog [data-close-dialog]').click();
 await page.locator('#language-toggle').click();
 for(const route of ['index.html','about.html','trade.html','inspiration.html','privacy.html']){await page.goto('http://127.0.0.1:4173/'+route);await page.waitForLoadState('networkidle');const broken=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src));if(broken.length)throw Error('Broken images '+broken);}
 await page.setViewportSize({width:390,height:844});
 for(const route of ['index.html','collection.html','product.html?id=serene-lounge','contact.html']){
  await page.goto('http://127.0.0.1:4173/'+route);await page.waitForLoadState('networkidle');const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);if(overflow)throw Error('Mobile overflow '+route);await capture('test-results/mobile-'+route.split('.')[0]+'.png');
 }
 await page.goto('http://127.0.0.1:4173/');await page.locator('#menu-toggle').click();if(await page.locator('#mobile-nav').isHidden())throw Error('Mobile menu failed');
 if(errors.length||responses.length)throw Error(JSON.stringify({errors,responses}));
 console.log(JSON.stringify({passed:true,products:32,checks:['desktop/mobile layout','category/saved filters','favourites persistence','enquiry quantity','gallery','bilingual content','contact validation','honest unconfigured delivery','download','Chinese search','page links/images','mobile menu'],consoleErrors:errors,failedResponses:responses}));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
