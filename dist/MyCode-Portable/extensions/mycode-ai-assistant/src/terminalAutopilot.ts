import * as vscode from 'vscode';

export async function runTerminalAutopilot() {
  const quickActions: vscode.QuickPickItem[] = [
    { label: '🚀 Start Local Dev Server', description: 'npm run dev / npm start' },
    { label: '🛡 Kill Dangling Node/Port Processes', description: 'npx kill-port 3000 8080' },
    { label: '📦 Clean Reinstall Dependencies', description: 'rm -rf node_modules package-lock.json && npm install' },
    { label: '🌿 Create & Switch Git Feature Branch', description: 'git checkout -b feature/stark-update' },
    { label: '⚡ Run Test Suite with Coverage', description: 'npm test -- --coverage' },
    { label: '✏ Custom Natural Language Command...', description: 'Describe what you want executed in plain English' }
  ];

  const chosen = await vscode.window.showQuickPick(quickActions, {
    placeHolder: '⚡ Stark Terminal Autopilot: Choose a task or enter custom instruction'
  });

  if (!chosen) return;

  let commandToRun = '';

  if (chosen.label.includes('Start Local Dev Server')) {
    commandToRun = 'npm run dev';
  } else if (chosen.label.includes('Kill Dangling')) {
    commandToRun = 'npx kill-port 3000 5173 8080';
  } else if (chosen.label.includes('Clean Reinstall')) {
    commandToRun = 'npm clean-install';
  } else if (chosen.label.includes('Create & Switch')) {
    const branchName = await vscode.window.showInputBox({
      prompt: 'Branch name:',
      value: 'feature/stark-upgrade'
    });
    if (!branchName) return;
    commandToRun = `git checkout -b ${branchName}`;
  } else if (chosen.label.includes('Run Test Suite')) {
    commandToRun = 'npm test';
  } else {
    const customPrompt = await vscode.window.showInputBox({
      prompt: 'Tell Jarvis what you want to execute:',
      placeHolder: 'e.g. check open git status and diff'
    });
    if (!customPrompt) return;
    commandToRun = parseNaturalLanguageToCommand(customPrompt);
  }

  // Get or spawn terminal
  let terminal = vscode.window.terminals.find((t) => t.name === 'Stark Terminal Pilot');
  if (!terminal) {
    terminal = vscode.window.createTerminal({ name: 'Stark Terminal Pilot' });
  }

  terminal.show();
  terminal.sendText(commandToRun, true);
  vscode.window.showInformationMessage(`⚡ Jarvis Executing: \`${commandToRun}\``);
}

function parseNaturalLanguageToCommand(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes('kill') && (p.includes('port') || p.includes('3000'))) return 'npx kill-port 3000';
  if (p.includes('git') && p.includes('status')) return 'git status';
  if (p.includes('git') && p.includes('log')) return 'git log --oneline -n 10 --graph';
  if (p.includes('docker') && p.includes('ps')) return 'docker ps -a';
  if (p.includes('build')) return 'npm run build';
  if (p.includes('test')) return 'npm test';
  return `echo "[Stark Autopilot]: Executing task: ${prompt}" && ${prompt}`;
}
