import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './admin-test-support.mjs';
import {withSupplierConfig} from './src/supplier-settings.js';

test('supplier settings are owner-only, validated, encrypted, audited without secrets and used by sync',async()=>{
  const h=harness();h.env.CELL_SETTINGS_KEY='fixture-encryption-material-only';h.product();
  let r=await h.request('/api/admin/integrations/digiflazz');assert.equal(r.data.configured,false);
  const original=globalThis.fetch;let reject=false;const payloads=[];
  globalThis.fetch=async(url,options)=>{payloads.push(JSON.parse(options.body));return new Response(JSON.stringify(reject?{data:{message:'Signature Anda salah'}}:{data:[{buyer_sku_code:'ml86',product_name:'Mobile Legends',category:'games',brand:'MOBILE LEGENDS',price:20500,buyer_product_status:true,seller_product_status:true,unlimited_stock:true}]}));};
  const body={username:'buyer-fixture',api_key:'fixture-key-not-real',version:-1,reason:'Validasi koneksi supplier pengujian'};
  try{
    r=await h.request('/api/admin/integrations/digiflazz',{method:'PUT',body});assert.equal(r.status,200);
    const stored=h.raw.prepare('SELECT * FROM cell_integration_settings').get();assert(!JSON.stringify(stored).includes(body.api_key));assert(!JSON.stringify(stored).includes(body.username));
    const effective=await withSupplierConfig(h.env);assert.equal(effective.DIGIFLAZZ_API_KEY,body.api_key);
    assert.equal((await h.request('/api/admin/system')).data.supplier_configured,true);
    const output=JSON.stringify((await h.request('/api/admin/integrations/digiflazz')).data);assert(!output.includes(body.api_key));assert(!output.includes(body.username));
    const audits=h.raw.prepare('SELECT before_json,after_json FROM cell_audit').all();assert(!JSON.stringify(audits).includes(body.api_key));
    r=await h.request('/api/admin/sync',{method:'POST',body:{}});assert.equal(r.status,200);assert.equal(payloads.at(-1).username,body.username);
    assert.equal((await h.request('/api/admin/integrations/digiflazz',{method:'PUT',body})).status,409);
    reject=true;r=await h.request('/api/admin/integrations/digiflazz',{method:'PUT',body:{...body,version:0,api_key:'invalid-fixture-key'}});assert.equal(r.status,400);
    assert.equal((await withSupplierConfig(h.env)).DIGIFLAZZ_API_KEY,body.api_key);
    h.setRole('admin');h.raw.prepare("UPDATE cell_admin_sessions SET auth_version=1").run();
    assert.equal((await h.request('/api/admin/integrations/digiflazz')).status,403);
  }finally{globalThis.fetch=original;}
});

test('missing or changed encryption key fails closed without disclosing provider configuration',async()=>{
  const h=harness();
  const b={username:'buyer-fixture',api_key:'fixture-key-not-real',version:-1,reason:'Validasi tanpa kunci konfigurasi'};
  assert.equal((await h.request('/api/admin/integrations/digiflazz',{method:'PUT',body:b})).status,503);
  h.raw.prepare("INSERT INTO cell_integration_settings(key,cipher,iv,updated_by) VALUES('digiflazz','bad','bad','fixture')").run();
  await assert.rejects(withSupplierConfig(h.env),/konfigurasi/i);
});
