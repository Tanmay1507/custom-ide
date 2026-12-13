const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = process.env.PORT || 3000;
const rootDir = path.resolve(__dirname, '..');
const extDistDir = path.join(rootDir, 'extensions', 'mycode-ai-assistant', 'dist');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // 1. Serve Webview JS
  if (url.pathname === '/webview.js' || url.pathname === '/dist/webview/main.js') {
    const jsPath = path.join(extDistDir, 'webview', 'main.js');
    if (fs.existsSync(jsPath)) {
      res.writeHead(200, { 'Content-Type': 'application/javascript' });
      return res.end(fs.readFileSync(jsPath));
    }
  }

  // 2. Mock AI endpoint
  if (url.pathname === '/api/chat' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body);
        const query = (parsed.text || '').toLowerCase();
        let reply = '';
        if (query.includes('explain')) {
          reply = "### Code Explanation\nThis module manages application state and events inside MyCode IDE.";
        } else if (query.includes('refactor')) {
          reply = "### Refactored Version\n```typescript\nexport const optimized = true;\n```";
        } else {
          reply = `### MyCode AI Assistant\nProcessed your prompt: "${parsed.text}". Ready to inspect active Monaco buffer.`;
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ response: reply }));
      } catch (e) {
        res.writeHead(400);
        res.end('Invalid JSON');
      }
    });
    return;
  }

  // 3. Serve IDE Workbench Preview
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>MyCode IDE - Development Studio Preview</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #09090b;
      color: #f4f4f5;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      height: 100vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    header {
      height: 38px;
      background: #0c0c0e;
      border-bottom: 1px solid #27272a;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 16px;
      font-size: 12px;
      user-select: none;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: #60a5fa;
    }
    .title-tabs {
      display: flex;
      gap: 2px;
    }
    .tab {
      background: #18181b;
      padding: 6px 14px;
      border-radius: 4px 4px 0 0;
      border: 1px solid #27272a;
      border-bottom: none;
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .container {
      flex: 1;
      display: flex;
      overflow: hidden;
    }
    .activity-bar {
      width: 48px;
      background: #09090b;
      border-right: 1px solid #27272a;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-top: 10px;
      gap: 16px;
    }
    .activity-icon {
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      cursor: pointer;
      color: #71717a;
      transition: all 0.2s;
    }
    .activity-icon.active, .activity-icon:hover {
      color: #ffffff;
      background: #18181b;
    }
    .sidebar {
      width: 320px;
      background: #121215;
      border-right: 1px solid #27272a;
      display: flex;
      flex-direction: column;
    }
    .editor-pane {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: #0c0c0e;
    }
    #monaco-container {
      flex: 1;
      width: 100%;
    }
    .bottom-panel {
      height: 160px;
      border-top: 1px solid #27272a;
      background: #09090b;
      display: flex;
      flex-direction: column;
    }
    .panel-header {
      height: 28px;
      background: #121215;
      border-bottom: 1px solid #27272a;
      display: flex;
      align-items: center;
      padding: 0 12px;
      font-size: 11px;
      gap: 12px;
      color: #a1a1aa;
    }
    .panel-tab.active {
      color: #60a5fa;
      font-weight: 600;
    }
    .panel-body {
      flex: 1;
      padding: 8px 12px;
      font-family: Consolas, monospace;
      font-size: 12px;
      color: #34d399;
      background: #09090b;
      overflow-y: auto;
    }
    .status-bar {
      height: 24px;
      background: #09090b;
      border-top: 1px solid #27272a;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 12px;
      font-size: 11px;
      color: #a1a1aa;
    }
    .status-item {
      display: flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
    }
    .status-item:hover { color: #fff; }
    iframe {
      border: none;
      width: 100%;
      height: 100%;
    }
  </style>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs/loader.min.js"></script>
</head>
<body>
  <header>
    <div class="brand">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
      </svg>
      <span>MyCode IDE (Preview Studio)</span>
    </div>
    <div class="title-tabs">
      <div class="tab"><span>📄</span> extension.ts</div>
    </div>
    <div style="font-size: 11px; color: #71717a;">Code - OSS Architecture Mode</div>
  </header>

  <div class="container">
    <div class="activity-bar">
      <div class="activity-icon active" title="AI Assistant (Built-in)">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
      </div>
      <div class="activity-icon" title="Explorer">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
          <polyline points="13 2 13 9 20 9"></polyline>
        </svg>
      </div>
    </div>

    <div class="sidebar">
      <iframe id="ai-webview" srcdoc="${escapeHtml(getWebviewHtml())}"></iframe>
    </div>

    <div class="editor-pane">
      <div id="monaco-container"></div>
      <div class="bottom-panel">
        <div class="panel-header">
          <span class="panel-tab active">TERMINAL (MyCode Managed Shell)</span>
          <span class="panel-tab">OUTPUT</span>
          <span class="panel-tab">PROBLEMS</span>
        </div>
        <div class="panel-body" id="terminal-body">
          [MyCode Managed Shell] Ready.<br>
          node -v: v22.19.0<br>
          Connected to MyCode Extension Host simulation.<br>
          $ 
        </div>
      </div>
    </div>
  </div>

  <div class="status-bar">
    <div style="display:flex; gap:16px;">
      <span class="status-item">main*</span>
      <span class="status-item">UTF-8</span>
      <span class="status-item">TypeScript</span>
    </div>
    <div style="display:flex; gap:16px;">
      <span class="status-item" style="color:#60a5fa;">✨ MyCode AI: Active</span>
      <span class="status-item">Open VSX: Ready</span>
    </div>
  </div>

  <script>
    require.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs' } });
    require(['vs/editor/editor.main'], function () {
      monaco.editor.defineTheme('mycode-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [],
        colors: {
          'editor.background': '#0c0c0e',
          'editor.foreground': '#f4f4f5',
          'editorCursor.foreground': '#38bdf8',
          'editor.lineHighlightBackground': '#18181b',
        }
      });

      const initialCode = \`import * as vscode from 'vscode';\\n\\n// Welcome to MyCode IDE\\nexport function activate(context: vscode.ExtensionContext) {\\n  console.log('⚡ MyCode Desktop IDE running.');\\n}\\n\`;

      window.editor = monaco.editor.create(document.getElementById('monaco-container'), {
        value: initialCode,
        language: 'typescript',
        theme: 'mycode-dark',
        fontSize: 13,
        minimap: { enabled: true },
        automaticLayout: true,
      });

      // Synchronize editor selection with AI Assistant webview
      const iframe = document.getElementById('ai-webview');
      window.editor.onDidChangeCursorSelection(() => {
        const selection = window.editor.getSelection();
        const model = window.editor.getModel();
        const selectedText = model.getValueInRange(selection);
        iframe.contentWindow.postMessage({
          type: 'editorContext',
          context: {
            fileName: 'extension.ts',
            language: 'typescript',
            hasSelection: !selection.isEmpty(),
            selectedText: selectedText,
            lineCount: model.getLineCount(),
          }
        }, '*');
      });

      // Listen for events from Webview
      window.addEventListener('message', (event) => {
        const data = event.data;
        if (data.type === 'applyCode') {
          const selection = window.editor.getSelection();
          window.editor.executeEdits('ai-assistant', [{
            range: selection,
            text: data.code,
            forceMoveMarkers: true,
          }]);
        } else if (data.type === 'runInTerminal') {
          const term = document.getElementById('terminal-body');
          term.innerHTML += '<br><span style="color:#60a5fa;">$ ' + escapeText(data.command) + '</span><br>[Process completed]';
          term.scrollTop = term.scrollHeight;
        }
      });
    });

    function escapeText(str) {
      return (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
  </script>
</body>
</html>`);
});

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function getWebviewHtml() {
  const providerPath = path.join(rootDir, 'extensions', 'mycode-ai-assistant', 'src', 'aiAssistantViewProvider.ts');
  if (fs.existsSync(providerPath)) {
    const content = fs.readFileSync(providerPath, 'utf8');
    const match = content.match(/return `<!DOCTYPE html>([\s\S]*?)<\/html>`;/);
    if (match) {
      let html = '<!DOCTYPE html>' + match[1] + '</html>';
      // Replace script tag with live local script
      html = html.replace(/<script nonce="\${nonce}" src="\${scriptUri}"><\/script>/, '<script src="/webview.js"></script>');
      html = html.replace(/nonce="\${nonce}"/g, '');
      html = html.replace(/Content-Security-Policy/g, 'X-Ignored');
      return html;
    }
  }
  return '<div>AI Assistant Preview</div>';
}

server.listen(PORT, () => {
  console.log(`\n==========================================================`);
  console.log(`  ⚡ MyCode IDE Development Studio is LIVE!               `);
  console.log(`  🌐 URL: http://localhost:${PORT}                        `);
  console.log(`==========================================================\n`);
  console.log('• Monaco Editor, AI Assistant Webview, and Managed Shell active.');
  console.log('• Press Ctrl+C to stop the preview server.\n');

  // Attempt to open browser automatically
  const openCmd = process.platform === 'win32' ? `start http://localhost:${PORT}` :
                  process.platform === 'darwin' ? `open http://localhost:${PORT}` :
                  `xdg-open http://localhost:${PORT}`;
  exec(openCmd, () => {});
});
