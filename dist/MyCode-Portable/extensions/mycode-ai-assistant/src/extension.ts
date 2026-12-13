import * as vscode from 'vscode';
import { MyCodeAIAssistantViewProvider } from './aiAssistantViewProvider';
import { StarkInlineCompletionProvider } from './inlineCompletionProvider';
import { StarkHoverProvider } from './hoverProvider';
import { runStarkMagicEdit } from './magicEdit';
import { runTerminalAutopilot } from './terminalAutopilot';

let aiStatusBarItem: vscode.StatusBarItem;
let arcReactorStatusItem: vscode.StatusBarItem;
let homeStatusItem: vscode.StatusBarItem;

export function activate(context: vscode.ExtensionContext) {
  console.log('⚡ [Stark AI] Initializing Jarvis Copilot & Arc OS Architecture...');

  // 1. Register Webview Sidebar Provider
  const provider = new MyCodeAIAssistantViewProvider(context.extensionUri);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      MyCodeAIAssistantViewProvider.viewType,
      provider,
      {
        webviewOptions: {
          retainContextWhenHidden: true,
        },
      }
    )
  );

  // 2. Killer Feature 1: Native Inline Predictive Ghost Completions (Tab to Accept)
  const inlineProvider = new StarkInlineCompletionProvider();
  context.subscriptions.push(
    vscode.languages.registerInlineCompletionItemProvider(
      { pattern: '**' },
      inlineProvider
    )
  );

  // 3. Killer Feature 2: Stark Hover Architecture Inspector
  const hoverProvider = new StarkHoverProvider();
  context.subscriptions.push(
    vscode.languages.registerHoverProvider(
      { pattern: '**' },
      hoverProvider
    )
  );

  // 4. Killer Feature 3: Arc Reactor HUD & Home Page Status Bar
  homeStatusItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    1050
  );
  homeStatusItem.command = 'mycode.ai.openHome';
  homeStatusItem.text = '$(home) Stark Home';
  homeStatusItem.tooltip = 'Click to open Stark Industries Home Hub';
  homeStatusItem.show();
  context.subscriptions.push(homeStatusItem);

  arcReactorStatusItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    1000
  );
  arcReactorStatusItem.command = 'mycode.ai.magicEdit';
  arcReactorStatusItem.text = '⚡ Arc Reactor: 100% | Jarvis Online';
  arcReactorStatusItem.tooltip = 'Click for Stark Magic Edit (Ctrl+K)';
  arcReactorStatusItem.color = '#38bdf8';
  arcReactorStatusItem.show();
  context.subscriptions.push(arcReactorStatusItem);

  aiStatusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  aiStatusBarItem.command = 'mycode.ai.openChat';
  aiStatusBarItem.text = '$(sparkle) Stark AI';
  aiStatusBarItem.tooltip = 'Click to open Stark AI Assistant';
  aiStatusBarItem.show();
  context.subscriptions.push(aiStatusBarItem);

  // 5. Killer Feature 4: Magic In-Editor Diff Edit (Ctrl+K)
  context.subscriptions.push(
    vscode.commands.registerCommand('mycode.ai.magicEdit', async () => {
      await runStarkMagicEdit();
    })
  );

  // 6. Killer Feature 5: Natural Language Terminal Autopilot
  context.subscriptions.push(
    vscode.commands.registerCommand('mycode.ai.terminalAutopilot', async () => {
      await runTerminalAutopilot();
    })
  );

  // 7. Home Page Command
  context.subscriptions.push(
    vscode.commands.registerCommand('mycode.ai.openHome', async () => {
      await vscode.commands.executeCommand(
        'workbench.action.openWalkthrough',
        'mycode.mycode-ai-assistant#starkHome',
        false
      );
    })
  );

  // 8. Core Assistant Commands
  context.subscriptions.push(
    vscode.commands.registerCommand('mycode.ai.openChat', async () => {
      await vscode.commands.executeCommand('mycode.aiAssistantView.focus');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('mycode.ai.explain', () => {
      provider.triggerCommand('explain');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('mycode.ai.refactor', () => {
      provider.triggerCommand('refactor');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('mycode.ai.generateTests', () => {
      provider.triggerCommand('generateTests');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('mycode.ai.fixBugs', () => {
      provider.triggerCommand('fixBugs');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('mycode.ai.newTerminal', () => {
      const terminal = vscode.window.createTerminal({
        name: 'Stark Managed Shell',
      });
      terminal.show();
    })
  );

  // ALWAYS open Stark Home Page on startup instead of any code file
  setTimeout(() => {
    vscode.commands.executeCommand(
      'workbench.action.openWalkthrough',
      'mycode.mycode-ai-assistant#starkHome',
      false
    );
  }, 350);

  console.log('✔ [Stark AI] All unique capabilities online. Home Page set as default.');
}

export function deactivate() {
  console.log('🛑 [Stark AI] Shutting down subsystem...');
  if (aiStatusBarItem) aiStatusBarItem.dispose();
  if (arcReactorStatusItem) arcReactorStatusItem.dispose();
  if (homeStatusItem) homeStatusItem.dispose();
}
