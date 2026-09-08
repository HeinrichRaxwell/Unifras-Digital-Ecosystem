/**
 * Uji integrasi lapisan pembayaran universal + top-up mutasi bank.
 * Menguji perilaku NYATA lewat HTTP dan Postgres — bukan mock.
 *
 * Jalankan: node scripts/_uji-pembayaran.mjs
 */

const PPOB = 'http://127.0.0.1:3000';
const AUTH = 'http://127.0.0.1:4000';
const RAHASIA = process.env.INTERNAL_SERVICE_SECRET || 'unifras_internal_secret_key_2026';

let lulus = 0;
let gagal = 0;

function cek(nama, kondisi, detail = '') {
  if (kondisi) {
    lulus++;
    console.log(`  ok    ${nama}`);
  } else {
    gagal++;
    console.log(`  GAGAL ${nama}${detail ? ' — ' + detail : ''}`);
  }
}

async function j(url, opsi = {}) {
  const r = await fetch(url, opsi);
  let b = null;
  try { b = await r.json(); } catch { b = null; }
  return { status: r.status, body: b, headers: r.headers };
}

console.log('\n=== A. Registri gateway ===');

const pm = await j(`${PPOB}/api/payment-methods`);
cek('GET /api/payment-methods balas 200', pm.status === 200, `status ${pm.status}`);
cek('mengembalikan array methods', Array.isArray(pm.body?.methods));

const kode = (pm.body?.methods || []).map((m) => m.kode);
console.log(`        gateway tersedia: [${kode.join(', ')}]`);
cek('gateway "wallet" tersedia', kode.includes('wallet'));
cek(
  'midtrans TIDAK tersedia (tidak di-INSERT ke registri)',
  !kode.includes('midtrans'),
  'midtrans muncul padahal tidak diaktifkan'
);

const walletEntri = (pm.body?.methods || []).find((m) => m.kode === 'wallet');
cek('wallet prioritas tertinggi (dipilih default)', kode[0] === 'wallet', `pertama: ${kode[0]}`);

console.log('\n=== B. Webhook: penolakan default ===');

const wbTanpaTtd = await j(`${PPOB}/api/webhook/payment/midtrans`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ order_id: 'TRX-PALSU-001', status_code: '200', gross_amount: '10000.00' }),
});
cek(
  'webhook midtrans tanpa signature ditolak 403',
  wbTanpaTtd.status === 403,
  `status ${wbTanpaTtd.status}`
);
cek(
  'alasan penolakan TIDAK dibocorkan ke pemanggil',
  !/signature|tanda tangan/i.test(JSON.stringify(wbTanpaTtd.body || {})),
  JSON.stringify(wbTanpaTtd.body)
);

const wbWallet = await j(`${PPOB}/api/webhook/payment/wallet`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ apa: 'saja' }),
});
cek('webhook ke gateway wallet ditolak 403', wbWallet.status === 403, `status ${wbWallet.status}`);

const wbManual = await j(`${PPOB}/api/webhook/payment/manual_bank`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ apa: 'saja' }),
});
cek('webhook ke manual_bank ditolak 403', wbManual.status === 403, `status ${wbManual.status}`);

const wbTakDikenal = await j(`${PPOB}/api/webhook/payment/gateway_hantu`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({}),
});
cek(
  'webhook gateway tak dikenal balas 404',
  wbTakDikenal.status === 404,
  `status ${wbTakDikenal.status}`
);

console.log('\n=== C. Rute internal terlindungi ===');

const intTanpaKunci = await j(`${PPOB}/api/internal/mutasi/cocokkan`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({}),
});
cek(
  'POST /api/internal/mutasi/cocokkan tanpa rahasia ditolak 401',
  intTanpaKunci.status === 401,
  `status ${intTanpaKunci.status}`
);

const intKunciSalah = await j(`${PPOB}/api/internal/mutasi/cocokkan`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-internal-secret': 'salahtotal' },
  body: JSON.stringify({}),
});
cek(
  'rahasia salah ditolak 401',
  intKunciSalah.status === 401,
  `status ${intKunciSalah.status}`
);

const intBenar = await j(`${PPOB}/api/internal/mutasi/cocokkan`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-internal-secret': RAHASIA },
  body: JSON.stringify({}),
});
cek('rahasia benar diterima 200', intBenar.status === 200, `status ${intBenar.status} ${JSON.stringify(intBenar.body)}`);

console.log('\n=== D. Top-up mutasi bank: kode unik ===');

/* Buat user uji lewat auth-api supaya punya user_id sah + wallet. */
const stempel = Date.now();
const email = `uji.topup.${stempel}@unifras.test`;
const sandi = 'UjiTopup#2026';

const reg = await j(`${AUTH}/api/auth/register`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    name: 'Uji Topup',
    email,
    phone_number: `0812${String(stempel).slice(-8)}`,
    password: sandi,
  }),
});
cek('register user uji berhasil', reg.status === 201 || reg.status === 200, `status ${reg.status} ${JSON.stringify(reg.body)}`);

const login = await j(`${AUTH}/api/auth/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email, password: sandi }),
});
const setCookie = login.headers.get('set-cookie') || '';
const cookie = setCookie.split(';')[0];
cek('login user uji dapat cookie auth_token', /auth_token=/.test(setCookie), setCookie.slice(0, 60));

const tp1 = await j(`${PPOB}/api/topup/request`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', cookie },
  body: JSON.stringify({ amount: 1000000 }),
});

if (tp1.status === 503) {
  console.log(`        LEWAT: BANK_TOPUP_* belum diisi di .env (${tp1.body?.message})`);
  console.log('        Uji kode unik dilewati — isi BANK_TOPUP_KODE/NOMOR/NAMA lalu jalankan ulang.');
} else {
  cek('POST /api/topup/request balas 201', tp1.status === 201, `status ${tp1.status} ${JSON.stringify(tp1.body)}`);

  const t = tp1.body?.topup;
  cek('ada unique_code 1..999', t && t.unique_code >= 1 && t.unique_code <= 999, String(t?.unique_code));
  cek(
    'amount_expected = amount_requested + unique_code',
    t && Number(t.amount_expected) === Number(t.amount_requested) + Number(t.unique_code),
    `${t?.amount_requested} + ${t?.unique_code} != ${t?.amount_expected}`
  );
  cek('amount_requested tetap 1000000', Number(t?.amount_requested) === 1000000, String(t?.amount_requested));
  console.log(`        contoh founder terpenuhi: minta ${t?.amount_requested} -> transfer ${t?.amount_expected}`);

  /* Permintaan kedua dengan nominal sama harus dapat kode unik BERBEDA,
     karena nominal WAITING wajib unik. */
  const tp2 = await j(`${PPOB}/api/topup/request`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify({ amount: 1000000 }),
  });
  cek('permintaan kedua nominal sama tetap berhasil', tp2.status === 201, `status ${tp2.status}`);
  cek(
    'kode unik permintaan kedua BEDA (nominal WAITING tak boleh tabrakan)',
    tp2.body?.topup?.unique_code !== t?.unique_code,
    `${t?.unique_code} vs ${tp2.body?.topup?.unique_code}`
  );

  /* Pencocokan: kirim mutasi dengan nominal persis, lalu cocokkan. */
  const mutRef = `MUT-${stempel}`;
  const unggah = await j(`${PPOB}/api/internal/mutasi`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-internal-secret': RAHASIA },
    body: JSON.stringify({
      mutations: [
        {
          bank_code: 'BCA',
          account_no: '1234567890',
          mutation_ref: mutRef,
          amount: Number(t.amount_expected),
          direction: 'CREDIT',
          description: 'TRANSFER DARI SELLER UJI',
          value_date: new Date().toISOString().slice(0, 10),
        },
      ],
    }),
  });
  cek('unggah mutasi balas 200', unggah.status === 200, JSON.stringify(unggah.body));
  cek('1 mutasi baru tercatat', unggah.body?.ringkasan?.baru === 1, JSON.stringify(unggah.body?.ringkasan));

  /* Unggah ulang mutasi identik: harus idempoten, bukan dobel. */
  const unggahUlang = await j(`${PPOB}/api/internal/mutasi`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-internal-secret': RAHASIA },
    body: JSON.stringify({
      mutations: [
        {
          bank_code: 'BCA',
          account_no: '1234567890',
          mutation_ref: mutRef,
          amount: Number(t.amount_expected),
          direction: 'CREDIT',
          value_date: new Date().toISOString().slice(0, 10),
        },
      ],
    }),
  });
  cek(
    'unggah mutasi identik idempoten (sudah_ada=1)',
    unggahUlang.body?.ringkasan?.sudah_ada === 1,
    JSON.stringify(unggahUlang.body?.ringkasan)
  );

  const cocok = await j(`${PPOB}/api/internal/mutasi/cocokkan`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-internal-secret': RAHASIA },
    body: JSON.stringify({}),
  });
  cek('pencocokan balas 200', cocok.status === 200, JSON.stringify(cocok.body));
  cek('minimal 1 mutasi cocok', (cocok.body?.cocok || 0) >= 1, JSON.stringify(cocok.body));
  cek('minimal 1 saldo dikreditkan', (cocok.body?.dikreditkan || 0) >= 1, JSON.stringify(cocok.body));

  /* Saldo user harus naik SEBESAR amount_requested (1.000.000),
     bukan amount_expected (1.000.215). Kode unik bukan uang seller. */
  const profil = await j(`${AUTH}/api/auth/profile`, { headers: { cookie } });
  const saldo = Number(profil.body?.user?.wallet_balance ?? profil.body?.wallet_balance ?? NaN);
  cek(
    'saldo naik 1.000.000 (kode unik tidak dihitung sebagai saldo)',
    saldo === 1000000,
    `saldo terbaca: ${saldo}`
  );

  /* Jalankan pencocokan lagi: tidak boleh menggandakan saldo. */
  const cocok2 = await j(`${PPOB}/api/internal/mutasi/cocokkan`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-internal-secret': RAHASIA },
    body: JSON.stringify({}),
  });
  const profil2 = await j(`${AUTH}/api/auth/profile`, { headers: { cookie } });
  const saldo2 = Number(profil2.body?.user?.wallet_balance ?? profil2.body?.wallet_balance ?? NaN);
  cek(
    'pencocokan diulang TIDAK menggandakan saldo',
    saldo2 === saldo,
    `${saldo} -> ${saldo2}`
  );

  console.log('\n=== E. Bayar produk pakai saldo (tanpa PG) ===');

  const produk = await j(`${PPOB}/api/products`);
  const daftarProduk = produk.body?.products || produk.body?.data || [];
  const murah = daftarProduk
    .filter((p) => Number(p.selling_price) > 0 && Number(p.selling_price) <= 100000)
    .sort((a, b) => Number(a.selling_price) - Number(b.selling_price))[0];

  if (!murah) {
    console.log('        LEWAT: tidak ada produk <= 100.000 untuk diuji');
  } else {
    const co = await j(`${PPOB}/api/checkout`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({
        product_code: murah.product_code,
        target_number: '081234567890',
        payment_gateway: 'wallet',
      }),
    });
    cek('checkout pakai wallet balas 201', co.status === 201, `status ${co.status} ${JSON.stringify(co.body)}`);
    cek('payment_status langsung PAID', co.body?.data?.payment_status === 'PAID', JSON.stringify(co.body?.data));
    cek('payment_gateway tercatat "wallet"', co.body?.data?.payment_gateway === 'wallet');
    cek('tidak ada snap_token / payment_url', !co.body?.data?.payment_url && !co.body?.data?.token);

    const profil3 = await j(`${AUTH}/api/auth/profile`, { headers: { cookie } });
    const saldo3 = Number(profil3.body?.user?.wallet_balance ?? profil3.body?.wallet_balance ?? NaN);
    cek(
      `saldo terdebit sebesar harga produk (${murah.selling_price})`,
      Math.abs(saldo2 - saldo3 - Number(murah.selling_price)) < 0.01,
      `${saldo2} -> ${saldo3}`
    );

    /* Checkout dengan gateway yang tidak aktif harus ditolak, bukan diam-diam
       jatuh ke gateway lain. */
    const coSalah = await j(`${PPOB}/api/checkout`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({
        product_code: murah.product_code,
        target_number: '081234567890',
        payment_gateway: 'gateway_hantu',
      }),
    });
    cek(
      'checkout dengan gateway tak aktif ditolak 4xx',
      coSalah.status >= 400 && coSalah.status < 500,
      `status ${coSalah.status}`
    );

    /* manual_bank tidak boleh dipakai untuk beli produk. */
    const coManual = await j(`${PPOB}/api/checkout`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({
        product_code: murah.product_code,
        target_number: '081234567890',
        payment_gateway: 'manual_bank',
      }),
    });
    cek(
      'manual_bank ditolak untuk pembelian produk',
      coManual.status >= 400,
      `status ${coManual.status} ${JSON.stringify(coManual.body)}`
    );
  }
}

console.log(`\n=== HASIL: ${lulus} lulus, ${gagal} gagal ===`);
console.log(`(user uji: ${email} — hapus manual kalau perlu)`);
process.exit(gagal === 0 ? 0 : 1);
