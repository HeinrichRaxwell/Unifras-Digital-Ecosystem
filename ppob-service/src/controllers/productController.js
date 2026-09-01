const db = require('../config/database');
const DigiflazzService = require('../services/DigiflazzService');

/**
 * 1. Ambil Seluruh Daftar Produk Aktif (Cache/Local DB)
 * GET /api/products
 */
exports.getAllProducts = async (req, res) => {
  const { category, brand } = req.query;

  try {
    let query = "SELECT * FROM products WHERE status = 'active'";
    const params = [];

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    if (brand) {
      query += ' AND brand = ?';
      params.push(brand);
    }

    query += ' ORDER BY selling_price ASC';

    const [products] = await db.query(query, params);
    return res.json({ success: true, count: products.length, products: products });

  } catch (error) {
    return res.status(500).json({ success: false, message: 'Gagal mengambil produk', error: error.message });
  }
};

/**
 * 2. Sinkronisasi Katalogue Produk dari Digiflazz + Penerapan Margin Emas UNIFRAS
 * POST /api/products/sync
 */
exports.syncProducts = async (req, res) => {
  try {
    const digiflazzProducts = await DigiflazzService.getPriceList();

    if (!Array.isArray(digiflazzProducts)) {
      if (digiflazzProducts && digiflazzProducts.message) {
        return res.status(429).json({
          success: false,
          message: digiflazzProducts.message,
          rc: digiflazzProducts.rc
        });
      }
      return res.status(400).json({ success: false, message: 'Format data dari Digiflazz tidak sesuai' });
    }

    let insertedCount = 0;

    for (const item of digiflazzProducts) {
      const productCode = item.buyer_sku_code;
      const productName = item.product_name;
      const category = (item.category || '').toLowerCase();
      const brand = item.brand || '';
      const costPrice = parseFloat(item.price);

      // FORMULA MARGIN EMAS UNIFRAS:
      // Pulsa/Data: Flat Margin +Rp 500 (QRIS Fee 0.7%)
      // PLN/Tagihan: Admin Rp 1.500
      let margin = 500;
      if (category.includes('pln') || category.includes('pasca')) {
        margin = 1500;
      } else if (category.includes('game')) {
        margin = Math.round(costPrice * 0.05); // 5%
      }

      const sellingPrice = costPrice + margin;
      const status = item.buyer_product_status && item.seller_product_status ? 'active' : 'inactive';

      await db.query(
        `INSERT INTO products (product_code, product_name, category, brand, cost_price, selling_price, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (product_code) DO UPDATE SET
         product_name  = EXCLUDED.product_name,
         cost_price    = EXCLUDED.cost_price,
         selling_price = EXCLUDED.selling_price,
         status        = EXCLUDED.status`,
        [productCode, productName, category, brand, costPrice, sellingPrice, status]
      );

      insertedCount++;
    }

    return res.json({
      success: true,
      message: `Berhasil mensinkronisasi ${insertedCount} produk dari Digiflazz dengan Margin Emas UNIFRAS`
    });

  } catch (error) {
    console.error('Sync Products Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal sinkronisasi produk', error: error.message });
  }
};
