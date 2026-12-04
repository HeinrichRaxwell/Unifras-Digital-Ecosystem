import { reply, auditStatement, requestInfo } from './admin-security.js';
import { calculatePrice, validatePricing, effectiveStatus, REPRICE_SQL } from './pricing.js';
import { sinkronProduk } from './katalog.js';
import { bacaMeta, catatMeta } from './pesanan.js';
import {manageAdmins,clearAdminCookie} from './manual-admin.js';
import {supplierSettingInfo,encryptedSupplierStatement} from './supplier-settings.js';
import {ambilPriceList} from './digiflazz.js';

const fail=(status,message)=>Object.assign(Error(message),{status});
const rows=async stmt=>(await stmt.all()).results||[];
const number=(v,min=0,max=100000000)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
function pageParams(url) {
  return {page:Math.min(10000,Math.max(1,parseInt(url.searchParams.get('page'))||1)),limit:Math.min(100,Math.max(10,parseInt(url.searchParams.get('limit'))||25))};
}
function dates(url) {
  const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  const fallback=new Date(Date.now()+7*3600000-29*86400000).toISOString().slice(0,10);
  const from=url.searchParams.get('from')||fallback,to=url.searchParams.get('to')||today;
  const valid=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
  if(!valid(from)||!valid(to)||from>to||Date.parse(to)-Date.parse(from)>366*86400000)throw fail(400,'Rentang tanggal tidak valid; maksimal 367 hari.');
  return {from,to,start:new Date(from+'T00:00:00+07:00').toISOString().slice(0,19).replace('T',' '),end:new Date(Date.parse(to+'T00:00:00+07:00')+86400000).toISOString().slice(0,19).replace('T',' ')};
}
function trxWhere(url) {
  const range=dates(url),args=[range.start,range.end];
  let sql='t.created_at>=? AND t.created_at<?';
  const mode=url.searchParams.get('mode')||'real';
  if(!['real','test','unknown','all'].includes(mode))throw fail(400,'Mode transaksi tidak valid.');
  if(mode!=='all')sql+=mode==='unknown'?' AND t.is_test IS NULL':' AND t.is_test='+ (mode==='test'?1:0);
  for(const [key,column,allowed] of [
    ['payment','payment_status',['PENDING','PAID','FAILED','EXPIRED','CANCELLED','REFUNDED']],
    ['fulfillment','ppob_status',['PENDING','QUEUED','SUCCESS','FAILED']],
  ]) {
    const value=url.searchParams.get(key);
    if(value){if(!allowed.includes(value))throw fail(400,'Filter status tidak valid.');sql+=` AND t.${column}=?`;args.push(value);}
  }
  const userId=url.searchParams.get('user');if(userId){sql+=' AND t.user_id=?';args.push(userId.slice(0,150));}
  const q=(url.searchParams.get('q')||'').trim().slice(0,100);
  if(q){sql+=' AND (t.reference_id LIKE ? OR t.product_code LIKE ? OR t.user_id LIKE ? OR t.target_number LIKE ?)';args.push(...Array(4).fill('%'+q+'%'));}
  return {sql,args,range,mode};
}
const settled="t.payment_status='PAID' AND t.ppob_status='SUCCESS'";
const totalsSql=`COUNT(*) AS transactions,
 SUM(CASE WHEN ${settled} THEN 1 ELSE 0 END) AS successful,
 SUM(CASE WHEN t.payment_status='PENDING' THEN 1 ELSE 0 END) AS pending,
 SUM(CASE WHEN t.payment_status='REFUNDED' THEN 1 ELSE 0 END) AS refunded,
 SUM(CASE WHEN t.ppob_status='FAILED' THEN 1 ELSE 0 END) AS failed,
 COALESCE(SUM(CASE WHEN ${settled} THEN t.amount ELSE 0 END),0) AS revenue,
 COALESCE(SUM(CASE WHEN ${settled} THEN COALESCE(t.actual_cost,t.cost_snapshot,0) ELSE 0 END),0) AS known_cost,
 SUM(CASE WHEN ${settled} AND t.actual_cost IS NULL THEN 1 ELSE 0 END) AS unconfirmed_cost,
 SUM(CASE WHEN ${settled} AND t.actual_cost IS NULL AND t.cost_snapshot IS NULL THEN 1 ELSE 0 END) AS missing_cost,
 SUM(CASE WHEN t.payment_status IN ('PAID','REFUNDED') AND t.gateway_fee IS NULL THEN 1 ELSE 0 END) AS missing_fee,
 COALESCE(SUM(t.gateway_fee),0) AS recorded_fees,
 COALESCE(SUM(CASE WHEN t.payment_status='REFUNDED' THEN t.amount ELSE 0 END),0) AS refunded_amount`;

async function readBody(request) {
  if(Number(request.headers.get('Content-Length')||0)>16000)throw fail(413,'Permintaan terlalu besar.');
  const reader=request.body?.getReader();let size=0,text='';const decoder=new TextDecoder();
  if(reader)for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>16000){await reader.cancel();throw fail(413,'Permintaan terlalu besar.');}text+=decoder.decode(value,{stream:true});}
  text+=decoder.decode();
  try{const b=JSON.parse(text);if(!b||typeof b!=='object'||Array.isArray(b))throw Error();return b;}
  catch{throw fail(400,'Isi formulir tidak valid.');}
}
const cleanReason=b=>{const value=String(b.reason||'').trim();if(value.length<5||value.length>300)throw fail(400,'Isi alasan perubahan (5–300 karakter).');return value;};
const pagination=(count,page,limit)=>({total:count,page,limit,pages:Math.max(1,Math.ceil(count/limit))});

export async function handleAdmin(request,env,ctx,auth) {
  const db=env.DB,url=new URL(request.url),path=url.pathname.replace(/^\/api/,'');
  const method=request.method,user=auth.user;
  try {
    const management=await manageAdmins(request,env,auth,readBody);
    if(management)return management;
    if(path==='/admin/integrations/digiflazz'){
      if(user.role!=='owner')throw fail(403,'Hanya pemilik yang dapat mengatur koneksi supplier.');
      const current=await supplierSettingInfo(env);
      if(method==='GET')return reply({success:true,configured:Boolean(current||env.DIGIFLAZZ_USERNAME&&env.DIGIFLAZZ_API_KEY),source:current?'managed':'environment',version:current?.version??-1,updated_at:current?.updated_at||null,encryptedSettingsReady:Boolean(env.CELL_SETTINGS_KEY)});
      if(method==='PUT'){
        const b=await readBody(request),reason=cleanReason(b),username=String(b.username||'').trim(),apiKey=String(b.api_key||'').trim();
        if(!env.CELL_SETTINGS_KEY)throw fail(503,'Kunci konfigurasi server belum disiapkan.');
        if(!username||username.length>100||apiKey.length<8||apiKey.length>256)throw fail(400,'Lengkapi username API dan key dari Atur Koneksi Buyer.');
        if(b.version!==(current?.version??-1))throw fail(409,'Konfigurasi berubah. Buka ulang formulir.');
        let result;
        try{result=await ambilPriceList({...env,DIGIFLAZZ_USERNAME:username,DIGIFLAZZ_API_KEY:apiKey,_skipManagedSupplier:true});}catch{throw fail(502,'Koneksi Digiflazz belum dapat dijangkau. Konfigurasi belum disimpan.');}
        if(!Array.isArray(result?.data)||!result.data.length){
          const message=String(result?.data?.message||'');
          throw fail(400,/signature/i.test(message)?'Username API atau key ditolak Digiflazz (signature salah). Konfigurasi belum disimpan.':/IP|whitelist/i.test(message)?'IP koneksi ditolak Digiflazz. Periksa whitelist Buyer. Konfigurasi belum disimpan.':'Digiflazz belum mengembalikan katalog yang valid. Periksa mode, key, dan produk Buyer.');
        }
        const saved=await db.batch([
          await encryptedSupplierStatement(env,username,apiKey,user.id,b.version),
          auditStatement(db,request,user,'integration.updated','digiflazz',{source:current?'managed':'environment'},{configured:true,validated_products:result.data.length,reason},true),
        ]);
        if(!saved[0]?.meta?.changes)throw fail(409,'Konfigurasi berubah. Buka ulang formulir.');
        const synced=await sinkronProduk(env,db,result.data);await catatMeta(db,'sinkron_katalog',{ok:true,...synced});
        return reply({success:true,message:`Koneksi tervalidasi; ${synced.total} produk disinkronkan.`,...synced});
      }
      throw fail(405,'Metode tidak didukung.');
    }
    if(path==='/admin/session'&&method==='GET'){
      await auditStatement(db,request,user,'admin.session.verify','session').run();
      return reply({success:true,user:{id:user.id,name:user.name,username:user.username,role:user.role},csrf:auth.csrf,timezone:'Asia/Jakarta'});
    }
    if(path==='/admin/logout'&&method==='POST'){
      await readBody(request);
      await db.batch([db.prepare('DELETE FROM cell_admin_sessions WHERE token_hash=?').bind(auth.sessionHash),auditStatement(db,request,user,'admin.logout','session')]);
      return reply({success:true},200,{'Set-Cookie':clearAdminCookie});
    }
    if(path==='/admin/overview'&&method==='GET') {
      const w=trxWhere(url);
      const total=await db.prepare(`SELECT ${totalsSql} FROM transactions t WHERE ${w.sql}`).bind(...w.args).first();
      const expenses=await db.prepare(`SELECT COALESCE(SUM(amount),0) amount FROM cell_expenses WHERE spent_on>=? AND spent_on<=? AND voided_at IS NULL ${w.mode==='all'?'':w.mode==='unknown'?'AND 0':'AND is_test='+(w.mode==='test'?1:0)}`)
        .bind(w.range.from,w.range.to).first();
      const daily=await rows(db.prepare(`SELECT date(t.created_at,'+7 hours') day,${totalsSql} FROM transactions t WHERE ${w.sql} GROUP BY 1 ORDER BY 1`).bind(...w.args));
      const visits=await db.prepare('SELECT COUNT(*) sessions,COALESCE(SUM(pageviews),0) pageviews FROM cell_visits WHERE last_seen>=? AND last_seen<?').bind(w.range.start,w.range.end).first();
      const catalog=await db.prepare("SELECT COUNT(*) total,SUM(status='active') active FROM products").first();
      const unknown=await db.prepare('SELECT COUNT(*) n FROM transactions WHERE is_test IS NULL AND created_at>=? AND created_at<?').bind(w.range.start,w.range.end).first();
      const hasMissing=Number(total.missing_cost||0)>0||Number(total.missing_fee||0)>0||Number(total.unconfirmed_cost||0)>0;
      const gross=Number(total.revenue)-Number(total.known_cost);
      await auditStatement(db,request,user,'report.view','finance',{from:w.range.from,to:w.range.to,mode:w.mode}).run();
      return reply({success:true,range:w.range,mode:w.mode,totals:{...total,expenses:expenses.amount,gross_profit:gross,
        net_profit:gross-Number(total.recorded_fees)-Number(expenses.amount),provisional:hasMissing,unknown_history:unknown.n},daily,visits,catalog});
    }
    if(path==='/admin/products'&&method==='GET') {
      const {page,limit}=pageParams(url);let where='1=1';const args=[];
      const q=(url.searchParams.get('q')||'').slice(0,100),category=(url.searchParams.get('category')||'').slice(0,80),status=url.searchParams.get('status');
      if(q){where+=' AND (product_name LIKE ? OR product_code LIKE ? OR brand LIKE ?)';args.push(...Array(3).fill('%'+q+'%'));}
      if(category){where+=' AND category=?';args.push(category);}
      if(status&&['active','inactive'].includes(status)){where+=' AND status=?';args.push(status);}
      const count=await db.prepare(`SELECT COUNT(*) n FROM products WHERE ${where}`).bind(...args).first();
      const products=await rows(db.prepare(`SELECT * FROM products WHERE ${where} ORDER BY brand,product_name,product_code LIMIT ? OFFSET ?`).bind(...args,limit,(page-1)*limit));
      const categories=await rows(db.prepare('SELECT DISTINCT category FROM products ORDER BY category'));
      const rules=await rows(db.prepare('SELECT * FROM pricing_rules ORDER BY scope'));
      return reply({success:true,products,rules,categories:categories.map(c=>c.category),pagination:pagination(count.n,page,limit)});
    }
    const productMatch=path.match(/^\/admin\/products\/([^/]+)$/);
    if(productMatch&&method==='PATCH') {
      const sku=decodeURIComponent(productMatch[1]),body=await readBody(request),reason=cleanReason(body);
      const before=await db.prepare('SELECT * FROM products WHERE product_code=?').bind(sku).first();
      if(!before)throw fail(404,'SKU tidak ditemukan.');
      if(body.version!==before.version)throw fail(409,'Produk berubah sejak dibuka. Muat ulang sebelum menyimpan.');
      if(typeof body.local_enabled!=='boolean')throw fail(400,'Status penjualan tidak valid.');
      validatePricing(body.pricing_mode,body.margin_value,body.fixed_price);
      const next={...before,local_enabled:body.local_enabled?1:0,pricing_mode:body.pricing_mode,margin_value:Number(body.margin_value),fixed_price:body.pricing_mode==='fixed'?Number(body.fixed_price):null};
      const rules=await rows(db.prepare('SELECT * FROM pricing_rules'));
      next.selling_price=calculatePrice(next,rules);
      if(next.selling_price<Number(before.cost_price))throw fail(400,'Harga jual tidak boleh di bawah HPP.');
      next.status=effectiveStatus(next,next.selling_price);
      next.version=before.version+1;
      // Conditional audit is in the same atomic batch as the optimistic write.
      const result=await db.batch([
        db.prepare('UPDATE products SET local_enabled=?,pricing_mode=?,margin_value=?,fixed_price=?,selling_price=?,status=?,version=version+1,updated_at=datetime(\'now\') WHERE product_code=? AND version=?')
          .bind(next.local_enabled,next.pricing_mode,next.margin_value,next.fixed_price,next.selling_price,next.status,sku,before.version),
        auditStatement(db,request,user,'product.update',sku,before,{...next,reason},true),
      ]);
      if(!result[0]?.meta?.changes)throw fail(409,'Produk berubah. Muat ulang panel.');
      return reply({success:true,message:'Pengaturan produk disimpan.',product:await db.prepare('SELECT * FROM products WHERE product_code=?').bind(sku).first()});
    }
    if(path==='/admin/pricing'&&method==='PUT') {
      const b=await readBody(request),reason=cleanReason(b),scope=String(b.scope||'*').trim().toLowerCase();
      if(scope.length>80||!scope)throw fail(400,'Kategori tidak valid.');
      if(scope!=='*'&&!await db.prepare('SELECT 1 FROM products WHERE LOWER(category)=? LIMIT 1').bind(scope).first())throw fail(400,'Kategori tidak ditemukan.');
      const before=await db.prepare('SELECT * FROM pricing_rules WHERE scope=?').bind(scope).first();
      if((before?.version??-1)!==b.version)throw fail(409,'Aturan harga berubah. Muat ulang.');
      if(b.mode==='inherit'&&scope!=='*'){
        if(!before)return reply({success:true,message:'Kategori sudah mengikuti aturan default.'});
        const result=await db.batch([
          db.prepare('DELETE FROM pricing_rules WHERE scope=? AND version=?').bind(scope,b.version),
          auditStatement(db,request,user,'pricing.inherit',scope,before,{reason},true),
          db.prepare(REPRICE_SQL+' WHERE changes()>0'),
        ]);
        if(!result[0]?.meta?.changes)throw fail(409,'Aturan harga berubah. Muat ulang.');
        return reply({success:true,message:'Kategori kembali mengikuti aturan default.'});
      }
      validatePricing(b.mode,b.value,null,b.rounding,{rule:true});
      const result=await db.batch([
        db.prepare(`INSERT INTO pricing_rules(scope,mode,value,rounding) VALUES(?,?,?,?) ON CONFLICT(scope) DO UPDATE SET mode=excluded.mode,value=excluded.value,rounding=excluded.rounding,version=pricing_rules.version+1,updated_at=datetime('now') WHERE pricing_rules.version=?`).bind(scope,b.mode,Number(b.value),Number(b.rounding),b.version),
        auditStatement(db,request,user,'pricing.update',scope,before,{mode:b.mode,value:b.value,rounding:b.rounding,reason},true),
        db.prepare(REPRICE_SQL+' WHERE changes()>0'),
      ]);
      if(!result[0]?.meta?.changes)throw fail(409,'Aturan harga berubah. Muat ulang panel.');
      return reply({success:true,message:'Aturan harga diterapkan ke katalog. Invoice yang sudah terbit tetap.'});
    }
    if(path==='/admin/sync'&&method==='POST') {
      await readBody(request);
      await auditStatement(db,request,user,'catalog.sync.request','catalog').run();
      try{const result=await sinkronProduk(env,db);await catatMeta(db,'sinkron_katalog',{ok:true,...result});await auditStatement(db,request,user,'catalog.sync.success','catalog',null,result).run();return reply({success:true,...result,message:'Katalog diperbarui; pengaturan penjualan lokal dipertahankan.'});}
      catch(e){await catatMeta(db,'sinkron_katalog',{ok:false,error:String(e.message).slice(0,200)});throw fail(502,'Sinkron katalog gagal. Periksa koneksi supplier.');}
    }
    if(path==='/admin/transactions'&&method==='GET') {
      const w=trxWhere(url),{page,limit}=pageParams(url),exporting=url.searchParams.get('export')==='1';
      const count=await db.prepare(`SELECT COUNT(*) n FROM transactions t WHERE ${w.sql}`).bind(...w.args).first();
      const list=await rows(db.prepare(`SELECT t.reference_id,t.user_id,t.product_code,COALESCE(t.product_name_snapshot,p.product_name,t.product_code) product_name,
        t.target_number,t.amount,t.cost_snapshot,t.actual_cost,t.gateway_fee,t.is_test,t.payment_status,t.ppob_status,t.refund_status,t.payment_method,t.created_at,t.updated_at
        FROM transactions t LEFT JOIN products p ON p.product_code=t.product_code WHERE ${w.sql} ORDER BY t.created_at DESC,t.reference_id LIMIT ? OFFSET ?`)
        .bind(...w.args,exporting?5000:limit,exporting?0:(page-1)*limit));
      await auditStatement(db,request,user,exporting?'transactions.export':'transactions.view','transactions',null,{count:list.length,...w.range,mode:w.mode}).run();
      return reply({success:true,transactions:list,pagination:pagination(count.n,page,exporting?5000:limit),truncated:exporting&&count.n>5000});
    }
    const trxMatch=path.match(/^\/admin\/transactions\/([^/]+)$/);
    if(trxMatch&&method==='GET') {
      const ref=decodeURIComponent(trxMatch[1]);
      const transaction=await db.prepare('SELECT t.*,COALESCE(t.product_name_snapshot,p.product_name) product_name FROM transactions t LEFT JOIN products p ON p.product_code=t.product_code WHERE t.reference_id=?').bind(ref).first();
      if(!transaction)throw fail(404,'Transaksi tidak ditemukan.');
      const activity=await rows(db.prepare("SELECT action,actor_id,created_at FROM cell_audit WHERE resource=? ORDER BY created_at LIMIT 100").bind(ref));
      await auditStatement(db,request,user,'transaction.view',ref).run();
      return reply({success:true,transaction,activity});
    }
    if(path==='/admin/fees'&&method==='PUT') {
      const b=await readBody(request),reason=cleanReason(b);
      if(!number(b.amount))throw fail(400,'Biaya gateway harus berupa nominal rupiah yang valid.');
      const t=await db.prepare('SELECT gateway_fee FROM transactions WHERE reference_id=?').bind(String(b.reference_id||'')).first();
      if(!t)throw fail(404,'Transaksi tidak ditemukan.');
      if(t.gateway_fee!==(b.previous??null))throw fail(409,'Biaya berubah. Muat ulang transaksi.');
      const result=await db.batch([
        db.prepare('UPDATE transactions SET gateway_fee=? WHERE reference_id=? AND gateway_fee IS ?').bind(b.amount,b.reference_id,t.gateway_fee),
        auditStatement(db,request,user,'transaction.fee',b.reference_id,t,{gateway_fee:b.amount,reason},true),
      ]);
      if(!result[0]?.meta?.changes)throw fail(409,'Biaya berubah. Muat ulang transaksi.');
      return reply({success:true,message:'Biaya gateway dicatat.'});
    }
    if(path==='/admin/reconcile'&&method==='PUT') {
      const b=await readBody(request),reason=cleanReason(b),ref=String(b.reference_id||'');
      const before=await db.prepare('SELECT actual_cost,cost_source,is_test,payment_status,ppob_status FROM transactions WHERE reference_id=?').bind(ref).first();
      if(!before)throw fail(404,'Transaksi tidak ditemukan.');
      if(!['SUCCESS','FAILED'].includes(before.ppob_status)&&!['FAILED','EXPIRED','CANCELLED','REFUNDED'].includes(before.payment_status))throw fail(409,'Rekonsiliasi hanya untuk transaksi yang sudah final.');
      if(before.actual_cost!==(b.previous_cost??null)||before.is_test!==(b.previous_mode??null))throw fail(409,'Data berubah. Buka ulang transaksi.');
      if(b.actual_cost!==null&&!number(b.actual_cost))throw fail(400,'HPP aktual tidak valid.');
      if(b.is_test!==null&&typeof b.is_test!=='boolean')throw fail(400,'Mode historis tidak valid.');
      const mode=b.is_test===null?before.is_test:b.is_test?1:0;
      if(before.is_test!==null&&mode!==before.is_test)throw fail(409,'Mode invoice yang sudah tercatat tidak boleh diganti.');
      const cost=b.actual_cost===null?before.actual_cost:b.actual_cost;
      const source=cost===before.actual_cost?before.cost_source:'manual';
      const after={actual_cost:cost,cost_source:source,is_test:mode,reason};
      const result=await db.batch([
        db.prepare('UPDATE transactions SET actual_cost=?,cost_source=?,is_test=? WHERE reference_id=? AND actual_cost IS ? AND is_test IS ?')
          .bind(cost,source,mode,ref,before.actual_cost,before.is_test),
        auditStatement(db,request,user,'transaction.reconcile',ref,before,after,true),
      ]);
      if(!result[0]?.meta?.changes)throw fail(409,'Data berubah. Buka ulang transaksi.');
      return reply({success:true,message:'Rekonsiliasi dicatat. Harga invoice dan status pembayaran tidak diubah.'});
    }
    if(path==='/admin/expenses'&&method==='GET') {
      const r=dates(url),{page,limit}=pageParams(url);
      const count=await db.prepare('SELECT COUNT(*) n FROM cell_expenses WHERE spent_on>=? AND spent_on<=?').bind(r.from,r.to).first();
      const expenses=await rows(db.prepare('SELECT * FROM cell_expenses WHERE spent_on>=? AND spent_on<=? ORDER BY spent_on DESC,created_at DESC LIMIT ? OFFSET ?').bind(r.from,r.to,limit,(page-1)*limit));
      return reply({success:true,expenses,pagination:pagination(count.n,page,limit)});
    }
    if(path==='/admin/expenses'&&method==='POST') {
      const b=await readBody(request);cleanReason({reason:b.description});
      if(!number(b.amount,0.01)||!['infrastruktur','operasional','marketing','refund','lainnya'].includes(b.category)||typeof b.is_test!=='boolean')throw fail(400,'Lengkapi nominal dan kategori biaya.');
      dates(new URL('https://local/?from='+encodeURIComponent(b.spent_on)+'&to='+encodeURIComponent(b.spent_on)));
      const id=crypto.randomUUID(),after={id,spent_on:b.spent_on,category:b.category,description:b.description,amount:b.amount,is_test:b.is_test?1:0};
      await db.batch([
        db.prepare('INSERT INTO cell_expenses(id,spent_on,category,description,amount,is_test,created_by) VALUES(?,?,?,?,?,?,?)').bind(id,b.spent_on,b.category,b.description,b.amount,after.is_test,user.id),
        auditStatement(db,request,user,'expense.create',id,null,after),
      ]);
      return reply({success:true,message:'Biaya dicatat.'},201);
    }
    const expenseMatch=path.match(/^\/admin\/expenses\/([^/]+)\/void$/);
    if(expenseMatch&&method==='POST') {
      const b=await readBody(request),reason=cleanReason(b),id=decodeURIComponent(expenseMatch[1]);
      const before=await db.prepare('SELECT * FROM cell_expenses WHERE id=?').bind(id).first();
      if(!before||before.voided_at)throw fail(409,'Biaya tidak ditemukan atau sudah dibatalkan.');
      await db.batch([db.prepare("UPDATE cell_expenses SET voided_at=datetime('now') WHERE id=? AND voided_at IS NULL").bind(id),auditStatement(db,request,user,'expense.void',id,before,{reason})]);
      return reply({success:true,message:'Biaya dibatalkan; jejak pencatatan tetap disimpan.'});
    }
    if((path==='/admin/visits'||path==='/admin/audit')&&method==='GET') {
      const r=dates(url),{page,limit}=pageParams(url),visit=path.endsWith('visits');
      const table=visit?'cell_visits':'cell_audit',time=visit?'last_seen':'created_at';
      let sql=`${time}>=? AND ${time}<?`;const args=[r.start,r.end];
      const q=(url.searchParams.get('q')||'').slice(0,100);
      if(q){sql+=visit?' AND (user_id LIKE ? OR ip LIKE ? OR browser LIKE ?)':' AND (actor_id LIKE ? OR action LIKE ? OR resource LIKE ?)';args.push(...Array(3).fill('%'+q+'%'));}
      const count=await db.prepare(`SELECT COUNT(*) n FROM ${table} WHERE ${sql}`).bind(...args).first();
      const list=await rows(db.prepare(`SELECT * FROM ${table} WHERE ${sql} ORDER BY ${time} DESC,id LIMIT ? OFFSET ?`).bind(...args,limit,(page-1)*limit));
      await auditStatement(db,request,user,visit?'visits.view':'audit.view',table).run();
      return reply({success:true,rows:list,pagination:pagination(count.n,page,limit),retention_days:visit?30:180});
    }
    if(path==='/admin/customers'&&method==='GET') {
      const w=trxWhere(url),{page,limit}=pageParams(url);
      const count=await db.prepare(`SELECT COUNT(DISTINCT user_id) n FROM transactions t WHERE ${w.sql}`).bind(...w.args).first();
      const customers=await rows(db.prepare(`SELECT t.user_id,COUNT(*) transactions,MIN(t.created_at) first_transaction,MAX(t.created_at) last_transaction,
        COALESCE(SUM(CASE WHEN ${settled} THEN t.amount ELSE 0 END),0) total_spent FROM transactions t WHERE ${w.sql} GROUP BY t.user_id ORDER BY last_transaction DESC LIMIT ? OFFSET ?`).bind(...w.args,limit,(page-1)*limit));
      await auditStatement(db,request,user,'customers.view','customers').run();
      return reply({success:true,customers,pagination:pagination(count.n,page,limit)});
    }
    if(path==='/admin/system'&&method==='GET') {
      return reply({success:true,catalog_sync:await bacaMeta(db,'sinkron_katalog'),payment_mode:env.MIDTRANS_ENV==='sandbox'||String(env.MIDTRANS_SERVER_KEY||'').startsWith('SB-')?'sandbox':'production',
        supplier_configured:Boolean(await supplierSettingInfo(env)||env.DIGIFLAZZ_USERNAME&&env.DIGIFLAZZ_API_KEY),account_service:true,admin_auth:'manual',timezone:'Asia/Jakarta',retention:{visits:30,audit:180},request:requestInfo(request).requestId});
    }
    return null;
  } catch(error) {
    // No raw SQL, provider response, credentials, or private payload in errors.
    const status=error.status||(/tidak valid|tidak dikenal|maksimal/.test(error.message)?400:500);
    return reply({success:false,message:status===500?'Panel belum dapat memproses permintaan. Periksa migrasi dan koneksi.':error.message},status);
  }
}
