/* Sinkronisasi katalog produk dari price list Digiflazz ke tabel products.
 * Dipanggil oleh POST /products/sync (admin) dan Cron Trigger. */
import { ambilPriceList } from './digiflazz.js';
import { REPRICE_SQL } from './pricing.js';
import { withSupplierConfig } from './supplier-settings.js';

/* Kunci brand: Digiflazz menulis "GO PAY", "SHOPEE PAY", "by.U"; katalog
 * provider menulis "GoPay", "ShopeePay". Bandingkan tanpa huruf besar, spasi,
 * titik, dan tanda hubung. BRAND_SQL harus menghasilkan kunci yang sama. */
export const kunciBrand = (s) => String(s || '').toLowerCase().replace(/[\s.\-]/g, '');
export const BRAND_SQL = "REPLACE(REPLACE(REPLACE(LOWER(brand), ' ', ''), '.', ''), '-', '')";

/* Margin UNIFRAS: pulsa/data flat Rp500, PLN/pasca Rp1.500, game 5%. */
export function hargaJual(kategori, biaya) {
  const k = String(kategori || '').toLowerCase();
  if (k.includes('pln') || k.includes('pasca')) return biaya + 1500;
  if (k.includes('game')) return Math.round(biaya * 1.05);
  return biaya + 500;
}

/* Produk dijual hanya bila buyer & seller aktif dan stok tidak habis. */
export function produkAktif(item) {
  if (!item?.buyer_product_status || !item?.seller_product_status) return false;
  if (item.unlimited_stock === false && Number(item.stock) <= 0) return false;
  return true;
}

export function susunBaris(daftar) {
  const baris = [];
  for (const item of daftar) {
    const kode = String(item?.buyer_sku_code || '').trim();
    const biaya = parseFloat(item?.price);
    if (!kode || !Number.isFinite(biaya) || biaya < 0) continue;
    const kategori = String(item.category || '').toLowerCase();
    baris.push({
      c: kode,
      n: String(item.product_name || kode),
      k: kategori,
      b: String(item.brand || ''),
      h: biaya,
      j: hargaJual(kategori, biaya),
      s: produkAktif(item) ? 'active' : 'inactive',
    });
  }
  return baris;
}

/* Satu statement per 500 produk (data dikirim sebagai satu parameter JSON)
 * agar tidak menembus batas jumlah query D1 per invocation. */
const UPSERT = `INSERT INTO products (product_code, product_name, category, brand, cost_price, selling_price, status, supplier_status)
  SELECT json_extract(value, '$.c'), json_extract(value, '$.n'), json_extract(value, '$.k'),
         json_extract(value, '$.b'), json_extract(value, '$.h'), json_extract(value, '$.j'),
         json_extract(value, '$.s'), json_extract(value, '$.s')
  FROM json_each(?1) WHERE true
  ON CONFLICT (product_code) DO UPDATE SET
    product_name = excluded.product_name,
    category = excluded.category,
    brand = excluded.brand,
    cost_price = excluded.cost_price,
    supplier_status = excluded.supplier_status,
    updated_at = datetime('now')`;

/* SKU yang sudah tidak muncul di price list (dihapus / seller dicabut) ikut dinonaktifkan. */
const NONAKTIFKAN_YANG_HILANG = `UPDATE products SET supplier_status = 'inactive', status = 'inactive', updated_at = datetime('now')
  WHERE supplier_status = 'active' AND product_code NOT IN (SELECT value FROM json_each(?1))`;

export async function sinkronProduk(env, db, validatedCatalog=null) {
  env=await withSupplierConfig(env);
  if (!env.DIGIFLAZZ_USERNAME || !env.DIGIFLAZZ_API_KEY) {
    throw new Error('Kredensial Digiflazz belum diset.');
  }
  const hasil = validatedCatalog?{data:validatedCatalog}:await ambilPriceList(env, 'prepaid');
  const daftar = hasil?.data;
  if (!Array.isArray(daftar)) {
    throw new Error(hasil?.data?.message || 'Respons price list Digiflazz tidak dikenal.');
  }
  const baris = susunBaris(daftar);
  /* Jangan pernah mengosongkan katalog karena respons kosong. */
  if (baris.length === 0) throw new Error('Price list Digiflazz kosong; katalog tidak diubah.');

  const stmts = [];
  for (let i = 0; i < baris.length; i += 500) {
    stmts.push(db.prepare(UPSERT).bind(JSON.stringify(baris.slice(i, i + 500))));
  }
  stmts.push(db.prepare(NONAKTIFKAN_YANG_HILANG).bind(JSON.stringify(baris.map((b) => b.c))));
  stmts.push(db.prepare(REPRICE_SQL));
  const res = await db.batch(stmts);

  return {
    total: baris.length,
    aktif: baris.filter((b) => b.s === 'active').length,
    nonaktif_karena_hilang: res[res.length - 2]?.meta?.changes ?? 0,
  };
}
