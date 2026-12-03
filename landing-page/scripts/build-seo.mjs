/** Public discovery files and per-page entity data. No ranking guarantees. */
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { createRequire } from 'node:module';
import { VERSION } from '../src/site-layout.mjs';
const require = createRequire(import.meta.url);
const { company: C, SITE } = require('../src/company.js');
const { portfolio } = require('../src/portfolio.js');
const details = require('../src/business-details.js');
const PUBLIC = path.join(import.meta.dirname, '..', 'public');
const STATE = path.join(import.meta.dirname, '..', 'src', 'seo-content-state.json');
const today = new Date().toISOString().slice(0, 10);
const id = fragment => `${SITE}/#${fragment}`;
const ref = fragment => ({ '@id': id(fragment) });
const xml = value => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const decode = value => value.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const PAGES = [
  {route:'/', file:'index', type:'WebPage'},
  {route:'/about', file:'about', type:'AboutPage'},
  {route:'/contact', file:'contact', type:'ContactPage'},
  ...portfolio.map(p=>({route:'/produk/'+p.slug, file:'produk-'+p.slug, type:'WebPage', product:p})),
  {route:'/kebijakan', file:'kebijakan', type:'CollectionPage'},
  ...['kebijakan-privasi','syarat-ketentuan','kebijakan-refund'].map(file=>({route:'/'+file,file,type:'WebPage'})),
];
const organization = {
  '@type':'Organization', '@id':id('organization'), name:C.brand, ...(C.legalName ? {legalName:C.legalName} : {}),
  alternateName:C.aliases, url:SITE+'/', description:C.definition,
  logo:{'@type':'ImageObject',url:SITE+C.logoPng,width:512,height:512},
  email:C.email.partnership,
  contactPoint:[['partnerships','partnership'],['customer support','support'],['media relations','press'],['privacy','privacy']]
    .map(([contactType,key])=>({'@type':'ContactPoint',contactType,email:C.email[key]})),
  brand:portfolio.map(p=>ref('brand-'+p.slug)),
  ...(C.sameAs?.length ? {sameAs:C.sameAs} : {}),
};
// No founding date, physical office, language coverage or permit inferred from
// an internal plan. Add those only after confirmation and visible publication.
const website = {'@type':'WebSite','@id':id('website'),url:SITE+'/',name:C.brand,
  alternateName:'Unifras',description:C.shortDescription,publisher:ref('organization'),inLanguage:'id-ID'};
const brands = portfolio.map(p=>({'@type':'Brand','@id':id('brand-'+p.slug),
  name:p.name,url:SITE+'/produk/'+p.slug,description:p.description+' Status: '+p.status+'.',
  ...(['pediatrika','unifable'].includes(p.slug)?{logo:SITE+'/assets/'+p.slug+'-logo.webp'}:{})}));
const faq = (route, rows) => ({'@type':'FAQPage','@id':SITE+route+'#faq',inLanguage:'id-ID',
  isPartOf:{'@id':SITE+route+'#webpage'}, mainEntity:rows.map(([q,a])=>({
    '@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))});
let previous = {};
try { previous = JSON.parse(await readFile(STATE,'utf8')); }
catch(error) { if(error.code!=='ENOENT') throw error; }
const next = {};
for(const page of PAGES) {
  const file = path.join(PUBLIC,page.file+'.html');
  let html = await readFile(file,'utf8');
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1]||'');
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1]||'');
  const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0];
  if(!title||!description||!main) throw new Error('Incomplete public page: '+page.route);
  const hash = createHash('sha256').update(JSON.stringify({title,description,main})).digest('hex');
  const lastmod = previous[page.route]?.hash===hash ? previous[page.route].lastmod : today;
  next[page.route] = {hash,lastmod};
  const entity = page.product ? ref('brand-'+page.product.slug) : ref('organization');
  const webpage = {'@type':page.type,'@id':SITE+page.route+'#webpage',url:SITE+page.route,
    name:title,description,inLanguage:'id-ID',isPartOf:ref('website'),publisher:ref('organization'),
    about:entity,dateModified:lastmod,
    ...((page.product||['/','/about','/contact'].includes(page.route)) ? {mainEntity:entity} : {})};
  const graph = [organization,website,...brands,webpage];
  if(page.route==='/') graph.push(faq('/',C.faq.map(f=>[f.q,f.a])));
  if(page.product) {
    graph.push(faq(page.route,details[page.product.slug].faq));
    graph.push({'@type':'BreadcrumbList','@id':SITE+page.route+'#breadcrumb',itemListElement:[
      ['UNIFRAS',SITE+'/'],['Portofolio',SITE+'/#portofolio'],[page.product.name,SITE+page.route]
    ].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))});
  }
  const block = '<script type="application/ld+json">\n'+JSON.stringify({'@context':'https://schema.org','@graph':graph},null,2).replace(/</g,'\\u003c')+'\n</script>';
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g,'');
  html = html.replace('</head>',block+'\n</head>');
  await writeFile(file,html,'utf8');
}
await writeFile(STATE,JSON.stringify(next,null,2)+'\n');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(p=>`  <url><loc>${xml(SITE+p.route)}</loc><lastmod>${next[p.route].lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
await writeFile(path.join(PUBLIC,'sitemap.xml'),sitemap);
await writeFile(path.join(PUBLIC,'robots.txt'),`# ${C.brand}: public company pages may be crawled.
# robots.txt is crawl guidance, not access control. Account pages use noindex.
User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${SITE}/sitemap.xml
`);
await writeFile(path.join(PUBLIC,'site.webmanifest'),JSON.stringify({
  name:C.displayName,short_name:C.brand,description:C.shortDescription,lang:'id',start_url:'/',scope:'/',
  display:'browser',background_color:'#ffffff',theme_color:'#ffffff',icons:[
    {src:'/assets/company-mark-192.png?v='+VERSION,sizes:'192x192',type:'image/png'},
    {src:'/assets/company-mark-512.png?v='+VERSION,sizes:'512x512',type:'image/png'},
    {src:'/assets/company-mark-512.png?v='+VERSION,sizes:'512x512',type:'image/png',purpose:'maskable'},
  ]},null,2)+'\n');
// Optional reference files for systems that choose to read them. Google does
// not use llms.txt to improve Search/AI visibility. The HTML remains canonical.
const llms = ['# '+C.brand,'','> '+C.definition,'','Situs resmi: '+SITE+'/',
  'Dokumen referensi pendamping. Informasi dan status publik mengacu pada halaman HTML terkait.',
  '', '## Perusahaan', '',
  '- [Tentang UNIFRAS]('+SITE+'/about): identitas, hubungan brand, dan fokus perusahaan.',
  '- [Kontak]('+SITE+'/contact): kemitraan, bantuan, media, dan privasi.',
  '', '## Portofolio', '', ...portfolio.map(p=>'- ['+p.name+']('+SITE+'/produk/'+p.slug+'): '+p.description+' Status: '+p.status+'.'),
  '', '## Ketentuan dan batas informasi', '',
  '- [Privasi]('+SITE+'/kebijakan-privasi)', '- [Syarat penggunaan]('+SITE+'/syarat-ketentuan)',
  '- [Pengembalian dana]('+SITE+'/kebijakan-refund)',
  '', 'Brand bukan otomatis badan usaha terpisah. Produk dalam pengembangan belum dinyatakan tersedia. Uji coba bukan peluncuran umum.',
  'Rencana badan usaha: '+C.plannedLegalName+'. Pendaftaran belum diselesaikan.',
  'Belum ada judul, platform, atau jadwal rilis game Unifable yang diumumkan.',
  'Tidak menyatakan kantor, izin, angka pelanggan, hasil investasi, atau fitur yang belum dikonfirmasi.',
  '', 'Tinjauan editorial: '+C.contentReviewed+'.', ''];
await writeFile(path.join(PUBLIC,'llms.txt'),llms.join('\n'));
const full = ['# '+C.brand+' ? Perusahaan dan portofolio','','> '+C.definition,'',
  'Sumber utama: '+SITE+'/. Tinjauan editorial: '+C.contentReviewed+'.','',
  'Rencana badan usaha: '+C.plannedLegalName+'. Pendaftaran belum diselesaikan.','Merek korporat: '+C.brand+'.','',
  ...portfolio.flatMap(p=>['## '+p.name,'',p.description,'','Bidang: '+p.category+'.','Status: '+p.status+'.',
    p.detail,'','Pengguna yang dituju: '+details[p.slug].audience,'',
    ...details[p.slug].focus.map(([t,b])=>'- '+t+': '+b),'',p.availability,
    '',...details[p.slug].faq.flatMap(([q,a])=>['### '+q,'',a,'']),
    'Informasi resmi: '+SITE+'/produk/'+p.slug,'']),
  '## Tentang UNIFRAS','',...C.faq.flatMap(f=>['### '+f.q,'',f.a,'']),
  '## Kanal perusahaan','',...Object.entries(C.email).map(([k,v])=>'- '+k+': '+v),'',
  '## Batas informasi','',
  'Profil brand bukan bukti fitur sudah diluncurkan. Tidak ada angka pelanggan, pendapatan, izin, kantor fisik, atau sertifikasi yang dapat disimpulkan dari dokumen ini.',
  'Dokumen ini tidak menggantikan kebijakan layanan atau mengubah hak pengguna. Baca kebijakan di '+SITE+'/kebijakan.',''];
await writeFile(path.join(PUBLIC,'llms-full.txt'),full.join('\n'));
console.log(`Built entity data on ${PAGES.length} public pages; sitemap lastmod follows content changes. Optional llms reference files synchronized.`);
