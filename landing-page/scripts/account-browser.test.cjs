/* End-to-end browser checks against actual Express handlers and isolated files.
 * Unlike the visual fixture suite, no account API response is intercepted. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');
test('actual browser registration, avatar/profile persistence, logout, login and unavailable email', { timeout: 60000 }, async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'unifras-browser-'));
  process.env.AUTH_DATA_DIR = dir; process.env.JWT_SECRET = 'isolated-browser-fixture-secret'; process.env.RESEND_API_KEY = '';
  const app = require('../server.js');
  const server = app.listen(0,'127.0.0.1'); await new Promise(resolve=>server.once('listening',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE || undefined});
  try {
    const context=await browser.newContext();const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'/register');
    await page.locator('#name').fill('Browser Fixture'); await page.locator('#email').fill('browser@example.test');
    await page.locator('#password').fill('Browser passphrase 123'); await page.locator('#confirm_password').fill('Browser passphrase 123');
    await page.locator('[name=terms]').check(); await page.locator('[data-form=register] [type=submit]').click();
    await page.waitForURL('**/profile'); await page.locator('[data-profile-content]').waitFor();
    assert.equal(await page.locator('#name').inputValue(),'Browser Fixture');
    const before=(await context.cookies()).find(cookie=>cookie.name==='auth_token'); assert(before?.httpOnly);
    await page.locator('#name').fill('Saved Browser Profile');
    await page.locator('#picture').setInputFiles(path.join(__dirname,'../public/assets/company-mark-192.png'));
    await page.getByText('Pratinjau foto diperbarui.',{exact:false}).waitFor();
    await page.locator('[data-form=profile] [type=submit]').click();await page.getByText('Perubahan profil berhasil disimpan.').waitFor();
    await page.reload();await page.locator('[data-profile-content]').waitFor();
    assert.equal(await page.locator('#name').inputValue(),'Saved Browser Profile');
    assert.match(await page.locator('[data-profile-avatar] img').getAttribute('src'),/^data:image\/webp;base64,/);
    await page.locator('[data-send-code]').click();await page.getByText('Layanan email belum tersedia.',{exact:false}).waitFor();
    assert(new URL(page.url()).pathname==='/profile','email error stays on profile');
    await page.locator('#account-toggle').click();await page.locator('[data-account-logout]').click();await page.waitForURL(base+'/');
    assert(!(await context.cookies()).some(cookie=>cookie.name==='auth_token'));
    await page.goto(base+'/login');await page.locator('#email').fill('browser@example.test');await page.locator('#password').fill('Browser passphrase 123');
    await page.locator('[data-form=login] [type=submit]').click();await page.waitForURL('**/profile');await page.locator('[data-profile-content]').waitFor();
    assert.equal(await page.locator('#name').inputValue(),'Saved Browser Profile');
    assert.deepEqual(errors,[]);
    await context.close();
  } finally { await browser.close();await new Promise(resolve=>server.close(resolve));await fs.rm(dir,{recursive:true,force:true}); }
});
