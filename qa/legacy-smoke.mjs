import assert from 'node:assert/strict';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';

const base = new URL(process.env.QA_BASE_URL ?? 'http://127.0.0.1:8765/');
const browser = await chromium.launch({headless:true, executablePath:process.env.QA_CHROMIUM_EXECUTABLE ?? '/usr/bin/google-chrome', args:['--no-sandbox']});
await mkdir('qa-artifacts',{recursive:true});
try {
  for(const width of [320,360,390,600,700,701,768,930,1024,1240,1241,1440,1920]){
    const page=await browser.newPage({viewport:{width,height:900}, reducedMotion:'reduce'});
    const errors=[], failed=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(new URL(r.url()).origin===base.origin&&r.status()>=400)failed.push(r.url());});
    // The static page must work with all third-party services unavailable.
    await page.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
    const response=await page.goto(new URL('legacy',base).href);
    assert.equal(response.status(),200);
    assert.equal(new URL(page.url()).pathname,'/legacy/');
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('#certified-title').textContent(),'Certifiedlone32');
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://alphahusky.win/legacy/');
    const fit=()=>page.evaluate(()=>Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)<=innerWidth+1);
    assert(await fit(),'Legacy page overflow at '+width);
    const src=await page.locator('.legacy-hero-art img').evaluate(i=>i.currentSrc);
    assert(src.endsWith(width<=700?'hall-hero-mobile.webp':'hall-hero.webp'));
    assert(await page.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0)));
    assert.equal(await page.locator('.legacy-medallion img').evaluate(i=>i.naturalWidth),256);
    const menu=page.getByRole('button',{name:'Open menu'});
    if(await menu.isVisible()){
      await menu.click();
      assert.equal(await menu.getAttribute('aria-expanded'),'true');
      assert(await page.locator('.site-nav a[aria-current=page]').isVisible());
      assert(await fit(),'Open menu overflow at '+width);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
    }else{
      const nav=await page.locator('.site-nav').boundingBox();
      assert(nav&&nav.x+nav.width<=width+1,'Desktop header overflow at '+width);
    }
    assert.equal(await page.locator('.site-nav a[href="/legacy/"]').count(),1);
    assert.equal(await page.locator('.site-footer a[href="/legacy/"]').count(),1);
    await page.getByRole('link',{name:'Meet the honourees'}).click();
    assert.equal(new URL(page.url()).hash,'#honourees');
    if([390,1440].includes(width)){
      await page.evaluate(()=>scrollTo(0,0));
      await page.screenshot({path:'qa-artifacts/legacy-'+width+'.png',fullPage:true,animations:'disabled'});
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(failed,[]);
    await page.goto(base.href);
    assert.equal(await page.locator('.site-nav a[href="/legacy/"]').count(),1);
    assert(await fit(),'Home overflow at '+width);
    if(await page.locator('.menu-toggle').isVisible())await page.locator('.menu-toggle').click();
    await page.locator('.site-nav a[href="/legacy/"]').click();
    assert.equal(new URL(page.url()).pathname,'/legacy/');
    await page.close();
    console.log('PASS legacy, homepage, assets, navigation',width);
  }
  const page=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:900}});
  await page.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
  await page.goto(new URL('legacy/',base).href);
  assert(await page.locator('#certified-title').isVisible());
  assert(await page.locator('.site-footer a[href="/legacy/"]').isVisible());
  await page.close();
  const sitemap=await readFile('sitemap.xml','utf8');
  assert.equal(sitemap.split('<loc>https://alphahusky.win/legacy/</loc>').length,2);
  const badge=await readFile('assets/legacy/heart-of-the-pack-badge.webp');
  assert.equal(createHash('sha256').update(badge).digest('hex'),'a602d419b565b698dfab0ce25a803d73f973563e798dcf5ac4ec1a6c77309495');
  const insignia=await readFile('assets/legacy/heart-of-the-pack-insignia.webp');
  assert.equal(createHash('sha256').update(insignia).digest('hex'),'4d551cfd252c19578761de79cb3b77507edbc7fc11ffa41060d31b08cd267980');
  for(const [name,cap] of [['heart-of-the-pack-insignia.webp',45000],['hall-hero.webp',160000],['hall-hero-mobile.webp',70000],['hall-social.jpg',180000]]){
    assert((await stat('assets/legacy/'+name)).size<=cap,'Asset exceeds budget: '+name);
  }
  console.log('PASS JS-free content, sitemap, canonical insignia hash, art budgets');
}finally{await browser.close();}
