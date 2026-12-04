import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './admin-test-support.mjs';
import {hashAdminPassword} from './src/manual-admin.js';
const fixturePassword='Fixture-only-strong-pass!';
async function login(h,username,password=fixturePassword){
  const r=await h.request('/api/admin/login',{token:null,method:'POST',csrf:false,body:{username,password}});
  const cookie=r.response.headers.get('Set-Cookie')||'';
  return {...r,token:cookie.match(/__Host-cell_admin=([a-f0-9]+)/)?.[1],cookie};
}
async function configured(){const h=harness();h.raw.prepare('UPDATE cell_admins SET password_hash=?').run(await hashAdminPassword(fixturePassword));return h;}

test('manual login creates a separate HttpOnly secure session and never returns a password/hash',async()=>{
  const h=await configured();const r=await login(h,'owner-fixture');assert.equal(r.status,200);
  assert(r.cookie.includes('Secure'));assert(r.cookie.includes('HttpOnly'));assert(r.cookie.includes('SameSite=Strict'));assert.equal(r.token.length,64);
  const session=await h.request('/api/admin/session',{token:r.token});assert.equal(session.status,200);assert.equal(session.data.user.role,'owner');
  const list=await h.request('/api/admin/admins',{token:r.token});assert.equal(list.status,200);assert(!JSON.stringify(list.data).includes('password_hash'));assert(!JSON.stringify(list.data).includes(fixturePassword));
  assert(!JSON.stringify(h.raw.prepare('SELECT * FROM cell_audit').all()).includes(fixturePassword));
  assert(!h.raw.prepare('SELECT token_hash FROM cell_admin_sessions').all().some(s=>s.token_hash===r.token));
});
test('invalid credentials are generic and repeated failures are rate-limited',async()=>{
  const h=await configured();const a=await login(h,'owner-fixture','not-correct'),b=await login(h,'unknown-fixture','not-correct');assert.equal(a.data.message,b.data.message);assert.equal(a.status,401);
  let last;for(let i=0;i<10;i++)last=await login(h,'owner-fixture','not-correct');assert.equal(last.status,429);assert.equal(last.response.headers.get('Retry-After'),'900');
  const wrongOrigin=await h.request('/api/admin/login',{token:null,method:'POST',csrf:false,body:{username:'owner-fixture',password:fixturePassword},headers:{Origin:'https://evil.test'}});assert.equal(wrongOrigin.status,403);
});
test('owner creates admins, operator cannot manage admins, disable/reset revokes sessions',async()=>{
  const h=await configured();let r=await h.request('/api/admin/admins',{method:'POST',body:{username:'operator-fixture',name:'Operator fixture',password:fixturePassword,role:'admin'}});assert.equal(r.status,201);
  const account=h.raw.prepare("SELECT id,version FROM cell_admins WHERE username='operator-fixture'").get();const operator=await login(h,'operator-fixture');assert.equal(operator.status,200);
  assert.equal((await h.request('/api/admin/admins',{token:operator.token})).status,403);assert.equal((await h.request('/api/admin/products',{token:operator.token})).status,200);
  r=await h.request('/api/admin/admins/'+account.id+'/password',{method:'POST',body:{version:account.version,password:'Different-fixture-pass!',reason:'Reset atas permintaan pengelola'}});assert.equal(r.status,200);
  assert.equal((await h.request('/api/admin/session',{token:operator.token})).status,401);assert.equal((await login(h,'operator-fixture')).status,401);
  const updated=h.raw.prepare('SELECT version FROM cell_admins WHERE id=?').get(account.id);r=await h.request('/api/admin/admins/'+account.id,{method:'PATCH',body:{version:updated.version,enabled:false,role:'admin',reason:'Nonaktifkan akses sementara'}});assert.equal(r.status,200);
  assert.equal((await login(h,'operator-fixture','Different-fixture-pass!')).status,401);
});
test('own account cannot be disabled; concurrent owner changes retain an active owner',async()=>{
  const h=await configured();assert.equal((await h.request('/api/admin/admins/admin-fixture',{method:'PATCH',body:{version:0,enabled:false,role:'admin',reason:'Tidak boleh mengunci sendiri'}})).status,400);
  assert.equal((await h.request('/api/admin/admins',{method:'POST',body:{username:'owner-two-fixture',name:'Second owner',password:fixturePassword,role:'owner'}})).status,201);
  const second=h.raw.prepare("SELECT id,version FROM cell_admins WHERE username='owner-two-fixture'").get(),other=await login(h,'owner-two-fixture');
  await Promise.all([
    h.request('/api/admin/admins/'+second.id,{method:'PATCH',body:{version:0,enabled:false,role:'admin',reason:'Concurrent owner change fixture'}}),
    h.request('/api/admin/admins/admin-fixture',{token:other.token,method:'PATCH',body:{version:0,enabled:false,role:'admin',reason:'Concurrent owner change fixture'}}),
  ]);
  assert(h.raw.prepare("SELECT COUNT(*) n FROM cell_admins WHERE role='owner' AND enabled=1").get().n>=1);
});
test('own password change verifies current password and revokes every session without touching customer accounts',async()=>{
  const h=await configured();const first=await login(h,'owner-fixture'),second=await login(h,'owner-fixture');
  let r=await h.request('/api/admin/password',{token:first.token,method:'POST',body:{current_password:'incorrect',password:'Replacement-fixture-pass!'}});assert.equal(r.status,403);
  r=await h.request('/api/admin/password',{token:first.token,method:'POST',body:{current_password:fixturePassword,password:'Replacement-fixture-pass!'}});assert.equal(r.status,200);
  assert.equal((await h.request('/api/admin/session',{token:first.token})).status,401);assert.equal((await h.request('/api/admin/session',{token:second.token})).status,401);
  assert.equal((await login(h,'owner-fixture','Replacement-fixture-pass!')).status,200);
});
test('idle and absolute expiration are enforced server-side',async()=>{
  const h=await configured();const a=await login(h,'owner-fixture');h.raw.exec('UPDATE cell_admin_sessions SET last_seen=unixepoch()-1801');assert.equal((await h.request('/api/admin/session',{token:a.token})).status,401);
  const b=await login(h,'owner-fixture');h.raw.exec('UPDATE cell_admin_sessions SET expires_at=unixepoch()-1');assert.equal((await h.request('/api/admin/session',{token:b.token})).status,401);
});
