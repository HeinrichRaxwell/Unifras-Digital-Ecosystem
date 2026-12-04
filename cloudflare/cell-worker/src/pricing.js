export function legacyPrice(category,cost) {
  const c=String(category||'').toLowerCase();
  return c.includes('pln')||c.includes('pasca')?cost+1500:c.includes('game')?Math.round(cost*1.05):cost+500;
}
export function calculatePrice(product,rules=[]) {
  const cost=Number(product.cost_price);
  if(!Number.isFinite(cost)||cost<0)throw Error('HPP tidak valid.');
  let mode=product.pricing_mode||'inherit',value=Number(product.margin_value||0),rounding=1;
  if(mode==='inherit') {
    const rule=rules.find(r=>r.scope===String(product.category).toLowerCase())||rules.find(r=>r.scope==='*')||{mode:'legacy'};
    mode=rule.mode;value=Number(rule.value||0);rounding=Number(rule.rounding||1);
  }
  let price;
  if(mode==='fixed')price=Number(product.fixed_price);
  else if(mode==='flat')price=cost+value;
  else if(mode==='percent')price=cost*(1+value/100);
  else if(mode==='tiered'){price=cost+(cost<=25000?1000:cost<=100000?1500:cost<=300000?2500:3500);rounding=100;}
  else if(mode==='legacy')price=legacyPrice(product.category,cost);
  else throw Error('Aturan harga tidak dikenal.');
  price=Math.ceil((price-1e-8)/rounding)*rounding;
  return Math.max(0,Math.round(price*100)/100);
}
export function validatePricing(mode,value,fixed,rounding=1,{rule=false}={}) {
  if(!(rule?['legacy','tiered','flat','percent']:['inherit','fixed','flat','percent']).includes(mode))throw Error('Mode harga tidak valid.');
  if(!Number.isFinite(Number(value))||Number(value)<0||Number(value)>10000000)throw Error('Margin tidak valid.');
  if(mode==='percent'&&Number(value)>1000)throw Error('Persentase margin maksimal 1000%.');
  if(mode==='fixed'&&(!Number.isFinite(Number(fixed))||Number(fixed)<=0||Number(fixed)>100000000))throw Error('Harga tetap tidak valid.');
  if(![1,100,500,1000].includes(Number(rounding)))throw Error('Pembulatan tidak valid.');
}
export function effectiveStatus(product,price) {
  return product.supplier_status==='active'&&Number(product.local_enabled)===1&&price>=Number(product.cost_price)?'active':'inactive';
}

// SQL equivalent, evaluated within the same D1 batch as sync/rule changes.
// Reading overrides here avoids a sync racing an admin edit read in JavaScript.
const ruleCol = field => `(SELECT r.${field} FROM pricing_rules r WHERE r.scope=LOWER(products.category) OR r.scope='*' ORDER BY (r.scope='*') ASC LIMIT 1)`;
const mode = `CASE WHEN pricing_mode='inherit' THEN COALESCE(${ruleCol('mode')},'legacy') ELSE pricing_mode END`;
const value = `CASE WHEN pricing_mode='inherit' THEN COALESCE(${ruleCol('value')},0) ELSE margin_value END`;
const legacy = `CASE WHEN LOWER(category) LIKE '%pln%' OR LOWER(category) LIKE '%pasca%' THEN cost_price+1500 WHEN LOWER(category) LIKE '%game%' THEN ROUND(cost_price*1.05) ELSE cost_price+500 END`;
const amount = `CASE ${mode} WHEN 'fixed' THEN fixed_price WHEN 'flat' THEN cost_price+${value} WHEN 'percent' THEN cost_price*(1+${value}/100.0) WHEN 'tiered' THEN cost_price+CASE WHEN cost_price<=25000 THEN 1000 WHEN cost_price<=100000 THEN 1500 WHEN cost_price<=300000 THEN 2500 ELSE 3500 END ELSE ${legacy} END`;
const rounding = `CASE WHEN ${mode}='tiered' THEN 100 WHEN pricing_mode='inherit' THEN COALESCE(${ruleCol('rounding')},1) ELSE 1 END`;
export const PRICE_SQL = `ROUND(CEIL((${amount}-0.00000001)/(${rounding}))*(${rounding}),2)`;
export const REPRICE_SQL = `UPDATE products SET selling_price=${PRICE_SQL},status=CASE WHEN supplier_status='active' AND local_enabled=1 AND (${PRICE_SQL})>=cost_price THEN 'active' ELSE 'inactive' END,version=version+1,updated_at=datetime('now')`;
