const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const pngPath = path.join(rootDir, 'extensions', 'mycode-ai-assistant', 'resources', 'logo.png');
const base64Data = fs.readFileSync(pngPath).toString('base64');
const dataUri = `data:image/png;base64,${base64Data}`;

// 1. Generate full SVG for IDE & resources
const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 128 128" width="128" height="128">
  <defs>
    <clipPath id="circleClip">
      <circle cx="64" cy="64" r="58"/>
    </clipPath>
    <linearGradient id="starkGlow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="50%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#ef4444"/>
    </linearGradient>
    <filter id="arcGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#38bdf8" flood-opacity="0.6"/>
    </filter>
  </defs>
  <!-- Outer Glow Ring -->
  <circle cx="64" cy="64" r="60" fill="#09090b" stroke="url(#starkGlow)" stroke-width="4" filter="url(#arcGlow)"/>
  <!-- Tony Stark Portrait -->
  <image xlink:href="${dataUri}" x="6" y="6" width="116" height="116" clip-path="url(#circleClip)" preserveAspectRatio="xMidYMid slice"/>
</svg>`;

fs.writeFileSync(path.join(rootDir, 'resources', 'icon.svg'), fullSvg, 'utf8');

// 2. Overwrite extension activity bar sparkle.svg so VS Code renders it in the sidebar
fs.writeFileSync(path.join(rootDir, 'extensions', 'mycode-ai-assistant', 'resources', 'sparkle.svg'), fullSvg, 'utf8');

// 3. Also write to logo.svg
fs.writeFileSync(path.join(rootDir, 'extensions', 'mycode-ai-assistant', 'resources', 'logo.svg'), fullSvg, 'utf8');

console.log('✔ SVG icons generated with embedded Tony Stark portrait!');
