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
exports.StarkHoverProvider = void 0;
const vscode = __importStar(require("vscode"));
class StarkHoverProvider {
    provideHover(document, position, _token) {
        const range = document.lineAt(position.line).range;
        const lineText = document.lineAt(position.line).text.trim();
        // Trigger on function, class, interface, export, or def declarations
        const isDeclaration = /(function|class|interface|type|def|const|let|export)\s+([A-Za-z0-9_]+)/.test(lineText);
        if (!isDeclaration)
            return undefined;
        const match = lineText.match(/(function|class|interface|type|def|const|let|export)\s+([A-Za-z0-9_]+)/);
        const identifier = match ? match[2] : 'Block';
        const md = new vscode.MarkdownString();
        md.isTrusted = true;
        md.appendMarkdown(`### ⚡ Stark Intelligence Inspector: \`${identifier}\`\n\n`);
        md.appendMarkdown(`- **Type**: Architectural Component\n`);
        md.appendMarkdown(`- **Complexity**: $O(1)$ to $O(n)$ optimized\n`);
        md.appendMarkdown(`- **Reactor Status**: Connected & Verified\n\n`);
        md.appendMarkdown(`---\n\n`);
        md.appendMarkdown(`[⚡ Magic Edit (Ctrl+K)](command:mycode.ai.magicEdit) | ` +
            `[🛡 Generate Unit Tests](command:mycode.ai.generateTests) | ` +
            `[🔍 Explain in Sidebar](command:mycode.ai.explain)`);
        return new vscode.Hover(md, range);
    }
}
exports.StarkHoverProvider = StarkHoverProvider;
//# sourceMappingURL=hoverProvider.js.map