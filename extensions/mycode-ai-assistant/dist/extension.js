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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const aiAssistantViewProvider_1 = require("./aiAssistantViewProvider");
const inlineCompletionProvider_1 = require("./inlineCompletionProvider");
const hoverProvider_1 = require("./hoverProvider");
const magicEdit_1 = require("./magicEdit");
const terminalAutopilot_1 = require("./terminalAutopilot");
let aiStatusBarItem;
let arcReactorStatusItem;
let homeStatusItem;
function activate(context) {
    console.log('⚡ [Stark AI] Initializing Jarvis Copilot & Arc OS Architecture...');
    // 1. Register Webview Sidebar Provider
    const provider = new aiAssistantViewProvider_1.MyCodeAIAssistantViewProvider(context.extensionUri);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider(aiAssistantViewProvider_1.MyCodeAIAssistantViewProvider.viewType, provider, {
        webviewOptions: {
            retainContextWhenHidden: true,
        },
    }));
    // 2. Killer Feature 1: Native Inline Predictive Ghost Completions (Tab to Accept)
    const inlineProvider = new inlineCompletionProvider_1.StarkInlineCompletionProvider();
    context.subscriptions.push(vscode.languages.registerInlineCompletionItemProvider({ pattern: '**' }, inlineProvider));
    // 3. Killer Feature 2: Stark Hover Architecture Inspector
    const hoverProvider = new hoverProvider_1.StarkHoverProvider();
    context.subscriptions.push(vscode.languages.registerHoverProvider({ pattern: '**' }, hoverProvider));
    // 4. Killer Feature 3: Arc Reactor HUD & Home Page Status Bar
    homeStatusItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 1050);
    homeStatusItem.command = 'mycode.ai.openHome';
    homeStatusItem.text = '$(home) Stark Home';
    homeStatusItem.tooltip = 'Click to open Stark Industries Home Hub';
    homeStatusItem.show();
    context.subscriptions.push(homeStatusItem);
    arcReactorStatusItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 1000);
    arcReactorStatusItem.command = 'mycode.ai.magicEdit';
    arcReactorStatusItem.text = '⚡ Arc Reactor: 100% | Jarvis Online';
    arcReactorStatusItem.tooltip = 'Click for Stark Magic Edit (Ctrl+K)';
    arcReactorStatusItem.color = '#38bdf8';
    arcReactorStatusItem.show();
    context.subscriptions.push(arcReactorStatusItem);
    aiStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    aiStatusBarItem.command = 'mycode.ai.openChat';
    aiStatusBarItem.text = '$(sparkle) Stark AI';
    aiStatusBarItem.tooltip = 'Click to open Stark AI Assistant';
    aiStatusBarItem.show();
    context.subscriptions.push(aiStatusBarItem);
    // 5. Killer Feature 4: Magic In-Editor Diff Edit (Ctrl+K)
    context.subscriptions.push(vscode.commands.registerCommand('mycode.ai.magicEdit', async () => {
        await (0, magicEdit_1.runStarkMagicEdit)();
    }));
    // 6. Killer Feature 5: Natural Language Terminal Autopilot
    context.subscriptions.push(vscode.commands.registerCommand('mycode.ai.terminalAutopilot', async () => {
        await (0, terminalAutopilot_1.runTerminalAutopilot)();
    }));
    // 7. Home Page Command
    context.subscriptions.push(vscode.commands.registerCommand('mycode.ai.openHome', async () => {
        await vscode.commands.executeCommand('workbench.action.openWalkthrough', 'mycode.mycode-ai-assistant#starkHome', false);
    }));
    // 8. Core Assistant Commands
    context.subscriptions.push(vscode.commands.registerCommand('mycode.ai.openChat', async () => {
        await vscode.commands.executeCommand('mycode.aiAssistantView.focus');
    }));
    context.subscriptions.push(vscode.commands.registerCommand('mycode.ai.explain', () => {
        provider.triggerCommand('explain');
    }));
    context.subscriptions.push(vscode.commands.registerCommand('mycode.ai.refactor', () => {
        provider.triggerCommand('refactor');
    }));
    context.subscriptions.push(vscode.commands.registerCommand('mycode.ai.generateTests', () => {
        provider.triggerCommand('generateTests');
    }));
    context.subscriptions.push(vscode.commands.registerCommand('mycode.ai.fixBugs', () => {
        provider.triggerCommand('fixBugs');
    }));
    context.subscriptions.push(vscode.commands.registerCommand('mycode.ai.newTerminal', () => {
        const terminal = vscode.window.createTerminal({
            name: 'Stark Managed Shell',
        });
        terminal.show();
    }));
    // ALWAYS open Stark Home Page on startup instead of any code file
    setTimeout(() => {
        vscode.commands.executeCommand('workbench.action.openWalkthrough', 'mycode.mycode-ai-assistant#starkHome', false);
    }, 350);
    console.log('✔ [Stark AI] All unique capabilities online. Home Page set as default.');
}
function deactivate() {
    console.log('🛑 [Stark AI] Shutting down subsystem...');
    if (aiStatusBarItem)
        aiStatusBarItem.dispose();
    if (arcReactorStatusItem)
        arcReactorStatusItem.dispose();
    if (homeStatusItem)
        homeStatusItem.dispose();
}
//# sourceMappingURL=extension.js.map