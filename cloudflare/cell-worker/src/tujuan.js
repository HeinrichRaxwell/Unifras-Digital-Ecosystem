/* Normalisasi nomor tujuan (customer_no Digiflazz) per jenis input provider.
 * Frontend mengirim "utama|ekstra" untuk game ber-zone (mis. Mobile Legends).
 * Dulu backend hanya menerima 6-20 digit, sehingga semua checkout game
 * (ID|Zone, Riot ID, username, email) ditolak "Nomor tujuan tidak valid". */
import PROVIDERS from './providers.js';
import { kunciBrand } from './katalog.js';

const POLA_BEBAS = /^[A-Za-z0-9@._#+\- ]{3,64}$/;

function cariProvider(brand) {
  const b = kunciBrand(brand);
  return PROVIDERS.find((p) => kunciBrand(p.brand) === b) || null;
}

/* Prefix hanya berlaku untuk produk operator seluler (kategori pulsa). */
function prefixOperator(provider) {
  if (!provider || provider.category !== 'pulsa') return [];
  /* Gunakan blok by.U yang benar-benar terdaftar. Memakai seluruh 0851
   * membuat nomor Telkomsel lain salah lolos sebagai nomor by.U. */
  if (kunciBrand(provider.brand) === 'byu') return provider.prefixes || [];
  return provider.prefixes || [];
}

function nomorByu(teks) {
  const byu = PROVIDERS.find((p) => kunciBrand(p.brand) === 'byu');
  return (byu?.prefixes || []).some((prefix) => teks.startsWith(prefix));
}

function normalisasiHp(teks) {
  let d = String(teks || '').replace(/\D/g, '');
  if (d.startsWith('62')) d = '0' + d.slice(2);
  else if (d.startsWith('8')) d = '0' + d;
  return /^08\d{7,12}$/.test(d) ? d : null;
}

/* Return { ok: true, nilai } atau { ok: false, pesan }. */
export function normalisasiTujuan(produk, mentah) {
  const raw = String(mentah || '').trim();
  const [utama = '', ekstra = ''] = raw.split('|').map((s) => s.trim());
  const provider = cariProvider(produk?.brand);
  const tipe = provider?.inputType || 'bebas';
  const gagal = (pesan) => ({ ok: false, pesan });

  switch (tipe) {
    case 'phone': {
      const hp = normalisasiHp(utama);
      if (!hp) return gagal('Nomor HP tidak valid. Contoh: 081234567890.');
      /* Pulsa/data hanya bisa masuk ke nomor operator yang sama; salah operator
       * = order gagal di Digiflazz setelah pelanggan membayar. */
      const prefix = prefixOperator(provider);
      if (prefix.length && !prefix.some((p) => hp.startsWith(p))) {
        return gagal(`Nomor ${hp} bukan nomor ${provider.name}. Periksa nomor atau pilih operator yang sesuai.`);
      }
      /* Blok khusus by.U berada di dalam rentang 0851 milik Telkomsel.
       * Tolak blok itu untuk SKU Telkomsel agar pulsa tidak terkirim ke SKU
       * yang salah; nomor by.U hanya diterima oleh provider by.U. */
      if (kunciBrand(provider?.brand) === 'telkomsel' && nomorByu(hp)) {
        return gagal(`Nomor ${hp} terdaftar sebagai by.U. Pilih provider by.U.`);
      }
      return { ok: true, nilai: hp };
    }
    case 'meter': {
      const d = utama.replace(/\D/g, '');
      return /^\d{6,20}$/.test(d) ? { ok: true, nilai: d } : gagal('Nomor meter / ID pelanggan tidak valid.');
    }
    case 'game_id_zone': {
      const id = utama.replace(/\D/g, '');
      const zone = ekstra.replace(/\D/g, '');
      if (!/^\d{4,20}$/.test(id)) return gagal('User ID game tidak valid.');
      if (!/^\d{1,8}$/.test(zone)) return gagal('Zone ID wajib diisi (angka di dalam kurung pada profil game).');
      /* Format Digiflazz untuk game ber-zone: User ID dan Zone ID digabung tanpa pemisah. */
      return { ok: true, nilai: id + zone };
    }
    case 'game_id':
    case 'genshin_uid': {
      /* Genshin: server sudah tersirat dari digit pertama UID, jadi cukup UID. */
      const d = utama.replace(/\D/g, '');
      return /^\d{4,20}$/.test(d) ? { ok: true, nilai: d } : gagal('ID akun game tidak valid.');
    }
    default:
      return POLA_BEBAS.test(utama) ? { ok: true, nilai: utama } : gagal('Nomor / ID tujuan tidak valid.');
  }
}
