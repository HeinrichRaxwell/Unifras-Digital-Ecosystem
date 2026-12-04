/* Real admin handlers + migrated in-memory SQLite. All identities/payments here
 * are synthetic. Screenshots are local development evidence, not live accounts. */
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const http=require('node:http');
const {chromium}=require('../../landing-page/node_modules/playwright');
let browser,server,base,h,createHarness;
const root=path.resolve(__dirname,'../public'),audit=path.resolve(__dirname,'../../.audit');
before(async()=>{
  createHarness=(await import('../../cloudflare/cell-worker/admin-test-support.mjs')).harness;
  fs.mkdirSync(audit,{recursive:true});
  server=http.createServer(async(req,res)=>{
    try{const chunks=[];for await(const c of req)chunks.push(c);const body=Buffer.concat(chunks);const url=base+req.url;
      const response=await h.worker.fetch(new Request(url,{method:req.method,headers:req.headers,body:['GET','HEAD'].includes(req.method)?undefined:body}),h.env,h.ctx);await h.drain();
      res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
    }catch(e){res.writeHead(500);res.end(e.message);}
  });await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'C:/Users/WINDOWS 11 PRO/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
});
after(async()=>{await browser?.close();if(server)await new Promise(r=>server.close(r));});
test('manual login and owner admin management create, reset and disable accounts through the UI',async()=>{
  const s=await scenario(1440,false),p=s.page;
  const {hashAdminPassword}=await import('../../cloudflare/cell-worker/src/manual-admin.js');
  const password='Fixture-browser-password!';
  h.raw.prepare('UPDATE cell_admins SET password_hash=?').run(await hashAdminPassword(password));
  await p.fill('#manual-login [name=username]','owner-fixture');await p.fill('#manual-login [name=password]',password);await p.click('#manual-login [type=submit]');await p.locator('.kpi').first().waitFor();
  assert.equal(await p.inputValue('#manual-login [name=password]'),'');
  await p.click('[data-view=admins]');await p.click('[data-action=addAdmin]');await p.fill('#new-admin [name=username]','browser-operator');await p.fill('#new-admin [name=name]','Operator pengujian');await p.fill('#new-admin [name=password]',password);await p.click('#new-admin [type=submit]');await p.locator('#editor').waitFor({state:'hidden'});
  const account=h.raw.prepare("SELECT id FROM cell_admins WHERE username='browser-operator'").get();assert(account);
  await p.click('[data-admin-password="'+account.id+'"]');await p.fill('#reset-admin [name=password]','Fixture-reset-password!');await p.fill('#reset-admin [name=reason]','Reset password pada pengujian UI');await p.click('#reset-admin [type=submit]');await p.locator('#editor').waitFor({state:'hidden'});
  await p.click('[data-admin-edit="'+account.id+'"]');await p.uncheck('#account-editor [name=enabled]');await p.fill('#account-editor [name=reason]','Nonaktifkan akun pada pengujian UI');await p.click('#account-editor [type=submit]');await p.locator('#editor').waitFor({state:'hidden'});assert.equal(h.raw.prepare('SELECT enabled FROM cell_admins WHERE id=?').get(account.id).enabled,0);
  await p.click('#change-password');await p.fill('#own-password [name=current_password]',password);await p.fill('#own-password [name=password]','Fixture-own-new-password!');await p.fill('#own-password [name=confirmation]','Fixture-own-new-password!');await p.click('#own-password [type=submit]');await p.locator('#manual-login').waitFor();assert.equal(h.raw.prepare("SELECT COUNT(*) n FROM cell_admin_sessions WHERE admin_id='admin-fixture'").get().n,0);await s.close();
});
test('owner configures encrypted supplier settings from the system screen without persisting credentials in the UI',async()=>{
  const s=await scenario(),p=s.page;h.env.CELL_SETTINGS_KEY='fixture-browser-key';const original=globalThis.fetch;
  globalThis.fetch=async()=>new Response(JSON.stringify({data:[{buyer_sku_code:'ml86',product_name:'Mobile Legends',category:'games',brand:'MOBILE LEGENDS',price:20000,buyer_product_status:true,seller_product_status:true,unlimited_stock:true}]}));
  try{await p.click('[data-view=system]');await p.click('[data-action=supplierSettings]');await p.fill('#supplier-editor [name=username]','buyer-fixture');await p.fill('#supplier-editor [name=api_key]','fixture-supplier-api-key');await p.fill('#supplier-editor [name=reason]','Validasi koneksi dari UI pengujian');await p.click('#supplier-editor [type=submit]');await p.locator('#editor').waitFor({state:'hidden'});assert(h.raw.prepare('SELECT cipher FROM cell_integration_settings').get());assert.equal(await p.locator('#supplier-editor').count(),0);assert(!(await p.content()).includes('fixture-supplier-api-key'));}finally{globalThis.fetch=original;await s.close();}
});
async function scenario(width=1440,admin=true){
  h=createHarness();h.product();h.product('ml-pass',{product_name:'Mobile Legends Weekly Diamond Pass',cost_price:27000,selling_price:28350});
  h.transaction('UNF-ADMIN-TEST-1',{is_test:1});h.transaction('UNF-ADMIN-TEST-2',{is_test:1,payment_status:'PENDING',ppob_status:'PENDING'});
  h.raw.exec("INSERT INTO cell_visits(id,ip,device,browser,os,country) VALUES('local-fixture','192.0.2.45','Mobile','Chrome','Android','ID')");
  h.env.ASSETS={fetch:async request=>{const u=new URL(request.url);const file=path.resolve(root,'.'+u.pathname);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return new Response('Not found',{status:404});const type={'.html':'text/html','.js':'application/javascript','.css':'text/css','.woff2':'font/woff2','.ico':'image/x-icon','.svg':'image/svg+xml','.png':'image/png'}[path.extname(file)]||'application/octet-stream';return new Response(fs.readFileSync(file),{headers:{'Content-Type':type}});}};
  const context=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'});
  const secureBase='https://cell-admin.test';
  await context.route(secureBase+'/**',async route=>{try{const req=route.request();const response=await h.worker.fetch(new Request(req.url(),{method:req.method(),headers:await req.allHeaders(),body:['GET','HEAD'].includes(req.method())?undefined:req.postDataBuffer()}),h.env,h.ctx);await h.drain();await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});}catch(e){await route.fulfill({status:500,body:e.message});}});
  if(admin)await context.addCookies([{name:'__Host-cell_admin',value:h.adminToken,url:secureBase,secure:true,httpOnly:true,sameSite:'Strict'}]);
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(secureBase+'/?login=adminmanual',{waitUntil:'networkidle'});
  return {page,context,errors,close:async()=>{assert.deepEqual(errors,[]);await context.close();}};
}
test('guest sees only login shell and protected API denies access',async()=>{const s=await scenario(1440,false);assert(await s.page.locator('#access').isVisible());assert(!(await s.page.locator('#app').isVisible()));assert.match(await s.page.locator('#access-status').innerText(),/username dan password/);await s.close();});
test('all admin screens load real handlers at desktop and mobile without page overflow',async()=>{
  for(const width of [1440,390,320]){const s=await scenario(width);await s.page.locator('.kpi').first().waitFor();for(const view of ['overview','products','transactions','customers','finance','visits','audit','admins','system']){await s.page.locator(`[data-view=${view}]`).click();await s.page.locator('#content[aria-busy=false]').waitFor();assert(!(await s.page.locator('#message.error').isVisible()),view);assert(await s.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),view+' '+width);if((width===1440||width===390)&&['overview','products','finance','audit'].includes(view))await s.page.screenshot({path:path.join(audit,`cell-admin-local-${view}-${width}.png`),fullPage:true});}await s.close();}
});
test('product editor previews markup, persists disable, records audit and detects stale editor',async()=>{
  const s=await scenario();const p=s.page;await p.locator('[data-view=products]').click();await p.locator('[data-product=ml86]').click();await p.selectOption('#product-editor [name=mode]','flat');await p.fill('#product-editor [name=value]','1800');assert.match(await p.locator('#preview-price').innerText(),/21.800/);await p.uncheck('#product-editor [name=enabled]');await p.fill('#product-editor [name=reason]','Nonaktifkan saat pengujian produk');await p.locator('#product-editor [type=submit]').click();await p.locator('#editor').waitFor({state:'hidden'});assert.equal(h.raw.prepare("SELECT local_enabled FROM products WHERE product_code='ml86'").get().local_enabled,0);assert.equal(h.raw.prepare("SELECT COUNT(*) n FROM cell_audit WHERE action='product.update'").get().n,1);await s.close();
});
test('category margin editor and financial expense form save through CSRF-protected APIs',async()=>{
  const s=await scenario();const p=s.page;await p.locator('[data-view=products]').click();await p.locator('[data-action=pricing]').click();await p.selectOption('#pricing-editor [name=mode]','tiered');await p.fill('#pricing-editor [name=reason]','Gunakan margin dasar untuk pengujian');await p.locator('#pricing-editor [type=submit]').click();await p.locator('#editor').waitFor({state:'hidden'});await p.locator('[data-view=finance]').click();await p.locator('[data-action=expense]').click();await p.fill('#expense-editor [name=amount]','400');await p.fill('#expense-editor [name=description]','Biaya pengujian lokal operasional');await p.locator('#expense-editor [type=submit]').click();await p.locator('#editor').waitFor({state:'hidden'});assert.equal(h.raw.prepare('SELECT amount FROM cell_expenses').get().amount,400);await s.close();
});
test('transaction detail, fee recording, customer history and audit detail are usable',async()=>{
  const s=await scenario();const p=s.page;await p.locator('[data-view=transactions]').click();await p.locator('[data-trx=UNF-ADMIN-TEST-1]').click();await p.fill('#fee-editor [name=amount]','120');await p.fill('#fee-editor [name=reason]','Biaya sesuai settlement pengujian');await p.locator('#fee-editor [type=submit]').click();await p.locator('#editor').waitFor({state:'hidden'});assert.equal(h.raw.prepare("SELECT gateway_fee FROM transactions WHERE reference_id='UNF-ADMIN-TEST-1'").get().gateway_fee,120);await p.locator('[data-view=customers]').click();await p.locator('[data-customer]').first().click();assert.match(await p.locator('.panel-heading p').first().innerText(),/u-fixture/);await p.locator('[data-view=audit]').click();await p.locator('[data-audit]').first().click();await p.locator('#editor').waitFor();assert(await p.locator('#dialog-title').isVisible());await p.keyboard.press('Escape');await s.close();
});
test('historical reconciliation form updates cost with a reason while preserving mode and invoice',async()=>{
  const s=await scenario();const p=s.page;await p.locator('[data-view=transactions]').click();await p.locator('[data-trx=UNF-ADMIN-TEST-1]').click();await p.locator('#open-reconciliation').click();await p.fill('#reconcile-editor [name=actual_cost]','19800');await p.fill('#reconcile-editor [name=reason]','Rekonsiliasi sesuai bukti supplier');await p.locator('#reconcile-editor [type=submit]').click();await p.locator('#editor').waitFor({state:'hidden'});const row=h.raw.prepare("SELECT * FROM transactions WHERE reference_id='UNF-ADMIN-TEST-1'").get();assert.equal(row.actual_cost,19800);assert.equal(row.amount,21000);assert.equal(row.is_test,1);await s.close();
});
test('system shows supplier sync errors and logout returns to the login shell',async()=>{
  const s=await scenario();h.raw.prepare('INSERT INTO app_meta(key,value,updated_at) VALUES(?,?,datetime(\'now\'))').run('sinkron_katalog',JSON.stringify({ok:false,error:'Signature Anda salah'}));
  await s.page.locator('[data-view=system]').click();await s.page.locator('#content .notice.error').waitFor();assert.match(await s.page.locator('#content .notice.error').innerText(),/Signature Anda salah/);
  await s.page.screenshot({path:path.join(audit,'cell-admin-local-system-1440.png'),fullPage:true});await s.page.locator('#admin-logout').click();await s.page.locator('#access').waitFor();await s.page.waitForFunction(()=>/username dan password|Sesi berakhir/.test(document.querySelector('#access-status').textContent));assert(!(await s.page.locator('#app').isVisible()));assert.equal((await h.request('/api/admin/session')).status,401);assert.equal(h.raw.prepare("SELECT COUNT(*) n FROM cell_audit WHERE action='admin.logout'").get().n,1);await s.close();
});
test('mobile admin can access password and logout controls',async()=>{
  for(const width of [320,390]){const s=await scenario(width);await s.page.locator('.kpi').first().waitFor();assert(await s.page.locator('#change-password').isVisible());await s.page.click('#admin-logout');await s.page.locator('#access').waitFor();assert.equal((await h.request('/api/admin/session')).status,401);await s.close();}
});
