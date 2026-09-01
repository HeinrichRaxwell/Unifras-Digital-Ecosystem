import fs from 'node:fs';

const get = async (p) => {
  const r = await fetch(`http://localhost:3001${p}`);
  return { status: r.status, body: await r.text() };
};

const css = fs.readFileSync('public/css/app.css', 'utf8');

const home = await get('/');
const login = await get('/login');
const about = await get('/about');

const count = (s, re) => (s.match(re) || []).length;

console.log('--- HALAMAN ---');
console.log(`/         ${home.status}  section=${count(home.body, /<section/g)}  dot=${count(home.body, /class="dot"/g)}  label=${count(home.body, /dot-label/g)}  noise=${home.body.includes('bg-noise')}  grid=${home.body.includes('page-grid')}`);
console.log(`/login    ${login.status}  auth.js=${login.body.includes('/js/auth.js')}  notice=${login.body.includes('auth-notice')}  toggle=${login.body.includes('data-toggle-pwd')}  inlineScript=${/<script>/.test(login.body)}  noise=${login.body.includes('bg-noise')}`);
console.log(`/about  ${about.status}  section=${count(about.body, /<section/g)}  noise=${about.body.includes('bg-noise')}  grid=${about.body.includes('page-grid')}`);

console.log('\n--- CSS TERBIT ---');
for (const c of ['page-grid', 'bg-noise', 'dot-label', 'is-past', 'scroll-dots', 'section-soft', 'icon-tile', 'edge-glow', 'grid-pattern', 'dev-stripes', 'soft-shadow', 'input-dark', 'tilt', 'history-pop']) {
  console.log(`  .${c.padEnd(14)} ${css.includes('.' + c) ? 'ADA' : 'HILANG'}`);
}
console.log(`  --rail dipakai   ${css.includes('--rail') ? 'ADA' : 'HILANG'}`);

const cfg = await (await fetch('http://localhost:3001/api/config')).json();
console.log(`\nauthReady=${cfg.authReady} stage=${cfg.stage}`);
