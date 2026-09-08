// Ringkas katalog produk aktif: kategori, brand, rentang harga. Read-only.
const r = await fetch('http://127.0.0.1:3000/api/products');
const j = await r.json();
console.log('total aktif:', j.count);
const peta = new Map();
for (const p of j.products) {
  const k = `${p.category} | ${p.brand}`;
  if (!peta.has(k)) peta.set(k, []);
  peta.get(k).push(Number(p.selling_price));
}
for (const [k, v] of [...peta.entries()].sort()) {
  console.log(String(v.length).padStart(3), k, `→ Rp${Math.min(...v).toLocaleString('id-ID')} - Rp${Math.max(...v).toLocaleString('id-ID')}`);
}
console.log('\n--- contoh 1 baris ---');
console.log(JSON.stringify(j.products[0], null, 1));
