/* Original social artwork composed from the supplied corporate identity.
 * No third-party building or office photography is used. */
const fs = require('node:fs');
const path = require('node:path');

async function buildSocial(browser, base) {
  const context = await browser.newContext({ bypassCSP: true, viewport: { width: 1200, height: 630 } });
  try {
    const page = await context.newPage();
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.setContent(`<!doctype html><html lang="id"><head>
      <link rel="stylesheet" href="${base}/css/company.css">
      <style>
        body{padding:0;margin:0;width:1200px;height:630px;background:#15384d;color:#f4f8fa}
        .social{width:1200px;height:630px;padding:54px 65px;position:relative;overflow:hidden}
        .social:after{content:'';position:absolute;width:540px;height:540px;border:1px solid #466579;border-radius:50%;right:-180px;top:-150px;pointer-events:none}
        .social-logo{background:white;border-radius:4px;padding:4px 12px;width:246px}
        .social-logo img{width:222px;height:56px;object-fit:contain}
        .social h1{font-size:78px;font-weight:600;line-height:1.09;letter-spacing:-1.7px;margin:48px 0 23px;max-width:900px}
        .social p{font-size:24px;line-height:1.6;color:#c8dbe6;max-width:800px}
        .social-bottom{position:absolute;left:65px;right:65px;bottom:42px;padding-top:20px;border-top:1px solid #4b6a7e;display:flex;justify-content:space-between;font-size:18px;color:#c8dbe6}
      </style></head><body><main class="social">
        <div class="social-logo"><img src="${base}/assets/unifras-lockup.webp" alt="UNIFRAS"></div>
        <h1>Membangun bisnis<br>lintas bidang.</h1>
        <p>Teknologi, kesehatan keluarga, dan hiburan.<br>Kenali perusahaan dan portofolio pengembangannya.</p>
        <div class="social-bottom"><span>PT Unifras Digital Ekosistem</span><span>unifras.com</span></div>
      </main></body></html>`);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => img.decode()));
    });
    const target = path.resolve(__dirname, '../public/assets/company-og-v3.png');
    await page.screenshot({ path: target });
    if (!fs.statSync(target).size) throw new Error('Social image is empty');
    console.log('PASS original branded social image generated: 1200 × 630');
  } finally { await context.close(); }
}
module.exports = buildSocial;
if (require.main === module) {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  (async () => {
    const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
    try { await buildSocial(browser, process.env.COMPANY_URL || 'http://127.0.0.1:3311'); }
    finally { await browser.close(); }
  })().catch(error => { console.error(error); process.exitCode = 1; });
}
