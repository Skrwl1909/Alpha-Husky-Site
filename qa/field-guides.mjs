import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const root = fileURLToPath(new URL('../', import.meta.url));
const catalog = JSON.parse(await readFile(resolve(root, 'guides/manifest.json'), 'utf8'));
const redirects = new Map((await readFile(resolve(root, '_redirects'), 'utf8')).split('\n')
  .map(l => l.trim().split(/\s+/)).filter(words=>words[0]?.startsWith('/')&&words[2]==='200').map(words=>words.slice(0,2)));
const mime = {'.html':'text/html; charset=utf-8','.json':'application/json','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.xml':'application/xml'};
const server = createServer(async (request, reply) => {
  const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
  const path = redirects.get(pathname) || pathname;
  const local = resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : ''));
  try {
    assert(local.startsWith(root.endsWith(sep) ? root : root+sep));
    const body = await readFile(local);
    reply.writeHead(200, {'Content-Type':mime[extname(local)]??'application/octet-stream'}).end(body);
  } catch {
    if (!reply.headersSent) reply.writeHead(404);
    reply.end();
  }
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({executablePath:process.env.QA_CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-background-networking'],});
try {
  const ctx = await browser.newContext({serviceWorkers:'block', permissions:['clipboard-read','clipboard-write']});
  await ctx.route('**/*', r=>new URL(r.request().url()).origin===origin ? r.continue() : r.abort());
  await ctx.routeWebSocket('**/*',s=>s.close());
  const errors=[];
  const page = await ctx.newPage();
  page.on('pageerror',ex=>errors.push(ex.message));
  const extent = async()=>page.evaluate(()=>document.documentElement.scrollWidth - document.documentElement.clientWidth);
  for (const width of [320,390,430,931,1024,1440]) {
    await page.setViewportSize({width,height:850});
    assert.equal((await page.goto(origin+'/')).status(),200);
    assert(await extent()<=1, 'homepage overflow at '+width);
    const nav = page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Game Guides'});
    if (!(await nav.isVisible())) await page.getByRole('button',{name:'Open menu'}).click();
    await nav.click();
    await page.waitForURL('**/guides');
    assert.equal(await page.getByRole('heading',{name:'Game Guides',exact:true}).count(),1);
    assert.equal(await page.locator('[data-guide-item]:visible').count(),25);
    assert(await extent()<=1, 'catalog overflow at '+width);
    await page.getByRole('searchbox').fill('mailbox');
    assert(await page.getByRole('link',{name:/Field Mailbox/i}).first().isVisible());
    await page.getByRole('searchbox').fill('not a guide term xyz');
    assert.equal(await page.locator('[data-guide-item]:visible').count(),0);
    assert.match(await page.getByRole('status').textContent(),/No guides/);
    await page.getByRole('searchbox').fill('');
    await page.getByLabel('Category').selectOption('Combat & Exploration');
    assert.equal(await page.locator('[data-guide-category]:visible').count(),1);
    assert.equal(await page.locator('[data-guide-item]:visible').count(),catalog.guides.filter(g=>g.category==='Combat & Exploration').length);
    await page.getByLabel('Category').selectOption('');
    const current = width<=430?catalog.guides:catalog.guides.slice(0,1);
    for (const guide of current) {
      const route = new URL(guide.url).pathname;
      assert.equal((await page.goto(origin+route)).status(),200);
      assert.equal(await page.title(),guide.title+' | Alpha Husky');
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),guide.url);
      assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),guide.image_url);
      assert.equal(await page.locator('.guide-text li').count(),guide.steps.length);
      assert.equal(await page.getByRole('link',{name:'Play on Telegram'}).getAttribute('href'),'https://t.me/Alpha_husky_bot/AlphaHuskyHub');
      const img = page.locator('.guide-figure img');
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(el=>el.decode());
      assert(await img.evaluate(el=>el.naturalWidth===Number(el.getAttribute('width'))));
      assert(await extent()<=1, route+' overflows at '+width);
      assert.equal(await img.locator('..').getAttribute('href'),new URL(guide.image_url).pathname);
      if(width===390&&guide.id==='field-mailbox'){
        await page.getByRole('button',{name:'Share guide'}).click();
        assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),guide.url);
      }
    }
    console.log('PASS',width,current.length,'routes, launcher, filters, images, canonical/share, no overflow');
  }
  const sitemap=await (await ctx.request.get(origin+'/sitemap.xml')).text();
  for (const g of catalog.guides)assert(sitemap.includes('<loc>'+g.url+'</loc>'));
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  await new Promise(done=>server.close(done));
}
