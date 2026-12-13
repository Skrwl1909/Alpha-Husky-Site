import assert from 'node:assert/strict';
import {mkdir, readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const base=process.env.QA_BASE_URL ?? 'http://127.0.0.1:8765/';
const origin=new URL(base).origin;
const isOfficial= /^https:\/\/github\.com\/Skrwl1909\/alpha-husky-webapp\/releases\//;
const widths=[320,390,600,768,900,931,1024,1440];
await mkdir('qa-artifacts',{recursive:true});
const browser=await chromium.launch({
  headless:true, executablePath:process.env.QA_CHROMIUM_EXECUTABLE ?? '/usr/bin/google-chrome',args:['--no-sandbox']
});
let expected;
try{
  for(const width of widths){
    const ctx=await browser.newContext({viewport:{width,height:880},hasTouch:width<801,reducedMotion:'reduce',acceptDownloads:true});
    const page=await ctx.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>{
      const u=r.request().url();
      if(new URL(u).origin===origin)return r.continue();
      if(isOfficial.test(u)&&u.includes('/download/')) {
        // Only verify the actual click and download filename here. Bytes are
        // verified against the real anonymous GitHub download separately.
        expected=u;
        return r.fulfill({status:200,headers:{'Content-Disposition':`attachment; filename="${new URL(u).pathname.split('/').pop()}"`,'Content-Type':'application/octet-stream'},body:'QA download stub'});
      }
      return r.abort();
    });
    const open=await page.goto(base,{waitUntil:'domcontentloaded'});
    assert.equal(open.status(),200);
    const choices=page.getByRole('group',{name:'Ways to play',exact:true});
    const android=choices.getByRole('link',{name:'Download for Android',exact:true});
    assert.equal(await choices.getByRole('link').count(),3);
    assert.equal(await choices.getByRole('link',{name:'Play in Browser'}).getAttribute('href'),'https://app.alphahusky.win/');
    assert.equal(await choices.getByRole('link',{name:'Play on Telegram'}).getAttribute('href'),'https://t.me/Alpha_husky_bot/AlphaHuskyHub');
    const homePlatform=(await page.locator('script[type="application/ld+json"]').first().textContent());
    assert.deepEqual(JSON.parse(homePlatform).gamePlatform,['Web browser','Telegram','Android']);
    const fit=()=>page.evaluate(()=>Math.max(document.documentElement.scrollWidth,document.body.scrollWidth) <= innerWidth + 1);
    const tap=async el=>{const r=await el.boundingBox();assert(r&&r.height>=44&&r.x>=0&&r.x+r.width<=width+1);};
    await tap(android);
    assert(await fit(), JSON.stringify(await page.evaluate(()=>({vw:innerWidth,sw:document.documentElement.scrollWidth, body:document.body.scrollWidth,items:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1||e.clientWidth&&e.scrollWidth>e.clientWidth+1).slice(0,14).map(e=>[e.className,e.id,e.getBoundingClientRect().right,e.scrollWidth,e.clientWidth])}))));
    if(width===390 || width===1440)await page.screenshot({path:`qa-artifacts/home-android-${width}.png`,animations:'disabled'});
    if(width===390){
      const menu=page.getByRole('button',{name:'Open menu'});
      await menu.click();
      await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Android',exact:true}).click();
    }else await android.click();
    assert.equal(new URL(page.url()).pathname,'/android/');
    await page.waitForLoadState("domcontentloaded");
    assert(await fit(), JSON.stringify(await page.evaluate(()=>({vw:innerWidth,sw:document.documentElement.scrollWidth, body:document.body.scrollWidth,items:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1||e.clientWidth&&e.scrollWidth>e.clientWidth+1).slice(0,14).map(e=>[e.className,e.id,e.getBoundingClientRect().right,e.scrollWidth,e.clientWidth])}))));
    const apk=page.getByRole('link',{name:'Download for Android',exact:true});
    await tap(apk);
    assert((await apk.boundingBox()).y<880);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://alphahusky.win/android/');
    const data=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    const version=await page.locator('[data-release-version]').textContent();
    const code=await page.locator('[data-release-code]').textContent();
    const size=await page.locator('[data-release-bytes]').getAttribute('data-release-bytes');
    const file=await page.locator('#android-filename').textContent();
    const official=await page.locator('#android-release').getAttribute('href');
    assert.equal(data.softwareVersion,version);
    assert.equal(data.fileSize,`${size} bytes`);
    assert.equal((await page.locator('#android-exact-size').textContent()).replaceAll(',',''),size);
    assert.equal(file,`AlphaHusky-${version}-vc${code}.apk`);
    assert.equal(official,`https://github.com/Skrwl1909/alpha-husky-webapp/releases/tag/android-v${version}`);
    assert.equal(data.downloadUrl,await apk.getAttribute('href'));
    assert.equal(data.downloadUrl,`https://github.com/Skrwl1909/alpha-husky-webapp/releases/download/android-v${version}/${file}`);
    assert.match(await page.locator('#android-sha256').textContent(),/^[0-9a-f]{64}$/);
    await page.getByRole('link',{name:'Verify the APK'}).click();
    assert.equal(new URL(page.url()).hash,'#integrity');
    assert(await fit(), JSON.stringify(await page.evaluate(()=>({vw:innerWidth,sw:document.documentElement.scrollWidth, body:document.body.scrollWidth,items:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1||e.clientWidth&&e.scrollWidth>e.clientWidth+1).slice(0,14).map(e=>[e.className,e.id,e.getBoundingClientRect().right,e.scrollWidth,e.clientWidth])}))));
    if(width===390 || width===1440)await page.screenshot({path:`qa-artifacts/android-${width}.png`,fullPage:true,animations:'disabled'});
    if(width===390 || width===1440){
      const [dl]=await Promise.all([page.waitForEvent('download'),apk.click()]);
      assert.equal(dl.suggestedFilename(),file);
      assert.equal(expected,data.downloadUrl);
      await dl.delete();
    }
    assert.deepEqual(errors,[]);
    await ctx.close();
    console.log('PASS Android platform, canonical route and accessible layout',width);
  }
  assert((await readFile('sitemap.xml','utf8')).includes('<loc>https://alphahusky.win/android/</loc>'));
}finally{await browser.close();}
