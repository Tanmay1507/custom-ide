#!/usr/bin/env node
const path = require('path');
const { execSync } = require('child_process');
const os = require('os');

const rootDir = path.resolve(__dirname, '..');
const upstreamDir = path.join(rootDir, 'upstream', 'vscode');

console.log('====================================================');
console.log('       MyCode IDE Production Packaging Runner       ');
console.log('====================================================\n');

process.env.NODE_OPTIONS = '--max-old-space-size=8192';

function run(cmd, cwd = upstreamDir) {
  console.log(`> ${cmd}`);
  execSync(cmd, { cwd, stdio: 'inherit', env: process.env });
}

// 1. First bundle the custom extension
console.log('[1/3] Bundling built-in AI assistant extension...');
try {
  run('npm run compile', path.join(rootDir, 'extensions', 'mycode-ai-assistant'));
} catch (e) {
  console.warn('Note: Run npm install inside extensions/mycode-ai-assistant if dependencies are missing.');
}

// 2. Determine target packaging task based on current OS
const platform = os.platform();
const arch = os.arch();
let task = 'vscode-win32-x64';

if (platform === 'win32') {
  task = arch === 'arm64' ? 'vscode-win32-arm64' : 'vscode-win32-x64';
} else if (platform === 'darwin') {
  task = arch === 'arm64' ? 'vscode-darwin-arm64' : 'vscode-darwin-x64';
} else {
  task = arch === 'arm64' ? 'vscode-linux-arm64' : 'vscode-linux-x64';
}

console.log(`\n[2/3] Compiling standalone distribution binaries (${task})...`);
try {
  run(`yarn gulp ${task}`);
  console.log(`✔ Finished compiling standalone binary.`);
} catch (e) {
  console.error(`✖ Gulp build failed: ${e.message}`);
  process.exit(1);
}

// 3. Package installer if on Windows or Linux
if (platform === 'win32') {
  console.log(`\n[3/3] Compiling Inno Setup Windows installer...`);
  try {
    run(`yarn gulp vscode-win32-x64-inno-updater`);
    console.log(`✔ Generated Windows installer.`);
  } catch (e) {
    console.warn(`Installer task skipped or Inno Setup not configured: ${e.message}`);
  }
} else if (platform === 'linux') {
  console.log(`\n[3/3] Building Linux .deb package...`);
  try {
    run(`yarn gulp vscode-linux-x64-build-deb`);
    console.log(`✔ Generated Debian installer.`);
  } catch (e) {
    console.warn(`Debian task skipped: ${e.message}`);
  }
}

console.log('\n🎉 Production packaging completed! Built binaries are in upstream/vscode/.build');
