const {test}=require('node:test');
const assert=require('node:assert/strict');
const Form=require('../public/js/cell-form');
const providers=require('../src/config/providers');
const provider=id=>{const result=providers.find(p=>p.id===id);assert(result,id);return result;};

test('accepted form examples preserve the existing backend destination contract',async()=>{
  const {normalisasiTujuan}=await import('../../cloudflare/cell-worker/src/tujuan.js');
  const examples=[['telkomsel','081234567890',''],['dana','081234567890',''],['pln','00123456789',''],
    ['mobile_legends','58493021','2104'],['free_fire','0012345678',''],['genshin_impact','012345678',''],
    ['valorant','Player#ID1',''],['roblox','Player_123',''],['steam','player@example.test',''],['bpjs','000123456789','']];
  for(const [id,target,extra] of examples){
    const p=provider(id);assert(Form.validate(p,target,extra).isValid,id);
    const result=normalisasiTujuan({brand:p.brand},target+(extra?'|'+extra:''));
    assert(result.ok,id+': '+JSON.stringify(result));
    assert.equal(result.nilai,id==='mobile_legends'?target+extra:target,id+' preserves identity');
  }
});

test('invalid inputs cannot become checkout targets by satisfying a generic minimum length',()=>{
  for(const [id,target,extra] of [['dana','1234',''],['pln','1234567890',''],['pln','1234567890123',''],
    ['mobile_legends','abcd1234','2104'],['mobile_legends','58493021',''],['mobile_legends','58493021','21x4'],
    ['genshin_impact','UID12345',''],['steam','player.example.test',''],['valorant','Player',''],
    ['roblox','Player name',''],['bpjs','123A456',''],['free_fire','1234|9999','']]){
    assert(!Form.validate(provider(id),target,extra).isValid,id+': '+target+' '+extra);
  }
});

test('draft storage rejects corruption, expiry, unknown contexts and untyped non-mobile legacy records',()=>{
  const now=Date.now();
  for(const raw of ['{','null','[]',JSON.stringify({savedAt:now-86400001,category:'pulsa',targetNumber:'081234567890'}),JSON.stringify({savedAt:now,category:'game',targetNumber:'123456789012'})]){
    assert.equal(Object.keys(Form.readDraft(raw,providers,now).contexts).length,0);
  }
  const data={version:2,savedAt:now,category:'game',last:{game:'game:mobile_legends'},contexts:{
    'game:mobile_legends':{category:'game',providerId:'mobile_legends',targetNumber:'58493021',targetExtra:'2104',productCode:'ml-5000',paymentMethod:'qris',savedAt:now},
    'game:unknown':{category:'game',providerId:'unknown',targetNumber:'123456',savedAt:now}}};
  const restored=Form.readDraft(JSON.stringify(data),providers,now);
  assert.equal(restored.category,'game');assert.equal(restored.contexts['game:mobile_legends'].targetExtra,'2104');
  assert.equal(Object.keys(restored.contexts).length,1);
  const legacy=Form.readDraft(JSON.stringify({savedAt:now,category:'pulsa',targetNumber:'081234567890'}),providers,now);
  assert.equal(legacy.contexts.pulsa.targetNumber,'081234567890');
});

test('recent destinations require typed records and preserve leading zeros and Zone IDs',()=>{
  assert.deepEqual(Form.readHistory(JSON.stringify(['081234567890','123456789012']),providers),[]);
  const entries=[{category:'game',providerId:'mobile_legends',targetNumber:'001234567890',targetExtra:'0012',savedAt:Date.now()},
    {category:'pln',providerId:'pln',targetNumber:'00123456789',targetExtra:'',savedAt:Date.now()},
    {category:'game',providerId:'mobile_legends',targetNumber:'<script>',targetExtra:'0012',savedAt:Date.now()}];
  const records=Form.readHistory(JSON.stringify({version:2,entries}),providers);
  assert.equal(records.length,2);assert.equal(records[0].targetExtra,'0012');assert.equal(records[1].targetNumber,'00123456789');
});
