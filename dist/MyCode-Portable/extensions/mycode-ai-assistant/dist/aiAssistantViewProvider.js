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
exports.MyCodeAIAssistantViewProvider = void 0;
const vscode = __importStar(require("vscode"));
const aiService_1 = require("./aiService");
class MyCodeAIAssistantViewProvider {
    _extensionUri;
    static viewType = 'mycode.aiAssistantView';
    _view;
    _aiService;
    constructor(_extensionUri) {
        this._extensionUri = _extensionUri;
        this._aiService = new aiService_1.AIService();
    }
    resolveWebviewView(webviewView, _context, _token) {
        this._view = webviewView;
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri],
        };
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
        // Set up message bridge between Webview UI and Extension Host Node.js backend
        webviewView.webview.onDidReceiveMessage(async (message) => {
            switch (message.type) {
                case 'userQuery': {
                    await this._handleUserQuery(message.text, message.messageId);
                    break;
                }
                case 'applyCode': {
                    await this._applyCodeToEditor(message.code, message.mode);
                    break;
                }
                case 'runInTerminal': {
                    this._executeInTerminal(message.command);
                    break;
                }
                case 'searchWorkspace': {
                    await this._searchWorkspaceFiles(message.pattern);
                    break;
                }
                case 'triggerCommand': {
                    if (message.command) {
                        vscode.commands.executeCommand(message.command);
                    }
                    break;
                }
                case 'refreshContext': {
                    this._sendActiveContext();
                    break;
                }
            }
        });
        // Notify webview of active editor changes
        vscode.window.onDidChangeActiveTextEditor(() => this._sendActiveContext());
        vscode.window.onDidChangeTextEditorSelection(() => this._sendActiveContext());
        // Initial context push
        setTimeout(() => this._sendActiveContext(), 500);
    }
    _sendActiveContext() {
        if (!this._view)
            return;
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            this._view.webview.postMessage({
                type: 'editorContext',
                context: null,
            });
            return;
        }
        const document = editor.document;
        const selection = editor.selection;
        const selectedText = document.getText(selection);
        this._view.webview.postMessage({
            type: 'editorContext',
            context: {
                fileName: document.fileName.split(/[\\/]/).pop(),
                fullPath: document.fileName,
                language: document.languageId,
                hasSelection: !selection.isEmpty,
                selectedText: selectedText || undefined,
                lineCount: document.lineCount,
            },
        });
    }
    async _handleUserQuery(query, messageId) {
        if (!this._view)
            return;
        const editor = vscode.window.activeTextEditor;
        let contextCode = undefined;
        if (editor) {
            const selection = editor.document.getText(editor.selection);
            contextCode = selection || editor.document.getText();
            // Cap at 4000 characters to prevent huge token limits
            if (contextCode.length > 4000) {
                contextCode = contextCode.substring(0, 4000) + '\n// ... [truncated for context limit]';
            }
        }
        this._view.webview.postMessage({
            type: 'streamStart',
            messageId,
        });
        await this._aiService.streamChat(query, [], contextCode, (chunk) => {
            this._view?.webview.postMessage({
                type: 'streamChunk',
                messageId,
                chunk,
            });
        });
        this._view.webview.postMessage({
            type: 'streamEnd',
            messageId,
        });
    }
    /**
     * Applies code edits directly into active Monaco Editor buffer
     * Preserves native Undo/Redo stack via editor.edit()
     */
    async _applyCodeToEditor(code, mode) {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showWarningMessage('No active editor open to insert code.');
            return;
        }
        await editor.edit((editBuilder) => {
            if (mode === 'replace' && !editor.selection.isEmpty) {
                editBuilder.replace(editor.selection, code);
            }
            else {
                editBuilder.insert(editor.selection.active, code);
            }
        });
        vscode.window.showInformationMessage('Code applied to active Monaco buffer.');
    }
    /**
     * Spawns or reuses a node-pty shell in the bottom panel
     */
    _executeInTerminal(command) {
        let terminal = vscode.window.terminals.find((t) => t.name === 'MyCode AI Terminal');
        if (!terminal) {
            terminal = vscode.window.createTerminal({
                name: 'MyCode AI Terminal',
            });
        }
        terminal.show();
        terminal.sendText(command, true);
    }
    /**
     * Instant workspace ripgrep search
     */
    async _searchWorkspaceFiles(pattern) {
        if (!this._view)
            return;
        const files = await vscode.workspace.findFiles(pattern || '**/*', '**/node_modules/**', 20);
        const results = files.map((f) => vscode.workspace.asRelativePath(f));
        this._view.webview.postMessage({
            type: 'searchResults',
            results,
        });
    }
    triggerCommand(action) {
        if (!this._view)
            return;
        this._view.show?.(true);
        const prompts = {
            explain: 'Please explain this selected code and highlight any architectural patterns or edge cases.',
            refactor: 'Please refactor this selected code for optimal performance, strict typing, and clean code principles.',
            generateTests: 'Please generate comprehensive unit tests covering happy paths and error conditions.',
            fixBugs: 'Please inspect this code for potential memory leaks, unhandled exceptions, and edge case bugs.',
        };
        const text = prompts[action];
        const messageId = 'cmd_' + Date.now();
        this._view.webview.postMessage({
            type: 'injectedPrompt',
            text,
            messageId,
        });
        this._handleUserQuery(text, messageId);
    }
    _getHtmlForWebview(webview) {
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview', 'main.js'));
        const logoUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'resources', 'logo.png'));
        const nonce = getNonce();
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data: vscode-resource: vscode-webview: *; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MyCode AI Assistant</title>
  <style>
    :root {
      --bg: var(--vscode-sideBar-background, #18181b);
      --fg: var(--vscode-sideBar-foreground, #f4f4f5);
      --border: var(--vscode-sideBarSectionHeader-border, #27272a);
      --btn-bg: var(--vscode-button-background, #3b82f6);
      --btn-fg: var(--vscode-button-foreground, #ffffff);
      --btn-hover: var(--vscode-button-hoverBackground, #2563eb);
      --input-bg: var(--vscode-input-background, #27272a);
      --input-fg: var(--vscode-input-foreground, #ffffff);
      --badge-bg: var(--vscode-badge-background, #4f46e5);
      --code-bg: var(--vscode-editor-background, #09090b);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--fg);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 13px;
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }
    header {
      padding: 10px 12px;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: linear-gradient(180deg, rgba(56,189,248,0.08) 0%, rgba(0,0,0,0) 100%);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      font-size: 13px;
      letter-spacing: 0.5px;
      color: #38bdf8;
    }
    .badge {
      font-size: 10px;
      padding: 2px 8px;
      border-radius: 9999px;
      background: rgba(56, 189, 248, 0.15);
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.4);
      display: flex;
      align-items: center;
      gap: 4px;
      font-weight: 600;
    }
    .pulse-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #00f0ff;
      box-shadow: 0 0 8px #00f0ff;
      animation: pulse 1.8s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.85); }
    }
    .mode-tabs {
      display: flex;
      border-bottom: 1px solid var(--border);
      background: rgba(0,0,0,0.3);
    }
    .mode-tab {
      flex: 1;
      text-align: center;
      padding: 6px 0;
      font-size: 11px;
      color: #94a3b8;
      cursor: pointer;
      border-bottom: 2px solid transparent;
      transition: all 0.2s;
    }
    .mode-tab.active {
      color: #38bdf8;
      font-weight: 600;
      border-bottom-color: #38bdf8;
      background: rgba(56, 189, 248, 0.05);
    }
    .context-bar {
      padding: 6px 12px;
      background: rgba(0,0,0,0.2);
      border-bottom: 1px solid var(--border);
      font-size: 11px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .context-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: var(--input-bg);
      padding: 2px 8px;
      border-radius: 4px;
      max-width: 220px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .msg {
      padding: 8px 12px;
      border-radius: 6px;
      line-height: 1.5;
      font-size: 12px;
      max-width: 100%;
      word-break: break-word;
    }
    .msg.user {
      align-self: flex-end;
      background: #2563eb;
      color: #ffffff;
      border-bottom-right-radius: 1px;
    }
    .msg.assistant {
      align-self: flex-start;
      background: var(--input-bg);
      border: 1px solid var(--border);
      border-bottom-left-radius: 1px;
      width: 100%;
    }
    .quick-actions {
      display: flex;
      gap: 6px;
      padding: 6px 12px;
      overflow-x: auto;
      border-top: 1px solid var(--border);
      background: rgba(0,0,0,0.1);
    }
    .quick-btn {
      background: var(--input-bg);
      color: var(--fg);
      border: 1px solid var(--border);
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s ease;
    }
    .quick-btn:hover {
      background: var(--btn-hover);
      color: #fff;
    }
    .input-box {
      padding: 10px 12px;
      border-top: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 8px;
      background: var(--bg);
    }
    textarea {
      width: 100%;
      background: var(--input-bg);
      color: var(--input-fg);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 8px;
      font-size: 12px;
      font-family: inherit;
      resize: none;
      outline: none;
      min-height: 48px;
    }
    textarea:focus {
      border-color: #60a5fa;
    }
    .action-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .btn-send {
      background: var(--btn-bg);
      color: var(--btn-fg);
      border: none;
      border-radius: 4px;
      padding: 6px 14px;
      font-size: 12px;
      cursor: pointer;
      font-weight: 500;
    }
    .btn-send:hover {
      background: var(--btn-hover);
    }
    pre {
      background: var(--code-bg);
      padding: 8px;
      border-radius: 4px;
      margin: 8px 0;
      overflow-x: auto;
      border: 1px solid var(--border);
      position: relative;
    }
    code {
      font-family: Consolas, "Courier New", monospace;
      font-size: 11.5px;
    }
    .code-actions {
      display: flex;
      gap: 4px;
      margin-top: 6px;
    }
    .code-btn {
      font-size: 10px;
      padding: 2px 6px;
      background: #3f3f46;
      color: #fff;
      border: none;
      border-radius: 3px;
      cursor: pointer;
    }
    .code-btn:hover { background: #52525b; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <img src="${logoUri}" alt="Stark" style="width:26px; height:26px; border-radius:50%; border:1.5px solid #38bdf8; box-shadow:0 0 10px rgba(56,189,248,0.5); object-fit:cover;" />
      <span>STARK AI</span>
    </div>
    <span class="badge"><span class="pulse-dot"></span> JARVIS Online</span>
  </header>

  <div class="mode-tabs">
    <div class="mode-tab active" data-tab="chat">💬 Copilot</div>
    <div class="mode-tab" data-tab="reactor">⚡ Code Reactor</div>
    <div class="mode-tab" data-tab="pulse">📊 Pulse</div>
  </div>

  <div class="context-bar" id="context-bar">
    <span class="context-pill" id="context-file">No active file</span>
    <span id="selection-status"></span>
  </div>

  <div class="quick-actions">
    <button class="quick-btn" data-action="magic">⚡ Magic Edit</button>
    <button class="quick-btn" data-action="autopilot">🚀 Autopilot</button>
    <button class="quick-btn" data-action="explain">Explain</button>
    <button class="quick-btn" data-action="refactor">Refactor</button>
    <button class="quick-btn" data-action="tests">Unit Tests</button>
  </div>

  <div id="chat-messages">
    <div class="msg assistant">
      <strong>Welcome back, boss.</strong><br>
      Stark AI copilot is online. I'm connected to your active Monaco editor and managed terminal. What are we building today?
    </div>
  </div>

  <div class="input-box">
    <textarea id="prompt-input" placeholder="Ask AI to write code, debug, or run terminal commands... (Ctrl+Enter to send)"></textarea>
    <div class="action-row">
      <span style="font-size: 11px; opacity: 0.7;">Ctrl + Enter</span>
      <button class="btn-send" id="btn-send">Send</button>
    </div>
  </div>

  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
    }
}
exports.MyCodeAIAssistantViewProvider = MyCodeAIAssistantViewProvider;
function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
//# sourceMappingURL=aiAssistantViewProvider.js.map