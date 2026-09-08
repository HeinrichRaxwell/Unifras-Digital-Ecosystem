/* Globe untuk bagian World Intelligence Map.

   Ini porting komponen Globe (Originkit, three.js + d3-geo) dari React ke
   modul biasa. Yang dipertahankan dari aslinya: bola samudra, titik daratan
   hasil pencuplikan bitmap daratan, garis lintang/bujur, garis pantai,
   penanda, rotasi otomatis, geser dengan tetikus, berhenti saat kursor di
   atas bola, dan penyesuaian ukuran.

   Empat penyimpangan yang disengaja, semuanya punya alasan teknis:

   1. Tanpa React. Halaman ini HTML statis + Express, tidak ada React maupun
      bundler di runtime; berkas ini dipaket oleh esbuild menjadi
      public/js/globe.js.

   2. Tidak ada satu pun penulisan style dari JavaScript. Content-Security-
      Policy halaman ini style-src 'self', jadi el.style.* diblokir browser.
      Semua tampilan diatur lewat kelas di src/styles.css.

   3. Data garis pantai diambil dari /data/land.json milik sendiri, bukan
      raw.githubusercontent.com. connect-src 'self' melarang permintaan ke
      domain luar, dan berkas aslinya 2,7 MB — versi kita 948 KB (322 KB
      setelah gzip) dengan koordinat dibulatkan 3 desimal.

   4. Garis pantai digambar sebagai LineSegments, bukan TubeGeometry per
      cincin. Aslinya membuat satu tabung 8 sisi untuk setiap cincin: pada
      1.097 cincin / 57.674 titik itu ratusan ribu segi untuk bola selebar
      460 px. LineSegments memberi hasil yang sama pada ukuran ini.

   Warna memakai skala brand: navy #0A1128, aksen #96A0C6 (brand-300), amber
   #FFBF00. Aksen dipilih dari ujung TERANG skala karena globe berdiri di latar
   navy — brand-600 hanya 2.04:1 di sana dan garis pantainya akan hilang. */
import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  SphereGeometry,
  MeshBasicMaterial,
  Color,
  Mesh,
  Group,
  InstancedMesh,
  Matrix4,
  Raycaster,
  Vector2,
  Vector3,
  BufferGeometry,
  BufferAttribute,
  LineSegments,
  LineBasicMaterial,
} from 'three';
import { geoEquirectangular, geoPath } from 'd3-geo';

/* ---- pengaturan, setara props komponen aslinya ---- */
const ATUR = {
  kecepatan: 2, // 0-10, seperti prop speed
  kelembutan: 8, // 0-10, prop smoothing
  skala: 8, // 1-20, prop scale
  arah: 'kiri',
  lintangAwal: -6.2, // Jakarta menghadap kamera saat pertama muncul
  bujurAwal: 106.8,
  kerapatanTitik: 8, // 1-10, prop dots.density
  ukuranTitik: 5, // 1-10, prop dots.size
  kecepatanGeser: 5, // 1-10, prop dragSpeed
  warnaSamudra: '#0A1128',
  warnaTitik: '#C2C9DF',
  warnaGarisPantai: '#96A0C6',
  warnaKisi: 'rgba(150,160,198,0.18)',
  warnaPenanda: '#FFBF00',
  ukuranPenanda: 26, // 0-100, prop markerConfig.size
  tampilkanKisi: true,
  tampilkanGarisPantai: true,
  berhentiSaatDisentuh: true,
};

/* Penanda globe dibangkitkan oleh scripts/build-penanda.mjs dari katalog
   sumber nyata (public/data/sumber-map.json), lalu di-inline oleh esbuild.
   Isinya: 6 kota layanan + negara dengan >= 5 sumber. Sengaja BUKAN 590
   sumber dan bukan 86 negara — jumlah penanda ditahan supaya render ringan. */
import datapenanda from './penanda.json';

const PENANDA = datapenanda.penanda;
const JML_LAYANAN = PENANDA.filter((p) => p.jenis === 'layanan').length;
const JML_NEGARA = PENANDA.filter((p) => p.jenis === 'sumber').length;

/* ---- pembantu, disalin apa adanya dari komponen aslinya ---- */
function petakanLinier(nilai, dariMin, dariMax, keMin, keMax) {
  if (dariMax === dariMin) return keMin;
  return keMin + ((nilai - dariMin) / (dariMax - dariMin)) * (keMax - keMin);
}
const batas = (n, a, b) => Math.max(a, Math.min(b, n));
const kecepatanInternal = (ui) => (ui === 0 ? 0 : petakanLinier(batas(ui, 0, 10), 0, 10, 0, 0.9));
const jarakTitik = (ui) => petakanLinier(batas(ui, 1, 10), 1, 10, 24, 8);
const kaliSkala = (ui) => petakanLinier(batas(ui, 1, 20), 1, 20, 0.2, 2);
const kaliUkuranTitik = (ui) => petakanLinier(batas(ui, 1, 10), 1, 10, 0.1, 0.5);
const kaliPenanda = (ui) => petakanLinier(batas(ui, 0, 100), 0, 100, 0.1, 2.5);
const kelembutanNormal = (ui) => batas(ui / 10, 0, 1);
const sensitivitasGeser = (ui) => petakanLinier(batas(ui, 0, 10), 0, 10, 0.001, 0.02);

function keVektor(lat, lng) {
  const a = lat * (Math.PI / 180);
  const b = lng * (Math.PI / 180);
  return {
    x: Math.cos(a) * Math.sin(b),
    y: Math.sin(a),
    z: Math.cos(a) * Math.cos(b),
  };
}

/* ---- pelacak tahap, supaya kegagalan bisa dibaca dari luar ---- */
const status = { tahap: 'mulai', galat: null, titik: 0, cincin: 0, bingkai: 0 };
window.__globe = status;

const wadah = document.getElementById('globe-wrap');
const kanvas = document.getElementById('globe-canvas');
const catatan = document.getElementById('globe-note');

if (!wadah || !kanvas) {
  status.tahap = 'elemen-tidak-ada';
} else {
  jalankan();
}

function gagal(tahap, e) {
  status.tahap = tahap;
  status.galat = e ? String(e.message || e) : null;
  /* Blok globe disembunyikan lewat kelas, bukan style, dan keterangannya
     mengatakan apa adanya. Tidak ada gambar pengganti yang berpura-pura. */
  wadah.classList.add('is-gagal');
  if (catatan) catatan.textContent = 'Visualisasi peta tidak dapat ditampilkan di peramban ini.';
}

function jalankan() {
  const hemat = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const lebar = wadah.clientWidth || 460;
  const kaliSkalaNilai = kaliSkala(ATUR.skala);
  const radius = kaliSkalaNilai;
  const jarakKamera = 2.5 / kaliSkalaNilai;

  const panggung = new Scene();
  const kamera = new PerspectiveCamera(50, 1, 0.1, 1000);
  kamera.position.set(0, 0, jarakKamera);
  kamera.lookAt(0, 0, 0);

  let perender;
  try {
    perender = new WebGLRenderer({ antialias: true, alpha: true, canvas: kanvas });
  } catch (e) {
    gagal('gagal-webgl', e);
    return;
  }
  perender.setSize(lebar, lebar, false);
  perender.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  perender.outputColorSpace = 'srgb';

  /* ---- bola samudra ---- */
  const samudra = new Mesh(
    new SphereGeometry(radius, 64, 64),
    new MeshBasicMaterial({ color: new Color(ATUR.warnaSamudra) })
  );

  const bumi = new Group();
  panggung.add(bumi);
  bumi.add(samudra);

  /* ---- garis lintang & bujur ---- */
  if (ATUR.tampilkanKisi) {
    const titik = [];
    const langkah = 15;
    const bagi = 64;
    const tambahJalur = (buat) => {
      let sebelum = null;
      for (let i = 0; i <= bagi; i++) {
        const p = buat(i / bagi);
        const v = keVektor(p.lat, p.lng);
        const kini = [v.x * radius * 1.001, v.y * radius * 1.001, v.z * radius * 1.001];
        if (sebelum) titik.push(...sebelum, ...kini);
        sebelum = kini;
      }
    };
    for (let lat = -75; lat <= 75; lat += langkah) {
      tambahJalur((t) => ({ lat, lng: t * 360 - 180 }));
    }
    for (let lng = -180; lng < 180; lng += langkah) {
      tambahJalur((t) => ({ lat: t * 180 - 90, lng }));
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(titik), 3));
    bumi.add(
      new LineSegments(
        geo,
        new LineBasicMaterial({ color: new Color('#96A0C6'), transparent: true, opacity: 0.16 })
      )
    );
  }

  /* ---- rotasi & interaksi ---- */
  const bujurAwalRad = (ATUR.bujurAwal * Math.PI) / 180;
  const lintangAwalRad = (ATUR.lintangAwal * Math.PI) / 180;
  /* Bujur positif harus memutar bola ke arah kamera, karena itu tanda minus. */
  const putaran = { x: -bujurAwalRad, y: lintangAwalRad };
  const tujuan = { x: -bujurAwalRad, y: lintangAwalRad };
  const laju = { x: 0, y: 0 };
  bumi.rotation.y = putaran.x;
  bumi.rotation.x = putaran.y;

  const dasarLaju = hemat ? 0 : kecepatanInternal(ATUR.kecepatan);
  const lajuPutar = ATUR.arah === 'kiri' ? -dasarLaju : dasarLaju;
  const lembut = kelembutanNormal(ATUR.kelembutan);
  const lerp = lembut === 0 ? 1 : petakanLinier(lembut, 0, 1, 0.4, 0.03);
  const redam = petakanLinier(lembut, 0, 1, 0.7, 0.96);

  let menggeser = false;
  let disentuh = false;
  let terlihat = true;
  let raf = 0;
  let xTerakhir = 0;
  let yTerakhir = 0;

  const ambang = 0.0005;

  function langkah() {
    if (!menggeser && lajuPutar !== 0 && (!ATUR.berhentiSaatDisentuh || !disentuh)) {
      tujuan.x += lajuPutar * 0.01;
    }
    if (!menggeser && lembut > 0) {
      if (Math.abs(laju.x) > ambang || Math.abs(laju.y) > ambang) {
        tujuan.x += laju.x;
        tujuan.y = batas(tujuan.y + laju.y, -Math.PI / 2, Math.PI / 2);
        laju.x *= redam;
        laju.y *= redam;
      } else {
        laju.x = 0;
        laju.y = 0;
      }
    }
    const dx = tujuan.x - putaran.x;
    const dy = tujuan.y - putaran.y;
    putaran.x += dx * lerp;
    putaran.y = batas(putaran.y + dy * lerp, -Math.PI / 2, Math.PI / 2);
    bumi.rotation.y = putaran.x;
    bumi.rotation.x = putaran.y;
    perender.render(panggung, kamera);
    status.bingkai++;

    if (terlihat) raf = requestAnimationFrame(langkah);
    else raf = 0;
  }

  function mulai() {
    if (!raf) raf = requestAnimationFrame(langkah);
  }

  /* ---- geser ---- */
  kanvas.addEventListener('pointerdown', (e) => {
    menggeser = true;
    laju.x = 0;
    laju.y = 0;
    xTerakhir = e.clientX;
    yTerakhir = e.clientY;
    kanvas.classList.add('is-menggeser');
    mulai();
  });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!menggeser) return;
      const s = sensitivitasGeser(ATUR.kecepatanGeser);
      const dx = e.clientX - xTerakhir;
      const dy = e.clientY - yTerakhir;
      tujuan.x += dx * s;
      tujuan.y = batas(tujuan.y + dy * s, -Math.PI / 2, Math.PI / 2);
      laju.x = dx * s * 0.3;
      laju.y = dy * s * 0.3;
      xTerakhir = e.clientX;
      yTerakhir = e.clientY;
    },
    { passive: true }
  );
  window.addEventListener(
    'pointerup',
    () => {
      if (!menggeser) return;
      menggeser = false;
      kanvas.classList.remove('is-menggeser');
    },
    { passive: true }
  );

  /* ---- berhenti saat kursor di atas bola ---- */
  const penyorot = new Raycaster();
  const tetikus = new Vector2();
  kanvas.addEventListener('pointermove', (e) => {
    if (!ATUR.berhentiSaatDisentuh) return;
    const kotak = kanvas.getBoundingClientRect();
    tetikus.x = ((e.clientX - kotak.left) / kotak.width) * 2 - 1;
    tetikus.y = -((e.clientY - kotak.top) / kotak.height) * 2 + 1;
    penyorot.setFromCamera(tetikus, kamera);
    disentuh = penyorot.intersectObject(samudra).length > 0;
  });
  kanvas.addEventListener('pointerleave', () => {
    disentuh = false;
  });

  /* ---- ukuran mengikuti wadah ---- */
  new ResizeObserver(() => {
    const s = wadah.clientWidth;
    if (!s) return;
    kamera.aspect = 1;
    kamera.updateProjectionMatrix();
    perender.setSize(s, s, false);
    mulai();
  }).observe(wadah);

  /* ---- hemat GPU saat bagian ini keluar layar ---- */
  new IntersectionObserver(
    (entri) => {
      terlihat = entri.some((x) => x.isIntersecting);
      if (terlihat) mulai();
    },
    { threshold: 0.02 }
  ).observe(wadah);

  mulai();
  status.tahap = 'bola-jalan';

  muatDaratan();

  /* ---- daratan: titik + garis pantai ---- */
  async function muatDaratan() {
    let cincin;
    try {
      const jawab = await fetch('/data/land.json');
      if (!jawab.ok) throw new Error('land.json ' + jawab.status);
      cincin = (await jawab.json()).rings;
      if (!Array.isArray(cincin) || !cincin.length) throw new Error('land.json kosong');
    } catch (e) {
      /* Bola tetap berputar; hanya daratannya tidak ada. Dikatakan apa adanya. */
      status.tahap = 'daratan-gagal';
      status.galat = String(e.message || e);
      if (catatan) catatan.textContent = 'Data peta daratan belum tersambung.';
      return;
    }

    /* Bitmap daratan, dipakai untuk memutuskan sebuah titik ada di darat.
       Sama seperti aslinya: rasterkan poligon lalu baca pikselnya. */
    const lebarBit = 2048;
    const tinggiBit = 1024;
    const kanvasBit = document.createElement('canvas');
    kanvasBit.width = lebarBit;
    kanvasBit.height = tinggiBit;
    const ctx = kanvasBit.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      status.tahap = 'kanvas-2d-tidak-ada';
      return;
    }

    const proyeksi = geoEquirectangular().fitSize([lebarBit, tinggiBit], { type: 'Sphere' });
    const jalur = geoPath().projection(proyeksi).context(ctx);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, lebarBit, tinggiBit);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    for (const c of cincin) {
      jalur({ type: 'Polygon', coordinates: [c] });
    }
    ctx.fill();
    const piksel = ctx.getImageData(0, 0, lebarBit, tinggiBit).data;

    const diDarat = (lng, lat) => {
      const x = Math.round(((lng + 180) / 360) * lebarBit) % lebarBit;
      const y = batas(Math.round(((90 - lat) / 180) * tinggiBit), 0, tinggiBit - 1);
      return piksel[(y * lebarBit + x) * 4] > 128;
    };

    /* Titik daratan. Langkah bujur dibagi cos(lintang) supaya kerapatannya
       merata di permukaan, tidak menumpuk di kutub. */
    const koordinat = [];
    const langkahDasar = jarakTitik(ATUR.kerapatanTitik) * 0.08;
    for (let lat = -90; lat <= 90; lat += langkahDasar) {
      const cos = Math.cos((Math.abs(lat) * Math.PI) / 180);
      const langkahLng = cos > 0.01 ? langkahDasar / Math.max(0.3, cos) : 360;
      for (let lng = -180; lng < 180; lng += langkahLng) {
        if (diDarat(lng, lat)) koordinat.push([lng, lat]);
      }
    }

    if (koordinat.length) {
      const kumpulan = new InstancedMesh(
        new SphereGeometry(0.01 * kaliUkuranTitik(ATUR.ukuranTitik) * kaliSkalaNilai, 5, 5),
        new MeshBasicMaterial({ color: new Color(ATUR.warnaTitik) }),
        koordinat.length
      );
      const m = new Matrix4();
      for (let i = 0; i < koordinat.length; i++) {
        const v = keVektor(koordinat[i][1], koordinat[i][0]);
        m.makeScale(1, 1, 1);
        m.setPosition(v.x * radius * 1.004, v.y * radius * 1.004, v.z * radius * 1.004);
        kumpulan.setMatrixAt(i, m);
      }
      kumpulan.instanceMatrix.needsUpdate = true;
      bumi.add(kumpulan);
      status.titik = koordinat.length;
    }

    /* Garis pantai. */
    if (ATUR.tampilkanGarisPantai) {
      const segmen = [];
      for (const c of cincin) {
        let sebelum = null;
        for (const [lng, lat] of c) {
          const v = keVektor(lat, lng);
          const kini = [v.x * radius * 1.006, v.y * radius * 1.006, v.z * radius * 1.006];
          if (sebelum) segmen.push(...sebelum, ...kini);
          sebelum = kini;
        }
        /* Cincin ditutup kembali ke titik awal. */
        if (sebelum && c.length > 2) {
          const v = keVektor(c[0][1], c[0][0]);
          segmen.push(...sebelum, v.x * radius * 1.006, v.y * radius * 1.006, v.z * radius * 1.006);
        }
      }
      const geo = new BufferGeometry();
      geo.setAttribute('position', new BufferAttribute(new Float32Array(segmen), 3));
      bumi.add(
        new LineSegments(
          geo,
          new LineBasicMaterial({
            color: new Color(ATUR.warnaGarisPantai),
            transparent: true,
            opacity: 0.55,
          })
        )
      );
      status.cincin = cincin.length;
    }

    /* Penanda: kota layanan (amber) + negara sumber data (biru terang).
       Dua bahan dipakai bersama, geometri tunggal — jumlah draw call sama
       dengan jumlah penanda, ditahan di puluhan bukan ratusan. */
    const jariPenanda = 0.012 * kaliPenanda(ATUR.ukuranPenanda) * kaliSkalaNilai;
    const geoPenanda = new SphereGeometry(jariPenanda, 12, 12);
    const bahanLayanan = new MeshBasicMaterial({ color: new Color(ATUR.warnaPenanda) });
    const bahanSumber = new MeshBasicMaterial({ color: new Color(ATUR.warnaTitik) });
    for (const p of PENANDA) {
      const v = keVektor(p.lat, p.lng);
      const skalaTitik = p.jenis === 'sumber' ? 0.7 : 1;
      const titik = new Mesh(geoPenanda, p.jenis === 'sumber' ? bahanSumber : bahanLayanan);
      titik.scale.setScalar(skalaTitik);
      titik.position.set(v.x * radius * 1.012, v.y * radius * 1.012, v.z * radius * 1.012);
      bumi.add(titik);
    }

    kanvas.classList.add('is-ready');
    status.tahap = 'jalan';
    if (catatan) {
      catatan.textContent =
        `Layanan aktif di ${JML_LAYANAN} kota; sumber data terpantau di ${JML_NEGARA} negara.`;
    }
    mulai();
  }
}
