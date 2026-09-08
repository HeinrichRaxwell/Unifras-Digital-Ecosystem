/**
 * scripts/build-hero-bg.mjs
 *
 * Menghasilkan latar belakang sinematik ultra-jelas:
 * "Jakarta SCBD Modern Skyline at Blue Hour & Warm Dusk Horizon"
 * Gradasi senja dramatis, siluet gedung kaca pencakar langit,
 * jendela bercahaya amber hangat, kabut volumetrik, dan jaringan data cyan.
 */
import fs from 'node:fs';
import path from 'node:path';

const AKAR = path.resolve(import.meta.dirname, '..');
const OUTPUT_PATH = path.join(AKAR, 'public', 'assets', 'hero-cinematic.svg');

console.log('Menghasilkan visual Hero Sinematik Dramatis...');

const svgContent = `<svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Gradasi Langit Senja & Blue Hour Nyata -->
    <linearGradient id="twilightSky" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#03060C"/>
      <stop offset="25%" stop-color="#091424"/>
      <stop offset="55%" stop-color="#112440"/>
      <stop offset="72%" stop-color="#1A365D"/>
      <stop offset="85%" stop-color="#2D3748"/>
      <stop offset="100%" stop-color="#070C14"/>
    </linearGradient>

    <!-- Cahaya Senja Hangat di Cakrawala (Dusk Horizon Ambient Glow) -->
    <radialGradient id="sunsetGlow" cx="50%" cy="68%" r="75%">
      <stop offset="0%" stop-color="#B45309" stop-opacity="0.55"/>
      <stop offset="35%" stop-color="#D97706" stop-opacity="0.32"/>
      <stop offset="65%" stop-color="#1E3A8A" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="#070C14" stop-opacity="0"/>
    </radialGradient>

    <!-- Kabut Volumetrik & Cahaya Ambient -->
    <linearGradient id="mistHorizon" x1="0%" y1="65%" x2="100%" y2="65%">
      <stop offset="0%" stop-color="#070C14" stop-opacity="0.8"/>
      <stop offset="25%" stop-color="#38BDF8" stop-opacity="0.12"/>
      <stop offset="50%" stop-color="#F59E0B" stop-opacity="0.22"/>
      <stop offset="75%" stop-color="#38BDF8" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#070C14" stop-opacity="0.8"/>
    </linearGradient>

    <!-- Siluet Menara Lapis 1 (Paling Jauh) -->
    <linearGradient id="towerFarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#162A45" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#091322" stop-opacity="0.95"/>
    </linearGradient>

    <!-- Siluet Menara Lapis 2 (Tengah) -->
    <linearGradient id="towerMidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#101F33"/>
      <stop offset="100%" stop-color="#070D17"/>
    </linearGradient>

    <!-- Siluet Menara Lapis 3 (Depan) -->
    <linearGradient id="towerFrontGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#09111C"/>
      <stop offset="100%" stop-color="#04070D"/>
    </linearGradient>

    <!-- Gradasi Kabut Dasar (Memudar Sempurna ke Canvas Halaman) -->
    <linearGradient id="groundBlend" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#070C14" stop-opacity="0"/>
      <stop offset="50%" stop-color="#070C14" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#070C14" stop-opacity="1"/>
    </linearGradient>
  </defs>

  <!-- 1. Langit Senja & Cahaya Cakrawala -->
  <rect width="1920" height="1080" fill="url(#twilightSky)"/>
  <rect width="1920" height="1080" fill="url(#sunsetGlow)"/>

  <!-- 2. Lapisan Pegunungan Jauh & Kabut Emas -->
  <path d="M 0 520 Q 380 470 780 500 T 1540 480 T 1920 520 L 1920 720 L 0 720 Z" fill="#14243B" opacity="0.5"/>
  <rect x="0" y="480" width="1920" height="180" fill="url(#mistHorizon)"/>

  <!-- 3. Siluet Pencakar Langit Jakarta SCBD Lapis 1 (Jauh) -->
  <g fill="url(#towerFarGrad)">
    <!-- Tower clusters with varied heights & antennas -->
    <rect x="180" y="360" width="80" height="380" rx="4"/>
    <rect x="290" y="320" width="95" height="420" rx="6"/>
    <polygon points="337,240 334,320 340,320"/>
    <rect x="420" y="390" width="75" height="350" rx="4"/>
    
    <rect x="530" y="340" width="110" height="400" rx="6"/>
    <polygon points="585,280 580,340 590,340"/>
    <rect x="670" y="370" width="85" height="370" rx="4"/>
    <rect x="780" y="310" width="125" height="430" rx="8"/>
    <polygon points="842,230 838,310 846,310"/>

    <rect x="940" y="350" width="105" height="390" rx="6"/>
    <rect x="1070" y="300" width="135" height="440" rx="8"/>
    <polygon points="1137,220 1133,300 1141,300"/>
    <rect x="1230" y="380" width="90" height="360" rx="4"/>

    <rect x="1350" y="330" width="115" height="410" rx="6"/>
    <rect x="1490" y="370" width="85" height="370" rx="4"/>
    <rect x="1600" y="340" width="100" height="400" rx="6"/>
    <polygon points="1650,260 1646,340 1654,340"/>
    <rect x="1730" y="390" width="90" height="350" rx="4"/>
  </g>

  <!-- Titik-Titik Jendela Bercahaya Menara Jauh (Warm Amber & Daylight White) -->
  <g fill="#FDE68A" opacity="0.65">
    <circle cx="315" cy="350" r="1.5"/><circle cx="335" cy="350" r="1.5"/><circle cx="355" cy="350" r="1.5"/>
    <circle cx="315" cy="380" r="1.5"/><circle cx="355" cy="380" r="1.5"/>
    <circle cx="555" cy="370" r="1.5"/><circle cx="585" cy="370" r="1.5"/><circle cx="615" cy="370" r="1.5"/>
    <circle cx="555" cy="400" r="1.5"/><circle cx="615" cy="400" r="1.5"/>
    <circle cx="810" cy="340" r="2"/><circle cx="840" cy="340" r="2"/><circle cx="870" cy="340" r="2"/>
    <circle cx="810" cy="370" r="2"/><circle cx="840" cy="370" r="2"/><circle cx="870" cy="370" r="2"/>
    <circle cx="1100" cy="330" r="2"/><circle cx="1140" cy="330" r="2"/><circle cx="1170" cy="330" r="2"/>
    <circle cx="1100" cy="360" r="2"/><circle cx="1170" cy="360" r="2"/>
    <circle cx="1380" cy="360" r="1.5"/><circle cx="1420" cy="360" r="1.5"/>
    <circle cx="1630" cy="370" r="1.5"/><circle cx="1660" cy="370" r="1.5"/>
  </g>

  <!-- 4. Siluet Pencakar Langit Lapis 2 (Tengah) -->
  <g fill="url(#towerMidGrad)">
    <rect x="100" y="440" width="120" height="380" rx="6"/>
    <rect x="250" y="410" width="140" height="410" rx="8"/>
    <rect x="420" y="450" width="110" height="370" rx="6"/>
    <rect x="560" y="420" width="130" height="400" rx="8"/>
    <polygon points="625,360 618,420 632,420"/>
    <rect x="720" y="380" width="160" height="440" rx="8"/>
    <polygon points="800,300 793,380 807,380"/>
    <rect x="910" y="420" width="140" height="400" rx="8"/>
    <rect x="1080" y="390" width="150" height="430" rx="8"/>
    <polygon points="1155,310 1148,390 1162,390"/>
    <rect x="1260" y="430" width="130" height="390" rx="6"/>
    <rect x="1420" y="410" width="140" height="410" rx="8"/>
    <rect x="1590" y="440" width="120" height="380" rx="6"/>
  </g>

  <!-- Jendela Bercahaya Menara Lapis 2 (Cyan & Amber) -->
  <g fill="#38BDF8" opacity="0.6">
    <circle cx="280" cy="440" r="2"/><circle cx="320" cy="440" r="2"/><circle cx="360" cy="440" r="2"/>
    <circle cx="280" cy="470" r="2"/><circle cx="360" cy="470" r="2"/>
    <circle cx="750" cy="410" r="2.5"/><circle cx="790" cy="410" r="2.5"/><circle cx="830" cy="410" r="2.5"/>
    <circle cx="750" cy="440" r="2.5"/><circle cx="830" cy="440" r="2.5"/>
    <circle cx="1110" cy="420" r="2.5"/><circle cx="1150" cy="420" r="2.5"/><circle cx="1190" cy="420" r="2.5"/>
    <circle cx="1450" cy="440" r="2"/><circle cx="1490" cy="440" r="2"/>
  </g>

  <!-- 5. Siluet Arsitektur Lapis 3 (Depan) -->
  <g fill="url(#towerFrontGrad)">
    <rect x="0" y="560" width="160" height="450" rx="8"/>
    <rect x="190" y="510" width="180" height="500" rx="10"/>
    <rect x="490" y="530" width="190" height="480" rx="10"/>
    <rect x="820" y="480" width="220" height="530" rx="12"/>
    <polygon points="930,420 920,480 940,480"/>
    <rect x="1180" y="510" width="200" height="500" rx="10"/>
    <rect x="1500" y="500" width="190" height="510" rx="10"/>
    <rect x="1740" y="540" width="180" height="470" rx="8"/>
  </g>

  <!-- 6. Garis Konektivitas Data Digital (Cyan Constellations) -->
  <g stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.4">
    <path d="M 190 510 L 490 530 L 820 480 L 1180 510 L 1500 500 L 1740 540"/>
  </g>
  <g fill="#38BDF8">
    <circle cx="190" cy="510" r="4"/>
    <circle cx="490" cy="530" r="3.5"/>
    <circle cx="820" cy="480" r="5" fill="#FFBF00"/>
    <circle cx="1180" cy="510" r="4"/>
    <circle cx="1500" cy="500" r="4"/>
    <circle cx="1740" cy="540" r="3.5"/>
  </g>

  <!-- 7. Lapisan Kabut Bawah & Transisi Memudar ke Canvas (#070C14) -->
  <rect x="0" y="560" width="1920" height="520" fill="url(#groundBlend)"/>
  <rect x="0" y="820" width="1920" height="260" fill="#070C14"/>
</svg>`;

fs.writeFileSync(OUTPUT_PATH, svgContent, 'utf8');
console.log('Berhasil menulis public/assets/hero-cinematic.svg dengan siluet skyline senja yang dramatis!');
