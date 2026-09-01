/* Verifikasi halaman auth secara langsung.
   Klik dipicu lewat el.click(): rantai event dan CSP tetap diuji sungguhan
   (kalau auth.js diblok, handler tidak ada dan toggle tidak berubah),
   tanpa bergantung pada fokus jendela seperti Input.dispatchMouseEvent. */
import http from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';
import { WebSocket } from 'ws';

const list = await new Promise((res, rej) => {
  http.get('http://127.0.0.1:9224/json/list', (r) => { let b=''; r.on('data',c=>b+=c); r.on('end',()=>res(JSON.parse(b))); }).on('error', rej);
});
const page = list.find(t => t.type === 'page' && t.url.includes('localhost:3001'));
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id=0; const pending=new Map(); const errs=[];
ws.on('message', m => {
  const d=JSON.parse(m);
  if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.text + ' | ' + (d.params.exceptionDetails.exception?.description||'').split('\n')[0]);
  if(pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id);}
});
await new Promise(r=>ws.on('open',r));
const send=(m,p={})=>new Promise(res=>{const i=++id;pending.set(i,res);ws.send(JSON.stringify({id:i,method:m,params:p}));});
const ev = async (e) => (await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result?.result?.value;
const goto = async (u) => { await send('Page.navigate',{url:u}); await sleep(2400); };

await send('Runtime.enable');
await send('Page.enable');

console.log('=== A. NAVIGASI TOMBOL MASUK (el.click, rantai event nyata) ===');
await goto('http://localhost:3001/');
console.log(await ev(`(() => {
  const a = [...document.querySelectorAll('a[href="/login"]')].find(x => x.getBoundingClientRect().width > 0);
  if (!a) return 'tombol Masuk terlihat: TIDAK ADA';
  a.click();
  return 'diklik: "' + a.textContent.trim() + '"';
})()`));
await sleep(2000);
console.log('URL  :', await ev('location.pathname'));
console.log('judul:', await ev('document.title'));

console.log('\n=== B. STRUKTUR FORM DI /login ===');
console.log(await ev(`(() => {
  const inputs = [...document.querySelectorAll('input')];
  const notice = document.getElementById('auth-notice');
  const submit = document.querySelector('button[type="submit"]');
  return JSON.stringify({
    h1: (document.querySelector('h1')||{}).textContent?.trim().slice(0,60),
    input: inputs.map(i => ({ nama: i.name || i.type, type: i.type, disabled: i.disabled })),
    adaToggle: !!document.querySelector('[data-toggle-pwd]'),
    adaNotice: !!notice,
    noticeTampil: notice ? !notice.hasAttribute('hidden') : null,
    noticeTeks: notice ? notice.textContent.trim().slice(0,120) : null,
    submitDisabled: submit ? submit.disabled : null,
    submitTeks: submit ? submit.textContent.trim().slice(0,40) : null,
    authJsTermuat: !!document.querySelector('script[src*="auth.js"]'),
    scriptInline: [...document.querySelectorAll('script:not([src])')].length,
  }, null, 2);
})()`));

console.log('\n=== C. TOGGLE PASSWORD (bukti auth.js lolos CSP) ===');
console.log(await ev(`(() => {
  const t = document.querySelector('[data-toggle-pwd]');
  const p = document.querySelector('input[name="password"]');
  if (!t || !p) return 'toggle/input tidak ada';
  const sebelum = p.type;
  t.click();
  const sesudah = document.querySelector('input[name="password"]').type;
  const kembali = (() => { t.click(); return document.querySelector('input[name="password"]').type; })();
  return 'tipe: ' + sebelum + ' -> ' + sesudah + ' -> ' + kembali + (sebelum !== sesudah ? '  [BERFUNGSI]' : '  [MATI]');
})()`));

console.log('\n=== D. SUBMIT: harus jujur, tanpa fake sukses ===');
console.log(await ev(`(() => {
  const f = document.querySelector('form');
  const b = document.querySelector('button[type="submit"]');
  if (!f) return 'form tidak ada';
  const urlSebelum = location.pathname;
  if (b) b.click();
  const n = document.getElementById('auth-notice');
  return JSON.stringify({
    urlSebelum,
    urlSesudah: location.pathname,
    noticeTampil: n ? !n.hasAttribute('hidden') : null,
    noticeTeks: n ? n.textContent.trim().slice(0,140) : null,
    kind: n ? n.getAttribute('data-kind') : null,
  }, null, 2);
})()`));

console.log('\n=== E. /register ===');
await goto('http://localhost:3001/register');
console.log(await ev(`(() => {
  const notice = document.getElementById('auth-notice');
  return JSON.stringify({
    url: location.pathname,
    h1: (document.querySelector('h1')||{}).textContent?.trim().slice(0,60),
    adaToggle: !!document.querySelector('[data-toggle-pwd]'),
    adaNotice: !!notice,
    scriptInline: [...document.querySelectorAll('script:not([src])')].length,
    authJs: !!document.querySelector('script[src*="auth.js"]'),
  }, null, 2);
})()`));

console.log('\n=== F. TAUTAN LAYANAN MATI ===');
await goto('http://localhost:3001/');
console.log(await ev(`(() => {
  const a = document.querySelector('a[data-link="ppob"]');
  if (!a) return 'tautan ppob tidak ada';
  const urlSebelum = location.pathname;
  a.click();
  return JSON.stringify({
    href: a.getAttribute('href'),
    ariaDisabled: a.getAttribute('aria-disabled'),
    title: a.getAttribute('title'),
    urlSebelum,
    urlSesudah: location.pathname,
    pindahHalaman: urlSebelum !== location.pathname,
  }, null, 2);
})()`));

console.log('\nexception:', errs.length ? errs.join('\n') : '(nol)');
ws.close();
