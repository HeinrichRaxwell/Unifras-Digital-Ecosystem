import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: 'postgresql://unifras_owner:unifras_secret_2026@127.0.0.1:5432/unifras'
});

const items = [
  // Mobile Legends (MLBB)
  { code: 'mlbb_5', name: 'Mobile Legends 5 Diamonds', category: 'Game', brand: 'Mobile Legends', cost: 1400, sell: 1500 },
  { code: 'mlbb_12', name: 'Mobile Legends 12 Diamonds', category: 'Game', brand: 'Mobile Legends', cost: 3300, sell: 3600 },
  { code: 'mlbb_50', name: 'Mobile Legends 50 Diamonds', category: 'Game', brand: 'Mobile Legends', cost: 13500, sell: 14200 },
  { code: 'mlbb_86', name: 'Mobile Legends 86 Diamonds', category: 'Game', brand: 'Mobile Legends', cost: 20000, sell: 21500 },
  { code: 'mlbb_172', name: 'Mobile Legends 172 Diamonds', category: 'Game', brand: 'Mobile Legends', cost: 40000, sell: 42500 },
  { code: 'mlbb_257', name: 'Mobile Legends 257 Diamonds', category: 'Game', brand: 'Mobile Legends', cost: 60000, sell: 63500 },
  { code: 'mlbb_pass', name: 'Mobile Legends Weekly Diamond Pass', category: 'Game', brand: 'Mobile Legends', cost: 27500, sell: 29000 },

  // Free Fire (FF)
  { code: 'ff_5', name: 'Free Fire 5 Diamonds', category: 'Game', brand: 'Free Fire', cost: 900, sell: 1000 },
  { code: 'ff_12', name: 'Free Fire 12 Diamonds', category: 'Game', brand: 'Free Fire', cost: 1900, sell: 2100 },
  { code: 'ff_50', name: 'Free Fire 50 Diamonds', category: 'Game', brand: 'Free Fire', cost: 6700, sell: 7200 },
  { code: 'ff_70', name: 'Free Fire 70 Diamonds', category: 'Game', brand: 'Free Fire', cost: 9200, sell: 9800 },
  { code: 'ff_140', name: 'Free Fire 140 Diamonds', category: 'Game', brand: 'Free Fire', cost: 18400, sell: 19500 },
  { code: 'ff_355', name: 'Free Fire 355 Diamonds', category: 'Game', brand: 'Free Fire', cost: 46000, sell: 48500 },
  { code: 'ff_member', name: 'Free Fire Membership Mingguan', category: 'Game', brand: 'Free Fire', cost: 28000, sell: 29500 },

  // PUBG Mobile
  { code: 'pubg_60', name: 'PUBG Mobile 60 UC', category: 'Game', brand: 'PUBG Mobile', cost: 14000, sell: 15000 },
  { code: 'pubg_325', name: 'PUBG Mobile 325 UC', category: 'Game', brand: 'PUBG Mobile', cost: 68000, sell: 72000 },
  { code: 'pubg_660', name: 'PUBG Mobile 660 UC', category: 'Game', brand: 'PUBG Mobile', cost: 135000, sell: 142000 },

  // Genshin Impact
  { code: 'gi_60', name: 'Genshin Impact 60 Genesis Crystals', category: 'Game', brand: 'Genshin Impact', cost: 14500, sell: 15500 },
  { code: 'gi_300', name: 'Genshin Impact 300+30 Genesis Crystals', category: 'Game', brand: 'Genshin Impact', cost: 71000, sell: 75000 },
  { code: 'gi_blessing', name: 'Genshin Impact Blessing of the Welkin Moon', category: 'Game', brand: 'Genshin Impact', cost: 71000, sell: 75000 },

  // Valorant
  { code: 'val_125', name: 'Valorant 125 Points', category: 'Game', brand: 'Valorant', cost: 14000, sell: 15000 },
  { code: 'val_420', name: 'Valorant 420 Points', category: 'Game', brand: 'Valorant', cost: 46000, sell: 49000 },
  { code: 'val_700', name: 'Valorant 700 Points', category: 'Game', brand: 'Valorant', cost: 74000, sell: 78000 },

  // Roblox
  { code: 'roblox_80', name: 'Roblox 80 Robux', category: 'Game', brand: 'Roblox', cost: 14000, sell: 15000 },
  { code: 'roblox_400', name: 'Roblox 400 Robux', category: 'Game', brand: 'Roblox', cost: 68000, sell: 72000 },

  // E-Money: DANA
  { code: 'dana_10', name: 'DANA Saldo 10.000', category: 'E-Money', brand: 'DANA', cost: 10200, sell: 10700 },
  { code: 'dana_20', name: 'DANA Saldo 20.000', category: 'E-Money', brand: 'DANA', cost: 20200, sell: 20700 },
  { code: 'dana_50', name: 'DANA Saldo 50.000', category: 'E-Money', brand: 'DANA', cost: 50200, sell: 50700 },
  { code: 'dana_100', name: 'DANA Saldo 100.000', category: 'E-Money', brand: 'DANA', cost: 100200, sell: 100700 },

  // E-Money: GoPay
  { code: 'gopay_10', name: 'GoPay Saldo 10.000', category: 'E-Money', brand: 'GoPay', cost: 10200, sell: 10700 },
  { code: 'gopay_20', name: 'GoPay Saldo 20.000', category: 'E-Money', brand: 'GoPay', cost: 20200, sell: 20700 },
  { code: 'gopay_50', name: 'GoPay Saldo 50.000', category: 'E-Money', brand: 'GoPay', cost: 50200, sell: 50700 },
  { code: 'gopay_100', name: 'GoPay Saldo 100.000', category: 'E-Money', brand: 'GoPay', cost: 100200, sell: 100700 },

  // E-Money: OVO
  { code: 'ovo_10', name: 'OVO Saldo 10.000', category: 'E-Money', brand: 'OVO', cost: 10300, sell: 10800 },
  { code: 'ovo_20', name: 'OVO Saldo 20.000', category: 'E-Money', brand: 'OVO', cost: 20300, sell: 20800 },
  { code: 'ovo_50', name: 'OVO Saldo 50.000', category: 'E-Money', brand: 'OVO', cost: 50300, sell: 50800 },

  // E-Money: ShopeePay
  { code: 'shopee_10', name: 'ShopeePay Saldo 10.000', category: 'E-Money', brand: 'ShopeePay', cost: 10300, sell: 10800 },
  { code: 'shopee_20', name: 'ShopeePay Saldo 20.000', category: 'E-Money', brand: 'ShopeePay', cost: 20300, sell: 20800 },
  { code: 'shopee_50', name: 'ShopeePay Saldo 50.000', category: 'E-Money', brand: 'ShopeePay', cost: 50300, sell: 50800 },
];

async function run() {
  let count = 0;
  for (const p of items) {
    await pool.query(
      `INSERT INTO ppob.products (product_code, product_name, category, brand, cost_price, selling_price, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'active')
       ON CONFLICT (product_code) DO UPDATE SET
       product_name = EXCLUDED.product_name,
       category = EXCLUDED.category,
       brand = EXCLUDED.brand,
       cost_price = EXCLUDED.cost_price,
       selling_price = EXCLUDED.selling_price,
       status = 'active'`,
      [p.code, p.name, p.category, p.brand, p.cost, p.sell]
    );
    count++;
  }
  console.log(`Berhasil insert/update ${count} produk Game & E-Money.`);
  const total = await pool.query("SELECT COUNT(*) FROM ppob.products WHERE status = 'active'");
  console.log(`Total produk aktif di database sekarang: ${total.rows[0].count}`);
  await pool.end();
}

run().catch(e => { console.error(e); process.exit(1); });
