import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './admin-test-support.mjs';
import {calculatePrice,REPRICE_SQL} from './src/pricing.js';
import {sinkronProduk} from './src/katalog.js';
import {recordVisit,purgeActivity} from './src/admin-security.js';
import {prosesOrder,terapkanHasilDigiflazz} from './src/pesanan.js';
const body=(h,extra={})=>({version:0,local_enabled:true,pricing_mode:'inherit',margin_value:0,fixed_price:null,reason:'Perubahan untuk pengujian',...extra});

test('admin denies guests, user roles, query tokens and revoked/demoted roles',async()=>{
  const h=harness();
  for(const path of ['/api/admin/session','/api/admin/transactions','/admin/diagnosa','/api/products/sync'])assert.equal((await h.request(path,{token:null})).status,401);
  assert.equal((await h.request('/api/admin/session',{token:h.userToken})).status,401);
  assert.equal((await h.request('/api/admin/session?sso_token='+h.adminToken,{token:null})).status,401);
  assert.equal((await h.request('/api/admin/session')).status,200);
  h.setRole('admin');assert.equal((await h.request('/api/admin/session')).status,401);
  h.env.DB={prepare:()=>{throw Error('offline');}};assert.equal((await h.request('/api/admin/session')).status,503);
});
test('admin writes require both same origin and a session-bound CSRF token',async()=>{
  const h=harness();h.product();
  assert.equal((await h.request('/api/admin/products/ml86',{method:'PATCH',body:body(h),csrf:false})).status,403);
  assert.equal((await h.request('/api/admin/products/ml86',{method:'PATCH',body:body(h),headers:{Origin:'https://evil.test'}})).status,403);
  assert.equal((await h.request('/api/admin/products/ml86',{method:'PATCH',body:body(h),headers:{'X-CSRF-Token':'fake'}})).status,403);
  assert.equal(h.raw.prepare('SELECT COUNT(*) n FROM cell_audit WHERE action=\'product.update\'').get().n,0);
});
test('catalog edits are audited, optimistic, and reject selling below cost',async()=>{
  const h=harness();h.product();
  assert.equal((await h.request('/api/admin/products/ml86',{method:'PATCH',body:body(h,{pricing_mode:'fixed',fixed_price:100})})).status,400);
  assert.equal((await h.request('/api/admin/products/ml86',{method:'PATCH',body:body(h,{local_enabled:false})})).status,200);
  assert.equal(h.raw.prepare('SELECT status FROM products').get().status,'inactive');
  assert.equal((await h.request('/api/admin/products/ml86',{method:'PATCH',body:body(h)})).status,409);
  assert.equal(h.raw.prepare("SELECT COUNT(*) n FROM cell_audit WHERE action='product.update'").get().n,1);
});
test('sync retains local disable and per-SKU pricing; missing or expensive suppliers stay unavailable',async()=>{
  const h=harness();h.product();h.product('fixed');
  h.raw.exec("UPDATE products SET local_enabled=0 WHERE product_code='ml86';UPDATE products SET pricing_mode='fixed',fixed_price=22000 WHERE product_code='fixed'");
  h.env.DIGIFLAZZ_USERNAME='test';h.env.DIGIFLAZZ_API_KEY='test';
  const old=globalThis.fetch;
  globalThis.fetch=async()=>Response.json({data:[{buyer_sku_code:'ml86',product_name:'ML',category:'Games',brand:'MOBILE LEGENDS',price:20500,buyer_product_status:true,seller_product_status:true,unlimited_stock:true},{buyer_sku_code:'fixed',product_name:'ML fixed',category:'Games',brand:'MOBILE LEGENDS',price:23000,buyer_product_status:true,seller_product_status:true,unlimited_stock:true}]});
  try{await sinkronProduk(h.env,h.db);}finally{globalThis.fetch=old;}
  assert.equal(h.raw.prepare("SELECT status FROM products WHERE product_code='ml86'").get().status,'inactive');
  const fixed=h.raw.prepare("SELECT * FROM products WHERE product_code='fixed'").get();assert.equal(fixed.fixed_price,22000);assert.equal(fixed.status,'inactive');assert.equal(fixed.supplier_status,'active');
});
test('SQL repricing matches JS rules including ADR tiers and rounding',()=>{
  const h=harness();h.product();
  for(const cost of [0,25000,25000.01,100000,300000,300001])for(const mode of ['legacy','tiered','flat','percent'])for(const rounding of [1,100]){
    h.raw.prepare('UPDATE products SET cost_price=?').run(cost);h.raw.prepare('UPDATE pricing_rules SET mode=?,value=3,rounding=?').run(mode,rounding);h.raw.exec(REPRICE_SQL);
    const p=h.raw.prepare('SELECT * FROM products').get(),rules=h.raw.prepare('SELECT * FROM pricing_rules').all();assert.equal(p.selling_price,calculatePrice(p,rules),mode+' '+cost);
  }
});
test('category/default margin rules reprice live products without changing invoice snapshots',async()=>{
  const h=harness();h.product();h.transaction('invoice-old');
  const r=await h.request('/api/admin/pricing',{method:'PUT',body:{scope:'*',mode:'tiered',value:0,rounding:100,version:0,reason:'Terapkan rumus margin dasar'}});assert.equal(r.status,200);
  assert.equal(h.raw.prepare('SELECT selling_price FROM products').get().selling_price,21000);
  assert.equal(h.raw.prepare('SELECT amount,cost_snapshot FROM transactions').get().cost_snapshot,20000);
  assert.equal((await h.request('/api/admin/pricing',{method:'PUT',body:{scope:'*',mode:'flat',value:0,rounding:1,version:0,reason:'Pengaturan kadaluwarsa'}})).status,409);
});
test('finance excludes pending/refunded/test/unknown from real revenue and preserves missing-data warning',async()=>{
  const h=harness();h.product();h.transaction('real');h.transaction('test',{is_test:1});h.transaction('old',{is_test:null});h.transaction('pending',{payment_status:'PENDING'});h.transaction('refund',{payment_status:'REFUNDED'});h.transaction('incomplete',{actual_cost:null,gateway_fee:null});
  const r=await h.request('/api/admin/overview?mode=real');assert.equal(r.status,200);assert.equal(r.data.totals.revenue,42000);assert.equal(r.data.totals.provisional,true);assert.equal(r.data.totals.unknown_history,1);assert.equal(r.data.totals.known_cost,39900);
  const sandbox=await h.request('/api/admin/overview?mode=test');assert.equal(sandbox.data.totals.revenue,21000);
});
test('ledger records fees and expenses with reasons; voiding retains audit and original row',async()=>{
  const h=harness();h.product();h.transaction('real',{gateway_fee:null});
  assert.equal((await h.request('/api/admin/fees',{method:'PUT',body:{reference_id:'real',amount:0,previous:null,reason:'Settlement menegaskan gratis'}})).status,200);
  assert.equal((await h.request('/api/admin/fees',{method:'PUT',body:{reference_id:'real',amount:500,previous:null,reason:'Permintaan lama sudah berubah'}})).status,409);
  const day=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  assert.equal((await h.request('/api/admin/expenses',{method:'POST',body:{spent_on:day,category:'infrastruktur',description:'Biaya hosting bulan ini',amount:400,is_test:false}})).status,201);
  let report=await h.request('/api/admin/overview');assert.equal(report.data.totals.expenses,400);assert.equal(report.data.totals.net_profit,700);
  const id=h.raw.prepare('SELECT id FROM cell_expenses').get().id;
  assert.equal((await h.request('/api/admin/expenses/'+id+'/void',{method:'POST',body:{reason:'Koreksi karena tercatat dua kali'}})).status,200);
  assert.equal(h.raw.prepare('SELECT COUNT(*) n FROM cell_expenses').get().n,1);
  assert.equal((await h.request('/api/admin/overview')).data.totals.expenses,0);
});
test('visit logs are bounded, omit query/token/form values and anonymize old network data',async()=>{
  const h=harness();let req=new Request('https://cell.unifras.com/?sso_token=SECRET&phone=PRIVATE',{headers:{'CF-Connecting-IP':'192.0.2.1','User-Agent':'Mozilla Android Mobile Chrome/130','X-Forwarded-For':'1.1.1.1'}});
  const cookie=await recordVisit(req,h.env,{id:'u-fixture'});req=new Request(req,{headers:{Cookie:cookie.split(';')[0]}});await recordVisit(req,h.env,{id:'u-fixture'});
  const rows=h.raw.prepare('SELECT * FROM cell_visits').all();assert.equal(rows.length,1);assert.equal(rows[0].pageviews,2);assert.equal(rows[0].ip,'192.0.2.1');assert.equal(rows[0].path,'/');assert.equal(rows[0].device,'Mobile');assert(!JSON.stringify(rows).includes('SECRET'));
  await recordVisit(req,h.env);assert.equal(h.raw.prepare('SELECT COUNT(*) n FROM cell_visits').get().n,2,'logout starts a new anonymous session');
  h.raw.exec("UPDATE cell_visits SET last_seen=datetime('now','-31 days');INSERT INTO cell_audit(id,action,resource,ip,device,created_at) VALUES('old','test','test','192.0.2.1','Mobile',datetime('now','-31 days'))");await purgeActivity(h.db);assert.equal(h.raw.prepare('SELECT COUNT(*) n FROM cell_visits').get().n,0);assert.equal(h.raw.prepare('SELECT ip FROM cell_audit').get().ip,null);
});
test('public catalog and public transaction response do not expose HPP, fees, caps or admin flags',async()=>{
  const h=harness();h.product();h.transaction('public-ref');
  const catalog=await h.request('/api/products',{token:null});assert.equal(catalog.status,200);assert(!('cost_price' in catalog.data.products[0]));assert(!('local_enabled' in catalog.data.products[0]));
  const status=await h.request('/api/transactions/public-ref',{token:null});assert.equal(status.status,200);const serialized=JSON.stringify(status.data);assert(!serialized.includes('cost_snapshot'));assert(!serialized.includes('gateway_fee'));assert(!serialized.includes('max_cost'));
});
test('new supplier orders carry stored max_price and verified result records actual cost and fulfillment time',async()=>{
  const h=harness();h.product();h.transaction('cap-ref',{ppob_status:'PENDING',max_cost:20000,actual_cost:null});h.env.DIGIFLAZZ_USERNAME='test';h.env.DIGIFLAZZ_API_KEY='test';
  const old=globalThis.fetch;let payload;
  globalThis.fetch=async(url,options)=>{payload=JSON.parse(options.body);return Response.json({data:{status:'Sukses',rc:'00',price:19900}});};
  try{await prosesOrder(h.env,h.db,'cap-ref');}finally{globalThis.fetch=old;}
  assert.equal(payload.max_price,20000);const t=h.raw.prepare('SELECT * FROM transactions').get();assert.equal(t.actual_cost,19900);assert(t.fulfilled_at);
});
test('date filters, body limits and unknown admin endpoints fail closed; private responses never cache',async()=>{
  const h=harness();assert.equal((await h.request('/api/admin/overview?from=2026-02-31')).status,400);
  assert.equal((await h.request('/api/admin/nope')).status,404);
  const r=await h.request('/api/admin/session');assert(r.response.headers.get('Cache-Control').includes('no-store'));assert(r.response.headers.get('X-Robots-Tag').includes('noindex'));
  assert.equal((await h.request('/api/admin/pricing',{method:'PUT',body:{reason:'x'.repeat(17000)}})).status,413);
});
test('historical reconciliation needs evidence, preserves invoice snapshots, and cannot relabel sandbox invoices',async()=>{
  const h=harness();h.product();h.transaction('old',{is_test:null,actual_cost:null,cost_snapshot:null});
  let r=await h.request('/api/admin/reconcile',{method:'PUT',body:{reference_id:'old',actual_cost:19800,is_test:false,previous_cost:null,previous_mode:null,reason:'Cocok dengan bukti invoice supplier'}});assert.equal(r.status,200);
  const row=h.raw.prepare("SELECT * FROM transactions WHERE reference_id='old'").get();assert.equal(row.actual_cost,19800);assert.equal(row.cost_source,'manual');assert.equal(row.is_test,0);assert.equal(row.cost_snapshot,null);assert.equal(row.amount,21000);
  h.transaction('sandbox',{is_test:1});r=await h.request('/api/admin/reconcile',{method:'PUT',body:{reference_id:'sandbox',actual_cost:null,is_test:false,previous_cost:19900,previous_mode:1,reason:'Tidak boleh dianggap uang nyata'}});assert.equal(r.status,409);
  h.transaction('pending-old',{is_test:null,ppob_status:'PENDING'});r=await h.request('/api/admin/reconcile',{method:'PUT',body:{reference_id:'pending-old',actual_cost:null,is_test:false,previous_cost:19900,previous_mode:null,reason:'Pesanan belum final harus ditolak'}});assert.equal(r.status,409);
});
test('WIB report boundaries include local midnight and exclude the next day',async()=>{
  const h=harness();h.product();h.transaction('included',{created_at:'2026-12-02 17:00:00'});h.transaction('excluded-before',{created_at:'2026-12-02 16:59:59'});h.transaction('excluded-after',{created_at:'2026-12-03 17:00:00'});
  const r=await h.request('/api/admin/overview?from=2026-12-03&to=2026-12-03');assert.equal(r.data.totals.transactions,1);assert.equal(r.data.daily[0].day,'2026-12-03');
});
test('category can return to default pricing and logout revokes the upstream session',async()=>{
  const h=harness();h.product();
  const update=mode=>h.request('/api/admin/pricing',{method:'PUT',body:{scope:'games',mode,value:2000,rounding:1,version:mode==='inherit'?0:-1,reason:'Pengujian pewarisan aturan harga'}});
  assert.equal((await update('flat')).status,200);assert.equal(h.raw.prepare('SELECT selling_price FROM products').get().selling_price,22000);
  assert.equal((await update('inherit')).status,200);assert.equal(h.raw.prepare('SELECT selling_price FROM products').get().selling_price,21000);
  const result=await h.request('/api/admin/logout',{method:'POST',body:{}});assert.equal(result.status,200);assert(result.response.headers.get('Set-Cookie').includes('Max-Age=0'));
  assert.equal((await h.request('/api/admin/session')).status,401);assert.equal(h.raw.prepare("SELECT COUNT(*) n FROM cell_audit WHERE action='admin.logout'").get().n,1);
});
test('legacy operational routes cannot be entered with customer SSO claims',async()=>{
  const h=harness();
  const r=await h.request('/api/admin/transaksi-bermasalah',{token:h.userToken});assert.equal(r.status,401);
});
