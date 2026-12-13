"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.runTerminalAutopilot = runTerminalAutopilot;
const vscode = __importStar(require("vscode"));
async function runTerminalAutopilot() {
    const quickActions = [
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
    if (!chosen)
        return;
    let commandToRun = '';
    if (chosen.label.includes('Start Local Dev Server')) {
        commandToRun = 'npm run dev';
    }
    else if (chosen.label.includes('Kill Dangling')) {
        commandToRun = 'npx kill-port 3000 5173 8080';
    }
    else if (chosen.label.includes('Clean Reinstall')) {
        commandToRun = 'npm clean-install';
    }
    else if (chosen.label.includes('Create & Switch')) {
        const branchName = await vscode.window.showInputBox({
            prompt: 'Branch name:',
            value: 'feature/stark-upgrade'
        });
        if (!branchName)
            return;
        commandToRun = `git checkout -b ${branchName}`;
    }
    else if (chosen.label.includes('Run Test Suite')) {
        commandToRun = 'npm test';
    }
    else {
        const customPrompt = await vscode.window.showInputBox({
            prompt: 'Tell Jarvis what you want to execute:',
            placeHolder: 'e.g. check open git status and diff'
        });
        if (!customPrompt)
            return;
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
function parseNaturalLanguageToCommand(prompt) {
    const p = prompt.toLowerCase();
    if (p.includes('kill') && (p.includes('port') || p.includes('3000')))
        return 'npx kill-port 3000';
    if (p.includes('git') && p.includes('status'))
        return 'git status';
    if (p.includes('git') && p.includes('log'))
        return 'git log --oneline -n 10 --graph';
    if (p.includes('docker') && p.includes('ps'))
        return 'docker ps -a';
    if (p.includes('build'))
        return 'npm run build';
    if (p.includes('test'))
        return 'npm test';
    return `echo "[Stark Autopilot]: Executing task: ${prompt}" && ${prompt}`;
}
//# sourceMappingURL=terminalAutopilot.js.map