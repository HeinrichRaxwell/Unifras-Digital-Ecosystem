const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.COMPANY_URL || 'http://127.0.0.1:3311';
const user = { id:'qa-fixture', name:'Pengguna Uji', email:'qa@example.test', phone:'081234567890' };
const live = process.argv.includes('--live-smoke');
async function fixture(browser, signedIn = false, width = 390) {
  const context = await browser.newContext({ viewport:{width,height:900} });
  await context.route('**/api/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/auth/me') return route.fulfill({json:{authenticated:signedIn,...(signedIn?{user}:{})}});
    if (path === '/api/users/profile' && route.request().method() === 'GET') return route.fulfill({json:{success:true,profile:signedIn?user:null}});
    // Every mutation is intercepted: no account, password, email or payment changes on the real backend.
    return route.fulfill({status:501,json:{success:false,message:'Unmocked test mutation: '+path}});
  });
  return {context,page:await context.newPage()};
}
async function checkLayout(page, label) {
  await page.evaluate(() => document.fonts.ready);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'horizontal overflow: '+label);
  const tiny = await page.evaluate(() => [...document.querySelectorAll('main *,header *,footer *')].filter(e=>
    e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' &&
    [...e.childNodes].some(n=>n.nodeType===3 && n.textContent.trim()) &&
    !e.closest('.sr-only') && parseFloat(getComputedStyle(e).fontSize)<11
  ).map(e=>({tag:e.tagName,text:e.textContent.trim().slice(0,55),size:getComputedStyle(e).fontSize})));
  assert.deepEqual(tiny,[], 'undersized visible type: '+label);
  assert.equal(await page.locator('.company-header').count(),1);
  assert.equal(await page.locator('.company-footer').count(),1);
  assert(await page.locator('.company-footer a[href="/kebijakan"]').first().isVisible());
}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
 try {
  fs.mkdirSync('.audit',{recursive:true});
  for(const width of process.argv.includes('--flows-only')?[]:live?[1440,390]:[1440,768,390,320]){
   const {context,page}=await fixture(browser,false,width);
   const errors=[],missing=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400 && /\.(woff2|css|js|webp|png|svg)/.test(new URL(r.url()).pathname))missing.push(r.url());});
   for(const path of ['/','/about','/contact','/produk/pediatrika','/produk/unifable','/produk/cell','/produk/market','/produk/saas','/produk/berita','/kebijakan','/kebijakan-privasi','/syarat-ketentuan','/kebijakan-refund','/login','/register','/reset-sandi']){
    const response=await page.goto(base+path,{waitUntil:'networkidle'});
    assert.equal(response.status(),200,path);
    await checkLayout(page,width+' '+path);
    if(['/login','/kebijakan','/produk/unifable'].includes(path) && [390,1440].includes(width))await page.screenshot({path:'.audit/refined-'+path.slice(1)+'-'+width+'.png',fullPage:true});
   }
   await page.goto(base+'/produk/pediatrika');
   assert(await page.locator('img[src="/assets/pediatrika-logo.webp"]').evaluate(e=>e.complete && e.naturalWidth===862));
   await page.goto(base+'/produk/unifable');
   assert(await page.locator('img[src="/assets/unifable-logo.webp"]').evaluate(e=>e.complete && e.naturalWidth===1199));
   assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
   await context.close();
   console.log('PASS shared page layout, real logos, readable type and assets:',width);
  }
  // Policy wording is compared against the pre-redesign published snapshots.
  if(!live)for(const slug of ['kebijakan-privasi','syarat-ketentuan','kebijakan-refund']){
   const source=fs.readFileSync('landing-page/src/legal/'+slug+'.html','utf8').trim();
   const html=fs.readFileSync('landing-page/public/'+slug+'.html','utf8');
   assert(html.includes('<article class="legal-prose">'+source),'policy wording changed: '+slug);
   assert(!html.includes('tailwind'),'no stale legal shell');
  }
  {
   const {context,page}=await fixture(browser,true,390);
   await page.goto(base);await page.locator('#account-toggle').waitFor();
   const expandedHeight=await page.locator('.header-inner').evaluate(e=>e.getBoundingClientRect().height);
   await page.evaluate(()=>scrollTo({top:500,behavior:'instant'}));
   await page.waitForFunction(()=>document.querySelector('.company-header').classList.contains('is-condensed'));
   await page.waitForTimeout(250);
   assert(await page.locator('.header-inner').evaluate(e=>e.getBoundingClientRect().height)<expandedHeight,'header shrinks after scrolling');
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
   await page.waitForFunction(()=>!document.querySelector('.company-header').classList.contains('is-condensed'));
   assert(await page.locator('[data-account-login]').evaluate(e=>e.hidden));
   await page.locator('#account-toggle').click();
   assert(await page.locator('#account-menu a[href="/profile"]').isVisible());
   assert.equal(await page.locator('[data-account-name]').textContent(),user.name);
   await page.keyboard.press('Escape');assert(await page.locator('#account-menu').evaluate(e=>e.hidden));
   assert.equal(await page.evaluate(()=>document.activeElement.id),'account-toggle');
   await page.locator('#account-toggle').click();await page.mouse.click(10,500);assert(await page.locator('#account-menu').evaluate(e=>e.hidden));
   await page.locator('#account-toggle').click();await page.locator('.menu-toggle').click();assert(await page.locator('#account-menu').evaluate(e=>e.hidden));
   await page.keyboard.press('Escape');
   await page.goto(base+'/profile');await page.locator('[data-profile-content]').waitFor();
   assert.equal(await page.locator('#name').inputValue(),user.name);
   for(const width of [1440,768,320,390]){
    await page.setViewportSize({width,height:900});
    await checkLayout(page,'authenticated profile '+width);
    await page.screenshot({path:'.audit/refined-profile-clean-'+width+'.png',fullPage:true});
   }
   await page.locator('#account-toggle').click();
   await page.screenshot({path:'.audit/refined-profile-390.png',fullPage:true});
   await page.keyboard.press('Escape');
   if(!live){
    let put;
    await page.route('**/api/users/profile',route=>{
     if(route.request().method()==='PUT'){put=route.request().postDataJSON();return route.fulfill({json:{success:true,profile:{...user,...put}}});}
     return route.fulfill({json:{success:true,profile:user}});
    });
    await page.locator('#name').fill('Profil Diperbarui');await page.locator('[data-form=profile] [type=submit]').click();
    await page.getByText('Perubahan profil berhasil disimpan.').waitFor();assert.equal(put.name,'Profil Diperbarui');
    await page.locator('#picture').setInputFiles({name:'bad.txt',mimeType:'text/plain',buffer:Buffer.from('not an image')});
    await page.getByText('Pilih foto JPG, PNG atau WebP dengan ukuran maksimal 2 MB.').waitFor();
    const png=fs.readFileSync('landing-page/public/assets/company-mark-192.png');
    await page.locator('#picture').setInputFiles({name:'avatar.png',mimeType:'image/png',buffer:png});
    await page.getByText('Pratinjau foto diperbarui.',{exact:false}).waitFor();
    await page.locator('[data-form=profile] [type=submit]').click();await page.getByText('Perubahan profil berhasil disimpan.').waitFor();
    assert.match(put.picture,/^data:image\/webp;base64,/);
    await page.route('**/api/auth/send-security-code',route=>route.fulfill({json:{success:true}}));
    await page.locator('[data-send-code]').click();await page.getByText('Pengiriman kode dijadwalkan.',{exact:false}).waitFor();
    let security;
    await page.route('**/api/auth/change-password',route=>route.fulfill({status:400,json:{success:false,message:'Kode verifikasi salah. Periksa kembali.'}}));
    await page.locator('#new_password').fill('test-password-123');await page.locator('#confirm_password').fill('test-password-123');await page.locator('#security_code').fill('123456');
    await page.locator('[data-form=security] [type=submit]').click();await page.getByText('Kode verifikasi salah. Periksa kembali.').waitFor();assert.equal(new URL(page.url()).pathname,'/profile');
    await page.route('**/api/auth/change-password',route=>{security=route.request().postDataJSON();return route.fulfill({json:{success:true}});});
    await page.locator('[data-form=security] [type=submit]').click();await page.getByText('Kata sandi berhasil diperbarui.',{exact:false}).waitFor();assert.equal(security.security_code,'123456');
    await page.route('**/api/auth/logout',route=>route.fulfill({status:500,json:{success:false}}));
    await page.locator('#account-toggle').click();await page.locator('[data-account-logout]').click();await page.getByText('Belum berhasil keluar. Coba kembali.').waitFor();
    await page.route('**/api/auth/logout',route=>route.fulfill({json:{success:true}}));
    await page.locator('[data-account-logout]').click();await page.waitForURL(base+'/');
   }
   await context.close();console.log('PASS authenticated header, menu accessibility and profile'+(live?'':' / profile mutations (mocked)'));
  }
  if(live)return;
  {
   const {context,page}=await fixture(browser);
   let submits=0;
   await page.route('**/api/auth/login',route=>{submits++;return route.fulfill({status:401,json:{success:false,message:'Email atau kata sandi salah.'}});});
   await page.goto(base+'/login?redirect=https://evil.example/steal');
   assert.match(await page.locator('[data-preserve-redirect]').getAttribute('href'),/redirect=%2Fprofile/);
   await page.locator('#email').fill(user.email);await page.locator('#password').fill('wrong-password');
   await page.locator('[data-reveal=password]').click();assert.equal(await page.locator('#password').getAttribute('type'),'text');
   await page.locator('[data-form=login] [type=submit]').click();await page.getByText('Email atau kata sandi salah.').waitFor();assert.equal(submits,1);
   await page.route('**/api/auth/login',route=>route.abort('failed'));
   await page.locator('[data-form=login] [type=submit]').click();await page.getByText('Tidak dapat terhubung.',{exact:false}).waitFor();
   let pendingRoute;
   await page.route('**/api/auth/login',route=>{pendingRoute=route;});
   await page.locator('[data-form=login] [type=submit]').click();
   await page.waitForFunction(()=>document.querySelector('[data-form=login]').dataset.busy==='true');
   assert(await page.locator('[data-form=login] [type=submit]').isDisabled());
   while(!pendingRoute)await page.waitForTimeout(30);
   await pendingRoute.fulfill({json:{success:true,redirect:'/profile'}});await page.waitForURL('**/profile');
   await page.goto(base+'/login');await page.locator('[data-forgot]').click();
   await page.route('**/api/auth/forgot-password',route=>route.fulfill({json:{success:true}}));
   await page.locator('#forgot_email').fill(user.email);await page.locator('[data-form=forgot] [type=submit]').click();await page.getByText('Jika email terdaftar, tautan reset akan dikirim.',{exact:false}).waitFor();
   await context.close();console.log('PASS login invalid/network/pending/success, redirect safety and forgot password (mocked)');
  }
  {
   const {context,page}=await fixture(browser);
   let calls=0;
   await page.route('**/api/auth/register',route=>{calls++;return route.fulfill({json:{success:true,redirect:'/'}});});
   await page.goto(base+'/register');await page.locator('#name').fill(user.name);await page.locator('#email').fill(user.email);await page.locator('#password').fill('test-password-123');await page.locator('#confirm_password').fill('mismatch');
   await page.locator('[name=terms]').check();await page.locator('[data-form=register] [type=submit]').click();assert.equal(calls,0);
   assert.equal(await page.locator('#confirm_password').evaluate(e=>e.validity.customError),true);
   await page.locator('#confirm_password').fill('test-password-123');await page.locator('[name=terms]').uncheck();await page.locator('[data-form=register] [type=submit]').click();assert.equal(calls,0);
   await page.locator('[name=terms]').check();await page.locator('[data-form=register] [type=submit]').click();await page.waitForURL('**/profile');assert.equal(calls,1);
   await page.goto(base+'/reset-sandi');assert(await page.locator('[data-form=reset] [type=submit]').isDisabled());
   await page.route('**/api/auth/reset-password',route=>route.fulfill({status:400,json:{success:false,message:'Tautan sudah kedaluwarsa.'}}));
   await page.goto(base+'/reset-sandi?token=test-token');await page.locator('#password').fill('test-password-123');await page.locator('#confirm_password').fill('test-password-123');await page.locator('[data-form=reset] [type=submit]').click();await page.getByText('Tautan sudah kedaluwarsa.').waitFor();
   await page.route('**/api/auth/reset-password',route=>route.fulfill({json:{success:true}}));
   await page.locator('[data-form=reset] [type=submit]').click();await page.getByText('Kata sandi berhasil diperbarui.',{exact:false}).waitFor();
   await context.close();console.log('PASS registration consent/confirmation and reset invalid-token/error/success (mocked)');
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
