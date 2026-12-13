#!/usr/bin/env node
const { execSync } = require('child_process');
const os = require('os');
const fs = require('fs');
const path = require('path');

console.log('\n==========================================================');
console.log('   MyCode IDE (Code - OSS) Prerequisites Diagnostic Tool   ');
console.log('==========================================================\n');

let allPassed = true;
const checks = [];

function runCmd(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

// 1. Check Node.js
const nodeVer = process.version;
const majorNode = parseInt(nodeVer.replace('v', '').split('.')[0], 10);
// VS Code 1.90-1.96 typically expects Node 20.x for native ABI compatibility
const isNodeIdeal = majorNode === 20;
checks.push({
  name: 'Node.js Version',
  required: 'v20.x (LTS)',
  detected: nodeVer,
  status: isNodeIdeal ? 'PASS' : majorNode <= 22 ? 'WARN' : 'FAIL',
  tip: isNodeIdeal
    ? 'Matches upstream VS Code .nvmrc.'
    : 'Node 20.x is recommended for compiling native C++ addons (node-pty, @parcel/watcher). Consider running: nvm use 20'
});
if (majorNode > 22) allPassed = false;

// 2. Check Yarn
const yarnVer = runCmd('yarn -v');
if (yarnVer && yarnVer.startsWith('1.')) {
  checks.push({
    name: 'Yarn Classic (v1.x)',
    required: '^1.22.x',
    detected: yarnVer,
    status: 'PASS',
    tip: 'Yarn Classic detected.'
  });
} else if (yarnVer) {
  checks.push({
    name: 'Yarn Version',
    required: '^1.22.x',
    detected: yarnVer,
    status: 'WARN',
    tip: 'VS Code requires Yarn v1 (Classic), not Yarn Berry (v2+). Run: npm install -g yarn'
  });
} else {
  checks.push({
    name: 'Yarn Package Manager',
    required: '^1.22.x',
    detected: 'Not found',
    status: 'FAIL',
    tip: 'Yarn is required. Run: npm install -g yarn'
  });
  allPassed = false;
}

// 3. Check Python 3
const pyVer = runCmd('python --version') || runCmd('python3 --version');
if (pyVer && (pyVer.includes('3.10') || pyVer.includes('3.11') || pyVer.includes('3.12'))) {
  checks.push({
    name: 'Python 3',
    required: '3.10 - 3.12',
    detected: pyVer,
    status: 'PASS',
    tip: 'Compatible Python detected for node-gyp native addons.'
  });
} else if (pyVer) {
  checks.push({
    name: 'Python 3',
    required: '3.10 - 3.12',
    detected: pyVer,
    status: 'WARN',
    tip: 'Python detected, but Python 3.13+ may require updated node-gyp for distutils support.'
  });
} else {
  checks.push({
    name: 'Python 3',
    required: '3.10 - 3.12',
    detected: 'Not found',
    status: 'FAIL',
    tip: 'Python is required by node-gyp to build native modules.'
  });
  allPassed = false;
}

// 4. Check C/C++ Compiler
const platform = os.platform();
if (platform === 'win32') {
  // Check MSVC compiler or VS Build Tools
  const clVer = runCmd('cl');
  const vswhere = runCmd('"C:\\Program Files (x86)\\Microsoft Visual Studio\\Installer\\vswhere.exe" -latest -products * -property installationPath');
  if (clVer || vswhere) {
    checks.push({
      name: 'Visual Studio C++ Build Tools',
      required: 'VS 2022 C++ Tools + Win SDK',
      detected: vswhere ? path.basename(vswhere) : 'Installed (in PATH)',
      status: 'PASS',
      tip: 'Visual Studio C++ build environment found.'
    });
  } else {
    checks.push({
      name: 'Visual Studio C++ Build Tools',
      required: 'VS 2022 C++ Tools + Win SDK',
      detected: 'Not detected',
      status: 'FAIL',
      tip: 'Install with: winget install Microsoft.VisualStudio.2022.BuildTools --override "--passive --add Microsoft.VisualStudio.Workload.VCTools --add Microsoft.VisualStudio.Component.VC.Tools.x86.x64 --add Microsoft.VisualStudio.Component.Windows11SDK.22000"'
    });
    allPassed = false;
  }
} else if (platform === 'darwin') {
  const xcode = runCmd('xcode-select -p');
  checks.push({
    name: 'Xcode Command Line Tools',
    required: 'Installed',
    detected: xcode || 'Not detected',
    status: xcode ? 'PASS' : 'FAIL',
    tip: xcode ? 'Xcode found.' : 'Run: xcode-select --install'
  });
  if (!xcode) allPassed = false;
} else {
  const gcc = runCmd('gcc --version');
  checks.push({
    name: 'GCC / Build Essential',
    required: 'Installed',
    detected: gcc ? gcc.split('\n')[0] : 'Not detected',
    status: gcc ? 'PASS' : 'FAIL',
    tip: gcc ? 'Build toolchain found.' : 'Run: sudo apt-get install build-essential libx11-dev libxkbfile-dev libsecret-1-dev'
  });
  if (!gcc) allPassed = false;
}

// 5. Check Git
const gitVer = runCmd('git --version');
checks.push({
  name: 'Git Version Control',
  required: '>= 2.x',
  detected: gitVer || 'Not found',
  status: gitVer ? 'PASS' : 'FAIL',
  tip: gitVer ? 'Git ready.' : 'Install Git for version control operations.'
});
if (!gitVer) allPassed = false;

// 6. Check Memory & NODE_OPTIONS
const totalRamGb = Math.round(os.totalmem() / (1024 * 1024 * 1024));
const nodeOptions = process.env.NODE_OPTIONS || '';
const hasMaxOldSpace = nodeOptions.includes('--max-old-space-size');
checks.push({
  name: 'System RAM & NODE_OPTIONS',
  required: '>= 8GB RAM + NODE_OPTIONS',
  detected: `${totalRamGb} GB RAM, NODE_OPTIONS="${nodeOptions}"`,
  status: hasMaxOldSpace && totalRamGb >= 8 ? 'PASS' : 'WARN',
  tip: hasMaxOldSpace
    ? 'V8 memory allocation properly configured.'
    : 'Set NODE_OPTIONS to avoid V8 Out-Of-Memory: $env:NODE_OPTIONS="--max-old-space-size=8192" (PowerShell)'
});

// Print Results
console.log('| Status | Dependency                  | Detected                  | Requirement            |');
console.log('|--------|-----------------------------|---------------------------|------------------------|');
for (const c of checks) {
  const statusBadge = c.status === 'PASS' ? '✔ PASS ' : c.status === 'WARN' ? '▲ WARN ' : '✖ FAIL ';
  console.log(`| ${statusBadge}| ${c.name.padEnd(28)}| ${c.detected.slice(0, 25).padEnd(26)}| ${c.required.padEnd(23)}|`);
}
console.log('\n--- Actionable Guidance ---');
for (const c of checks) {
  if (c.status !== 'PASS') {
    console.log(`• [${c.status}] ${c.name}: ${c.tip}`);
  }
}

if (!allPassed) {
  console.log('\n▲ Local machine is missing some build prerequisites for full local native compilation.');
  console.log('  -> TIP: Use the included GitHub Actions workflow (.github/workflows/build.yml) to compile');
  console.log('     clean, official binaries for Windows, macOS, and Linux in the cloud without local setup!\n');
} else {
  console.log('\n✔ All prerequisites satisfied for building Code - OSS locally!\n');
}
