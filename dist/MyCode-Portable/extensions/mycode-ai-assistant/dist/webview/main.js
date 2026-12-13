"use strict";
const vscode = acquireVsCodeApi();
let activeContext = null;
const chatMessages = document.getElementById('chat-messages');
const promptInput = document.getElementById('prompt-input');
const btnSend = document.getElementById('btn-send');
const contextFile = document.getElementById('context-file');
const selectionStatus = document.getElementById('selection-status');
let activeStreamingElement = null;
let currentMessageId = null;
let streamedBuffer = '';
// Quick action buttons
document.querySelectorAll('.quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        if (action === 'magic') {
            vscode.postMessage({ type: 'triggerCommand', command: 'mycode.ai.magicEdit' });
            return;
        }
        if (action === 'autopilot') {
            vscode.postMessage({ type: 'triggerCommand', command: 'mycode.ai.terminalAutopilot' });
            return;
        }
        const prompts = {
            explain: 'Explain the current file and selected code.',
            refactor: 'Refactor this code to follow clean code standards and best performance.',
            tests: 'Generate comprehensive unit tests for this module.',
            fix: 'Review this code for edge-case errors, memory leaks, or missing checks.',
        };
        const text = prompts[action || 'explain'];
        if (text) {
            sendUserMessage(text);
        }
    });
});
// Mode tabs
document.querySelectorAll('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.mode-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const tabName = tab.getAttribute('data-tab');
        if (tabName === 'reactor') {
            sendUserMessage('Run complete Stark Code Reactor inspection on active buffer: check complexity, identify refactoring opportunities, and inspect security.');
        }
        else if (tabName === 'pulse') {
            sendUserMessage('Provide Stark Project Pulse diagnostic: active workspace files, lines of code, and git summary.');
        }
    });
});
btnSend.addEventListener('click', () => {
    submitInput();
});
promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        submitInput();
    }
});
function submitInput() {
    const text = promptInput.value.trim();
    if (!text)
        return;
    promptInput.value = '';
    sendUserMessage(text);
}
function sendUserMessage(text) {
    const msgEl = document.createElement('div');
    msgEl.className = 'msg user';
    msgEl.textContent = text;
    chatMessages.appendChild(msgEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    const msgId = 'msg_' + Date.now();
    currentMessageId = msgId;
    vscode.postMessage({
        type: 'userQuery',
        text: text,
        messageId: msgId,
    });
}
// Handle incoming messages from the VS Code extension host
window.addEventListener('message', (event) => {
    const data = event.data;
    switch (data.type) {
        case 'editorContext': {
            activeContext = data.context;
            if (activeContext && activeContext.fileName) {
                contextFile.textContent = `📄 ${activeContext.fileName} (${activeContext.language || 'text'})`;
                if (activeContext.hasSelection) {
                    selectionStatus.textContent = `• Selection active`;
                    selectionStatus.style.color = '#38bdf8';
                }
                else {
                    selectionStatus.textContent = `${activeContext.lineCount || 0} lines`;
                    selectionStatus.style.color = 'inherit';
                }
            }
            else {
                contextFile.textContent = 'No active editor';
                selectionStatus.textContent = '';
            }
            break;
        }
        case 'streamStart': {
            activeStreamingElement = document.createElement('div');
            activeStreamingElement.className = 'msg assistant';
            activeStreamingElement.id = 'stream_' + data.messageId;
            activeStreamingElement.innerHTML = '<span class="loading-cursor">▍</span>';
            chatMessages.appendChild(activeStreamingElement);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            streamedBuffer = '';
            break;
        }
        case 'streamChunk': {
            if (activeStreamingElement) {
                streamedBuffer += data.chunk;
                activeStreamingElement.innerHTML = renderMarkdown(streamedBuffer) + '<span class="loading-cursor">▍</span>';
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }
            break;
        }
        case 'streamEnd': {
            if (activeStreamingElement) {
                activeStreamingElement.innerHTML = renderMarkdown(streamedBuffer);
                attachCodeActionListeners(activeStreamingElement);
                activeStreamingElement = null;
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }
            break;
        }
        case 'injectedPrompt': {
            const msgEl = document.createElement('div');
            msgEl.className = 'msg user';
            msgEl.textContent = data.text;
            chatMessages.appendChild(msgEl);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            break;
        }
    }
});
function attachCodeActionListeners(container) {
    container.querySelectorAll('.btn-apply').forEach((btn) => {
        btn.addEventListener('click', () => {
            const code = decodeURIComponent(btn.getAttribute('data-code') || '');
            vscode.postMessage({
                type: 'applyCode',
                code: code,
                mode: 'replace',
            });
        });
    });
    container.querySelectorAll('.btn-terminal').forEach((btn) => {
        btn.addEventListener('click', () => {
            const code = decodeURIComponent(btn.getAttribute('data-code') || '');
            vscode.postMessage({
                type: 'runInTerminal',
                command: code,
            });
        });
    });
    container.querySelectorAll('.btn-copy').forEach((btn) => {
        btn.addEventListener('click', () => {
            const code = decodeURIComponent(btn.getAttribute('data-code') || '');
            navigator.clipboard.writeText(code);
            btn.textContent = 'Copied!';
            setTimeout(() => {
                btn.textContent = 'Copy';
            }, 1500);
        });
    });
}
function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function renderMarkdown(raw) {
    // Simple fast parser for code blocks and headers
    let html = raw;
    // Code blocks: ```lang ... ```
    html = html.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_match, lang, code) => {
        const encoded = encodeURIComponent(code);
        const isShell = ['bash', 'sh', 'zsh', 'powershell', 'cmd', 'terminal'].includes(lang.toLowerCase());
        return `
      <pre>
        <div style="font-size:10px; opacity:0.6; margin-bottom:4px; text-transform:uppercase;">${lang || 'code'}</div>
        <code>${escapeHtml(code)}</code>
        <div class="code-actions">
          <button class="code-btn btn-apply" data-code="${encoded}">⚡ Apply to Editor</button>
          ${isShell ? `<button class="code-btn btn-terminal" data-code="${encoded}">▶ Run in Terminal</button>` : ''}
          <button class="code-btn btn-copy" data-code="${encoded}">Copy</button>
        </div>
      </pre>
    `;
    });
    // Inline code: `code`
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Headers: ### Header
    html = html.replace(/^### (.*$)/gim, '<div style="font-weight:600; margin:6px 0 2px 0;">$1</div>');
    html = html.replace(/^## (.*$)/gim, '<div style="font-weight:700; font-size:13px; margin:8px 0 4px 0;">$1</div>');
    // Bullet points
    html = html.replace(/^\s*-\s+(.*$)/gim, '• $1<br>');
    // Newlines
    html = html.replace(/\n\n/g, '<br><br>');
    return html;
}
//# sourceMappingURL=main.js.map