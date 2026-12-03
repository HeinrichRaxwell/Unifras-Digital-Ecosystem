/* Verify generated public content and machine-readable descriptions together. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { company, SITE } = require('../src/company.js');
const { portfolio } = require('../src/portfolio.js');
const root = path.join(__dirname, '..', 'public');
const policies = ['kebijakan-privasi', 'syarat-ketentuan', 'kebijakan-refund'];
const pages = [
  ['/', 'index'], ['/about', 'about'], ['/contact', 'contact'],
  ...portfolio.map(p => ['/produk/' + p.slug, 'produk-' + p.slug]),
  ['/kebijakan', 'kebijakan'], ...policies.map(p => ['/' + p, p]),
];
const privateFiles = ['login', 'register', 'reset-sandi', 'profile', '404'];
const base = process.env.COMPANY_URL || 'http://127.0.0.1:3311';
const normalize = s => s.replace(/\s+/g, ' ').trim();
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  try {
    const page = await browser.newPage();
    const documents = new Map();
    const descriptions = new Set();
    for (const [route, file] of [...pages, ...privateFiles.map(f => ['/' + f, f])]) {
      const html = fs.readFileSync(path.join(root, file + '.html'), 'utf8');
      const parsed = await page.evaluate(html => {
        const d = new DOMParser().parseFromString(html, 'text/html');
        return {
          title: d.title, description: d.querySelector('meta[name=description]')?.content,
          canonical: d.querySelector('link[rel=canonical]')?.getAttribute('href'),
          robots: d.querySelector('meta[name=robots]')?.content || '',
          h1: [...d.querySelectorAll('h1')].map(h => h.textContent.trim()),
          main: d.querySelector('main')?.textContent, ids: [...d.querySelectorAll('[id]')].map(e => e.id),
          links: [...d.querySelectorAll('main a[href],header a[href],footer a[href]')].map(e => e.getAttribute('href')),
          graphs: [...d.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent)),
          faqs: [...d.querySelectorAll('.company-faq details,.product-faq details')].map(e => [
            e.querySelector('summary').textContent.replace(/\+$/, '').trim(), e.querySelector('p').textContent.trim()]),
          legal: d.querySelector('.legal-prose')?.textContent,
          companyDefinitionVisible: d.querySelector('main')?.textContent.includes('UNIFRAS adalah inisiatif pengembangan produk dan bisnis'),
        };
      }, html);
      documents.set(route, parsed);
      assert.equal(parsed.h1.length, 1, route + ': one main heading');
      assert(parsed.title?.includes('UNIFRAS') && parsed.description, route + ': metadata');
      assert(!descriptions.has(parsed.description), route + ': distinct description');
      descriptions.add(parsed.description);
      assert.equal(new Set(parsed.ids).size, parsed.ids.length, route + ': unique DOM IDs');
      if (privateFiles.includes(file)) {
        assert.match(parsed.robots, /noindex/, route);
        assert.equal(parsed.graphs.length, 0, route + ': no public entity page for account/error');
        continue;
      }
      assert(!/noindex/.test(parsed.robots), route + ': public page not accidentally excluded');
      assert.equal(parsed.canonical, SITE + route);
      assert.equal(parsed.graphs.length, 1);
      const graph = parsed.graphs[0]['@graph'];
      const organization = graph.find(n => n['@type'] === 'Organization');
      assert.equal(organization.name, company.brand);
      assert(!Object.hasOwn(organization, 'legalName'), 'unregistered initiative has no asserted legal name');
      assert(html.includes(company.plannedLegalName) && html.includes('Rencana badan usaha'), 'planned PT name remains visible with its status');
      assert.equal(organization.description, company.definition);
      assert(!organization.address && !organization.foundingDate, 'unconfirmed office/founding details omitted');
      assert(!graph.some(n => ['Offer', 'AggregateRating', 'Product', 'Service'].includes(n['@type'])), 'no inferred live offers, ratings, or launched services');
      const webpage = graph.find(n => n['@id'] === SITE + route + '#webpage');
      assert.equal(webpage.name, parsed.title);
      assert.equal(webpage.description, parsed.description);
      assert.equal(webpage.url, parsed.canonical);
      const faq = graph.find(n => n['@type'] === 'FAQPage');
      if (faq) assert.deepEqual(faq.mainEntity.map(q => [q.name, q.acceptedAnswer.text]), parsed.faqs, route + ': schema must match visible answers');
      const product = portfolio.find(p => '/produk/' + p.slug === route);
      if (product) {
        assert(parsed.main.includes(product.status), route + ': visible status');
        assert.equal(webpage.mainEntity['@id'], SITE + '/#brand-' + product.slug);
        assert.equal(graph.find(n => n['@type'] === 'BreadcrumbList').itemListElement.at(-1).item, SITE + route);
      }
      if (policies.includes(file)) {
        const source = fs.readFileSync(path.join(__dirname, '../src/legal', file + '.html'), 'utf8');
        const expected = await page.evaluate(s => new DOMParser().parseFromString(s, 'text/html').body.textContent, source);
        assert.equal(normalize(parsed.legal), normalize(expected), 'published policy prose preserved: ' + file);
      }
    }
    assert(documents.get('/').companyDefinitionVisible);
    assert(documents.get('/about').companyDefinitionVisible);
    for (const [route, d] of documents) for (const href of d.links) {
      if (!href.startsWith('/') && !href.startsWith('#')) continue;
      const url = new URL(href, SITE + route);
      if (url.origin !== SITE) continue;
      const target = documents.get(url.pathname);
      assert(target, `${route}: internal page exists: ${href}`);
      if (url.hash) assert(target.ids.includes(decodeURIComponent(url.hash.slice(1))), `${route}: anchor exists: ${href}`);
    }
    const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
    const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).sort();
    assert.deepEqual(locations, pages.map(([route]) => SITE + route).sort());
    const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
    assert(robots.includes('Sitemap: ' + SITE + '/sitemap.xml'));
    assert(!/^Disallow:\s*\/$/m.test(robots));
    for (const file of ['llms.txt', 'llms-full.txt']) {
      const text = fs.readFileSync(path.join(root, file), 'utf8');
      assert(text.includes(company.definition));
      for (const p of portfolio) assert(text.includes(p.name) && text.includes(p.status) && text.includes('/produk/' + p.slug));
    }
    // Check actual server responses too; this catches HTML fallbacks for files.
    for (const [route, expectedType] of [['/', 'text/html'], ['/about', 'text/html'], ['/robots.txt', 'text/plain'], ['/sitemap.xml', 'xml'], ['/llms.txt', 'text/plain'], ['/llms-full.txt', 'text/plain']]) {
      const response = await page.request.get(base + route);
      assert.equal(response.status(), 200, route);
      assert(response.headers()['content-type'].includes(expectedType), route + ': correct media type');
    }
    await page.goto(base + '/contact?topic=Pediatrika');
    const emails = await page.locator('.contact-email').evaluateAll(nodes => nodes.map(n => n.href));
    assert.equal(emails.length, 3);
    for (const href of emails) assert(new URL(href).searchParams.get('subject').includes('Pediatrika'));
    assert(emails[1].startsWith('mailto:support@unifras.com'), 'support route remains support');
    await page.goto(base + '/contact?topic=' + encodeURIComponent('<script>untrusted</script>'));
    assert(!(await page.locator('.contact-intro').textContent()).includes('untrusted'), 'arbitrary topics cannot enter content');
    console.log('PASS 18 pages: public/private indexing, visible definition, entity consistency, FAQ parity, internal links, policy snapshots, discovery files and topic routing.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
