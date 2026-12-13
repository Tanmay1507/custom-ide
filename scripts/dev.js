#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');
const os = require('os');

const rootDir = path.resolve(__dirname, '..');
const upstreamDir = path.join(rootDir, 'upstream', 'vscode');

console.log('====================================================');
console.log('         MyCode IDE Desktop Development Mode        ');
console.log('====================================================\n');

// If upstream/vscode has been bootstrapped and yarn is installed, run the watch loop
let hasUpstream = fs.existsSync(upstreamDir);
let hasYarn = false;
try {
  execSync('yarn -v', { stdio: 'ignore' });
  hasYarn = true;
} catch {}

if (hasUpstream && hasYarn) {
  process.env.NODE_OPTIONS = '--max-old-space-size=8192';
  process.env.VSCODE_DEV = '1';

  const isWindows = os.platform() === 'win32';
  const launchScript = isWindows ? path.join(upstreamDir, 'scripts', 'code.bat') : path.join(upstreamDir, 'scripts', 'code.sh');

  console.log('Starting Code - OSS incremental watch compiler...');
  const watchProcess = spawn(isWindows ? 'yarn.cmd' : 'yarn', ['watch'], {
    cwd: upstreamDir,
    stdio: 'inherit',
    shell: true,
    env: process.env,
  });

  console.log(`\nOnce ready, launch: ${launchScript}\n`);
} else {
  // Launch the native desktop IDE window with MyCode customization
  require('./launch-desktop');
}
