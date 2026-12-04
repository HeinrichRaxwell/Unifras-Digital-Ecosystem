/* Isolated UI integration: real Cell JS, fixture APIs, no real payments. */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('../../landing-page/node_modules/playwright');
const root = path.resolve(__dirname, '../public');
const audit = path.resolve(__dirname, '../../.audit');
const providers = [
  ...[['telkomsel','Telkomsel','0812'],['indosat','Indosat IM3','0857'],['xl','XL Axiata','0817'],['axis','AXIS','0838'],['tri','Tri','0896'],['smartfren','Smartfren','0881']].map(([id,name,prefix]) => ({ id,name,brand:id,category:'pulsa',logo:'/images/providers/'+id+'.svg',inputType:'phone',inputLabel:'Nomor handphone tujuan',prefixes:[prefix],isAvailable:true })),
  {id:'pln',name:'Token PLN',brand:'pln',category:'pln',logo:'/images/providers/pln.svg',inputType:'meter',inputLabel:'Nomor meter / ID pelanggan',isAvailable:true},
  {id:'mobile_legends',name:'Mobile Legends',brand:'ml',category:'game',logo:'/images/providers/mobile_legends.svg',inputType:'game_id_zone',isAvailable:true},
  {id:'genshin_impact',name:'Genshin Impact',brand:'genshin',category:'game',logo:'/images/providers/genshin_impact.svg',inputType:'genshin_uid',isAvailable:true},
  {id:'dana',name:'DANA',brand:'dana',category:'ewallet',logo:'/images/providers/dana.svg',inputType:'phone',inputLabel:'Nomor DANA',isAvailable:true},
  {id:'gopay',name:'GoPay',brand:'gopay',category:'ewallet',logo:'/images/providers/gopay.svg',inputType:'phone',inputLabel:'Nomor GoPay',isAvailable:true},
  {id:'steam',name:'Steam',brand:'steam',category:'game',logo:'/images/providers/steam.svg',inputType:'email',isAvailable:true},
  {id:'valorant',name:'Valorant',brand:'valorant',category:'game',logo:'/images/providers/valorant.svg',inputType:'riot_id',isAvailable:true},
  {id:'roblox',name:'Roblox',brand:'roblox',category:'game',logo:'/images/providers/roblox.svg',inputType:'username',isAvailable:true},
  {id:'bpjs',name:'BPJS',brand:'bpjs',category:'tagihan',logo:'/images/providers/bpjs.svg',inputType:'va',inputLabel:'Nomor peserta',isAvailable:true},
];
const products = brand => [5000,10000,20000,25000,50000,100000].map((n,i)=>({product_code:brand+'-'+n,product_name:brand==='ml'?(i===0?'86 Diamonds':'Diamond '+n):brand==='pln'?'Token PLN '+n:brand==='telkomsel'?'Telkomsel '+n.toLocaleString('id-ID'):brand+' '+n,category:'Pulsa',selling_price:n+1000,status:'active'})).concat(brand==='telkomsel'?[{product_code:'telkomsel-data',product_name:'Internet 5 GB / 30 hari',category:'Data',selling_price:30000,status:'active'}]:[]);
const methods = [
  {kode:'qris',nama:'QRIS',jenis:'qris',deskripsi:'Aplikasi berlogo QRIS',biaya_label:'Gratis'},
  {kode:'ewallet',nama:'E-Wallet',jenis:'ewallet',deskripsi:'Pilihan tersedia pada pembayaran',biaya_label:'Gratis'},
  {kode:'wallet',nama:'Saldo UNIFRAS',jenis:'wallet',deskripsi:'Saldo akun',biaya_label:'Gratis'},
];
let browser, server, base;
before(async()=>{
  fs.mkdirSync(audit,{recursive:true});
  server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://local');
    if(url.pathname==='/config.js'){res.writeHead(200,{'Content-Type':'application/javascript'});res.end('window.PORTAL_URL="https://unifras.com";');return;}
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
    const type={'.html':'text/html','.css':'text/css','.js':'application/javascript','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.ico':'image/x-icon'}[path.extname(file)]||'application/octet-stream';
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'C:/Users/WINDOWS 11 PRO/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
});
after(async()=>{await browser?.close();await new Promise(resolve=>server?.close(resolve));});
async function scenario(options={}){
  const context=await browser.newContext({viewport:{width:options.width||1440,height:1000},reducedMotion:options.motion||'reduce',permissions:['clipboard-read','clipboard-write']});
  if(options.storage)await context.addInitScript(seed=>{
    if(!sessionStorage.getItem('cell-fixture-seeded')){
      for(const [key,value] of Object.entries(seed))localStorage.setItem(key,JSON.stringify(value));
      sessionStorage.setItem('cell-fixture-seeded','1');
    }
  },options.storage);
  const page=await context.newPage();const errors=[],orders=[];let productFailures=options.productFailures||0,providerFailures=options.providerFailures||0,methodFailures=options.methodFailures||0;
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/api/**',async route=>{
    const req=route.request(),u=new URL(req.url());const send=(body,status=200)=>route.fulfill({status,json:body});
    if(u.pathname==='/api/me')return send(options.member?{success:true,user:{id:'fixture-member',name:'QA Member'},balance:20000}:{success:true,authenticated:false,user:null});
    if(u.pathname==='/api/providers')return providerFailures-->0?send({success:false},503):send({success:true,providers:options.emptyGame?providers.map(p=>p.category==='game'?{...p,isAvailable:false}:p):providers});
    if(u.pathname==='/api/payment-methods')return methodFailures-->0?send({success:false},503):send({success:true,methods:options.noMethods?[]:methods});
    if(u.pathname==='/api/products'){const delay=typeof options.delayProducts==='object'?options.delayProducts[u.searchParams.get('brand')]:options.delayProducts;if(delay)await new Promise(r=>setTimeout(r,delay));return productFailures-->0?send({success:false},503):send({success:true,products:options.emptyProducts?[]:products(u.searchParams.get('brand'))});}
    if(u.pathname==='/api/inquiry-pln')return options.badPln?send({success:false,message:'Nomor pelanggan tidak ditemukan'},404):send({success:true,nama:'PELANGGAN UJI',daya:'1300 VA'});
    if(u.pathname==='/api/checkout'){
      const body=req.postDataJSON();orders.push(body);await new Promise(r=>setTimeout(r,200));
      if(options.checkoutError)return send({success:false,message:'Penyedia pembayaran belum tersedia. Coba kembali.'},503);
      return send({success:true,transaction:{reference_id:'UNF-UI-FIXTURE',product_name:'Produk uji',product_code:body.product_code,target_number:body.target_number,amount:6000,payment_gateway:body.payment_gateway,payment_status:'PENDING',ppob_status:'PENDING',created_at:new Date().toISOString()},payment:{instruksi:{tipe:'snap',snap_url:'https://payment.example.test/fixture',expired_at:new Date(Date.now()+3600000).toISOString()}}});
    }
    if(u.pathname==='/api/riwayat')return send({success:true,authenticated:Boolean(options.member),transactions:[],data:[]});
    if(u.pathname==='/api/riwayat/claim')return send({success:true,claimed:0});
    if(u.pathname.startsWith('/api/transactions/'))return send({success:true,transaction:{reference_id:'UNF-UI-FIXTURE',product_name:'Produk uji',target_number:'081234567890',amount:6000,payment_status:'PAID',ppob_status:options.failedFulfillment?'FAILED':'PENDING',refund_status:options.failedFulfillment?'PENDING':'NONE',created_at:new Date().toISOString()}});
    throw new Error('Unexpected API request: '+req.method()+' '+u.pathname);
  });
  await page.goto(base+'/?guest=1',{waitUntil:options.early?'domcontentloaded':'networkidle'});
  return {page,context,errors,orders,close:async()=>{assert.deepEqual(errors,[]);await context.close();}};
}
async function phone(page){await page.fill('#target-input','081234567890');await page.locator('button.product-card').first().waitFor();}

test('empty game catalog shows an ID field without enabling an unrelated phone input',async()=>{
  const s=await scenario({emptyGame:true,width:390});await s.page.locator('[data-category=game]').click();
  assert.equal(await s.page.locator('#target-label').innerText(),'ID akun game');assert(await s.page.locator('#target-input').isDisabled());
  assert.equal(await s.page.locator('#phone-country-code').isVisible(),false);assert.match(await s.page.locator('#provider-grid').innerText(),/Belum ada produk/);
  await s.page.screenshot({path:path.join(audit,'cell-game-empty-390.png'),fullPage:true});
  await s.page.locator('[data-category=pulsa]').click();assert(!(await s.page.locator('#target-input').isDisabled()));await s.close();
});

function storedDraft(category='game',providerId='mobile_legends',productCode='ml-10000'){
  const key=category==='pulsa'?'pulsa':category+':'+providerId;
  return {version:2,category,savedAt:Date.now(),last:{[category]:key},contexts:{[key]:{category,providerId,
    targetNumber:'001234567890',targetExtra:'0012',selectionMode:'manual',productCode,paymentMethod:'ewallet',savedAt:Date.now()}}};
}

test('category and provider contexts restore their own IDs, Zone and product choices',async()=>{
  const s=await scenario();const {page}=s;await phone(page);await page.locator('.product-card').first().click();
  await page.locator('[data-category=game]').click();assert.equal(await page.inputValue('#target-input'),'');
  await page.fill('#target-input','001234567890');await page.fill('#target-extra-input','0012');
  await page.locator('.product-card').first().click();
  await page.locator('.provider-item-btn[data-id=genshin_impact]').click();
  assert.equal(await page.inputValue('#target-input'),'');assert(!(await page.locator('#target-extra-group').isVisible()));
  await page.fill('#target-input','012345678');await page.locator('.product-card').first().click();assert(!(await page.locator('#btn-pay').isDisabled()));
  await page.locator('.provider-item-btn[data-id=mobile_legends]').click();
  await page.locator('.product-card.selected').waitFor();assert.equal(await page.inputValue('#target-input'),'001234567890');assert.equal(await page.inputValue('#target-extra-input'),'0012');
  await page.locator('[data-category=ewallet]').click();assert.equal(await page.inputValue('#target-input'),'');
  await page.fill('#target-input','+6281234567890');await page.locator('.product-card').first().click();
  await page.locator('.provider-item-btn[data-id=gopay]').click();assert.equal(await page.inputValue('#target-input'),'');await page.fill('#target-input','+6281734567890');
  await page.locator('.provider-item-btn[data-id=dana]').click();assert.equal(await page.inputValue('#target-input'),'81234567890');
  await page.locator('[data-category=pulsa]').click();await page.locator('.product-card.selected').waitFor();assert.equal(await page.inputValue('#target-input'),'81234567890');
  assert(!(await page.locator('#target-extra-group').isVisible()));assert.match(await page.locator('#summary-target-number').innerText(),/^081234567890$/);
  await page.locator('[data-category=game]').click();assert.equal(await page.inputValue('#target-extra-input'),'0012');await s.close();
});

test('typed validation blocks malformed service inputs and preserves backend payloads',async()=>{
  const s=await scenario();const {page}=s;
  const cases=[['ewallet','dana','1234','081234567890'],['pln','pln','1234567890','00123456789'],
    ['game','steam','player.example','player@example.test'],['game','valorant','Player','Player#ID1'],
    ['game','roblox','Player name','Player_123'],['game','genshin_impact','UID12345','012345678'],
    ['tagihan','bpjs','12A34','000123456789']];
  for(const [category,id,bad,good] of cases){
    await page.locator('[data-category='+category+']').click();await page.locator('.provider-item-btn[data-id='+id+']').click();
    await page.locator('.product-card').first().waitFor();await page.locator('.product-card').first().click();await page.fill('#target-input',bad);
    assert(await page.locator('#btn-pay').isDisabled(),id+' rejects '+bad);assert.equal(await page.locator('#target-input').getAttribute('aria-invalid'),'true');
    await page.fill('#target-input',good);await page.waitForFunction(()=>!document.querySelector('#btn-pay').disabled);
    assert.equal(await page.locator('#target-input').getAttribute('aria-invalid'),'false',id);
  }
  await page.locator('[data-category=game]').click();await page.locator('.provider-item-btn[data-id=mobile_legends]').click();
  await page.fill('#target-input','001234567890');await page.locator('.product-card').first().click();await page.fill('#target-extra-input','21x4');
  assert(await page.locator('#btn-pay').isDisabled());assert.equal(await page.locator('#target-extra-input').getAttribute('aria-invalid'),'true');
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(audit,'cell-game-zone-validation-390.png'),fullPage:true});
  await page.fill('#target-extra-input','0012');await page.locator('#btn-pay').click();await page.locator('#receipt-modal.active').waitFor();
  assert.equal(s.orders[0].target_number,'001234567890|0012');await s.close();
});

test('a slow catalog restores the exact provider, Zone, payment and product without timers',async()=>{
  const s=await scenario({delayProducts:{ml:1400},storage:{unifras_cell_draft:storedDraft()}});const {page}=s;
  await page.locator('.product-card.selected').waitFor();assert.equal(await page.locator('.product-card.selected').getAttribute('data-product-code'),'ml-10000');
  assert.equal(await page.inputValue('#target-input'),'001234567890');assert.equal(await page.inputValue('#target-extra-input'),'0012');
  assert.equal(await page.locator('[data-method=ewallet]').getAttribute('aria-pressed'),'true');
  await page.reload({waitUntil:'networkidle'});await page.locator('.product-card.selected').waitFor();assert.equal(await page.inputValue('#target-extra-input'),'0012');await s.close();
});

test('restoration cannot overwrite a new input or a different category during loading',async()=>{
  const s=await scenario({early:true,delayProducts:{ml:1400},storage:{unifras_cell_draft:storedDraft()}});const {page}=s;
  await page.locator('.provider-item-btn[data-id=mobile_legends][aria-pressed=true]').waitFor();
  await page.fill('#target-input','58493021');await page.locator('.product-card').first().waitFor();
  assert.equal(await page.locator('.product-card.selected').count(),0);assert.equal(await page.inputValue('#target-input'),'58493021');
  await page.locator('[data-category=pln]').click();assert.equal(await page.inputValue('#target-input'),'');await page.locator('.product-card').first().waitFor();
  assert.equal(await page.locator('.product-card.selected').count(),0);await s.close();
});

test('catalog retry restores pending choices; unavailable products remain unselected',async()=>{
  let s=await scenario({productFailures:1,storage:{unifras_cell_draft:storedDraft()}});
  await s.page.locator('[data-retry-products]').click();await s.page.locator('.product-card.selected').waitFor();assert.equal(await s.page.inputValue('#target-extra-input'),'0012');await s.close();
  s=await scenario({storage:{unifras_cell_draft:storedDraft('game','mobile_legends','removed-product')}});
  await s.page.locator('.product-card').first().waitFor();assert.equal(await s.page.locator('.product-card.selected').count(),0);assert(await s.page.locator('#btn-pay').isDisabled());await s.close();
});

test('recent destinations stay within their service and untyped legacy numbers are ignored',async()=>{
  const now=Date.now();const records=[
    {category:'pulsa',providerId:'telkomsel',targetNumber:'081234567890',targetExtra:'',savedAt:now},
    {category:'game',providerId:'mobile_legends',targetNumber:'001234567890',targetExtra:'0012',savedAt:now},
    {category:'ewallet',providerId:'dana',targetNumber:'081734567890',targetExtra:'',savedAt:now}];
  const s=await scenario({storage:{unifras_saved_targets:['999999999999'],unifras_cell_targets_v2:{version:2,entries:records}}});const {page}=s;
  await phone(page);assert.equal(await page.locator('.saved-number-chip').count(),1);assert.equal(await page.locator('.saved-number-chip').innerText(),'081234567890');
  await page.locator('[data-category=game]').click();assert.equal(await page.locator('.saved-number-chip').count(),1);await page.locator('.saved-number-chip').click();
  assert.equal(await page.inputValue('#target-input'),'001234567890');assert.equal(await page.inputValue('#target-extra-input'),'0012');
  await page.locator('.provider-item-btn[data-id=genshin_impact]').click();assert.equal(await page.locator('.saved-number-chip').count(),0);
  await page.locator('[data-category=ewallet]').click();assert.equal(await page.locator('.saved-number-chip').innerText(),'081734567890');
  await page.locator('.provider-item-btn[data-id=gopay]').click();assert.equal(await page.locator('.saved-number-chip').count(),0);await s.close();
});

test('checkout stores category and Zone in recent destinations without leaking IDs into phones',async()=>{
  const s=await scenario();const {page}=s;await page.locator('[data-category=game]').click();await page.fill('#target-input','001234567890');await page.fill('#target-extra-input','0012');
  await page.locator('.product-card').first().click();await page.locator('#btn-pay').click();await page.locator('#receipt-modal.active').waitFor();
  const history=await page.evaluate(()=>JSON.parse(localStorage.getItem('unifras_cell_targets_v2')));assert.equal(history.entries[0].category,'game');assert.equal(history.entries[0].targetExtra,'0012');
  await page.keyboard.press('Escape');await page.locator('[data-category=pulsa]').click();assert.equal(await page.locator('.saved-number-chip').count(),0);await s.close();
});

test('operator labels distinguish selection and invalid prefixes are rejected while typing',async()=>{
  const s=await scenario({width:390});const {page}=s;
  await page.locator('.provider-item-btn[data-id=smartfren]').click();
  await page.locator('.product-card').first().waitFor();
  assert.match(await page.locator('#detected-badge').innerText(),/Operator pilihan:[\s\S]*Smartfren/);
  assert(!/terdeteksi/.test(await page.locator('#detected-badge').innerText()));
  assert(!(await page.locator('#target-helper-text').isVisible()));
  await page.locator('.product-card').first().click();
  for(const number of ['0808','0808080808080','071234567890','081234567890123']){
    await page.fill('#target-input',number);
    assert.equal(await page.locator('#target-input').getAttribute('aria-invalid'),'true',number);
    const colors=await page.locator('#target-input').evaluate(e=>{
      const probe=document.createElement('span');probe.style.color='var(--danger)';document.body.append(probe);
      const result={border:getComputedStyle(e).borderTopColor,error:getComputedStyle(probe).color};
      probe.remove();return result;
    });
    assert.equal(colors.border,colors.error);
    assert.match(await page.locator('#target-validation').innerText(),/Periksa kembali nomor tujuan/);
    assert(await page.locator('#btn-pay').isDisabled());
    assert.equal(await page.locator('.target-validation-action').count(),0);
  }
  await page.fill('#target-input','081234567890');
  assert.match(await page.locator('#target-validation').innerText(),/Telkomsel, bukan Smartfren/);
  await page.locator('.target-validation-action').click();
  await page.locator('.product-card').first().waitFor();
  assert.match(await page.locator('#detected-badge').innerText(),/Operator:[\s\S]*Telkomsel/);
  assert.equal(await page.locator('#target-validation').innerText(),'Awalan nomor sesuai dengan Telkomsel.');
  await page.fill('#target-input','0808');
  assert(!(await page.locator('#detected-badge').isVisible()),'stale automatic provider must not describe an invalid number');
  await page.fill('#target-input','081');
  assert.equal(await page.locator('#target-input').getAttribute('aria-invalid'),'false');
  assert.equal(await page.locator('#target-validation').innerText(),'Lengkapi nomor handphone tujuan.');
  await page.screenshot({path:path.join(audit,'cell-number-copy-390.png'),fullPage:true});
  await s.close();
});

test('country prefix accepts local and international phones without changing IDs',async()=>{
  const s=await scenario();const {page}=s;
  assert(await page.locator('#phone-country-code').isVisible());
  assert.equal(await page.locator('.step-label,.how-it-works,.intro-aside').count(),0);
  for(const value of ['081234567890','81234567890','6281234567890','+62 812-3456-7890']){
    await page.fill('#target-input',value);
    await page.locator('button.product-card').first().waitFor();
    assert.equal(await page.inputValue('#target-input'),'81234567890');
    await page.locator('.product-card').first().click();
    assert.match(await page.locator('#summary-target-number').innerText(),/081234567890/);
    assert(!(await page.locator('#btn-pay').isDisabled()));
  }
  await page.locator('#btn-pay').click();await page.locator('#receipt-modal.active').waitFor();
  assert.equal(s.orders[0].target_number,'081234567890');
  await page.keyboard.press('Escape');
  await page.locator('[data-category=ewallet]').click();
  await page.fill('#target-input','+62 812 3456 7890');
  assert(await page.locator('#phone-country-code').isVisible());
  assert.equal(await page.inputValue('#target-input'),'81234567890');
  await page.locator('[data-category=pln]').click();
  await page.fill('#target-input','001234567890');
  assert(!(await page.locator('#phone-country-code').isVisible()));
  assert.equal(await page.inputValue('#target-input'),'001234567890');
  await page.locator('[data-category=game]').click();
  await page.fill('#target-input','00123456');
  assert(!(await page.locator('#phone-country-code').isVisible()));
  assert.equal(await page.inputValue('#target-input'),'00123456');
  await s.close();
});
test('responsive composition, native controls and assets at five widths',async()=>{
  for(const width of [320,390,768,1024,1440]){
    const s=await scenario({width});const {page}=s;
    assert.equal(await page.locator('h1').count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
    assert.equal(await page.locator('.category-tab-btn').count(),5);
    const input=await page.locator('#target-input').boundingBox();assert(input.y<800,'target accessible early '+width);
    await phone(page);await page.locator('.product-card').first().click();
    assert.equal(await page.locator('.product-card[aria-pressed=true]').count(),1);
    for(const src of await page.locator('img[src]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('src')))){const r=await page.request.get(base+src);assert.equal(r.status(),200,src);}
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'selected overflow '+width);
    await page.evaluate(async()=>{await document.fonts.ready;document.activeElement?.blur();window.scrollTo({top:0,behavior:'instant'});});await page.screenshot({path:path.join(audit,'cell-redesign-'+width+'.png'),fullPage:true});
    if(width<=800){assert(await page.locator('#mobile-order-dock').isVisible());await page.locator('#btn-mobile-summary').click();assert.equal(await page.evaluate(()=>document.activeElement.id),'order-summary');}
    await s.close();
  }
});
test('search, subfilters, keyboard selection and phone/provider mismatch',async()=>{
  const s=await scenario();const {page}=s;await phone(page);
  await page.fill('#product-search','10000');assert.equal(await page.locator('.product-card').count(),1);
  await page.locator('.product-card').focus();await page.keyboard.press('Enter');assert(await page.locator('.product-card.selected').evaluate(e=>e===document.activeElement));
  assert(!(await page.locator('#btn-pay').isDisabled()));
  await page.fill('#product-search','nothing-matches');assert.match(await page.locator('#products-grid').innerText(),/Belum ada yang cocok/);
  await page.fill('#product-search','');await page.locator('.sub-filter-btn').filter({hasText:'Data'}).click();assert.equal(await page.locator('.product-card').count(),1);
  await page.locator('.provider-item-btn[data-id=indosat]').click();await page.waitForFunction(()=>document.querySelector('#target-validation').textContent.includes('bukan'));
  assert(await page.locator('#btn-pay').isDisabled());await page.locator('.target-validation-action').click();await page.locator('.provider-item-btn[data-id=telkomsel][aria-pressed=true]').waitFor();await s.close();
});
test('game requires Zone, checkout payload is preserved and pending guards prevent repeats',async()=>{
  const s=await scenario({width:390});const {page}=s;await page.locator('[data-category=game]').click();await page.locator('.product-card').first().waitFor();await page.fill('#target-input','58493021');await page.locator('.product-card').first().click();assert(await page.locator('#btn-pay').isDisabled());await page.fill('#target-extra-input','2104');assert(!(await page.locator('#btn-pay').isDisabled()));
  await page.locator('#btn-pay').click();await page.locator('#btn-pay').evaluate(e=>e.click());await page.locator('#receipt-modal.active').waitFor();assert.equal(s.orders.length,1);assert.equal(s.orders[0].target_number,'58493021|2104');assert.equal(s.orders[0].payment_gateway,'qris');
  assert(await page.locator('.pp-btn-pay').isVisible());await page.screenshot({path:path.join(audit,'cell-payment-390.png')});await page.keyboard.press('Escape');await page.locator('#receipt-modal').waitFor({state:'hidden'});
  await page.locator('[data-category=pulsa]').click();await phone(page);await page.locator('.product-card').first().click();await page.locator('#btn-pay').click();await page.locator('#receipt-modal.active').waitFor();assert.equal(s.orders.length,2);assert.equal(s.orders[1].target_number,'081234567890','hidden Zone must not leak');await s.close();
});
test('PLN inquiry and all category selections retain validation',async()=>{
  const s=await scenario({badPln:true});const {page}=s;await page.locator('[data-category=pln]').click();await page.locator('.product-card').first().waitFor();await page.fill('#target-input','12345678901');await page.locator('.product-card').first().click();await page.waitForFunction(()=>document.querySelector('#summary-target-number').textContent.includes('tidak ditemukan'));assert(await page.locator('#btn-pay').isDisabled());
  for(const category of ['ewallet','tagihan']){await page.locator('[data-category='+category+']').click();await page.locator('.product-card').first().waitFor();assert.equal(await page.locator('[data-category='+category+']').getAttribute('aria-pressed'),'true');}
  await s.close();
});
test('catalog/provider/payment failure recovery and empty states',async()=>{
  let s=await scenario({providerFailures:1});assert.match(await s.page.locator('#provider-grid').innerText(),/belum bisa dimuat/);await s.page.locator('[data-retry-providers]').click();await s.page.locator('.provider-item-btn').first().waitFor();await s.close();
  s=await scenario({productFailures:1,methodFailures:1});await s.page.fill('#target-input','081234567890');await s.page.locator('[data-retry-products]').waitFor();await s.page.locator('[data-retry-products]').click();await s.page.locator('.product-card').first().waitFor();await s.page.locator('.product-card').first().click();assert(await s.page.locator('#btn-pay').isDisabled());await s.page.locator('[data-retry-payment]').click();await s.page.locator('button.payment-option-btn').first().waitFor();assert(!(await s.page.locator('#btn-pay').isDisabled()));await s.close();
  s=await scenario({emptyProducts:true,noMethods:true});await s.page.fill('#target-input','081234567890');await s.page.waitForFunction(()=>document.querySelector('#products-grid').textContent.includes('Produk belum tersedia'));assert(await s.page.locator('#btn-pay').isDisabled());assert.equal(await s.page.locator('button.payment-option-btn').count(),0);await s.close();
});
test('failed checkout remains actionable without discarding user input',async()=>{
  const s=await scenario({checkoutError:true});await phone(s.page);await s.page.locator('.product-card').first().click();await s.page.locator('#btn-pay').click();await s.page.locator('#checkout-error').waitFor({state:'visible'});assert.match(await s.page.locator('#checkout-error').innerText(),/belum tersedia/);assert.equal(await s.page.locator('#target-input').inputValue(),'81234567890');assert(!(await s.page.locator('#btn-pay').isDisabled()));await s.close();
});
test('status separates payment/fulfillment and dialogs retain focus; member wallet respects balance',async()=>{
  const s=await scenario({member:true,failedFulfillment:true});const {page}=s;await phone(page);await page.locator('.product-card').first().click();assert.equal(await page.locator('[data-method=wallet]').isDisabled(),false);await page.locator('[data-method=wallet]').click();assert.match(await page.locator('#btn-pay').innerText(),/Bayar dengan saldo/);
  await page.locator('.product-card').filter({hasText:'100.000'}).click();assert(await page.locator('[data-method=wallet]').isDisabled());assert(await page.locator('#btn-pay').isDisabled());
  await page.locator('#btn-open-status').click();await page.waitForFunction(()=>document.activeElement.id==='status-input-ref',null,{timeout:1000});await page.locator('#status-input-ref').fill('UNF-UI-FIXTURE');await page.locator('#btn-check-status').click();await page.waitForFunction(()=>document.querySelector('#status-result-box').textContent.includes('PAID'));assert.match(await page.locator('#status-result-box').innerText(),/FAILED|Pengisian gagal/);await page.screenshot({path:path.join(audit,'cell-status-1440.png')});await page.keyboard.press('Escape');await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>document.activeElement.id),'btn-open-status');
  await page.locator('#btn-open-history').click();await page.waitForFunction(()=>document.querySelector('#history-modal-body').getAttribute('aria-busy')==='false');assert.match(await page.locator('#history-modal-body').innerText(),/Belum ada/);await page.keyboard.press('Tab');assert(await page.locator('#history-modal').evaluate(e=>e.contains(document.activeElement)));await s.close();
});
test('out-of-order catalog responses cannot replace the newly chosen category',async()=>{
  const s=await scenario({delayProducts:{telkomsel:350,ml:20}});const {page}=s;
  const phoneRequest=page.waitForRequest(r=>r.url().includes('/api/products?brand=telkomsel'));
  await page.fill('#target-input','081234567890');await phoneRequest;
  assert.equal(await page.locator('#products-grid').getAttribute('aria-busy'),'true');
  await page.locator('[data-category=game]').click();await page.locator('.product-card').first().waitFor();
  await page.waitForTimeout(400);
  assert.match(await page.locator('.product-card').first().innerText(),/86 Diamonds/);
  assert(!(await page.locator('#products-grid').innerText()).includes('Telkomsel'));
  assert.equal(await page.locator('#products-grid').getAttribute('aria-busy'),'false');await s.close();
});
test('opening a dialog moves focus before keyboard interaction in both motion modes',async()=>{
 for(const motion of ['reduce','no-preference']){
   const s=await scenario({motion});await s.page.locator('#btn-open-status').click();
   assert.equal(await s.page.evaluate(()=>document.activeElement.id),'status-input-ref',motion+' enters focus immediately');
   await s.page.keyboard.press('Escape');assert.equal(await s.page.evaluate(()=>document.activeElement.id),'btn-open-status');await s.close();
 }
});
async function textContrast(page){return page.evaluate(()=>{
  const rgba=c=>{const x=c.match(/[\d.]+/g)?.map(Number)||[0,0,0,0];return [...x.slice(0,3),x.length>3?x[3]:1];};
  const over=(f,b)=>f.slice(0,3).map((v,i)=>v*f[3]+b[i]*(1-f[3]));
  const lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
  const findings=[];
  for(const e of document.body.querySelectorAll('*')){
    if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||e.closest('[disabled],[aria-hidden=true],script,style,.sr-only'))continue;
    const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!r.width||!r.height||s.visibility!=='visible'||Number(s.opacity)===0||r.bottom<0)continue;
    const parents=[];for(let p=e;p;p=p.parentElement)parents.unshift(p);
    let bg=[255,255,255];for(const p of parents)bg=over(rgba(getComputedStyle(p).backgroundColor),bg);
    const fg=over(rgba(s.color),bg),a=lum(fg),b=lum(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    const required=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.66&&parseInt(s.fontWeight,10)>=700)?3:4.5;
    if(ratio+.02<required)findings.push({text:e.textContent.trim().slice(0,50),ratio:+ratio.toFixed(2),required});
  }
  return findings;
});}
test('text contrast is readable on desktop, mobile and payment dialog',async()=>{
  const s=await scenario();const {page}=s;await phone(page);await page.locator('.product-card').first().click();
  for(const width of [1440,390]){await page.setViewportSize({width,height:1000});await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo({top:0,behavior:'instant'});});assert.deepEqual(await textContrast(page),[],'contrast '+width);}
  await page.locator('#btn-pay').click();await page.locator('#receipt-modal.active').waitFor();assert.deepEqual(await textContrast(page),[],'payment contrast');await s.close();
});
async function undersizedText(page){return page.evaluate(()=>{
  const failures=[];
  for(const e of document.body.querySelectorAll('*')){
    if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||e.closest('svg,script,style,.sr-only'))continue;
    const box=e.getBoundingClientRect(),style=getComputedStyle(e);
    if(!box.width||!box.height||style.visibility!=='visible'||Number(style.opacity)===0)continue;
    if(parseFloat(style.fontSize)<13.99)failures.push({text:e.textContent.trim().slice(0,50),size:style.fontSize});
  }
  return failures;
});}
test('functional text stays readable through breakpoints and transaction dialogs',async()=>{
  const s=await scenario();const {page}=s;await phone(page);await page.locator('.product-card').first().click();
  for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:1000});
    assert.deepEqual(await undersizedText(page),[],'14px rendered text floor at '+width);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'readable layout fits '+width);
  }
  await page.locator('#btn-pay').click();await page.locator('#receipt-modal.active').waitFor();assert.deepEqual(await undersizedText(page),[],'payment text');
  await page.keyboard.press('Escape');await page.locator('#btn-open-status').click();await page.locator('#status-input-ref').fill('UNF-UI-FIXTURE');await page.locator('#btn-check-status').click();await page.waitForFunction(()=>document.querySelector('#status-result-box').textContent.includes('PAID'));assert.deepEqual(await undersizedText(page),[],'transaction status text');
  await s.close();
});
