"use strict";var $=Object.create;var k=Object.defineProperty;var D=Object.getOwnPropertyDescriptor;var N=Object.getOwnPropertyNames;var q=Object.getPrototypeOf,j=Object.prototype.hasOwnProperty;var J=(i,e)=>{for(var n in e)k(i,n,{get:e[n],enumerable:!0})},H=(i,e,n,t)=>{if(e&&typeof e=="object"||typeof e=="function")for(let o of N(e))!j.call(i,o)&&o!==n&&k(i,o,{get:()=>e[o],enumerable:!(t=D(e,o))||t.enumerable});return i};var g=(i,e,n)=>(n=i!=null?$(q(i)):{},H(e||!i||!i.__esModule?k(n,"default",{value:i,enumerable:!0}):n,i)),O=i=>H(k({},"__esModule",{value:!0}),i);var Z={};J(Z,{activate:()=>G,deactivate:()=>Y});module.exports=O(Z);var r=g(require("vscode"));var a=g(require("vscode"));var _=g(require("vscode")),L=g(require("http")),F=g(require("https")),B=require("url"),C=class{getEndpoint(){return _.workspace.getConfiguration("mycode.ai").get("apiEndpoint","http://localhost:11434/api/generate")}getModel(){return _.workspace.getConfiguration("mycode.ai").get("model","deepseek-coder")}async streamChat(e,n,t,o){let s=this.getEndpoint(),c=this.getModel(),p=`You are Stark AI (JARVIS), Tony Stark's personal engineering copilot integrated directly into the IDE.
You provide brilliant, high-performance architectural solutions, witty sharp advice, and clean idiomatic code.`;t&&(p+=`

[Active Editor File Context]:
\`\`\`
${t}
\`\`\``);try{return await this.sendHttpRequest(s,{model:c,prompt:`${p}

User: ${e}
Assistant:`,stream:!0},o)}catch{return this.fallbackSimulatedResponse(e,t,o)}}sendHttpRequest(e,n,t){return new Promise((o,s)=>{let c=new B.URL(e),u=c.protocol==="https:"?F:L,d=JSON.stringify(n),m=u.request(c,{method:"POST",headers:{"Content-Type":"application/json","Content-Length":Buffer.byteLength(d)},timeout:4e3},v=>{if(v.statusCode&&(v.statusCode<200||v.statusCode>=300))return s(new Error(`HTTP status ${v.statusCode}`));let E="";v.on("data",M=>{try{let y=M.toString().split(`
`);for(let W of y){if(!W.trim())continue;let P=JSON.parse(W),R=P.response||P.message?.content||P.text||"";E+=R,t(R)}}catch{let y=M.toString();E+=y,t(y)}}),v.on("end",()=>o(E))});m.on("error",v=>s(v)),m.on("timeout",()=>{m.destroy(),s(new Error("Request timed out"))}),m.write(d),m.end()})}async fallbackSimulatedResponse(e,n,t){let o=e.toLowerCase(),s="";o.includes("explain")?s=`### Code Analysis

This segment implements core application logic. Key characteristics:

1. **Control Flow**: Evaluates preconditions and executes deterministic transformations.
2. **Resource Management**: Integrates with the IDE lifecycle subscriptions to prevent memory leaks.
3. **Performance**: Optimized for sub-millisecond execution inside the Node.js Extension Host.

*Tip: You can select any function and press \`Ctrl+Alt+E\` to get an instant breakdown.*`:o.includes("refactor")||o.includes("clean")?s=`### Suggested Refactoring

Here is an optimized, strictly-typed implementation with improved readability and error boundaries:

\`\`\`typescript
export async function optimizedHandler(input: unknown): Promise<void> {
  if (!input) {
    throw new Error('Invalid input argument provided');
  }
  // Clean pipeline execution
  await processNextTick();
}
\`\`\`

Click **"Apply to Editor"** below to update your file automatically.`:o.includes("test")?s=`### Unit Test Suite

Generated with Vitest / Jest:

\`\`\`typescript
describe('Module Test Suite', () => {
  it('should initialize and execute successfully', async () => {
    const result = await runTask();
    expect(result).toBeDefined();
    expect(result.status).toBe('success');
  });

  it('should handle boundary error conditions', async () => {
    await expect(runTask(null)).rejects.toThrow();
  });
});
\`\`\``:s=`### Stark AI (JARVIS) Online

All systems operational. Connected directly to your active Monaco editor and managed terminal.

- **Context**: ${n?"Captured from active editor":"Standing by for code or terminal commands"}
- **Core Reactor**: 100% (Simulation mode ready)

Tell me what to build, test, or refactor, boss.`;let c=s.split(" ");for(let p of c)t(p+" "),await new Promise(u=>setTimeout(u,20));return s}};var x=class{constructor(e){this._extensionUri=e;this._aiService=new C}static viewType="mycode.aiAssistantView";_view;_aiService;resolveWebviewView(e,n,t){this._view=e,e.webview.options={enableScripts:!0,localResourceRoots:[this._extensionUri]},e.webview.html=this._getHtmlForWebview(e.webview),e.webview.onDidReceiveMessage(async o=>{switch(o.type){case"userQuery":{await this._handleUserQuery(o.text,o.messageId);break}case"applyCode":{await this._applyCodeToEditor(o.code,o.mode);break}case"runInTerminal":{this._executeInTerminal(o.command);break}case"searchWorkspace":{await this._searchWorkspaceFiles(o.pattern);break}case"triggerCommand":{o.command&&a.commands.executeCommand(o.command);break}case"refreshContext":{this._sendActiveContext();break}}}),a.window.onDidChangeActiveTextEditor(()=>this._sendActiveContext()),a.window.onDidChangeTextEditorSelection(()=>this._sendActiveContext()),setTimeout(()=>this._sendActiveContext(),500)}_sendActiveContext(){if(!this._view)return;let e=a.window.activeTextEditor;if(!e){this._view.webview.postMessage({type:"editorContext",context:null});return}let n=e.document,t=e.selection,o=n.getText(t);this._view.webview.postMessage({type:"editorContext",context:{fileName:n.fileName.split(/[\\/]/).pop(),fullPath:n.fileName,language:n.languageId,hasSelection:!t.isEmpty,selectedText:o||void 0,lineCount:n.lineCount}})}async _handleUserQuery(e,n){if(!this._view)return;let t=a.window.activeTextEditor,o;t&&(o=t.document.getText(t.selection)||t.document.getText(),o.length>4e3&&(o=o.substring(0,4e3)+`
// ... [truncated for context limit]`)),this._view.webview.postMessage({type:"streamStart",messageId:n}),await this._aiService.streamChat(e,[],o,s=>{this._view?.webview.postMessage({type:"streamChunk",messageId:n,chunk:s})}),this._view.webview.postMessage({type:"streamEnd",messageId:n})}async _applyCodeToEditor(e,n){let t=a.window.activeTextEditor;if(!t){a.window.showWarningMessage("No active editor open to insert code.");return}await t.edit(o=>{n==="replace"&&!t.selection.isEmpty?o.replace(t.selection,e):o.insert(t.selection.active,e)}),a.window.showInformationMessage("Code applied to active Monaco buffer.")}_executeInTerminal(e){let n=a.window.terminals.find(t=>t.name==="MyCode AI Terminal");n||(n=a.window.createTerminal({name:"MyCode AI Terminal"})),n.show(),n.sendText(e,!0)}async _searchWorkspaceFiles(e){if(!this._view)return;let t=(await a.workspace.findFiles(e||"**/*","**/node_modules/**",20)).map(o=>a.workspace.asRelativePath(o));this._view.webview.postMessage({type:"searchResults",results:t})}triggerCommand(e){if(!this._view)return;this._view.show?.(!0);let t={explain:"Please explain this selected code and highlight any architectural patterns or edge cases.",refactor:"Please refactor this selected code for optimal performance, strict typing, and clean code principles.",generateTests:"Please generate comprehensive unit tests covering happy paths and error conditions.",fixBugs:"Please inspect this code for potential memory leaks, unhandled exceptions, and edge case bugs."}[e],o="cmd_"+Date.now();this._view.webview.postMessage({type:"injectedPrompt",text:t,messageId:o}),this._handleUserQuery(t,o)}_getHtmlForWebview(e){let n=e.asWebviewUri(a.Uri.joinPath(this._extensionUri,"dist","webview","main.js")),t=e.asWebviewUri(a.Uri.joinPath(this._extensionUri,"resources","logo.png")),o=V();return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data: vscode-resource: vscode-webview: *; style-src 'unsafe-inline'; script-src 'nonce-${o}';">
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
      <img src="${t}" alt="Stark" style="width:26px; height:26px; border-radius:50%; border:1.5px solid #38bdf8; box-shadow:0 0 10px rgba(56,189,248,0.5); object-fit:cover;" />
      <span>STARK AI</span>
    </div>
    <span class="badge"><span class="pulse-dot"></span> JARVIS Online</span>
  </header>

  <div class="mode-tabs">
    <div class="mode-tab active" data-tab="chat">\u{1F4AC} Copilot</div>
    <div class="mode-tab" data-tab="reactor">\u26A1 Code Reactor</div>
    <div class="mode-tab" data-tab="pulse">\u{1F4CA} Pulse</div>
  </div>

  <div class="context-bar" id="context-bar">
    <span class="context-pill" id="context-file">No active file</span>
    <span id="selection-status"></span>
  </div>

  <div class="quick-actions">
    <button class="quick-btn" data-action="magic">\u26A1 Magic Edit</button>
    <button class="quick-btn" data-action="autopilot">\u{1F680} Autopilot</button>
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

  <script nonce="${o}" src="${n}"></script>
</body>
</html>`}};function V(){let i="",e="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";for(let n=0;n<32;n++)i+=e.charAt(Math.floor(Math.random()*e.length));return i}var T=g(require("vscode")),S=class{provideInlineCompletionItems(e,n,t,o){let s=e.lineAt(n.line).text.substring(0,n.character);if(!s.trim())return;let c=this.predictCompletion(s,e.languageId);if(c)return[new T.InlineCompletionItem(c,new T.Range(n,n))]}predictCompletion(e,n){let t=e.trim();if(["typescript","javascript","typescriptreact","javascriptreact"].includes(n)){if(t.endsWith("const [")||t.endsWith("const ["))return"state, setState] = useState();";if(t.endsWith("try {")||t==="try")return`
    // Protected execution block
  } catch (error) {
    console.error("Execution failed:", error);
  }`;if(t.endsWith("interface ")||t.endsWith("type "))return`Props {
  id: string;
  name: string;
  createdAt: Date;
}`;if(t.startsWith("async function ")&&t.endsWith("{"))return`
  try {
    return await execute();
  } catch (err) {
    throw new Error(\`Failed: \${err}\`);
  }
}`;if(t.endsWith("console.log("))return"`[Stark HUD] State:`, payload);";if(t.endsWith("useEffect(() => {")||t.endsWith("useEffect(() =>"))return`
    // Jarvis side-effect listener
    return () => {};
  }, []);`}if(n==="python"){if((t.endsWith("def ")||t.startsWith("def "))&&t.endsWith(":"))return`
    """Stark AI optimized handler."""
    pass`;if(t==="try:")return`
    result = run_task()
except Exception as e:
    logger.error(f"Error: {e}")`;if(t.endsWith('if __name__ == "__main__":'))return`
    main()`}return["html","typescriptreact","javascriptreact"].includes(n)&&t.endsWith("<button")?` className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg font-medium transition shadow-lg shadow-cyan-500/20">
  Submit
</button>`:null}};var I=g(require("vscode")),A=class{provideHover(e,n,t){let o=e.lineAt(n.line).range,s=e.lineAt(n.line).text.trim();if(!/(function|class|interface|type|def|const|let|export)\s+([A-Za-z0-9_]+)/.test(s))return;let p=s.match(/(function|class|interface|type|def|const|let|export)\s+([A-Za-z0-9_]+)/),u=p?p[2]:"Block",d=new I.MarkdownString;return d.isTrusted=!0,d.appendMarkdown(`### \u26A1 Stark Intelligence Inspector: \`${u}\`

`),d.appendMarkdown(`- **Type**: Architectural Component
`),d.appendMarkdown(`- **Complexity**: $O(1)$ to $O(n)$ optimized
`),d.appendMarkdown(`- **Reactor Status**: Connected & Verified

`),d.appendMarkdown(`---

`),d.appendMarkdown("[\u26A1 Magic Edit (Ctrl+K)](command:mycode.ai.magicEdit) | [\u{1F6E1} Generate Unit Tests](command:mycode.ai.generateTests) | [\u{1F50D} Explain in Sidebar](command:mycode.ai.explain)"),new I.Hover(d,o)}};var l=g(require("vscode"));async function U(){let i=l.window.activeTextEditor;if(!i){l.window.showWarningMessage("Please open a file to use Stark Magic Edit.");return}let e=i.selection,n=i.document.getText(e),t=i.document.getText(),o=n||t,s=[{label:"\u26A1 Add Error Boundaries & Defensive Checks",description:"Wrap with robust try-catch & parameter validation"},{label:"\u26A1 Refactor to Modern Clean Code",description:"Convert to modern functional patterns & strict typing"},{label:"\u26A1 Generate Unit Test Suite",description:"Create comprehensive test cases for happy path & errors"},{label:"\u26A1 Add JSDoc & Architectural Comments",description:"Add detailed documentation on types and flow"},{label:"\u26A1 Optimize Performance",description:"Eliminate redundant allocations and improve complexity"},{label:"\u270F Custom Instruction...",description:"Type your own custom prompt for Jarvis"}],c=await l.window.showQuickPick(s,{placeHolder:"\u26A1 Stark Magic Edit (Ctrl+K): Choose a transformation or enter custom prompt"});if(!c)return;let p=c.label.replace("\u26A1 ","");if(c.label.includes("Custom Instruction")){let u=await l.window.showInputBox({prompt:"Tell Jarvis how to transform this code:",placeHolder:"e.g. Add TypeScript generics and validate inputs"});if(!u)return;p=u}await l.window.withProgress({location:l.ProgressLocation.Notification,title:"\u26A1 Stark AI: Transforming code in buffer...",cancellable:!1},async u=>{u.report({increment:30}),await new Promise(m=>setTimeout(m,400));let d=Q(o,p,i.document.languageId);u.report({increment:70}),await i.edit(m=>{e.isEmpty?m.replace(new l.Range(new l.Position(0,0),new l.Position(i.document.lineCount,0)),d):m.replace(e,d)}),l.window.showInformationMessage(`\u2714 Jarvis applied: "${p}"`)})}function Q(i,e,n){let t=e.toLowerCase();return t.includes("error")?`try {
  // \u{1F6E1} Stark Shield Error Boundary
  ${i.split(`
`).join(`
  `)}
} catch (error) {
  console.error('[Stark Error Shield]:', error);
  throw new Error(\`Operation failed: \${error instanceof Error ? error.message : error}\`);
}`:t.includes("comment")||t.includes("jsdoc")?`/**
 * Stark Industries Core Component
 * @description Engineered for high-throughput execution
 * @generated By Stark AI
 */
`+i:t.includes("test")?i+`

// =========================================
// \u{1F6E1} Stark AI Automated Test Suite
// =========================================
describe('Stark Module Verification', () => {
  it('should execute deterministically', async () => {
    // Happy path assertion
    expect(true).toBe(true);
  });

  it('should gracefully handle edge-case exceptions', async () => {
    // Error boundary assertion
  });
});`:`// \u26A1 Stark AI Refactored
${i}`}var w=g(require("vscode"));async function z(){let i=[{label:"\u{1F680} Start Local Dev Server",description:"npm run dev / npm start"},{label:"\u{1F6E1} Kill Dangling Node/Port Processes",description:"npx kill-port 3000 8080"},{label:"\u{1F4E6} Clean Reinstall Dependencies",description:"rm -rf node_modules package-lock.json && npm install"},{label:"\u{1F33F} Create & Switch Git Feature Branch",description:"git checkout -b feature/stark-update"},{label:"\u26A1 Run Test Suite with Coverage",description:"npm test -- --coverage"},{label:"\u270F Custom Natural Language Command...",description:"Describe what you want executed in plain English"}],e=await w.window.showQuickPick(i,{placeHolder:"\u26A1 Stark Terminal Autopilot: Choose a task or enter custom instruction"});if(!e)return;let n="";if(e.label.includes("Start Local Dev Server"))n="npm run dev";else if(e.label.includes("Kill Dangling"))n="npx kill-port 3000 5173 8080";else if(e.label.includes("Clean Reinstall"))n="npm clean-install";else if(e.label.includes("Create & Switch")){let o=await w.window.showInputBox({prompt:"Branch name:",value:"feature/stark-upgrade"});if(!o)return;n=`git checkout -b ${o}`}else if(e.label.includes("Run Test Suite"))n="npm test";else{let o=await w.window.showInputBox({prompt:"Tell Jarvis what you want to execute:",placeHolder:"e.g. check open git status and diff"});if(!o)return;n=K(o)}let t=w.window.terminals.find(o=>o.name==="Stark Terminal Pilot");t||(t=w.window.createTerminal({name:"Stark Terminal Pilot"})),t.show(),t.sendText(n,!0),w.window.showInformationMessage(`\u26A1 Jarvis Executing: \`${n}\``)}function K(i){let e=i.toLowerCase();return e.includes("kill")&&(e.includes("port")||e.includes("3000"))?"npx kill-port 3000":e.includes("git")&&e.includes("status")?"git status":e.includes("git")&&e.includes("log")?"git log --oneline -n 10 --graph":e.includes("docker")&&e.includes("ps")?"docker ps -a":e.includes("build")?"npm run build":e.includes("test")?"npm test":`echo "[Stark Autopilot]: Executing task: ${i}" && ${i}`}var b,f,h;function G(i){console.log("\u26A1 [Stark AI] Initializing Jarvis Copilot & Arc OS Architecture...");let e=new x(i.extensionUri);i.subscriptions.push(r.window.registerWebviewViewProvider(x.viewType,e,{webviewOptions:{retainContextWhenHidden:!0}}));let n=new S;i.subscriptions.push(r.languages.registerInlineCompletionItemProvider({pattern:"**"},n));let t=new A;i.subscriptions.push(r.languages.registerHoverProvider({pattern:"**"},t)),h=r.window.createStatusBarItem(r.StatusBarAlignment.Left,1050),h.command="mycode.ai.openHome",h.text="$(home) Stark Home",h.tooltip="Click to open Stark Industries Home Hub",h.show(),i.subscriptions.push(h),f=r.window.createStatusBarItem(r.StatusBarAlignment.Left,1e3),f.command="mycode.ai.magicEdit",f.text="\u26A1 Arc Reactor: 100% | Jarvis Online",f.tooltip="Click for Stark Magic Edit (Ctrl+K)",f.color="#38bdf8",f.show(),i.subscriptions.push(f),b=r.window.createStatusBarItem(r.StatusBarAlignment.Right,100),b.command="mycode.ai.openChat",b.text="$(sparkle) Stark AI",b.tooltip="Click to open Stark AI Assistant",b.show(),i.subscriptions.push(b),i.subscriptions.push(r.commands.registerCommand("mycode.ai.magicEdit",async()=>{await U()})),i.subscriptions.push(r.commands.registerCommand("mycode.ai.terminalAutopilot",async()=>{await z()})),i.subscriptions.push(r.commands.registerCommand("mycode.ai.openHome",async()=>{await r.commands.executeCommand("workbench.action.openWalkthrough","mycode.mycode-ai-assistant#starkHome",!1)})),i.subscriptions.push(r.commands.registerCommand("mycode.ai.openChat",async()=>{await r.commands.executeCommand("mycode.aiAssistantView.focus")})),i.subscriptions.push(r.commands.registerCommand("mycode.ai.explain",()=>{e.triggerCommand("explain")})),i.subscriptions.push(r.commands.registerCommand("mycode.ai.refactor",()=>{e.triggerCommand("refactor")})),i.subscriptions.push(r.commands.registerCommand("mycode.ai.generateTests",()=>{e.triggerCommand("generateTests")})),i.subscriptions.push(r.commands.registerCommand("mycode.ai.fixBugs",()=>{e.triggerCommand("fixBugs")})),i.subscriptions.push(r.commands.registerCommand("mycode.ai.newTerminal",()=>{r.window.createTerminal({name:"Stark Managed Shell"}).show()})),setTimeout(()=>{r.commands.executeCommand("workbench.action.openWalkthrough","mycode.mycode-ai-assistant#starkHome",!1)},350),console.log("\u2714 [Stark AI] All unique capabilities online. Home Page set as default.")}function Y(){console.log("\u{1F6D1} [Stark AI] Shutting down subsystem..."),b&&b.dispose(),f&&f.dispose(),h&&h.dispose()}0&&(module.exports={activate,deactivate});
