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
exports.StarkInlineCompletionProvider = void 0;
const vscode = __importStar(require("vscode"));
class StarkInlineCompletionProvider {
    provideInlineCompletionItems(document, position, _context, _token) {
        const linePrefix = document.lineAt(position.line).text.substring(0, position.character);
        // Don't trigger on empty lines or spaces
        if (!linePrefix.trim())
            return undefined;
        const completion = this.predictCompletion(linePrefix, document.languageId);
        if (!completion)
            return undefined;
        return [
            new vscode.InlineCompletionItem(completion, new vscode.Range(position, position))
        ];
    }
    predictCompletion(prefix, lang) {
        const trimmed = prefix.trim();
        // TypeScript / JavaScript predictions
        if (['typescript', 'javascript', 'typescriptreact', 'javascriptreact'].includes(lang)) {
            if (trimmed.endsWith('const [') || trimmed.endsWith('const [')) {
                return 'state, setState] = useState();';
            }
            if (trimmed.endsWith('try {') || trimmed === 'try') {
                return '\n    // Protected execution block\n  } catch (error) {\n    console.error("Execution failed:", error);\n  }';
            }
            if (trimmed.endsWith('interface ') || trimmed.endsWith('type ')) {
                return 'Props {\n  id: string;\n  name: string;\n  createdAt: Date;\n}';
            }
            if (trimmed.startsWith('async function ') && trimmed.endsWith('{')) {
                return '\n  try {\n    return await execute();\n  } catch (err) {\n    throw new Error(`Failed: ${err}`);\n  }\n}';
            }
            if (trimmed.endsWith('console.log(')) {
                return '`[Stark HUD] State:`, payload);';
            }
            if (trimmed.endsWith('useEffect(() => {') || trimmed.endsWith('useEffect(() =>')) {
                return '\n    // Jarvis side-effect listener\n    return () => {};\n  }, []);';
            }
        }
        // Python predictions
        if (lang === 'python') {
            if (trimmed.endsWith('def ') || trimmed.startsWith('def ')) {
                if (trimmed.endsWith(':'))
                    return '\n    """Stark AI optimized handler."""\n    pass';
            }
            if (trimmed === 'try:') {
                return '\n    result = run_task()\nexcept Exception as e:\n    logger.error(f"Error: {e}")';
            }
            if (trimmed.endsWith('if __name__ == "__main__":')) {
                return '\n    main()';
            }
        }
        // HTML / JSX
        if (['html', 'typescriptreact', 'javascriptreact'].includes(lang)) {
            if (trimmed.endsWith('<button')) {
                return ' className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg font-medium transition shadow-lg shadow-cyan-500/20">\n  Submit\n</button>';
            }
        }
        return null;
    }
}
exports.StarkInlineCompletionProvider = StarkInlineCompletionProvider;
//# sourceMappingURL=inlineCompletionProvider.js.map