import { chromium } from 'playwright-core';
import { mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:4173';
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await mkdir('snapshots-next',{recursive:true});
const artPath='out/assets/liquid-original.png';
const artPresent=existsSync(artPath);
if(artPresent)assert.equal(createHash('sha256').update(await readFile(artPath)).digest('hex'),'45dd5e51ad62a6517451155be73439d1d0a360d68675bedca4948d157ed97175','exact Figma image checksum');
else console.warn('RELEASE BLOCKER: original Figma artwork not committed.');
const logoPath='out/assets/blohsh-logo-transparente.webm';
const logoPresent=existsSync(logoPath);
if(logoPresent){
 const content=await readFile(logoPath);
 assert.equal(createHash('sha256').update(content).digest('hex'),'0ed9e80b75196eafa0904002e934be83478214ad174dced452e3d02dfa67e012','original transparent logo checksum');
}else console.warn('RELEASE BLOCKER: original transparent WebM is not yet committed.');

try {
 const gpu=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 const gp=await gpu.newPage();const gpuErrors=[];gp.on('pageerror',e=>gpuErrors.push(e.message));
 await gp.goto(origin);await gp.locator('.liquid-site[data-hydrated="true"]').waitFor();
 assert.equal(await gp.locator('.liquid-desktop a').count(),2,'header contains only Work and About');assert.equal(await gp.locator('.liquid-desktop a[href^="/recrutador/"]').count(),0,'no duplicate resume shortcut in header');
 await gp.locator('.liquid-gl.ready[data-geometry="swept-mesh"]').waitFor({timeout:20000});assert(Number(await gp.locator('.liquid-gl').getAttribute('data-vertices'))>10000,'actual 3D mesh geometry');// CI uses SwiftShader, not a hardware GPU. Keep the full 30-frame requirement
 // while allowing software rendering and collecting evidence if the scene stalls.
 try {
  await gp.waitForFunction(()=>Number(document.querySelector('.liquid-gl')?.dataset.frames)>=30,undefined,{timeout:90000,polling:250});
 } catch(error) {
  console.error('WebGL frame diagnostic',await gp.evaluate(()=>{const c=document.querySelector('.liquid-hero .liquid-gl');return {dataset:c?{...c.dataset}:null,visible:!document.hidden,viewport:[innerWidth,innerHeight],canvas:c?[c.width,c.height]:null}}),gpuErrors);
  await gp.screenshot({path:'snapshots-next/webgl-frame-timeout.png'}).catch(()=>{});
  throw error;
 }
 console.log('3D mesh rendered at least 30 frames under SwiftShader');
 assert.equal(await gp.locator('.liquid-gl').getAttribute('data-geometry-source'),'precompiled');
 assert.equal(await gp.locator('.liquid-gl').getAttribute('data-vertices'),'17835');
 assert.equal(await gp.locator('.liquid-gl').getAttribute('data-engine'),'webgl');
 console.log('LIQUID PERFORMANCE (software GPU; not a hardware benchmark)',await gp.locator('.liquid-gl').evaluate(el=>({...el.dataset})));
 if(logoPresent){await gp.locator('.liquid-logo video').waitFor();await gp.waitForFunction(()=>{const v=document.querySelector('.liquid-logo video');return v?.videoWidth===720&&v.videoHeight===720&&v.currentTime>0&&!v.paused},{},{timeout:15000});}
 await gp.screenshot({path:'snapshots-next/liquid-webgl.png',animations:'disabled'});
 await gp.getByRole('button',{name:'Pausar animação'}).click();await gp.locator('.liquid-gl.ready').waitFor({state:'hidden'});if(logoPresent)await gp.waitForFunction(()=>document.querySelector('.liquid-logo video')?.paused===true);
 await gp.getByRole('button',{name:'Reproduzir animação'}).click();await gp.locator('.liquid-gl.ready[data-rendered="true"]').waitFor();if(logoPresent)await gp.waitForFunction(()=>document.querySelector('.liquid-logo video')?.paused===false);
 await gp.getByRole('button',{name:'Menu +',exact:true}).click();await gp.waitForURL('**/menu/?*');await gp.getByRole('dialog',{name:'Menu'}).waitFor();assert.equal(await gp.locator('.liquid-hero').count(),0,'menu has no underlying home');await gp.locator('#liquid-menu .liquid-gl[data-geometry="swept-mesh"]').waitFor({timeout:20000});assert(await gp.locator('.liquid-menu-social a').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)<=15),'compact social navigation');assert(await gp.locator('.liquid-menu-brand span').evaluate(el=>getComputedStyle(el).letterSpacing==='normal'||getComputedStyle(el).letterSpacing==='0px'),'brand letter spacing');await gp.screenshot({path:'snapshots-next/figma-fullscreen-menu-1440.png',animations:'disabled'});
 const menuDialog=gp.locator('#liquid-menu');
 assert.equal(await menuDialog.locator('a[href^="/recrutador/"]').count(),1,'resume remains accessible exactly once in the fullscreen menu');
 const menuCanvas=menuDialog.locator('.liquid-gl');
 const routeTransforms=new Set();
 for(const id of ['home','work','about','contact']){
  const link=gp.locator('.liquid-menu-links a[data-route="'+id+'"]');
  await link.hover();
  await gp.waitForFunction(id=>{const m=document.querySelector('#liquid-menu');const c=m?.querySelector('canvas');return m?.getAttribute('data-route-preview')===id&&c?.dataset.menuPose===id&&Number(c.dataset.menuPoseProgress)>=.9},id,{timeout:90000});
  assert.equal(await menuDialog.locator('.liquid-menu-route-mark[data-active=true]').getAttribute('data-route'),id);
  assert.equal(await link.getAttribute('data-preview'),'true');
  routeTransforms.add(await menuCanvas.getAttribute('data-menu-pose-transform'));
 }
 assert.equal(routeTransforms.size,4,'four distinct live 3D transforms');
 await gp.locator('.liquid-menu-close').hover();
 await gp.waitForFunction(()=>{const m=document.querySelector('#liquid-menu');const c=m?.querySelector('canvas');return m?.getAttribute('data-route-preview')==='none'&&c?.dataset.menuPose==='none'&&Number(c.dataset.menuPoseProgress)>=.9},undefined,{timeout:90000});
 await gp.locator('.liquid-menu-links a[data-route="work"]').focus();
 await gp.waitForFunction(()=>document.querySelector('#liquid-menu')?.getAttribute('data-route-preview')==='work');
 await gp.locator('.liquid-menu-close').focus();
 await gp.waitForFunction(()=>document.querySelector('#liquid-menu')?.getAttribute('data-route-preview')==='none');
 for(const id of ['github','linkedin','resume']){
  const link=gp.locator('.liquid-menu-social a[data-destination="'+id+'"]');
  await link.hover();
  await gp.waitForFunction(id=>document.querySelector('#liquid-menu')?.getAttribute('data-social-preview')===id,id);
  assert.equal(await menuDialog.locator('.liquid-menu-destination-mark[data-active=true]').getAttribute('data-destination'),id);
  await gp.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.liquid-menu-destination-shade')).opacity)>=.95);
  await gp.screenshot({path:'snapshots-next/menu-hover-'+id+'.png',animations:'disabled'});
 }
 await gp.locator('.liquid-menu-close').hover();
 await gp.waitForFunction(()=>document.querySelector('#liquid-menu')?.getAttribute('data-social-preview')==='none');
 await gp.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.liquid-menu-destination-shade')).opacity)===0);
 assert.equal(await menuDialog.locator('.liquid-menu-destination-mark[data-active=true]').count(),0);
 assert.equal(await menuDialog.locator('.liquid-gl[data-geometry="swept-mesh"]').count(),1,'3D scene preserved');
 await gp.locator('.liquid-menu-social a[data-destination="github"]').focus();
 await gp.waitForFunction(()=>document.querySelector('#liquid-menu')?.getAttribute('data-social-preview')==='github');
 await gp.locator('.liquid-menu-close').focus();
 await gp.waitForFunction(()=>document.querySelector('#liquid-menu')?.getAttribute('data-social-preview')==='none');
await gp.keyboard.press('Escape');await gp.waitForURL(u=>u.pathname==='/');await gp.locator('#liquid-menu').waitFor({state:'detached'});await gp.waitForFunction(()=>document.activeElement?.classList.contains('liquid-menu-button'));assert.equal(gpuErrors.length,0,gpuErrors.join('; '));
 await gp.goto(origin+'/work/?lang=pt');
 await gp.locator('.liquid-site[data-hydrated="true"]').waitFor();
 const projectCanvas=gp.locator('.liquid-project-stage canvas');
 await projectCanvas.waitFor();
 const projectTransforms=new Set();
 for(const [index,id] of ['sales','opslens','blast','salinha','blohshos','replica'].entries()){
  const row=gp.locator('.liquid-project-row').nth(index);
  await row.focus();await row.click();
  await gp.waitForFunction(id=>{const f=document.querySelector('.liquid-feature');const c=f?.querySelector('canvas');return f?.getAttribute('data-active-project')===id&&c?.dataset.projectPose===id&&Number(c.dataset.projectPoseProgress)>=.9},id,{timeout:90000});
  projectTransforms.add(await projectCanvas.getAttribute('data-project-pose-transform'));
  assert.equal(await gp.locator('.liquid-project-stage canvas').count(),1,'one persistent project canvas');
 }
 assert.equal(projectTransforms.size,6,'six distinct project poses');
 await gp.getByRole('button',{name:'Pausar animação'}).click();
 await gp.locator('.liquid-project-stage .liquid-gl.ready').waitFor({state:'hidden'});
 assert(await gp.locator('.liquid-project-stage .liquid-art-poster').isVisible());
 assert.equal(gpuErrors.length,0,gpuErrors.join('; '));await gpu.close();
 // Explicit WebGPU opt-in on a browser without a GPU API must return to WebGL.
 const noGpu=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 await noGpu.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:undefined,configurable:true}));
 const ng=await noGpu.newPage();await ng.goto(origin+'/?engine=webgpu');
 await ng.locator('.liquid-gl.ready[data-engine="webgl"][data-requested-engine="webgpu"]').waitFor({timeout:90000});
 assert.equal(await ng.locator('.liquid-gl').getAttribute('data-fallback-reason'),'webgpu-unavailable');
 await noGpu.close();
 // Exercise the opt-in on the actual CI browser as well. Native WebGPU may
 // be unavailable on a headless software renderer; fallback is valid but
 // never mislabeled as a native WebGPU benchmark.
 const experiment=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 const xp=await experiment.newPage();
 await xp.goto(origin+'/?engine=webgpu');
 await xp.locator('.liquid-gl.ready[data-requested-engine="webgpu"]').waitFor({timeout:90000});
 await xp.waitForFunction(()=>Number(document.querySelector('.liquid-gl')?.dataset.frames)>=30,undefined,{timeout:90000,polling:250});
 const experimentalMetrics=await xp.locator('.liquid-gl').evaluate(el=>({...el.dataset}));
 assert(['webgpu','webgl'].includes(experimentalMetrics.engine));
 if(experimentalMetrics.engine==='webgl')assert(experimentalMetrics.fallbackReason,'fallback reason recorded');
 console.log('EXPERIMENTAL WEBGPU RESULT (CI browser)',experimentalMetrics);
 await xp.screenshot({path:'snapshots-next/liquid-experimental-'+experimentalMetrics.engine+'.png',animations:'disabled'});
 await experiment.close();

 // Test the actual unavailable-WebGL path on desktop, not only the mobile breakpoint.
 for(const width of [1440,390]){
  const fallback=await browser.newContext({viewport:{width,height:900},reducedMotion:'no-preference'});
  await fallback.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==='webgl'||type==='webgl2'||type==='experimental-webgl')return null;return original.call(this,type,...args)}});
  const fp=await fallback.newPage();const fallbackErrors=[];fp.on('pageerror',e=>fallbackErrors.push(e.message));
  await fp.goto(origin);await fp.locator('.liquid-site[data-hydrated="true"]').waitFor();await fp.locator('.liquid-hero h1').waitFor();
  const poster=fp.locator('.liquid-hero .liquid-art-poster');
  assert(await poster.isVisible(),'fallback poster layer');
  assert((await poster.evaluate(el=>getComputedStyle(el).backgroundImage)).includes('/assets/liquid-original.png'),'original poster URL');
  assert.equal(await fp.locator('.liquid-gl.ready').count(),0);
  if(artPresent){
   const dimensions=await fp.evaluate(async()=>{const img=new Image();img.src='/assets/liquid-original.png';await img.decode();return [img.naturalWidth,img.naturalHeight]});
   assert.deepEqual(dimensions,[1536,1024],'original poster decoded');
  }
  await fp.screenshot({path:'snapshots-next/liquid-fallback-'+width+'.png'});
  await fp.getByRole('button',{name:'Menu +',exact:true}).click();await fp.waitForURL('**/menu/?*');await fp.getByRole('dialog',{name:'Menu'}).waitFor();
  assert(await fp.locator('#liquid-menu .liquid-art-poster').isVisible(),'menu fallback layer');
  assert.equal(await fp.locator('#liquid-menu .liquid-gl.ready').count(),0);
  assert.equal(fallbackErrors.length,0,fallbackErrors.join('; '));
  await fallback.close();
 }
 for(const width of [1440,390,320]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const res=await page.goto(origin);assert(res?.ok());await page.locator('.liquid-site[data-hydrated="true"]').waitFor();assert.equal(await page.locator('.liquid-project-row').count(),0,'home does not include work');
  assert.equal(await page.locator('#sobre,#contato,#projeto').count(),0,'home has no unrelated pages');
  assert.equal(await page.locator('.liquid-gl.ready').count(),0);assert(await page.getByRole('button',{name:'Reproduzir animação'}).isDisabled());
  await page.getByRole('button',{name:'Menu +',exact:true}).click();await page.waitForURL('**/menu/?*');await page.getByRole('dialog',{name:'Menu'}).waitFor();assert.equal(await page.locator('.liquid-menu-links a').count(),4);await page.locator('#liquid-menu a[href^="/work/?"]').click();await page.waitForURL('**/work/?*');await page.locator('#liquid-menu').waitFor({state:'detached'});
  await page.locator('.liquid-project-row').first().waitFor();assert.equal(await page.locator('.liquid-project-row').count(),6);
  assert.equal(await page.locator('.liquid-hero,#sobre,#contato,#projeto').count(),0,'work contains only index');
  await page.waitForFunction(()=>document.querySelector('.liquid-header')?.getAttribute('data-tone')==='light');
  const rows=page.locator('.liquid-project-row');
  for(let i=0;i<6;i++){await rows.nth(i).click();await page.waitForTimeout(60);assert.equal(await rows.nth(i).getAttribute('aria-pressed'),'true');assert.equal(await page.locator('.liquid-header').evaluate(el=>getComputedStyle(el).position),'fixed');assert.equal(await page.locator('.liquid-header').getAttribute('data-tone'),'light');assert.equal(await page.locator('.liquid-header').evaluate(el=>getComputedStyle(el).backgroundColor),await page.locator('.liquid-work').evaluate(el=>getComputedStyle(el).backgroundColor));}
  await rows.nth(1).click();await page.getByRole('button',{name:'EN-US'}).click();assert.equal(await page.locator('html').getAttribute('lang'),'en-US');assert.equal(await rows.nth(1).getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'PT-BR'}).click();assert.equal(await page.locator('html').getAttribute('lang'),'pt-BR');
  if(width===1440){await page.locator('.liquid-cover').waitFor();const b=await page.locator('.liquid-cover').boundingBox();assert(b&&Math.abs(b.width-680)<=3&&Math.abs(b.height-640)<=2,'Figma 680×640 editorial cover');await page.screenshot({path:'snapshots-next/figma-work-1440.png',animations:'disabled'});}await page.locator('.liquid-feature-footer a').click();await page.waitForURL('**/work/opslens/?*');await page.locator('.liquid-film-button').click();await page.locator('.liquid-media video').waitFor();assert.equal(await page.locator('.liquid-project-row,.liquid-hero').count(),0,'case is independent');
  assert(await page.locator('.liquid-links a[href="/opslens/?lang=pt"]').count());
  await page.screenshot({path:'snapshots-next/liquid-'+width+'.png',fullPage:true,animations:'disabled'});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow');
  assert.equal(errors.length,0,errors.join('; '));
  await page.reload();await page.locator('.liquid-site[data-hydrated="true"]').waitFor();assert.equal(await page.locator('html').getAttribute('lang'),'pt-BR');
  await page.goto(origin+'/?lang=pt#python-lab');await page.waitForURL(u=>u.pathname==='/work/'&&u.searchParams.get('project')==='opslens');
  // The URL changes before the work view applies the selected project.
  const selectedLab = page.locator('.liquid-project-row#python-lab[aria-pressed=true]');
  await selectedLab.waitFor({state:'visible',timeout:10000});
  assert((await selectedLab.innerText()).includes('OpsLens'));
  for(const route of ['/work/','/about/','/contact/','/work/sales/','/work/opslens/','/work/blast/','/work/salinha/','/work/blohshos/','/work/replica/','/cases/','/recrutador/','/jogar/','/opslens/']){const r=await page.goto(origin+route);assert(r?.ok(),route);assert(await page.locator('main').isVisible(),route);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),route+' overflow');}
  await page.goto(origin+'/recrutador/?lang=en');await page.getByRole('heading',{name:'Experience and education'}).waitFor();assert.equal(await page.locator('html').getAttribute('lang'),'en-US');await page.getByRole('button',{name:'PT-BR'}).click();await page.getByRole('heading',{name:'Experiência e formação'}).waitFor();assert.equal(await page.locator('html').getAttribute('lang'),'pt-BR');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'recruiter overflow');assert.equal(errors.length,0,errors.join('; '));
  await page.locator('.liquid-recruiter').waitFor();assert.equal(await page.locator('.liquid-cv-row').count(),6);
  assert(await page.locator('.liquid-cv-evidence a[href="/opslens/?lang=pt"]').isVisible());
  assert(await page.locator('.liquid-cv-evidence a[href="/jogar/?lang=pt"]').isVisible());
  assert.equal(await page.locator('.liquid-cv-art .liquid-gl.ready').count(),0,'reduced motion recruiter');
  await page.screenshot({path:'snapshots-next/recruiter-liquid-'+width+'.png',fullPage:true,animations:'disabled'});
  await page.emulateMedia({media:'print',reducedMotion:'reduce'});
  assert(!(await page.locator('.liquid-cv-art').isVisible()),'print excludes decorative canvas');
  assert(!(await page.locator('.liquid-cv-header').isVisible()),'print excludes navigation');
  assert(await page.getByRole('heading',{name:'Experiência e formação'}).isVisible());
  assert(await page.getByRole('heading',{name:'Competências demonstradas'}).isVisible());
  if(width===1440)await page.pdf({path:'snapshots-next/recruiter-print.pdf',format:'A4',printBackground:false});
  await page.emulateMedia({media:'screen',reducedMotion:'reduce'});

  for(const [route,heading] of [['/cases/','Code with'],['/opslens/','OpsLens.'],['/jogar/','BlohshBlast.']]){const r=await page.goto(origin+route+'?lang=en');assert(r?.ok(),route);await page.waitForFunction(()=>document.documentElement.lang==='en-US');assert((await page.locator('main h1').innerText()).replace(/\s+/g,'').includes(heading.replace(/\s+/g,'')),route+' English heading');assert(await page.getByRole('button',{name:'EN-US'}).first().isVisible());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),route+' English overflow');await page.screenshot({path:'snapshots-next/en-'+route.replaceAll('/','')+'-'+width+'.png',fullPage:true,animations:'disabled'});await page.getByRole('button',{name:'PT-BR'}).first().click();await page.waitForFunction(()=>document.documentElement.lang==='pt-BR');}
  await page.goto(origin+'/opslens/?lang=en');await page.getByRole('button',{name:'Send: Normal operation'}).waitFor();
  await page.goto(origin+'/jogar/?lang=en');await page.getByRole('button',{name:/START DEMO/}).click();await page.locator('.playable-frame').waitFor();assert((await page.locator('.playable-frame').getAttribute('src'))?.includes('index-en.html'));const frame=page.frameLocator('.playable-frame');await frame.locator('html[lang="en-US"]').waitFor();await frame.locator('.phase3-menu-card').waitFor({timeout:15000});assert((await frame.locator('.phase3-menu-card').innerText()).includes('GAME MODES')||(await frame.locator('.phase3-menu-card').innerText()).includes('Choose your mode'));assert.equal(errors.length,0,errors.join('; '));
  await context.close();
 }
}finally{await browser.close()}
// The mandatory artwork check runs separately after integration tests, so a missing poster does not hide demo regressions.
console.log('Liquid geometry, WebGL, pause/resume, menu, project selection, locale, recruiter, demo links and responsive checks passed; original poster checked separately');
