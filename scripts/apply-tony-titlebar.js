#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const os = require('os');

const rootDir = path.resolve(__dirname, '..');
const newSvgPath = path.join(rootDir, 'resources', 'tony-titlebar-icon.svg');

if (!fs.existsSync(newSvgPath)) {
  console.error('✖ Missing source icon:', newSvgPath);
  process.exit(1);
}

const newSvgContent = fs.readFileSync(newSvgPath, 'utf8');

function findVSCodeAppResources() {
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const baseDir = path.join(localAppData, 'Programs', 'Microsoft VS Code');

  if (!fs.existsSync(baseDir)) return null;

  // Find commit directory (e.g. e646868227) or direct resources/app
  const entries = fs.readdirSync(baseDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      const candidateApp = path.join(baseDir, entry.name, 'resources', 'app');
      if (fs.existsSync(candidateApp)) {
        return candidateApp;
      }
    }
  }

  const directApp = path.join(baseDir, 'resources', 'app');
  if (fs.existsSync(directApp)) return directApp;

  return null;
}

const appDir = findVSCodeAppResources();

if (!appDir) {
  console.error('✖ Could not find VS Code installation in AppData/Local/Programs/Microsoft VS Code');
  process.exit(1);
}

console.log(`✔ Found VS Code installation: ${appDir}\n`);

const targets = [
  path.join(appDir, 'out', 'media', 'code-icon.svg'),
  path.join(appDir, 'out', 'vs', 'workbench', 'browser', 'media', 'code-icon.svg'),
  path.join(appDir, 'out', 'media', 'vscode-icon.svg'),
];

let updatedCount = 0;

for (const target of targets) {
  if (fs.existsSync(target)) {
    const backupPath = target + '.orig.bak';
    if (!fs.existsSync(backupPath)) {
      fs.copyFileSync(target, backupPath);
      console.log(`• Backed up original: ${path.basename(target)} -> ${path.basename(backupPath)}`);
    }

    fs.writeFileSync(target, newSvgContent, 'utf8');
    console.log(`✔ Replaced icon at: ${path.relative(appDir, target)}`);
    updatedCount++;
  } else {
    // If directory exists, write it anyway
    const dir = path.dirname(target);
    if (fs.existsSync(dir)) {
      fs.writeFileSync(target, newSvgContent, 'utf8');
      console.log(`✔ Created icon at: ${path.relative(appDir, target)}`);
      updatedCount++;
    }
  }
}

console.log(`\n🎉 Successfully updated ${updatedCount} icon files!`);
console.log('• The top-left VS Code logo next to "File" is now Tony Stark.');
console.log('• To see the change, simply restart your VS Code window.\n');
