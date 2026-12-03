import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {home,aboutPage,contactPage,productPage} from '../src/corporate-pages.mjs';
const require=createRequire(import.meta.url);
const {portfolio}=require('../src/portfolio.js');
const out=path.resolve(import.meta.dirname,'../public');
for(const [file,html] of [['index.html',home()],['about.html',aboutPage()],['contact.html',contactPage()],...portfolio.map(p=>[`produk-${p.slug}.html`,productPage(p)])]){
 fs.writeFileSync(path.join(out,file),html,'utf8');
 console.log('Corporate page:',file);
}
