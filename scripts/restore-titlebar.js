#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const os = require('os');

function findVSCodeAppResources() {
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const baseDir = path.join(localAppData, 'Programs', 'Microsoft VS Code');

  if (!fs.existsSync(baseDir)) return null;

  const entries = fs.readdirSync(baseDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      const candidateApp = path.join(baseDir, entry.name, 'resources', 'app');
      if (fs.existsSync(candidateApp)) return candidateApp;
    }
  }

  const directApp = path.join(baseDir, 'resources', 'app');
  if (fs.existsSync(directApp)) return directApp;

  return null;
}

const appDir = findVSCodeAppResources();
if (!appDir) {
  console.error('✖ Could not find VS Code installation.');
  process.exit(1);
}

const targets = [
  path.join(appDir, 'out', 'media', 'code-icon.svg'),
  path.join(appDir, 'out', 'vs', 'workbench', 'browser', 'media', 'code-icon.svg'),
  path.join(appDir, 'out', 'media', 'vscode-icon.svg'),
];

let restoredCount = 0;
for (const target of targets) {
  const backup = target + '.orig.bak';
  if (fs.existsSync(backup)) {
    fs.copyFileSync(backup, target);
    fs.unlinkSync(backup);
    console.log(`✔ Restored: ${path.relative(appDir, target)}`);
    restoredCount++;
  }
}

console.log(`\nRestored ${restoredCount} original icons.`);
