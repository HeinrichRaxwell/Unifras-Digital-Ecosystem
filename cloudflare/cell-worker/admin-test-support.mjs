import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac, createHash } from 'node:crypto';
import worker from './src/index.js';
export function harness() {
  const raw=new DatabaseSync(':memory:');
  const original=readFileSync(new URL('./uji-alur.mjs',import.meta.url),'utf8').match(/raw\.exec\(`([\s\S]*?)`\);/)[1];
  raw.exec(original);
  raw.exec(readFileSync(new URL('./migrations/0001_cell_admin.sql',import.meta.url),'utf8'));
  raw.exec(readFileSync(new URL('./migrations/0002_manual_admin.sql',import.meta.url),'utf8'));
  const stmt=(sql,args=[])=>({
    sql,args,bind:(...a)=>stmt(sql,a),first:async()=>raw.prepare(sql).get(...args)||null,
    all:async()=>({results:raw.prepare(sql).all(...args)}),
    run:async()=>({meta:{changes:Number(raw.prepare(sql).run(...args).changes)}}),
  });
  const db={raw,prepare:sql=>stmt(sql),batch:async list=>{raw.exec('BEGIN');try{const out=list.map(s=>({meta:{changes:Number(raw.prepare(s.sql).run(...s.args).changes)}}));raw.exec('COMMIT');return out;}catch(e){raw.exec('ROLLBACK');throw e;}}};
  const token=role=>{const encode=o=>Buffer.from(JSON.stringify(o)).toString('base64url');const body=encode({alg:'HS256',typ:'JWT'})+'.'+encode({id:role==='admin'?'admin-fixture':'u-fixture',role,email:'test@example.test',exp:Math.floor(Date.now()/1000)+3600});return body+'.'+createHmac('sha256','test-secret').update(body).digest('base64url');};
  const adminToken='a'.repeat(64),userToken=token('user');
  const now=Math.floor(Date.now()/1000);raw.prepare("INSERT INTO cell_admins(id,username,name,password_hash,role) VALUES('admin-fixture','owner-fixture','Admin pengujian','fixture-unusable','owner')").run();raw.prepare('INSERT INTO cell_admin_sessions(token_hash,admin_id,auth_version,created_at,last_seen,expires_at) VALUES(?,?,?,?,?,?)').run(createHash('sha256').update(adminToken).digest('hex'),'admin-fixture',0,now,now,now+28800);
  const env={DB:db,JWT_SECRET:'test-secret',MIDTRANS_ENV:'sandbox'};
  let waiting=[];const ctx={waitUntil:p=>waiting.push(p)};
  const drain=async()=>{const q=waiting;waiting=[];await Promise.all(q);};
  const request=async(path,options={})=>{const {token=adminToken,method='GET',body,headers:custom={},csrf=true}=options;let headers={Accept:'application/json',...custom};if(token)headers.Cookie=(token===userToken?'auth_token=':'__Host-cell_admin=')+token;
    if(body!==undefined){headers['Content-Type']='application/json';headers.Origin='https://cell.unifras.com';if(csrf){const s=await worker.fetch(new Request('https://cell.unifras.com/api/admin/session',{headers:{Cookie:headers.Cookie||''}}),env,ctx);headers['X-CSRF-Token']=(await s.json()).csrf||'';}}
    const response=await worker.fetch(new Request('https://cell.unifras.com'+path,{method,headers:{...headers,...custom},body:body===undefined?undefined:JSON.stringify(body)}),env,ctx);await drain();const data=await response.clone().json().catch(()=>null);return {response,data,status:response.status};};
  const product=(code='ml86',overrides={})=>{const p={product_code:code,product_name:'Mobile Legends 86 Diamonds',category:'games',brand:'MOBILE LEGENDS',cost_price:20000,selling_price:21000,status:'active',supplier_status:'active',...overrides};raw.prepare('INSERT INTO products(product_code,product_name,category,brand,cost_price,selling_price,status,supplier_status) VALUES(?,?,?,?,?,?,?,?)').run(...Object.values(p));};
  const transaction=(ref,overrides={})=>{const data={id:ref,reference_id:ref,user_id:'u-fixture',target_number:'1234567891234',product_code:'ml86',amount:21000,payment_status:'PAID',ppob_status:'SUCCESS',cost_snapshot:20000,actual_cost:19900,gateway_fee:100,is_test:0,product_name_snapshot:'Mobile Legends 86 Diamonds',...overrides};const keys=Object.keys(data);raw.prepare(`INSERT INTO transactions(${keys.join(',')}) VALUES(${keys.map(()=>'?').join(',')})`).run(...keys.map(k=>data[k]));};
  return {raw,db,env,ctx,worker,request,product,transaction,adminToken,userToken,drain,setRole:r=>{raw.prepare('UPDATE cell_admins SET role=?,auth_version=auth_version+1 WHERE id=?').run(r,'admin-fixture');}};
}
