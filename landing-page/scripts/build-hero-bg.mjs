/**
 * scripts/build-hero-bg.mjs
 *
 * Menghasilkan visual latar belakang Hero Sinematik Ultra-Realistis:
 * "Indonesian Volcanic Mountain Ridges & Jakarta SCBD Modern Skyline at Moody Twilight"
 * 
 * Menggabungkan:
 * - Atmosfer pegunungan berkabut khas alam Indonesia (persis kedalaman visual Travelynx)
 * - Pendaran senja hangat di horizon (dusk twilight horizon glow)
 * - Siluet pencakar langit modern Jakarta SCBD di lembah berkabut
 * - Menara transmisi & konstelasi data digital cyan/amber
 * - Vignette gelap mulus ke kanvas halaman (#070C14)
 */
import fs from 'node:fs';
import path from 'node:path';

const AKAR = path.resolve(import.meta.dirname, '..');
const OUTPUT_PATH = path.join(AKAR, 'public', 'assets', 'hero-cinematic.svg');

console.log('Menghasilkan visual latar belakang Hero Sinematik Premium...');

const svgContent = `<svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Gradasi Langit Twilight & Deep Cosmic Slate -->
    <linearGradient id="twilightAtmosphere" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#020408"/>
      <stop offset="25%" stop-color="#060C16"/>
      <stop offset="45%" stop-color="#0C182A"/>
      <stop offset="65%" stop-color="#142640"/>
      <stop offset="78%" stop-color="#1E3658"/>
      <stop offset="90%" stop-color="#101C2E"/>
      <stop offset="100%" stop-color="#070C14"/>
    </linearGradient>

    <!-- Pendaran Senja Hangat di Garis Horizon (Warm Ambient Dusk Glow) -->
    <radialGradient id="horizonDuskGlow" cx="45%" cy="62%" r="65%">
      <stop offset="0%" stop-color="#C2410C" stop-opacity="0.55"/>
      <stop offset="30%" stop-color="#D97706" stop-opacity="0.38"/>
      <stop offset="58%" stop-color="#1E3A8A" stop-opacity="0.25"/>
      <stop offset="85%" stop-color="#0F172A" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#070C14" stop-opacity="0"/>
    </radialGradient>

    <!-- Kabut Volumetrik di Lembah Antar Pegunungan -->
    <linearGradient id="valleyMistGrad" x1="0%" y1="58%" x2="100%" y2="58%">
      <stop offset="0%" stop-color="#070C14" stop-opacity="0.9"/>
      <stop offset="20%" stop-color="#38BDF8" stop-opacity="0.14"/>
      <stop offset="45%" stop-color="#F59E0B" stop-opacity="0.25"/>
      <stop offset="70%" stop-color="#38BDF8" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#070C14" stop-opacity="0.9"/>
    </linearGradient>

    <!-- Gunung Lapis 1 (Paling Jauh - Siluet Megah Vulkanik Indonesia) -->
    <linearGradient id="mountainFar" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#243C5E" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#0E1928" stop-opacity="0.95"/>
    </linearGradient>

    <!-- Gunung Lapis 2 (Tengah - Tebing Batu & Lembah) -->
    <linearGradient id="mountainMid" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#15263D"/>
      <stop offset="100%" stop-color="#09111C"/>
    </linearGradient>

    <!-- Siluet Menara Gedung SCBD Lapis Jauh -->
    <linearGradient id="scbdFar" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1C3352" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#0B1524" stop-opacity="0.98"/>
    </linearGradient>

    <!-- Siluet Menara Gedung SCBD Lapis Depan -->
    <linearGradient id="scbdNear" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0F1B2C"/>
      <stop offset="100%" stop-color="#05080E"/>
    </linearGradient>

    <!-- Gradasi Kabut Bawah (Memudar Sempurna ke Dasar #070C14) -->
    <linearGradient id="vignetteBottom" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#070C14" stop-opacity="0"/>
      <stop offset="40%" stop-color="#070C14" stop-opacity="0.75"/>
      <stop offset="80%" stop-color="#070C14" stop-opacity="0.98"/>
      <stop offset="100%" stop-color="#070C14" stop-opacity="1"/>
    </linearGradient>

    <!-- Vignette Tepi Kiri & Kanan -->
    <linearGradient id="vignetteSides" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#070C14" stop-opacity="0.75"/>
      <stop offset="16%" stop-color="#070C14" stop-opacity="0"/>
      <stop offset="84%" stop-color="#070C14" stop-opacity="0"/>
      <stop offset="100%" stop-color="#070C14" stop-opacity="0.75"/>
    </linearGradient>
  </defs>

  <!-- 1. Langit Sinematik Blue-Hour & Ambient Glow -->
  <rect width="1920" height="1080" fill="url(#twilightAtmosphere)"/>
  <rect width="1920" height="1080" fill="url(#horizonDuskGlow)"/>

  <!-- 2. Jajaran Pegunungan Megah (Indonesian Volcanic Ridge & Misty Peaks) -->
  <!-- Siluet Puncak Gunung Vulkanik Megah (Lapis Jauh) -->
  <path d="M -80 580 Q 220 380 520 460 Q 750 340 1020 440 Q 1380 320 1680 430 Q 1860 370 2050 510 L 2050 780 L -80 780 Z" fill="url(#mountainFar)" opacity="0.75"/>

  <!-- Kabut Halus Mengalir di Lembah Pegunungan -->
  <rect x="0" y="440" width="1920" height="200" fill="url(#valleyMistGrad)"/>

  <!-- Puncak Gunung Lapis 2 dengan Lembah Kabut -->
  <path d="M -50 640 Q 300 460 680 520 Q 980 430 1320 490 Q 1650 440 2000 580 L 2000 840 L -50 840 Z" fill="url(#mountainMid)" opacity="0.85"/>

  <!-- 3. Siluet Pencakar Langit Modern SCBD Muncul dari Balik Kabut Lembah -->
  <g fill="url(#scbdFar)">
    <rect x="220" y="380" width="75" height="380" rx="4"/>
    <rect x="320" y="340" width="90" height="420" rx="6"/>
    <polygon points="365,270 362,340 368,340"/>
    <rect x="430" y="400" width="70" height="360" rx="4"/>

    <rect x="580" y="350" width="105" height="410" rx="6"/>
    <polygon points="632,285 628,350 636,350"/>
    <rect x="710" y="380" width="85" height="380" rx="4"/>
    <rect x="820" y="310" width="125" height="450" rx="8"/>
    <!-- Iconic spire tower with red beacon -->
    <polygon points="882,220 878,310 886,310"/>
    <circle cx="882" cy="220" r="3" fill="#EF4444"/>

    <rect x="980" y="360" width="100" height="400" rx="6"/>
    <rect x="1110" y="320" width="130" height="440" rx="8"/>
    <polygon points="1175,240 1171,320 1179,320"/>
    <circle cx="1175" cy="240" r="2.5" fill="#EF4444"/>

    <rect x="1270" y="380" width="85" height="380" rx="4"/>
    <rect x="1380" y="340" width="110" height="420" rx="6"/>
    <rect x="1510" y="370" width="80" height="390" rx="4"/>
    <rect x="1620" y="350" width="95" height="410" rx="6"/>
    <polygon points="1667,275 1664,350 1670,350"/>
  </g>

  <!-- Jendela-Jendela Gedung Bercahaya Hangat (Amber & White Office Glow) -->
  <g fill="#FDE68A" opacity="0.65">
    <circle cx="345" cy="370" r="1.5"/><circle cx="365" cy="370" r="1.5"/><circle cx="385" cy="370" r="1.5"/>
    <circle cx="345" cy="400" r="1.5"/><circle cx="385" cy="400" r="1.5"/>
    <circle cx="605" cy="380" r="1.5"/><circle cx="635" cy="380" r="1.5"/><circle cx="665" cy="380" r="1.5"/>
    <circle cx="605" cy="410" r="1.5"/><circle cx="665" cy="410" r="1.5"/>
    <circle cx="850" cy="345" r="2"/><circle cx="880" cy="345" r="2"/><circle cx="910" cy="345" r="2"/>
    <circle cx="850" cy="375" r="2"/><circle cx="880" cy="375" r="2"/><circle cx="910" cy="375" r="2"/>
    <circle cx="1140" cy="350" r="2"/><circle cx="1175" cy="350" r="2"/><circle cx="1210" cy="350" r="2"/>
    <circle cx="1140" cy="380" r="2"/><circle cx="1210" cy="380" r="2"/>
    <circle cx="1410" cy="370" r="1.5"/><circle cx="1450" cy="370" r="1.5"/>
  </g>

  <!-- 4. Menara Transmisi Telekomunikasi di Atas Bukit (Digital Gateway Tower) -->
  <g stroke="#38BDF8" stroke-width="1.5" opacity="0.75">
    <line x1="680" y1="540" x2="680" y2="420"/>
    <line x1="665" y1="540" x2="680" y2="420"/>
    <line x1="695" y1="540" x2="680" y2="420"/>
    <line x1="670" y1="480" x2="690" y2="480"/>
    <line x1="673" y1="450" x2="687" y2="450"/>
    <circle cx="680" cy="420" r="8" fill="none" stroke="#38BDF8" stroke-width="1" opacity="0.5"/>
    <circle cx="680" cy="420" r="16" fill="none" stroke="#38BDF8" stroke-width="0.75" opacity="0.3"/>
  </g>
  <circle cx="680" cy="420" r="3" fill="#F59E0B"/>

  <!-- 5. Siluet Arsitektur Lapis Depan -->
  <g fill="url(#scbdNear)">
    <rect x="0" y="580" width="170" height="450" rx="8"/>
    <rect x="180" y="530" width="190" height="500" rx="10"/>
    <rect x="460" y="550" width="200" height="480" rx="10"/>
    <rect x="790" y="500" width="230" height="530" rx="12"/>
    <rect x="1160" y="530" width="210" height="500" rx="10"/>
    <rect x="1480" y="520" width="200" height="510" rx="10"/>
    <rect x="1730" y="560" width="190" height="470" rx="8"/>
  </g>

  <!-- 6. Garis Transmisi Data Digital (Cyan & Gold Constellations) -->
  <g stroke="#38BDF8" stroke-width="1.2" stroke-dasharray="5 5" opacity="0.45">
    <path d="M 180 530 L 460 550 L 680 420 L 790 500 L 1160 530 L 1480 520 L 1730 560"/>
  </g>
  <g fill="#38BDF8">
    <circle cx="180" cy="530" r="3.5"/>
    <circle cx="460" cy="550" r="3.5"/>
    <circle cx="790" cy="500" r="4.5" fill="#FFBF00"/>
    <circle cx="1160" cy="530" r="3.5"/>
    <circle cx="1480" cy="520" r="3.5"/>
    <circle cx="1730" cy="560" r="3"/>
  </g>

  <!-- 7. Lapisan Kabut Bawah, Vignette, dan Transisi Memudar ke Canvas (#070C14) -->
  <rect x="0" y="520" width="1920" height="560" fill="url(#vignetteBottom)"/>
  <rect x="0" y="860" width="1920" height="220" fill="#070C14"/>
  <rect width="1920" height="1080" fill="url(#vignetteSides)"/>
</svg>`;

fs.writeFileSync(OUTPUT_PATH, svgContent, 'utf8');
console.log('Berhasil menulis public/assets/hero-cinematic.svg!');
