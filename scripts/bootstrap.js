#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const upstreamDir = path.join(rootDir, 'upstream', 'vscode');
const targetVersion = process.env.VSCODE_VERSION || '1.96.2';

console.log('====================================================');
console.log(`  Bootstrapping MyCode IDE based on Code - OSS v${targetVersion}  `);
console.log('====================================================\n');

function run(cmd, cwd = rootDir) {
  console.log(`> ${cmd} (cwd: ${path.relative(rootDir, cwd) || '.'})`);
  execSync(cmd, { cwd, stdio: 'inherit' });
}

async function main() {
  // 1. Prepare upstream directory
  if (!fs.existsSync(path.join(rootDir, 'upstream'))) {
    fs.mkdirSync(path.join(rootDir, 'upstream'), { recursive: true });
  }

  // 2. Clone Code - OSS if not present
  if (!fs.existsSync(path.join(upstreamDir, '.git'))) {
    console.log(`\n[1/5] Cloning microsoft/vscode at tag ${targetVersion}...`);
    try {
      run(`git clone --depth 1 --branch ${targetVersion} https://github.com/microsoft/vscode.git upstream/vscode`);
    } catch (err) {
      console.warn('Clone failed (possibly due to network or offline mode).');
      console.warn('If you have already downloaded the source, extract it into upstream/vscode.');
      return;
    }
  } else {
    console.log('\n[1/5] Upstream Code - OSS source is already present.');
  }

  // 3. Inject product.json
  console.log('\n[2/5] Injecting custom product.json & branding...');
  const customProduct = fs.readFileSync(path.join(rootDir, 'product.json'), 'utf8');
  fs.writeFileSync(path.join(upstreamDir, 'product.json'), customProduct, 'utf8');
  console.log('✔ Replaced product.json with Open VSX and MyCode branding.');

  // 4. Inject Built-in Extension
  console.log('\n[3/5] Injecting built-in extension (mycode-ai-assistant)...');
  const srcExtDir = path.join(rootDir, 'extensions', 'mycode-ai-assistant');
  const destExtDir = path.join(upstreamDir, 'extensions', 'mycode-ai-assistant');

  if (fs.existsSync(destExtDir)) {
    fs.rmSync(destExtDir, { recursive: true, force: true });
  }
  fs.cpSync(srcExtDir, destExtDir, { recursive: true });
  console.log('✔ Injected extensions/mycode-ai-assistant into upstream/vscode/extensions.');

  // Register in upstream build/gulpfile.extensions.js if present
  const gulpExtPath = path.join(upstreamDir, 'build', 'gulpfile.extensions.js');
  if (fs.existsSync(gulpExtPath)) {
    let content = fs.readFileSync(gulpExtPath, 'utf8');
    if (!content.includes('mycode-ai-assistant')) {
      content = content.replace(
        /(const builtInExtensions = \[)/,
        `$1\n\t'mycode-ai-assistant',`
      );
      fs.writeFileSync(gulpExtPath, content, 'utf8');
      console.log('✔ Registered mycode-ai-assistant in build/gulpfile.extensions.js');
    }
  }

  // 5. Apply Patches
  console.log('\n[4/5] Applying workbench patches...');
  try {
    require('./apply-patches');
  } catch (e) {
    console.warn('Patch application warning:', e.message);
  }

  // 6. Install dependencies
  console.log('\n[5/5] Installing dependencies with Yarn Classic...');
  console.log('Enforcing NODE_OPTIONS="--max-old-space-size=8192"');
  process.env.NODE_OPTIONS = '--max-old-space-size=8192';

  try {
    run('yarn', upstreamDir);
    console.log('\n🎉 MyCode IDE bootstrap completed successfully!');
    console.log('Run "npm run dev" to launch the incremental watch compiler.');
  } catch (err) {
    console.error('\n✖ Yarn install encountered an issue. Please run "npm run check" for diagnostics.');
  }
}

main().catch(console.error);
