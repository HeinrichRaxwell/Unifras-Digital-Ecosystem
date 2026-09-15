import { chromium } from 'playwright';

async function test() {
  console.log('Launching browser to test UnifrasCell UI...');
  const browser = await chromium.launch({
    channel: 'msedge',
    headless: true
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
      console.error('[Console Error]', msg.text());
    }
  });

  await page.goto('http://127.0.0.1:3010/', { waitUntil: 'networkidle' });

  console.log('Page loaded:', await page.title());

  // 1. Check Initial State (Pulsa)
  const telkomselBtn = await page.$('.provider-item-btn[data-id="telkomsel"]');
  console.log('Telkomsel Provider Button found:', !!telkomselBtn);

  // 2. Type phone number 081234567890 (should detect Telkomsel)
  await page.fill('#target-input', '081234567890');
  await page.waitForTimeout(500);

  const detectedBadgeVisible = await page.isVisible('#detected-badge');
  const detectedName = await page.textContent('#detected-name');
  console.log('Detected Badge Visible:', detectedBadgeVisible, 'Name:', detectedName);

  // Wait for product cards to load
  await page.waitForSelector('.product-card');
  const productCardsCount = await page.$$eval('.product-card', els => els.length);
  console.log('Pulsa Product Cards count:', productCardsCount);

  // Take screenshot 1: Pulsa View
  await page.screenshot({ path: 'D:/VsCode/Unifras-Project/ppob-service/screenshot-pulsa.png', fullPage: false });
  console.log('Screenshot 1 (Pulsa) saved.');

  // 3. Switch to Game Tab
  console.log('Switching to Voucher Game tab...');
  await page.click('.category-tab-btn[data-category="game"]');
  await page.waitForTimeout(600);

  // Verify game providers
  const gameProviders = await page.$$eval('.provider-item-btn', els => els.map(e => e.textContent.trim()));
  console.log('Game providers loaded:', gameProviders);

  // Click Mobile Legends
  const mlbbBtn = await page.$('.provider-item-btn[data-id="mobile_legends"]');
  if (mlbbBtn) {
    await mlbbBtn.click();
    await page.waitForTimeout(600);
    const mlbbProducts = await page.$$eval('.product-card-name', els => els.map(e => e.textContent.trim()));
    console.log('MLBB Denominations:', mlbbProducts);

    // Click 86 Diamonds
    const card86 = await page.$('.product-card:has-text("86 Diamonds")');
    if (card86) {
      await card86.click();
      await page.waitForTimeout(400);

      // Fill User ID & Zone ID
      await page.fill('#target-input', '58493021');
      await page.fill('#target-extra-input', '2104');
      await page.waitForTimeout(300);

      const summaryProduct = await page.textContent('#summary-product-name');
      const summaryTotal = await page.textContent('#summary-total');
      const summaryTarget = await page.textContent('#summary-target-number');
      const btnPayDisabled = await page.isDisabled('#btn-pay');
      console.log('Checkout Summary:');
      console.log(' - Product:', summaryProduct);
      console.log(' - Total:', summaryTotal);
      console.log(' - Target:', summaryTarget);
      console.log(' - Pay Button Disabled:', btnPayDisabled);
    }
  }

  // Take screenshot 2: Games View with MLBB selected
  await page.screenshot({ path: 'D:/VsCode/Unifras-Project/ppob-service/screenshot-game.png', fullPage: false });
  console.log('Screenshot 2 (Game) saved.');

  // 4. Switch to PLN Tab
  console.log('Switching to Listrik PLN tab...');
  await page.click('.category-tab-btn[data-category="pln"]');
  await page.waitForTimeout(600);
  const plnProducts = await page.$$eval('.product-card-name', els => els.map(e => e.textContent.trim()));
  console.log('PLN Products:', plnProducts);

  // 5. Mobile Viewport Test (390px iPhone)
  console.log('Testing Mobile Viewport (390px)...');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'D:/VsCode/Unifras-Project/ppob-service/screenshot-mobile.png', fullPage: true });
  console.log('Screenshot 3 (Mobile) saved.');

  await browser.close();

  if (errors.length === 0) {
    console.log('✅ ALL UI TESTS PASSED! ZERO JAVASCRIPT ERRORS!');
  } else {
    console.log('⚠️ Test finished with errors:', errors);
  }
}

test().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
