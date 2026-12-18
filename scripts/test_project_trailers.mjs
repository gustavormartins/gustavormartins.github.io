import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { readFile, stat, mkdir } from 'node:fs/promises';

const origin = 'http://127.0.0.1:4173';
const projects = { sales:'concept', opslens:'recording', blast:'recording',
  salinha:'source', blohshos:'concept', replica:'source' };
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/google-chrome',
  headless: true, args: ['--no-sandbox','--disable-dev-shm-usage'],
});
await mkdir('snapshots-next', { recursive:true });
try {
  for (const [width,lang] of [[1440,'pt'],[390,'en'],[320,'pt']]) {
    const ctx = await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const requests = [];
    page.on('request', req => requests.push(req.url()));
    for (const [id,kind] of Object.entries(projects)) {
      const base = 'out/filmes/' + id + '-trailer';
      for (const ext of ['.mp4','.webp','.pt.vtt','.en.vtt']) {
        const info = await stat(base + ext);
        assert(info.size > 0, base + ext);
        if (ext === '.mp4') assert(info.size < 2_000_000, 'web trailer size budget');
        if (ext.endsWith('.vtt')) assert((await readFile(base+ext,'utf8')).startsWith('WEBVTT\n'));
      }
      const n = requests.length;
      const response = await page.goto(origin + '/work/' + id + '/?lang=' + lang);
      assert(response?.ok(), id);
      await page.locator('.liquid-site[data-hydrated="true"]').waitFor();
      await page.waitForFunction(expected => document.documentElement.lang===expected, lang==='pt'?'pt-BR':'en-US');
      const player = page.locator('.liquid-media');
      assert.equal(await player.getAttribute('data-trailer'), id);
      assert.equal(await player.getAttribute('data-trailer-kind'), kind);
      const button = player.locator('.liquid-film-button');
      await button.waitFor();
      await page.waitForFunction(() => {
        const image=document.querySelector('.liquid-film-button img');
        return image?.complete && image.naturalWidth===1280;
      });
      assert.equal(await player.locator('video').count(),0,'no eager video');
      assert(!requests.slice(n).some(url=>url.endsWith('-trailer.mp4')),'no MP4 before user action');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'poster overflow');
      if(width===1440 || width===390) await page.screenshot({path:`snapshots-next/trailer-${id}-${width}.png`,fullPage:true});
      // Explicit keyboard activation works even with reduced motion.
      await button.focus();
      await page.keyboard.press('Enter');
      const video=player.locator('video');
      await video.waitFor();
      await page.waitForFunction(() => {
        const v=document.querySelector('.liquid-media video');
        return v?.readyState>=2 && v.currentTime>0 && !v.paused;
      },{}, {timeout:20000});
      const meta=await video.evaluate(v=>({width:v.videoWidth,height:v.videoHeight,duration:v.duration,controls:v.controls,muted:v.muted,inline:v.playsInline,loop:v.loop}));
      assert.equal(meta.width,1280);
      assert.equal(meta.height,720);
      assert(meta.duration>=12 && meta.duration<=21,id+' duration');
      assert(meta.controls&&meta.muted&&meta.inline&&!meta.loop,id+' native video');
      await page.waitForFunction(code=>{
        const v=document.querySelector('.liquid-media video');
        return [...v.textTracks].some(t=>t.language===code && t.mode==='showing' && t.cues?.length>0);
      },lang==='pt'?'pt-BR':'en',{timeout:15000});
      const switched=lang==='pt'?'EN-US':'PT-BR';
      await page.getByRole('button',{name:switched}).click();
      await page.waitForFunction(code=>{
        const v=document.querySelector('.liquid-media video');
        return [...v.textTracks].some(t=>t.language===code && t.mode==='showing' && t.cues?.length>0);
      },lang==='pt'?'en':'pt-BR',{timeout:15000});
      assert.equal(await player.locator('video').count(),1,'locale change retains player');
      await video.evaluate(v=>v.pause());
      assert(await video.evaluate(v=>v.paused),'native pause');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'video overflow');
      assert.equal(errors.length,0,errors.join('; '));
    }
    await ctx.close();
  }
  // A failed MP4 request must return the poster and an actionable retry.
  const ctx=await browser.newContext({reducedMotion:'reduce'});
  const page=await ctx.newPage();
  await page.route('**/sales-trailer.mp4',route=>route.abort());
  await page.goto(origin+'/work/sales/?lang=en');
  await page.locator('.liquid-site[data-hydrated="true"]').waitFor();
  await page.locator('.liquid-film-button').click();
  await page.getByRole('alert').waitFor({timeout:15000});
  assert(await page.getByRole('button',{name:'Try again: Blohsh Sales'}).isVisible());
  await page.unroute('**/sales-trailer.mp4');
  await page.getByRole('button',{name:'Try again: Blohsh Sales'}).click();
  await page.waitForFunction(()=>document.querySelector('.liquid-media video')?.currentTime>0,{}, {timeout:15000});
  await ctx.close();
} finally {
  await browser.close();
}
console.log('Six trailers: actual playback, bilingual captions, lazy loading, failure recovery, pause, keyboard and 3 viewport checks passed.');
