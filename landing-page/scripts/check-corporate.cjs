const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const base = process.env.COMPANY_URL || 'http://127.0.0.1:3001';
fs.mkdirSync('.audit', { recursive: true });
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  try {
    if (process.argv.includes('--og') || process.argv.includes('--assets-only')) {
      await require('./build-social.cjs')(browser, base);
      if (process.argv.includes('--assets-only')) return;
    }
    for (const width of (process.argv.includes('--live-smoke') ? [1440, 390] : [1440, 390, 320, 768])) {
      const context = await browser.newContext({ viewport: { width, height: width > 1000 ? 1000 : 844 }, permissions: ['clipboard-read', 'clipboard-write'] });
      const page = await context.newPage();
      const errors = [], missing = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status() >= 400 && new URL(r.url()).pathname.match(/\.(css|js|woff2|jpg|png|svg)$/)) missing.push(r.status() + ' ' + r.url()); });
      await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      assert.equal(await page.locator('h1').count(), 1);
      assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),'https://unifras.com/assets/company-og-v4.png');
      assert.match(await page.locator('h1').innerText(), /Membangun bisnis/);
      const headerLogo = await page.locator('.company-header .company-brand img').boundingBox();
      assert.equal(headerLogo.width, width <= 360 ? 128 : width <= 768 ? 140 : 160, 'compact header logo at ' + width);
      assert((await page.locator('.company-header .company-brand').boundingBox()).height >= 44, 'brand link retains a usable click target');
      assert.equal(await page.locator('.company-footer .company-brand img').getAttribute('src'), '/assets/unifras-lockup.webp');
      assert.equal(await page.locator('.company-footer .company-brand img').evaluate(e => getComputedStyle(e).filter), 'none');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'home fits width ' + width);
      await page.screenshot({ path: `.audit/company-after-${width}.png` });
      if (width === 1440) {
        await page.locator('#bisnis').evaluate(e => e.scrollIntoView({ block: 'start', behavior: 'instant' }));
        await page.waitForTimeout(700);
        await page.screenshot({ path: '.audit/company-portfolio-desktop.png' });
        const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
        const faq = ld['@graph'].find(n => n['@type'] === 'FAQPage');
        assert.equal(faq.mainEntity.length, await page.locator('#faq details').count());
        assert(!ld['@graph'].some(n => n['@type'] === 'Service'), 'no unlaunched service presented as available');
      }
      for (const [filter, count] of [['health',1],['play',1],['technology',3],['media',1],['all',6]]) {
        await page.locator(`[data-portfolio-filter="${filter}"]`).click();
        assert.equal(await page.locator('.portfolio-row:not([hidden])').count(), count);
        assert.equal(await page.locator(`[data-portfolio-filter="${filter}"]`).getAttribute('aria-pressed'), 'true');
        assert.match(await page.locator('#portfolio-count').textContent(), new RegExp('^'+count+' inisiatif'));
      }
      assert.equal(await page.locator('.portfolio-row .directory-business p[id^=summary-]').count(),6);
      assert.equal(await page.locator('.portfolio-row-link').count(),6);
      assert.equal(await page.locator('.portfolio-row .directory-state .product-status').count(),6);
      assert(await page.locator('.portfolio-controls').evaluate(e => e.scrollWidth <= e.clientWidth + 1), 'all category filters fit without horizontal scrolling');
      assert.equal(await page.locator('.brand-signature').textContent(),'Innovating today, Creating a better tomorrow');
      await page.locator('#portofolio').screenshot({path:'.audit/portfolio-directory-'+width+'.png'});
      await page.locator('.company-footer .footer-top').screenshot({path:'.audit/footer-backed-'+width+'.png'});
      await page.locator('.portfolio-row').first().click({position:{x:30,y:30}});
      await page.waitForURL('**/produk/pediatrika');
      await page.goto(base,{waitUntil:'domcontentloaded'});
      if (width < 961) {
        await page.locator('.menu-toggle').click();
        assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'), 'true');
        await page.keyboard.press('Shift+Tab');
        assert(await page.locator('#company-menu').evaluate(e => e.contains(document.activeElement)), 'menu focus trap');
        await page.keyboard.press('Escape');
        assert(await page.locator('#company-menu').evaluate(e => e.hidden));
        assert.equal(await page.evaluate(() => document.activeElement.className), 'menu-toggle');
        await page.locator('.menu-toggle').click();
        await page.locator('#company-menu a[href="/#bisnis"]').click();
        assert(await page.locator('#company-menu').evaluate(e => e.hidden));
        assert(!await page.locator('body').evaluate(e => e.classList.contains('menu-open')));
      }
      const routes = ['/about','/contact','/produk/pediatrika','/produk/unifable','/produk/cell','/produk/market','/produk/saas','/produk/berita'];
      for (const route of routes) {
        const response = await page.goto(base + route, { waitUntil: 'domcontentloaded' });
        assert.equal(response.status(), 200, route);
        assert.equal(new URL(page.url()).pathname, route, 'public route remains canonical');
        assert.equal(await page.locator('h1').count(), 1, route);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), route + ' fits ' + width);
        if (route === '/produk/pediatrika' && width === 390) await page.screenshot({ path: '.audit/company-pediatrika-mobile.png' });
        if (route === '/produk/unifable') assert.equal(await page.locator('.product-tagline').textContent(),'Innovating today, Creating a better tomorrow');
        if (route === '/about') assert.equal(await page.locator('.company-facts dt').count(),4);
        if (route === '/contact') {
          await page.locator('[data-copy-email]').first().click();
          assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'partnership@unifras.com');
          assert.match(await page.locator('.contact-feedback').textContent(), /berhasil disalin/);
        }
      }
      assert.deepEqual(errors, []);
      assert.deepEqual(missing, []);
      console.log('PASS corporate layout, filters, navigation, contact and 8 routes:', width);
      await context.close();
    }
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(base);
    assert(await page.locator('.noscript-navigation a').first().isVisible());
    assert.equal(await page.locator('.portfolio-row').count(), 6);
    assert(await page.locator('.hero-visual').isVisible());
    await context.close();
    const authenticated = await browser.newContext();
    await authenticated.route('**/api/auth/me', route => route.fulfill({ json: { authenticated: true, user: { id: 'fixture-account' } } }));
    await authenticated.route('**/api/users/profile', route => route.fulfill({ json: { success:true, profile:{name:'QA Account',email:'qa@example.test'} } }));
    const signedIn = await authenticated.newPage();
    await signedIn.goto(base);
    await signedIn.locator('#account-toggle').waitFor();
    await signedIn.locator('#account-toggle').click();
    assert(await signedIn.locator('#account-menu a[href="/profile"]').isVisible());
    assert(await signedIn.locator('[data-account-login]').evaluate(e => e.hidden));
    await authenticated.close();
    console.log('PASS no-JS content and authenticated account navigation');
  } finally { await browser.close(); }
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
