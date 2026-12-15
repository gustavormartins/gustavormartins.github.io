import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:4173';
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
await mkdir('snapshots-next',{recursive:true});
try {
 for(const width of [1440,390,320]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const res=await page.goto(origin);assert(res?.ok());await page.locator('.liquid-project-row').first().waitFor();
  assert.equal(await page.locator('.liquid-project-row').count(),6);
  const rows=page.locator('.liquid-project-row');
  for(let i=0;i<6;i++){await rows.nth(i).click();await page.waitForTimeout(60);assert.equal(await rows.nth(i).getAttribute('aria-pressed'),'true');}
  await rows.nth(1).click();await page.getByRole('button',{name:'EN-US'}).click();assert.equal(await page.locator('html').getAttribute('lang'),'en-US');assert.equal(await rows.nth(1).getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'PT-BR'}).click();assert.equal(await page.locator('html').getAttribute('lang'),'pt-BR');
  await page.locator('.liquid-film-button').click();await page.locator('.liquid-media video').waitFor();
  assert(await page.locator('.liquid-links a[href="/opslens/"]').count());
  await page.screenshot({path:'snapshots-next/liquid-'+width+'.png',fullPage:true,animations:'disabled'});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow');
  assert.equal(errors.length,0,errors.join('; '));
  await page.reload();assert.equal(await page.locator('html').getAttribute('lang'),'pt-BR');
  for(const route of ['/cases/','/recrutador/','/jogar/','/opslens/']){const r=await page.goto(origin+route);assert(r?.ok(),route);assert(await page.locator('main').isVisible(),route);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),route+' overflow');}
  await context.close();
 }
}finally{await browser.close()}
console.log('Liquid project selection, locale, demo links, responsive and route checks passed');
