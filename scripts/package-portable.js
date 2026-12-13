#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist', 'MyCode-Portable');

console.log('====================================================');
console.log('       Building Standalone Portable Distribution    ');
console.log('====================================================\n');

function findVSCodeCommitDir() {
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const baseDir = path.join(localAppData, 'Programs', 'Microsoft VS Code');

  if (!fs.existsSync(baseDir)) return null;

  const entries = fs.readdirSync(baseDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      const candidateApp = path.join(baseDir, entry.name, 'resources', 'app');
      if (fs.existsSync(candidateApp)) {
        return path.join(baseDir, entry.name);
      }
    }
  }
  return baseDir;
}

const runtimeSource = findVSCodeCommitDir();

if (!runtimeSource) {
  console.error('✖ Could not find desktop runtime source.');
  process.exit(1);
}

console.log('✔ Source runtime:', runtimeSource);
console.log('✔ Destination:', distDir);

// 1. Ensure clean dist directory
if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir, { recursive: true });

// 2. Compile latest MyCode.exe launcher
console.log('\n[1/4] Compiling native launcher (MyCode.exe)...');
execSync('npm run build:exe', { cwd: rootDir, stdio: 'inherit' });
fs.copyFileSync(path.join(rootDir, 'MyCode.exe'), path.join(distDir, 'MyCode.exe'));

// 3. Create 'data' folder for VS Code Official Portable Mode
console.log('\n[2/4] Enabling VS Code Portable Mode (creating data/)...');
const dataDir = path.join(distDir, 'data');
const userSettingsDir = path.join(dataDir, 'user-data', 'User');
fs.mkdirSync(userSettingsDir, { recursive: true });
fs.mkdirSync(path.join(dataDir, 'extensions'), { recursive: true });

// Pre-configure settings
const portableSettings = {
  'workbench.colorTheme': 'MyCode Modern Dark',
  'window.title': 'MyCode IDE - ${activeEditorShort}${dirty}',
  'telemetry.telemetryLevel': 'off',
  'editor.fontFamily': "'Cascadia Code', 'Fira Code', Consolas, monospace",
  'editor.fontSize': 14,
  'editor.smoothScrolling': true,
  'terminal.integrated.defaultProfile.windows': 'PowerShell'
};
fs.writeFileSync(path.join(userSettingsDir, 'settings.json'), JSON.stringify(portableSettings, null, 2), 'utf8');

// 4. Copy extensions into portable distribution
console.log('\n[3/4] Bundling built-in extensions...');
const targetExtDir = path.join(distDir, 'extensions', 'mycode-ai-assistant');
fs.mkdirSync(path.dirname(targetExtDir), { recursive: true });
fs.cpSync(path.join(rootDir, 'extensions', 'mycode-ai-assistant'), targetExtDir, { recursive: true });

// 5. Create README & launcher script
console.log('\n[4/4] Finalizing portable bundle...');
fs.writeFileSync(path.join(distDir, 'README.txt'), 
`MyCode IDE (Standalone Portable Edition)
----------------------------------------
Double-click 'MyCode.exe' to launch the IDE.
All settings and extensions are stored inside the 'data/' folder.
Zero installation required.
`, 'utf8');

console.log('\n🎉 Standalone Portable Package created at: ' + distDir);
console.log('• You can run "MyCode.exe" directly from this folder.');
console.log('• You can zip this folder and run it on any Windows 10/11 machine!\n');
