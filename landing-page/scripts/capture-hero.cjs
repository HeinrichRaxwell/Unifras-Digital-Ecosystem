const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ppobDir = path.resolve(__dirname, '../../ppob-service/public');

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json'
};

const mockProviders = [
  { id: 'telkomsel', name: 'Telkomsel', brand: 'TELKOMSEL', category: 'pulsa', logo: '/images/providers/telkomsel.svg' },
  { id: 'indosat', name: 'Indosat Ooredoo', brand: 'INDOSAT', category: 'pulsa', logo: '/images/providers/indosat.svg' },
  { id: 'xl', name: 'XL Axiata', brand: 'XL', category: 'pulsa', logo: '/images/providers/xl.svg' },
  { id: 'smartfren', name: 'Smartfren', brand: 'SMARTFREN', category: 'pulsa', logo: '/images/providers/smartfren.svg' },
  { id: 'tri', name: 'Tri (3)', brand: 'TRI', category: 'pulsa', logo: '/images/providers/tri.svg' },
  { id: 'byu', name: 'by.U', brand: 'BYU', category: 'pulsa', logo: '/images/providers/byu.svg' }
];

const mockProducts = [
  { product_code: 'TSEL5', buyer_sku_code: 'TSEL5', product_name: 'Telkomsel 5.000', brand: 'TELKOMSEL', category: 'Pulsa Reguler', selling_price: 5250 },
  { product_code: 'TSEL10', buyer_sku_code: 'TSEL10', product_name: 'Telkomsel 10.000', brand: 'TELKOMSEL', category: 'Pulsa Reguler', selling_price: 10150 },
  { product_code: 'TSEL25', buyer_sku_code: 'TSEL25', product_name: 'Telkomsel 25.000', brand: 'TELKOMSEL', category: 'Pulsa Reguler', selling_price: 24850 },
  { product_code: 'TSEL50', buyer_sku_code: 'TSEL50', product_name: 'Telkomsel 50.000', brand: 'TELKOMSEL', category: 'Pulsa Reguler', selling_price: 49300 },
  { product_code: 'TSEL100', buyer_sku_code: 'TSEL100', product_name: 'Telkomsel 100.000', brand: 'TELKOMSEL', category: 'Pulsa Reguler', selling_price: 97800 },
  { product_code: 'TSEL_DATA10', buyer_sku_code: 'TSEL_DATA10', product_name: 'Internet MAX 10 GB', brand: 'TELKOMSEL', category: 'Paket Data', selling_price: 34500 }
];

const mockPaymentMethods = [
  { kode: 'BALANCE', nama: 'Saldo UNIFRAS (Rp 2.450.000)', biaya: 0, tipe: 'saldo', aktif: true },
  { kode: 'QRIS', nama: 'QRIS Realtime (BCA, Mandiri, GoPay)', biaya: 0, tipe: 'qris', aktif: true }
];

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, 'http://127.0.0.1:3099');
  const pathname = parsedUrl.pathname;

  if (pathname === '/api/providers') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: true, providers: mockProviders }));
  }

  if (pathname === '/api/products') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: true, products: mockProducts }));
  }

  if (pathname === '/api/payment-methods') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: true, methods: mockPaymentMethods }));
  }

  if (pathname === '/api/me') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      success: true,
      user: { name: 'Haidar Reyhan', email: 'haidar@unifras.com', balance: 2450000 }
    }));
  }

  let reqPath = pathname;
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
  const filePath = path.join(ppobDir, reqPath);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(3099, '127.0.0.1', async () => {
  console.log('Server running with real mock data on http://127.0.0.1:3099');

  try {
    const browser = await chromium.launch({ headless: true });
    // 1440x930 with 2x scale for crystal-clear Retina DPI
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 2
    });
    const page = await context.newPage();

    await page.goto('http://127.0.0.1:3099/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);

    // Setup verified user profile and select provider & phone
    await page.evaluate(() => {
      // 1. Update wallet display
      const walletDisplay = document.getElementById('wallet-display');
      if (walletDisplay) {
        walletDisplay.innerHTML = `
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 26px; height: 26px; border-radius: 50%; background: #000036; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; border: 1.5px solid #2563EB; position: relative;">
              HR
              <span style="position: absolute; bottom: -1px; right: -1px; width: 7px; height: 7px; background: #16A34A; border-radius: 50%; border: 1.5px solid #fff;"></span>
            </div>
            <div style="display: flex; flex-direction: column; text-align: left;">
              <span style="font-size: 11px; font-weight: 600; color: #0F172A; line-height: 1.1;">Haidar Reyhan</span>
              <span style="font-size: 10px; font-weight: 700; color: #16A34A; line-height: 1.1;">Rp 2.450.000</span>
            </div>
          </div>
        `;
        walletDisplay.style.background = '#F8FAFC';
        walletDisplay.style.border = '1px solid #E2E8F0';
        walletDisplay.style.borderRadius = '8px';
        walletDisplay.style.padding = '4px 10px';
      }

      // 2. Select Telkomsel in step 1
      const tselBtn = document.querySelector('button[data-id="telkomsel"]');
      if (tselBtn) tselBtn.click();

      // 3. Set phone number in step 2
      const targetInput = document.getElementById('target-input');
      if (targetInput) {
        targetInput.value = '081282996804';
        targetInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });

    await page.waitForTimeout(800);

    // Select Telkomsel 25.000 card in step 3
    await page.evaluate(() => {
      const cards = document.querySelectorAll('.product-card');
      if (cards && cards.length >= 3) {
        cards[2].click(); // click Telkomsel 25.000
      }
    });

    await page.waitForTimeout(500);

    const outputPath = path.resolve(__dirname, '../public/assets/unifrascell-hero.png');

    await page.screenshot({
      path: outputPath,
      clip: { x: 0, y: 0, width: 1440, height: 990 }
    });

    console.log('Successfully captured complete, razor-sharp 2x Retina screenshot to:', outputPath);

    await browser.close();
  } catch (err) {
    console.error('Error capturing screenshot:', err);
  } finally {
    server.close();
  }
});
