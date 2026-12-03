import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { scryptSync, createHmac } from 'node:crypto';
import { handleAccountRequest, safeAccountDestination, signAccountToken } from '../src/account-api.mjs';
const require = createRequire(import.meta.url);
const { createLocalAccounts } = require('../src/account-local.cjs');
const secret = 'isolated-test-secret-not-a-production-value';
const fixture = { name: 'Test Account', email: 'person@example.test', phone: '+62 812345678', password: 'Original passphrase 123', terms: true };

class MemoryKV {
  data = new Map();
  async get(key, type) { const entry = this.data.get(key); if (!entry || entry.exp && entry.exp <= Date.now()) return null; return type === 'json' ? JSON.parse(entry.value) : entry.value; }
  async put(key, value, options = {}) { this.data.set(key, { value, exp: options.expirationTtl ? Date.now() + options.expirationTtl * 1000 : null }); }
  async delete(key) { this.data.delete(key); }
}
function harness(options = {}) {
  const store = new MemoryKV(), mail = [];
  const env = { JWT_SECRET: secret, UNIFRAS_KV: store, COOKIE_DOMAIN: '.unifras.com', NODE_ENV: 'production' };
  const opts = { emailReady: true, sendEmail: async value => mail.push(value), ...options };
  const invoke = (route, body, cookie, method) => handleAccountRequest(request(route, body, cookie, method), env, opts);
  return { env, store, mail, invoke };
}
function request(route, body, cookie = '', method = body === undefined ? 'GET' : 'POST', extra = {}) {
  return new Request('https://unifras.com' + route, { method, headers: { ...(cookie ? { Cookie: cookie } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...extra }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
}
function sessionCookie(response) {
  const value = response.headers.getSetCookie().find(value => /^auth_token=[^;]/.test(value));
  assert(value, 'response creates a session'); return value.split(';')[0];
}
const json = response => response.json();
async function register(h) { const response = await h.invoke('/api/auth/register', fixture); assert.equal(response.status, 200); return sessionCookie(response); }
const codeFrom = mail => /<strong>(\d{6})<\/strong>/.exec(mail.html)?.[1];
const resetFrom = mail => /token=([a-f0-9]{64})/.exec(mail.html)?.[1];

test('register, persistent profile/avatar, login, logout and cookie replay', async () => {
  const h = harness(); const original = await register(h);
  assert(!original.includes('Original'));
  const record = await h.store.get('user:' + fixture.email, 'json');
  assert(record.password_hash.startsWith('pbkdf2:')); assert.equal(record.role, 'user');
  assert.equal((await json(await h.invoke('/api/auth/me', undefined, original))).authenticated, true);
  const picture = 'data:image/png;base64,' + Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'), Buffer.alloc(12_000, 0)]).toString('base64');
  const saved = await h.invoke('/api/users/profile', { name: 'Updated Account', phone: '', picture, role: 'admin' }, original, 'PUT');
  assert.equal(saved.status, 200); const refreshed = sessionCookie(saved);
  const profile = (await json(saved)).profile;
  assert.equal(profile.picture, picture); assert.equal(profile.phone, ''); assert.equal(profile.role, 'user');
  assert.equal(profile.password_hash, undefined);
  const relogin = await h.invoke('/api/auth/login', { email: fixture.email, password: fixture.password });
  const current = sessionCookie(relogin);
  assert(current.length < 1500, 'avatar is not stored in cookie');
  assert.equal((await json(await h.invoke('/api/users/profile', undefined, current))).profile.name, 'Updated Account');
  assert.equal((await h.invoke('/api/users/profile', { picture: null }, current, 'PUT')).status, 200);
  const logout = await h.invoke('/api/auth/logout', {}, current);
  assert.equal(logout.status, 200);
  assert.equal(logout.headers.getSetCookie().length, 4);
  assert(logout.headers.getSetCookie().every(cookie => cookie.includes('Max-Age=0') && cookie.includes('Expires=')));
  assert.equal((await json(await h.invoke('/api/auth/me', undefined, current))).authenticated, false);
  assert.equal((await json(await h.invoke('/api/auth/me', undefined, refreshed))).authenticated, true, 'logout revokes the current session only');
});

test('OTP has six digits, inline errors, throttling, real password update and session invalidation', async () => {
  const h = harness(), old = await register(h);
  const other = sessionCookie(await h.invoke('/api/auth/login', { email: fixture.email, password: fixture.password }));
  const sent = await h.invoke('/api/auth/send-security-code', {}, old);
  assert.equal(sent.status, 200); assert.equal((await json(sent)).dev_code, undefined);
  const code = codeFrom(h.mail[0]); assert.match(code, /^\d{6}$/);
  assert.equal((await h.invoke('/api/auth/send-security-code', {}, old)).status, 429);
  const wrong = code === '000000' ? '111111' : '000000';
  assert.equal((await h.invoke('/api/auth/change-password', { new_password: 'Changed passphrase 456', security_code: wrong }, old)).status, 400);
  const result = await h.invoke('/api/auth/change-password', { new_password: 'Changed passphrase 456', security_code: code }, old);
  assert.equal(result.status, 200); const current = sessionCookie(result);
  for (const cookie of [old, other]) assert.equal((await json(await h.invoke('/api/auth/me', undefined, cookie))).authenticated, false);
  assert.equal((await json(await h.invoke('/api/auth/me', undefined, current))).authenticated, true);
  assert.equal((await h.invoke('/api/auth/change-password', { new_password: 'Changed again 789', security_code: code }, current)).status, 400);
  assert.equal((await h.invoke('/api/auth/login', { email: fixture.email, password: fixture.password })).status, 401);
  assert.equal((await h.invoke('/api/auth/login', { email: fixture.email, password: 'Changed passphrase 456' })).status, 200);
});

test('OTP attempt limit and expiration; failed delivery does not leave a valid code', async () => {
  const h = harness(), cookie = await register(h);
  await h.invoke('/api/auth/send-security-code', {}, cookie);
  const code = codeFrom(h.mail[0]), wrong = code === '000000' ? '111111' : '000000';
  for (let i=0; i<5; i++) assert.equal((await h.invoke('/api/auth/change-password', { new_password: 'Updated pass 123', security_code: wrong }, cookie)).status, 400);
  assert.equal((await h.invoke('/api/auth/change-password', { new_password: 'Updated pass 123', security_code: code }, cookie)).status, 429);
  const record = await h.store.get('auth:code:' + fixture.email, 'json'); record.exp = 1;
  await h.store.put('auth:code:' + fixture.email, JSON.stringify(record));
  assert.equal((await h.invoke('/api/auth/change-password', { new_password: 'Updated pass 123', security_code: code }, cookie)).status, 400);
  const failed = harness({ sendEmail: async () => { throw new Error('private provider message'); } });
  const current = await register(failed);
  const response = await failed.invoke('/api/auth/send-security-code', {}, current);
  assert.equal(response.status, 502); assert(!JSON.stringify(await json(response)).includes('private provider'));
  assert.equal(await failed.store.get('auth:code:' + fixture.email), null);
  assert.equal(await failed.store.get('auth:code-throttle:' + fixture.email), null);
});

test('forgot/reset: opaque token, expiry, replay rejection and old session revocation', async () => {
  const h = harness(), old = await register(h);
  const known = await json(await h.invoke('/api/auth/forgot-password', { email: fixture.email }));
  const unknown = await json(await h.invoke('/api/auth/forgot-password', { email: 'missing@example.test' }));
  assert.deepEqual(known, unknown);
  const token = resetFrom(h.mail[0]); assert.match(token, /^[a-f0-9]{64}$/);
  assert(h.mail[0].html.includes('https://unifras.com/reset-sandi?token='));
  assert.equal((await json(await h.invoke('/api/auth/me', undefined, `auth_token=${token}`))).authenticated, false);
  const result = await h.invoke('/api/auth/reset-password', { token, password: 'Recovered passphrase 456' });
  assert.equal(result.status, 200);
  assert.equal((await h.invoke('/api/auth/reset-password', { token, password: 'Recovered passphrase 789' })).status, 400);
  assert.equal((await json(await h.invoke('/api/auth/me', undefined, old))).authenticated, false);
  assert.equal((await h.invoke('/api/auth/login', { email: fixture.email, password: fixture.password })).status, 401);
  assert.equal((await h.invoke('/api/auth/login', { email: fixture.email, password: 'Recovered passphrase 456' })).status, 200);
  await h.invoke('/api/auth/forgot-password', { email: fixture.email });
  const expired = resetFrom(h.mail.at(-1));
  for (const [key, entry] of h.store.data) if (key.startsWith('auth:reset:')) { const value = JSON.parse(entry.value); value.exp = 1; await h.store.put(key, JSON.stringify(value)); }
  assert.equal((await h.invoke('/api/auth/reset-password', { token: expired, password: 'Recovered passphrase 789' })).status, 400);
});

test('validation, redirects, malformed cookies, no-store and absent dependencies', async () => {
  const h = harness();
  for (const value of ['http://cell.unifras.com/', 'https://unifras.com.evil.test', 'https://attacker@cell.unifras.com', 'https://cell.unifras.com:444', '//evil.test', '/api/auth/me', '/login', '/login/', '/login.html', '/masuk']) {
    assert.equal(safeAccountDestination(value, request('/'), h.env), '/profile', value);
  }
  assert.equal(safeAccountDestination('https://cell.unifras.com/orders', request('/'), h.env), 'https://cell.unifras.com/orders');
  assert.equal((await h.invoke('/api/auth/register', { ...fixture, terms: false })).status, 400);
  assert.equal((await h.invoke('/api/auth/register', { ...fixture, name: {} })).status, 400);
  assert.equal((await h.invoke('/api/auth/register', { ...fixture, password: 'short' })).status, 400);
  assert.equal((await h.invoke('/api/auth/me', undefined, 'unrelated=%E0%A4%A')).status, 200);
  const badJson = new Request('https://unifras.com/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:'{' });
  assert.equal((await handleAccountRequest(badJson, h.env)).status, 400);
  assert.equal((await handleAccountRequest(request('/api/auth/login', {}, '', 'POST', { Origin:'https://evil.test' }), h.env)).status, 403);
  assert.equal((await handleAccountRequest(request('/api/auth/login', { padding: 'x'.repeat(400_000) }), h.env)).status, 413);
  assert.equal((await h.invoke('/api/auth/login')).status, 405);
  const unavailable = await handleAccountRequest(request('/api/auth/me'), {});
  assert.equal(unavailable.status, 503); assert.match(unavailable.headers.get('Cache-Control'), /no-store/);
  const cookie = await register(h);
  for (const picture of ['https://example.test/image.png', 'data:image/svg+xml;base64,PHN2Zz4=', 'data:image/png;base64,YmFk']) assert.equal((await h.invoke('/api/users/profile', { picture }, cookie, 'PUT')).status, 400);
  assert.equal((await h.invoke('/api/users/profile', { phone: {} }, cookie, 'PUT')).status, 400);
  const noMail = harness({ emailReady: false });
  assert.equal((await noMail.invoke('/api/auth/forgot-password', {email:fixture.email})).status, 503);
  for (let i=0;i<8;i++) assert.equal((await h.invoke('/api/auth/login', {email:fixture.email,password:'Wrong passphrase'})).status,401);
  assert.equal((await h.invoke('/api/auth/login', {email:fixture.email,password:'Wrong passphrase'})).status,429);
  const badStore = { get:async()=>{throw new Error('storage secret');}, put:async()=>{throw new Error('storage secret');} };
  assert.equal((await handleAccountRequest(request('/api/auth/register',fixture),{...h.env,UNIFRAS_KV:badStore})).status,503);
});

test('reset-purpose JWTs and missing expiry cannot authenticate as sessions', async () => {
  const h = harness(); await register(h);
  const user = await h.store.get('user:' + fixture.email,'json');
  const signed = claims => { const head = Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url'); const body = Buffer.from(JSON.stringify(claims)).toString('base64url'); return `${head}.${body}.${createHmac('sha256',secret).update(head+'.'+body).digest('base64url')}`; };
  for (const token of [signed({...user,password_hash:undefined,purpose:'reset',exp:Date.now()/1000+3600}),signed({id:user.id,email:user.email})]) assert.equal((await json(await h.invoke('/api/auth/me',undefined,'auth_token='+token))).authenticated,false);
  const valid = await signAccountToken(user,secret);
  assert.equal((await json(await h.invoke('/api/auth/me',undefined,'auth_token='+valid))).authenticated,true);
});

test('legacy plaintext login upgrades the stored password instead of breaking existing accounts', async () => {
  const h=harness();
  await h.store.put('user:'+fixture.email,JSON.stringify({id:'legacy-plain',email:fixture.email,name:'Legacy Account',password_hash:fixture.password,role:'user'}));
  assert.equal((await h.invoke('/api/auth/login',{email:fixture.email,password:fixture.password})).status,200);
  assert((await h.store.get('user:'+fixture.email,'json')).password_hash.startsWith('pbkdf2:'));
});

test('local adapter preserves legacy scrypt, persists updates, serializes concurrent reset/register and fails on broken storage', async () => {
  const dir = await mkdtemp(path.join(tmpdir(),'unifras-accounts-'));
  try {
    const salt = 'a'.repeat(32);
    const legacy = { id:'legacy-user',email:fixture.email,name:'Legacy User',role:'member',password_hash:salt+':'+scryptSync(fixture.password,salt,64).toString('hex') };
    await writeFile(path.join(dir,'users-auth.json'),JSON.stringify({[fixture.email]:legacy}));
    const mail = [];
    const options = { dataDir:dir,secret,emailReady:true,sendEmail:async value=>mail.push(value) };
    const accounts = createLocalAccounts(options);
    const invoke = (route,body,cookie,method) => accounts.handle(request(route,body,cookie,method));
    const cookie = sessionCookie(await invoke('/api/auth/login',{email:fixture.email,password:fixture.password}));
    assert.equal((await accounts.store.get('user:'+fixture.email,'json')).role,'member');
    assert((await accounts.store.get('user:'+fixture.email,'json')).password_hash.startsWith('pbkdf2:'));
    await invoke('/api/users/profile',{name:'Persisted Profile',phone:''},cookie,'PUT');
    const reopened = createLocalAccounts(options);
    const profile = await reopened.handle(request('/api/users/profile',undefined,cookie));
    assert.equal((await profile.json()).profile.name,'Persisted Profile');
    await invoke('/api/auth/forgot-password',{email:fixture.email}); const token = resetFrom(mail[0]);
    const results = await Promise.all(Array.from({length:3},()=>invoke('/api/auth/reset-password',{token,password:'Concurrent reset passphrase'})));
    assert.deepEqual(results.map(value=>value.status).sort(),[200,400,400]);
    const create = {...fixture,email:'parallel@example.test'};
    const registrations = await Promise.all([invoke('/api/auth/register',create),invoke('/api/auth/register',create)]);
    assert.deepEqual(registrations.map(value=>value.status).sort(),[200,409]);
    const raw = JSON.parse(await readFile(path.join(dir,'users-auth.json'),'utf8'));
    assert.equal(Object.keys(raw).length,2,'no seeded accounts');
    await writeFile(path.join(dir,'users-auth.json'),'{broken');
    assert.equal((await invoke('/api/auth/login',{email:fixture.email,password:fixture.password})).status,503);
  } finally { await rm(dir,{recursive:true,force:true}); }
});

test('actual Express HTTP routes set/clear cookies and accept profile bodies larger than 8KB', async () => {
  const dir = await mkdtemp(path.join(tmpdir(),'unifras-http-'));
  process.env.AUTH_DATA_DIR=dir; process.env.JWT_SECRET=secret; process.env.RESEND_API_KEY='';
  const app = require('../server.js');
  const server = app.listen(0,'127.0.0.1'); await new Promise(resolve=>server.once('listening',resolve));
  const base = 'http://127.0.0.1:'+server.address().port;
  const send = (route,body,cookie,method='POST') => fetch(base+route,{method,headers:{'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});
  try {
    const response = await send('/api/auth/register',fixture); assert.equal(response.status,200);
    const cookie = sessionCookie(response);
    const picture = 'data:image/webp;base64,'+Buffer.concat([Buffer.from('RIFFxxxxWEBP'),Buffer.alloc(10000)]).toString('base64');
    assert.equal((await send('/api/users/profile',{name:'HTTP Profile',picture},cookie,'PUT')).status,200);
    assert.equal((await (await fetch(base+'/api/auth/me',{headers:{Cookie:cookie}})).json()).authenticated,true);
    const login = await fetch(base+'/login',{headers:{Cookie:cookie},redirect:'manual'}); assert.equal(login.status,302);
    const logout = await send('/api/auth/logout',{},cookie);
    assert.equal(logout.headers.getSetCookie().length,2); assert.match(logout.headers.get('Set-Cookie'),/Max-Age=0/);
    assert.equal((await (await fetch(base+'/api/auth/me',{headers:{Cookie:cookie}})).json()).authenticated,false);
    assert.equal((await fetch(base+'/login',{headers:{Cookie:cookie},redirect:'manual'})).status,200,'stale session cannot redirect past login');
    assert.equal((await send('/api/auth/forgot-password',{email:fixture.email})).status,503,'no fake email success');
    assert.equal((await fetch(base+'/api/auth/google/callback?code=invalid&state=invalid',{redirect:'manual'})).status,302);
    process.env.GOOGLE_CLIENT_ID='isolated-google-client';process.env.GOOGLE_CLIENT_SECRET='isolated-google-secret';
    const start=await fetch(base+'/api/auth/google',{redirect:'manual'});assert.equal(start.status,302);
    const authorization=new URL(start.headers.get('Location'));assert.equal(authorization.searchParams.get('code_challenge_method'),'S256');
    const flow=start.headers.getSetCookie().find(value=>value.startsWith('unifras_oauth='))?.split(';')[0];assert(flow);
    const realFetch=globalThis.fetch;
    globalThis.fetch=async (target,options)=>{
      const url=String(target);
      if(url==='https://oauth2.googleapis.com/token') { assert(new URLSearchParams(options.body).get('code_verifier')); return Response.json({access_token:'isolated-google-token'}); }
      if(url==='https://www.googleapis.com/oauth2/v2/userinfo') return Response.json({id:'isolated-google-id',email:'oauth@example.test',verified_email:true,name:'OAuth Fixture'});
      return realFetch(target,options);
    };
    try {
      const callback=await fetch(base+'/api/auth/google/callback?code=fixture&state='+authorization.searchParams.get('state'),{headers:{Cookie:flow},redirect:'manual'});
      assert.equal(callback.status,302);const oauthCookie=sessionCookie(callback);
      const identity=await (await fetch(base+'/api/auth/me',{headers:{Cookie:oauthCookie}})).json();assert.equal(identity.authenticated,true);assert.equal(identity.user.email,'oauth@example.test');
      assert.equal((await send('/api/auth/logout',{},oauthCookie)).status,200);
      assert.equal((await (await fetch(base+'/api/auth/me',{headers:{Cookie:oauthCookie}})).json()).authenticated,false);
    } finally {globalThis.fetch=realFetch;}
  } finally { await new Promise(resolve=>server.close(resolve)); await rm(dir,{recursive:true,force:true}); }
});
