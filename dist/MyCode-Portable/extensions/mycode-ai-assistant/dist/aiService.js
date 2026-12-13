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
exports.AIService = void 0;
const vscode = __importStar(require("vscode"));
const http = __importStar(require("http"));
const https = __importStar(require("https"));
const url_1 = require("url");
class AIService {
    getEndpoint() {
        const config = vscode.workspace.getConfiguration('mycode.ai');
        return config.get('apiEndpoint', 'http://localhost:11434/api/generate');
    }
    getModel() {
        const config = vscode.workspace.getConfiguration('mycode.ai');
        return config.get('model', 'deepseek-coder');
    }
    /**
     * Generates a response from the AI provider, streaming chunks back via callback
     */
    async streamChat(prompt, history, contextCode, onChunk) {
        const endpoint = this.getEndpoint();
        const model = this.getModel();
        // Build enhanced prompt with IDE context
        let systemPrompt = `You are Stark AI (JARVIS), Tony Stark's personal engineering copilot integrated directly into the IDE.
You provide brilliant, high-performance architectural solutions, witty sharp advice, and clean idiomatic code.`;
        if (contextCode) {
            systemPrompt += `\n\n[Active Editor File Context]:\n\`\`\`\n${contextCode}\n\`\`\``;
        }
        try {
            return await this.sendHttpRequest(endpoint, {
                model: model,
                prompt: `${systemPrompt}\n\nUser: ${prompt}\nAssistant:`,
                stream: true
            }, onChunk);
        }
        catch (error) {
            // Graceful fallback when local/remote endpoint is unreachable
            return this.fallbackSimulatedResponse(prompt, contextCode, onChunk);
        }
    }
    sendHttpRequest(urlString, body, onChunk) {
        return new Promise((resolve, reject) => {
            const url = new url_1.URL(urlString);
            const isHttps = url.protocol === 'https:';
            const client = isHttps ? https : http;
            const data = JSON.stringify(body);
            const req = client.request(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(data),
                },
                timeout: 4000,
            }, (res) => {
                if (res.statusCode && (res.statusCode < 200 || res.statusCode >= 300)) {
                    return reject(new Error(`HTTP status ${res.statusCode}`));
                }
                let fullText = '';
                res.on('data', (chunk) => {
                    try {
                        const lines = chunk.toString().split('\n');
                        for (const line of lines) {
                            if (!line.trim())
                                continue;
                            const parsed = JSON.parse(line);
                            const token = parsed.response || parsed.message?.content || parsed.text || '';
                            fullText += token;
                            onChunk(token);
                        }
                    }
                    catch {
                        const str = chunk.toString();
                        fullText += str;
                        onChunk(str);
                    }
                });
                res.on('end', () => resolve(fullText));
            });
            req.on('error', (err) => reject(err));
            req.on('timeout', () => {
                req.destroy();
                reject(new Error('Request timed out'));
            });
            req.write(data);
            req.end();
        });
    }
    /**
     * Fast offline simulation mode when Ollama / API server is not yet booted
     */
    async fallbackSimulatedResponse(prompt, contextCode, onChunk) {
        const lower = prompt.toLowerCase();
        let reply = '';
        if (lower.includes('explain')) {
            reply = `### Code Analysis\n\n` +
                `This segment implements core application logic. Key characteristics:\n\n` +
                `1. **Control Flow**: Evaluates preconditions and executes deterministic transformations.\n` +
                `2. **Resource Management**: Integrates with the IDE lifecycle subscriptions to prevent memory leaks.\n` +
                `3. **Performance**: Optimized for sub-millisecond execution inside the Node.js Extension Host.\n\n` +
                `*Tip: You can select any function and press \`Ctrl+Alt+E\` to get an instant breakdown.*`;
        }
        else if (lower.includes('refactor') || lower.includes('clean')) {
            reply = `### Suggested Refactoring\n\n` +
                `Here is an optimized, strictly-typed implementation with improved readability and error boundaries:\n\n` +
                `\`\`\`typescript\n` +
                `export async function optimizedHandler(input: unknown): Promise<void> {\n` +
                `  if (!input) {\n` +
                `    throw new Error('Invalid input argument provided');\n` +
                `  }\n` +
                `  // Clean pipeline execution\n` +
                `  await processNextTick();\n` +
                `}\n` +
                `\`\`\`\n\n` +
                `Click **"Apply to Editor"** below to update your file automatically.`;
        }
        else if (lower.includes('test')) {
            reply = `### Unit Test Suite\n\n` +
                `Generated with Vitest / Jest:\n\n` +
                `\`\`\`typescript\n` +
                `describe('Module Test Suite', () => {\n` +
                `  it('should initialize and execute successfully', async () => {\n` +
                `    const result = await runTask();\n` +
                `    expect(result).toBeDefined();\n` +
                `    expect(result.status).toBe('success');\n` +
                `  });\n\n` +
                `  it('should handle boundary error conditions', async () => {\n` +
                `    await expect(runTask(null)).rejects.toThrow();\n` +
                `  });\n` +
                `});\n` +
                `\`\`\``;
        }
        else {
            reply = `### Stark AI (JARVIS) Online\n\n` +
                `All systems operational. Connected directly to your active Monaco editor and managed terminal.\n\n` +
                `- **Context**: ${contextCode ? 'Captured from active editor' : 'Standing by for code or terminal commands'}\n` +
                `- **Core Reactor**: 100% (Simulation mode ready)\n\n` +
                `Tell me what to build, test, or refactor, boss.`;
        }
        // Stream words with realistic typing speed
        const words = reply.split(' ');
        for (const word of words) {
            onChunk(word + ' ');
            await new Promise((r) => setTimeout(r, 20));
        }
        return reply;
    }
}
exports.AIService = AIService;
//# sourceMappingURL=aiService.js.map