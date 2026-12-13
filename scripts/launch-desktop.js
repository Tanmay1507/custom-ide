#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');
const os = require('os');

const rootDir = path.resolve(__dirname, '..');
const extDir = path.join(rootDir, 'extensions', 'mycode-ai-assistant');
const profileDir = path.join(rootDir, '.mycode');
const userDataDir = path.join(profileDir, 'user-data');
const userSettingsDir = path.join(userDataDir, 'User');
const extensionsDir = path.join(profileDir, 'extensions');

console.log('====================================================');
console.log('       Launching MyCode IDE (Native Desktop)        ');
console.log('====================================================\n');

// 1. Locate Code.exe
function findCodeExecutable() {
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const programFiles = process.env.ProgramFiles || 'C:\\Program Files';

  const candidates = [
    path.join(localAppData, 'Programs', 'Microsoft VS Code', 'Code.exe'),
    path.join(programFiles, 'Microsoft VS Code', 'Code.exe'),
    path.join(programFiles + ' (x86)', 'Microsoft VS Code', 'Code.exe'),
    path.join(localAppData, 'Programs', 'VSCodium', 'VSCodium.exe'),
    path.join(programFiles, 'VSCodium', 'VSCodium.exe'),
  ];

  for (const c of candidates) {
    if (fs.existsSync(c)) {
      return c;
    }
  }

  // Try finding from PATH
  try {
    const stdout = execSync(os.platform() === 'win32' ? 'where.exe Code.exe' : 'which code', { encoding: 'utf8' }).trim();
    const firstLine = stdout.split('\n')[0].trim();
    if (fs.existsSync(firstLine)) return firstLine;
  } catch {}

  return null;
}

const codeExe = findCodeExecutable();

if (!codeExe) {
  console.error('✖ Could not automatically locate Code.exe on your system.');
  console.error('  Please ensure VS Code or VSCodium is installed, or specify the path.');
  process.exit(1);
}

console.log(`✔ Found Desktop Runtime: ${codeExe}`);

// 2. Setup isolated user profile and defaults
if (!fs.existsSync(userSettingsDir)) {
  fs.mkdirSync(userSettingsDir, { recursive: true });
}
if (!fs.existsSync(extensionsDir)) {
  fs.mkdirSync(extensionsDir, { recursive: true });
}

// Write custom configuration
const settingsPath = path.join(userSettingsDir, 'settings.json');
const mycodeSettings = {
  'workbench.colorTheme': 'MyCode Modern Dark',
  'workbench.startupEditor': 'welcomePage',
  'workbench.editor.restoreViewState': false,
  'window.title': 'Stark IDE - ${activeEditorShort}${dirty}',
  'window.dialogStyle': 'custom',
  'window.titleBarStyle': 'custom',
  'telemetry.telemetryLevel': 'off',
  'editor.fontFamily': "'Cascadia Code', 'Fira Code', Consolas, monospace",
  'editor.fontSize': 14,
  'editor.fontLigatures': true,
  'editor.smoothScrolling': true,
  'editor.cursorBlinking': 'expand',
  'editor.cursorSmoothCaretAnimation': 'on',
  'editor.bracketPairColorization.enabled': true,
  'editor.guides.bracketPairs': 'active',
  'editor.inlineSuggest.enabled': true,
  'workbench.tree.indent': 16,
  'workbench.tree.renderIndentGuides': 'always',
  'terminal.integrated.defaultProfile.windows': 'PowerShell',
  'extensions.autoUpdate': false,
};

fs.writeFileSync(settingsPath, JSON.stringify(mycodeSettings, null, 2), 'utf8');
console.log('✔ Prepared isolated configuration in .mycode/user-data');

// 3. Compile extension to ensure latest build
console.log('✔ Checking built-in extension build...');
try {
  execSync('npm run build:extension', { cwd: rootDir, stdio: 'ignore' });
} catch {}

// 4. Launch Desktop Window
const args = [
  `--extensionDevelopmentPath=${extDir}`,
  `--user-data-dir=${userDataDir}`,
  `--extensions-dir=${extensionsDir}`,
  '--disable-restore-windows',
  rootDir,
];

console.log('\n🚀 Starting MyCode IDE Desktop Window...\n');

const child = spawn(codeExe, args, {
  detached: true,
  stdio: 'ignore',
});

child.unref();

console.log('====================================================');
console.log('  ✨ MyCode IDE is now running as a native app!     ');
console.log('  • Look for the "MyCode AI" sparkle in the sidebar ');
console.log('  • "MyCode Modern Dark" theme is applied           ');
console.log('  • Terminal, Editor, & Git are 100% active         ');
console.log('====================================================\n');
