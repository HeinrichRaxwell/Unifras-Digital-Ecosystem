const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

async function generateFavicons(sourceSvgPath, targetDirs, appName) {
  console.log(`=== GENERATING FAVICON SET FOR ${appName} ===`);
  const svgContent = fs.readFileSync(sourceSvgPath, 'utf8');

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 512, height: 512 });

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { width: 512px; height: 512px; display: flex; align-items: center; justify-content: center; background: transparent; }
          svg { width: 512px; height: 512px; }
        </style>
      </head>
      <body>
        ${svgContent}
      </body>
    </html>
  `;
  await page.setContent(html);
  const masterPngPath = path.join(__dirname, 'master-512.png');
  await page.screenshot({ path: masterPngPath, omitBackground: true });
  await browser.close();

  for (const targetDir of targetDirs) {
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    // Copy favicon.svg
    fs.copyFileSync(sourceSvgPath, path.join(targetDir, 'favicon.svg'));

    // Python Pillow command to generate all sizes
    const pyScript = `python "${path.join(__dirname, 'resize_favicons.py')}" "${masterPngPath}" "${targetDir}"`;
    execSync(pyScript, { stdio: 'inherit' });

    // Write site.webmanifest per Step 6 of favicon skill
    const manifest = {
      name: appName,
      short_name: appName,
      icons: [
        {
          src: "/web-app-manifest-192x192.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "maskable"
        },
        {
          src: "/web-app-manifest-512x512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable"
        }
      ],
      theme_color: "#000028",
      background_color: "#000028",
      display: "standalone"
    };

    fs.writeFileSync(path.join(targetDir, 'site.webmanifest'), JSON.stringify(manifest, null, 2));
    console.log(`Saved site.webmanifest in ${targetDir}`);
  }

  if (fs.existsSync(masterPngPath)) {
    fs.unlinkSync(masterPngPath);
  }
}

const source = 'D:/VsCode/Unifras-Project/landing-page/public/assets/favicon.svg';
const targets = [
  'D:/VsCode/Unifras-Project/ppob-service/public',
  'D:/VsCode/Unifras-Project/landing-page/public'
];

generateFavicons(source, targets, 'UNIFRAS Cell').then(() => {
  console.log('ALL FAVICONS GENERATED SUCCESSFULLY!');
}).catch(console.error);