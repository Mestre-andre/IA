import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const publicDir = path.resolve(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// 1. Icon SVG (Standard Any)
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="50%" stop-color="#064e3b" />
      <stop offset="100%" stop-color="#022c22" />
    </linearGradient>
    <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10b981" />
      <stop offset="50%" stop-color="#14b8a6" />
      <stop offset="100%" stop-color="#06b6d4" />
    </linearGradient>
    <linearGradient id="accentGrad" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#34d399" />
      <stop offset="100%" stop-color="#67e8f9" />
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>

  <!-- Background rounded squircle -->
  <rect width="512" height="512" rx="128" fill="url(#bgGrad)"/>
  
  <!-- Subtle border highlight -->
  <rect x="2" y="2" width="508" height="508" rx="126" fill="none" stroke="url(#accentGrad)" stroke-width="4" stroke-opacity="0.3"/>

  <!-- Financial growth shield / node -->
  <g filter="url(#shadow)" transform="translate(56, 56)">
    <!-- Main Card / Vault shape -->
    <rect x="30" y="50" width="340" height="240" rx="40" fill="url(#brandGrad)"/>
    <rect x="50" y="70" width="300" height="200" rx="30" fill="#042f2e" fill-opacity="0.85"/>
    
    <!-- Dynamic bars / upward trend -->
    <rect x="90" y="190" width="32" height="55" rx="8" fill="#10b981"/>
    <rect x="140" y="150" width="32" height="95" rx="8" fill="#14b8a6"/>
    <rect x="190" y="115" width="32" height="130" rx="8" fill="#06b6d4"/>
    <rect x="240" y="85" width="32" height="160" rx="8" fill="url(#accentGrad)"/>
    
    <!-- Flow spark curve -->
    <path d="M 80 210 Q 180 140 280 80" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 0"/>
    <!-- Trending arrow tip -->
    <polygon points="275,65 305,75 285,105" fill="#ffffff"/>
    
    <!-- Glowing orb -->
    <circle cx="295" cy="80" r="14" fill="#67e8f9" filter="url(#shadow)"/>
  </g>
  
  <!-- Subtitle Tag -->
  <text x="256" y="445" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="38" fill="#a7f3d0" text-anchor="middle" letter-spacing="4">FLUXOFIN</text>
</svg>`;

// 2. Maskable SVG (with generous padding for circular crop)
const svgMaskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGradM" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="50%" stop-color="#064e3b" />
      <stop offset="100%" stop-color="#022c22" />
    </linearGradient>
    <linearGradient id="brandGradM" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10b981" />
      <stop offset="50%" stop-color="#14b8a6" />
      <stop offset="100%" stop-color="#06b6d4" />
    </linearGradient>
    <linearGradient id="accentGradM" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#34d399" />
      <stop offset="100%" stop-color="#67e8f9" />
    </linearGradient>
  </defs>

  <!-- Full bleed background for maskable -->
  <rect width="512" height="512" fill="url(#bgGradM)"/>

  <!-- Centered content within safe 75% circle -->
  <g transform="translate(106, 110) scale(0.75)">
    <rect x="30" y="50" width="340" height="240" rx="40" fill="url(#brandGradM)"/>
    <rect x="50" y="70" width="300" height="200" rx="30" fill="#042f2e" fill-opacity="0.85"/>
    <rect x="90" y="190" width="32" height="55" rx="8" fill="#10b981"/>
    <rect x="140" y="150" width="32" height="95" rx="8" fill="#14b8a6"/>
    <rect x="190" y="115" width="32" height="130" rx="8" fill="#06b6d4"/>
    <rect x="240" y="85" width="32" height="160" rx="8" fill="url(#accentGradM)"/>
    <path d="M 80 210 Q 180 140 280 80" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
    <polygon points="275,65 305,75 285,105" fill="#ffffff"/>
    <circle cx="295" cy="80" r="14" fill="#67e8f9"/>
  </g>
</svg>`;

async function generate() {
  fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgContent);
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), await sharp(Buffer.from(svgContent)).resize(64, 64).toFormat('png').toBuffer());

  await sharp(Buffer.from(svgContent)).resize(192, 192).png().toFile(path.join(publicDir, 'pwa-192x192.png'));
  await sharp(Buffer.from(svgContent)).resize(512, 512).png().toFile(path.join(publicDir, 'pwa-512x512.png'));
  await sharp(Buffer.from(svgContent)).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon.png'));
  await sharp(Buffer.from(svgMaskable)).resize(512, 512).png().toFile(path.join(publicDir, 'pwa-maskable-512x512.png'));

  console.log('Icons generated successfully!');
}

generate().catch(console.error);
