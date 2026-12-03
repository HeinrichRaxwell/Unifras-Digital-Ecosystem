/* Real workerd/SQLite/KV runtime, isolated state and intercepted mail provider. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { hashAccountPassword } from '../src/account-api.mjs';
const require = createRequire(import.meta.url);
const { Miniflare, Log, LogLevel, convertV4MiniflareOptions } = require('miniflare');
const { build } = require('esbuild');
const email = 'worker@example.test', password = 'Worker original passphrase';
const cookieFrom = response => response.headers.getSetCookie().find(value=>/^auth_token=[^;]/.test(value))?.split(';')[0];
async function eventually(callback) {
  for(let i=0;i<150;i++) { const result=callback(); if(result)return result; await new Promise(resolve=>setTimeout(resolve,30)); }
  throw new Error('Timed out waiting for isolated email consumer');
}

test('Worker routes, consistent account storage, queued emails, concurrency and persistence', { timeout: 60000 }, async () => {
  const dir=await mkdtemp(path.join(tmpdir(),'unifras-worker-'));
  const bundle=await build({entryPoints:[new URL('../../cloudflare/landing-worker/src/index.js',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1')],bundle:true,write:false,format:'esm',platform:'browser'});
  const deliveries=[];
  let deliveryGate;
  const workerOptions={
    modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2026-11-01',
    durableObjects:{ACCOUNTS:{className:'LandingAccounts',useSQLite:true}},
    kvNamespaces:['UNIFRAS_KV'],
    bindings:{JWT_SECRET:'isolated-workerd-fixture-secret',EMAIL_FROM:'UNIFRAS <sender@example.test>',RESEND_API_KEY:'isolated-invalid-provider-key',COOKIE_DOMAIN:'.unifras.com',NODE_ENV:'production',URL_PPOB:'https://cell.unifras.com'},
    serviceBindings:{ASSETS:()=>new Response('static fixture',{headers:{'Content-Type':'text/html'}}),CELL:()=>new Response('{}')},
    outboundService:async request=>{
      assert.equal(new URL(request.url).hostname,'api.resend.com','no real network calls');
      const mail=await request.json(); assert(mail.to.every(value=>value.endsWith('@example.test')));
      deliveries.push(mail); if (deliveryGate) await deliveryGate; return Response.json({id:'isolated-message'});
    },
  };
  const options=convertV4MiniflareOptions({...workerOptions,resourcePersistencePath:dir,log:new Log(LogLevel.ERROR)});
  let mf=new Miniflare(options);
  const send=(route,body,cookie,method=body===undefined?'GET':'POST')=>mf.dispatchFetch('https://unifras.com'+route,{method,redirect:'manual',headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  try {
    // Populate only a legacy fixture; actual production KV is never connected.
    const kv=await mf.getKVNamespace('UNIFRAS_KV');
    await kv.put('user:'+email,JSON.stringify({id:'legacy-worker',email,name:'Legacy Worker',role:'member',password_hash:await hashAccountPassword(password)}));
    const login=await send('/api/auth/login',{email,password});assert.equal(login.status,200);const original=cookieFrom(login);assert(original);
    const picture='data:image/png;base64,'+Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),Buffer.alloc(180000)]).toString('base64');
    const update=await send('/api/users/profile',{name:'Worker Profile',phone:'',picture},original,'PUT');assert.equal(update.status,200);
    let cookie=cookieFrom(update);assert(cookie.length<1500);
    assert.equal((await (await send('/api/users/profile',undefined,cookie)).json()).profile.picture,picture,'chunked avatar round-trips');
    assert.equal((await send('/api/auth/send-security-code',{},cookie)).status,200);
    const otpMail=await eventually(()=>deliveries.find(mail=>mail.subject==='Kode Verifikasi UNIFRAS'));
    const code=/<strong>(\d{6})<\/strong>/.exec(otpMail.html)?.[1];assert.match(code,/^\d{6}$/);
    const changed=await send('/api/auth/change-password',{new_password:'Worker changed passphrase',security_code:code},cookie);assert.equal(changed.status,200);cookie=cookieFrom(changed);
    assert.equal((await (await send('/api/auth/me',undefined,original)).json()).authenticated,false);
    assert.equal((await send('/login',undefined,original)).status,200,'stale login cookie is not trusted');
    assert.equal((await send('/api/auth/forgot-password',{email})).status,200);
    const resetMail=await eventually(()=>deliveries.find(mail=>mail.subject==='Reset Kata Sandi UNIFRAS'));
    const token=/token=([a-f0-9]{64})/.exec(resetMail.html)?.[1];assert(token);
    const resets=await Promise.all(Array.from({length:4},()=>send('/api/auth/reset-password',{token,password:'Worker recovered passphrase'})));
    assert.deepEqual(resets.map(response=>response.status).sort(),[200,400,400,400]);
    const create={name:'Parallel Worker',email:'parallel-worker@example.test',password:'Worker registration passphrase',terms:true};
    const registrations=await Promise.all([send('/api/auth/register',create),send('/api/auth/register',create)]);
    assert.deepEqual(registrations.map(response=>response.status).sort(),[200,409]);
    const parallelCookie=cookieFrom(registrations.find(response=>response.status===200));
    let releaseDelivery;deliveryGate=new Promise(resolve=>{releaseDelivery=resolve;});
    try {
      const count=deliveries.length;
      assert.equal((await send('/api/auth/send-security-code',{},parallelCookie)).status,200);
      await eventually(()=>deliveries.length>count);
      let timer;
      try {
        const me=await Promise.race([send('/api/auth/me',undefined,parallelCookie),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Slow email provider blocked account requests')),1500);})]);
        assert.equal((await me.json()).authenticated,true);
      } finally {clearTimeout(timer);}
    } finally {deliveryGate=null;releaseDelivery();}
    await mf.dispose(); mf=new Miniflare(options);
    const fresh=await send('/api/auth/login',{email,password:'Worker recovered passphrase'});assert.equal(fresh.status,200);cookie=cookieFrom(fresh);
    const profile=(await (await send('/api/users/profile',undefined,cookie)).json()).profile;
    assert.equal(profile.name,'Worker Profile');assert.equal(profile.role,'member');assert.equal(profile.picture,picture);
    const sso=await send('/api/auth/sso-bounce',undefined,cookie);assert.equal(sso.status,302);assert(new URL(sso.headers.get('Location')).searchParams.has('sso_token'));
    const logout=await send('/api/auth/logout',{},cookie);assert.equal(logout.status,200);assert.equal(logout.headers.getSetCookie().length,4);
    assert.equal((await (await send('/api/auth/me',undefined,cookie)).json()).authenticated,false);
    const staleBounce=await send('/api/auth/sso-bounce',undefined,cookie);assert(!new URL(staleBounce.headers.get('Location')).searchParams.has('sso_token'));
    assert.equal((await send('/api/auth/logout',undefined)).status,303,'legacy logout navigation remains compatible');
  } finally { await mf.dispose(); await rm(dir,{recursive:true,force:true}); }
});
