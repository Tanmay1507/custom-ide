const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const pngPath = path.join(rootDir, 'extensions', 'mycode-ai-assistant', 'resources', 'logo.png');
const base64Data = fs.readFileSync(pngPath).toString('base64');
const dataUri = `data:image/png;base64,${base64Data}`;

// Create 256x256 SVG matching VS Code's native code-icon.svg specification
const titlebarSvg = `<svg width="256" height="256" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <clipPath id="circleClip256">
      <circle cx="128" cy="128" r="116"/>
    </clipPath>
    <linearGradient id="reactorGlow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="50%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#38bdf8"/>
    </linearGradient>
  </defs>
  <!-- Background Circle & Border -->
  <circle cx="128" cy="128" r="122" fill="#09090b" stroke="url(#reactorGlow)" stroke-width="12"/>
  <!-- Tony Stark Portrait -->
  <image xlink:href="${dataUri}" x="12" y="12" width="232" height="232" clip-path="url(#circleClip256)" preserveAspectRatio="xMidYMid slice"/>
</svg>`;

const outPath = path.join(rootDir, 'resources', 'tony-titlebar-icon.svg');
fs.writeFileSync(outPath, titlebarSvg, 'utf8');

console.log('✔ Generated 256x256 titlebar SVG at:', outPath);
