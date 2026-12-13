#!/usr/bin/env node
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '..');
const cscPath = 'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe';
const iconPath = path.join(rootDir, 'resources', 'win32', 'code.ico');
const sourcePath = path.join(rootDir, 'scripts', 'Launcher.cs');
const outExePath = path.join(rootDir, 'MyCode.exe');

console.log('====================================================');
console.log('       Compiling Native Windows Desktop Executable   ');
console.log('====================================================\n');

if (!fs.existsSync(cscPath)) {
  console.error('✖ Could not find csc.exe compiler at:', cscPath);
  process.exit(1);
}

if (!fs.existsSync(iconPath)) {
  console.error('✖ Icon file missing:', iconPath);
  process.exit(1);
}

// Compile Launcher.cs with embedded icon and GUI subsystem
const cmd = `"${cscPath}" /target:winexe /win32icon:"${iconPath}" /out:"${outExePath}" "${sourcePath}"`;

console.log('Compiling MyCode.exe...');
try {
  execSync(cmd, { stdio: 'inherit' });
  console.log('\n✔ Successfully generated: MyCode.exe');
  console.log('• Embedded Icon: Tony Stark avatar (code.ico)');
  console.log('• Subsystem: Windows GUI (No command prompt popup)');
  console.log('• Location: ' + outExePath + '\n');
} catch (err) {
  console.error('✖ Compilation failed:', err.message);
  process.exit(1);
}
