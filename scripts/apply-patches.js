#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const upstreamDir = path.join(rootDir, 'upstream', 'vscode');
const patchesDir = path.join(rootDir, 'patches', 'workbench');

if (!fs.existsSync(upstreamDir)) {
  console.log('Upstream directory not found; skipping patch step.');
  process.exit(0);
}

const patchFiles = fs.readdirSync(patchesDir).filter((f) => f.endsWith('.patch'));

for (const patch of patchFiles) {
  const patchPath = path.join(patchesDir, patch);
  console.log(`Applying patch: ${patch}...`);
  try {
    execSync(`git apply --check "${patchPath}"`, { cwd: upstreamDir, stdio: 'pipe' });
    execSync(`git apply "${patchPath}"`, { cwd: upstreamDir, stdio: 'inherit' });
    console.log(`✔ Applied ${patch}`);
  } catch (err) {
    console.warn(`▲ Could not apply ${patch} cleanly (may already be applied or upstream code changed).`);
  }
}
