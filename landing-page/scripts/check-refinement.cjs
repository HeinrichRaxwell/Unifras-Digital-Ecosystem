/* Regression checks for the December corporate refinement, with no live mutations. */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.COMPANY_URL || 'http://127.0.0.1:3311';
const live = process.argv.includes('--live-smoke');

async function contrastFindings(page) {
  return page.evaluate(() => {
    const parse = value => (value.match(/[\d.]+/g) || []).map(Number);
    const over = (front, back) => {
      const alpha = front.length > 3 ? front[3] : 1;
      return front.slice(0, 3).map((v, i) => v * alpha + back[i] * (1 - alpha));
    };
    const luminance = rgb => rgb.map(v => {
      v /= 255;
      return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    }).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
    const findings = [];
    for (const element of document.querySelectorAll('header *,main *,footer *')) {
      if (!element.getClientRects().length || element.closest('.sr-only,[aria-hidden=true]')) continue;
      if (![...element.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const style = getComputedStyle(element);
      if (style.visibility === 'hidden') continue;
      const ancestors = [];
      for (let parent = element; parent; parent = parent.parentElement) ancestors.unshift(parent);
      let background = [255, 255, 255];
      for (const ancestor of ancestors) background = over(parse(getComputedStyle(ancestor).backgroundColor), background);
      // The conceptual hero photo carries no overlaid body text. The navy base
      // is the conservative comparison for light text, with negligible line texture.
      const foreground = over(parse(style.color), background);
      const a = luminance(foreground), b = luminance(background);
      const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      const size = parseFloat(style.fontSize);
      const required = size >= 24 || (size >= 18.66 && parseInt(style.fontWeight, 10) >= 700) ? 3 : 4.5;
      if (ratio + .02 < required) findings.push({ text: element.textContent.trim().slice(0, 55), ratio: +ratio.toFixed(2), required });
    }
    return findings;
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  try {
    fs.mkdirSync('.audit', { recursive: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    await context.route('**/api/**', route => route.fulfill({ json: { authenticated: false } }));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const assets = new Set();
    for (const route of ['/', '/about', '/contact', '/produk/pediatrika', '/produk/unifable', '/produk/cell', '/produk/market', '/produk/saas', '/produk/berita', '/kebijakan', '/kebijakan-privasi', '/syarat-ketentuan', '/kebijakan-refund', '/login', '/register', '/reset-sandi']) {
      await page.goto(base + route, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      const title = await page.title();
      assert(title && !/undefined|lorem/i.test(title));
      assert.equal(await page.locator('h1').count(), 1, route);
      assert.deepEqual(await contrastFindings(page), [], 'text contrast: ' + route);
      if(route==='/'){
        assert(await page.locator('.hero-photo[role=img]').isVisible());
        assets.add('/assets/unifras-architecture-corner.webp');
        // The hero must not enlarge a small crop at normal CSS-pixel sizes.
        for (const width of [320, 390, 600, 768, 769, 960, 1150, 1440, 1920]) {
          await page.setViewportSize({ width, height: 1000 });
          const scale = await page.locator('.hero-photo').evaluate(async element => {
            const image = new Image();
            image.src = getComputedStyle(element).backgroundImage.slice(5, -2);
            await image.decode();
            const bounds = element.getBoundingClientRect();
            return Math.max(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight);
          });
          assert(scale <= 1.01, `hero source enlarged at ${width}px: ${scale}`);
        }
        await page.setViewportSize({ width: 1440, height: 1000 });
        assert.equal(await page.locator('.hero-visual-disclosure').count(),0,'no visible illustration label');
        const blocked=await page.locator('.hero-visual').evaluate(el=>{const event=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});el.dispatchEvent(event);return event.defaultPrevented;});
        assert(blocked,'hero context menu is blocked');
        assert.equal(await page.locator('.company-header .company-brand img').getAttribute('draggable'),'false');
        assert.equal(await page.locator('.company-header .company-brand img').evaluate(el=>getComputedStyle(el).pointerEvents),'none');
      }
      const references = await page.locator('img[src],script[src],link[href]').evaluateAll(nodes => nodes.map(n => n.getAttribute('src') || n.getAttribute('href')));
      for (const ref of references.filter(ref => ref?.startsWith('/') && !ref.startsWith('//'))) assets.add(ref);
      assets.add(new URL(await page.locator('meta[property="og:image"]').getAttribute('content')).pathname);
      assert(!(await page.content()).includes('company-architecture.jpg'), 'no previous third-party building photo');
      if (['/login', '/register', '/reset-sandi'].includes(route)) assert.match(await page.locator('meta[name=robots]').getAttribute('content'), /noindex/);
    }
    for (const asset of assets) {
      const response = await context.request.get(base + asset);
      assert.equal(response.status(), 200, asset);
      assert(!response.headers()['content-type']?.includes('text/html'), 'asset must not be an HTML fallback: ' + asset);
    }
    await page.goto(base);
    await page.emulateMedia({ media: 'print' });
    assert.deepEqual(await contrastFindings(page), [], 'print text contrast');
    await page.emulateMedia({ media: 'screen' });
    await page.locator('#business-toggle').click();
    assert.equal(await page.locator('#business-menu').getAttribute('hidden'), null);
    assert.equal(await page.locator('#business-menu .business-menu-links a').count(), 6);
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '/#portofolio');
    await page.keyboard.press('Escape');
    assert(await page.locator('#business-menu').evaluate(e => e.hidden));
    assert.equal(await page.evaluate(() => document.activeElement.id), 'business-toggle');
    await page.locator('#business-toggle').click();
    await page.mouse.click(20, 700);
    assert(await page.locator('#business-menu').evaluate(e => e.hidden));
    await page.locator('#business-toggle').click();
    await page.setViewportSize({ width: 390, height: 844 });
    assert(await page.locator('#business-menu').evaluate(e => e.hidden));
    await page.locator('.menu-toggle').click();
    assert.equal(await page.locator('.mobile-business-links a').count(), 6);
    await page.locator('#company-menu a[href="/produk/unifable"]').click();
    await page.waitForURL('**/produk/unifable');
    assert(await page.locator('#company-menu').evaluate(e => e.hidden));
    assert(await page.locator('.studio-catalog').isVisible());
    assert.match(await page.locator('.studio-catalog').textContent(), /belum diumumkan/);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.locator('#business-toggle').click();
    assert.equal(await page.locator('#business-menu a[aria-current=page]').getAttribute('href'), '/produk/unifable');
    await page.keyboard.press('Escape');
    const missing = await page.goto(base + '/halaman-yang-tidak-ada-qa');
    assert.equal(missing.status(), 404);
    assert.match(await page.locator('h1').textContent(), /tidak ditemukan/);
    assert.deepEqual(errors, []);
    await context.close();

    // Profile failures leave a clear retry action and no editable private fields.
    const failure = await browser.newContext();
    await failure.route('**/api/**', route => route.fulfill({ status: 503, json: { success: false, message: 'Layanan sementara belum tersedia.' } }));
    const profile = await failure.newPage();
    await profile.goto(base + '/profile');
    await profile.getByRole('button', { name: 'Muat ulang' }).waitFor();
    assert(await profile.locator('[data-profile-content]').evaluate(e => e.hidden));
    assert(await profile.locator('[data-account-login]').isVisible());
    await failure.close();
    if (!live) {
      const social = fs.readFileSync('landing-page/public/assets/company-og-v3.png');
      assert.equal(social.readUInt32BE(16), 1200);
      assert.equal(social.readUInt32BE(20), 630);
      assert(!fs.existsSync('landing-page/public/assets/company-architecture.jpg'));
    }
    console.log('PASS contrast, metadata, all referenced assets, business menus, responsive navigation, 404 and profile outage state');
  } finally { await browser.close(); }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
