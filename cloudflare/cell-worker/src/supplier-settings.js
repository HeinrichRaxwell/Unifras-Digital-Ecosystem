/* Managed credentials are encrypted server-side. Never return them to clients. */
const enc=new TextEncoder(),dec=new TextDecoder();
const hex=b=>[...new Uint8Array(b)].map(n=>n.toString(16).padStart(2,'0')).join('');
const bytes=s=>Uint8Array.from(s.match(/../g)||[],v=>parseInt(v,16));
async function settingsKey(env){
  if(!env.CELL_SETTINGS_KEY)throw Error('Kunci konfigurasi integrasi belum tersedia.');
  const material=await crypto.subtle.digest('SHA-256',enc.encode('cell-settings:v1:'+env.CELL_SETTINGS_KEY));
  return crypto.subtle.importKey('raw',material,{name:'AES-GCM'},false,['encrypt','decrypt']);
}
export async function supplierSettingInfo(env){
  if(!env.DB)return null;
  return env.DB.prepare("SELECT version,updated_at FROM cell_integration_settings WHERE key='digiflazz'").first();
}
export async function withSupplierConfig(env){
  if(!env.DB||env._skipManagedSupplier)return env;
  const row=await env.DB.prepare("SELECT cipher,iv FROM cell_integration_settings WHERE key='digiflazz'").first();
  if(!row)return env;
  try{
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(row.iv),additionalData:enc.encode('digiflazz:v1')},await settingsKey(env),bytes(row.cipher));
    const value=JSON.parse(dec.decode(plain));
    return {...env,DIGIFLAZZ_USERNAME:value.username,DIGIFLAZZ_API_KEY:value.apiKey};
  }catch{throw Error('Konfigurasi integrasi tidak dapat dibuka. Periksa kunci konfigurasi server.');}
}
export async function encryptedSupplierStatement(env,username,apiKey,actor,version){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('digiflazz:v1')},await settingsKey(env),enc.encode(JSON.stringify({username,apiKey})));
  return env.DB.prepare(`INSERT INTO cell_integration_settings(key,cipher,iv,updated_by) VALUES('digiflazz',?,?,?)
    ON CONFLICT(key) DO UPDATE SET cipher=excluded.cipher,iv=excluded.iv,updated_by=excluded.updated_by,version=cell_integration_settings.version+1,updated_at=datetime('now') WHERE cell_integration_settings.version=?`)
    .bind(hex(cipher),hex(iv),actor,version);
}
