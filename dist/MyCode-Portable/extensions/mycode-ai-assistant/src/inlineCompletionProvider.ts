import * as vscode from 'vscode';

export class StarkInlineCompletionProvider implements vscode.InlineCompletionItemProvider {
  public provideInlineCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    _context: vscode.InlineCompletionContext,
    _token: vscode.CancellationToken
  ): vscode.InlineCompletionItem[] | undefined {
    const linePrefix = document.lineAt(position.line).text.substring(0, position.character);

    // Don't trigger on empty lines or spaces
    if (!linePrefix.trim()) return undefined;

    const completion = this.predictCompletion(linePrefix, document.languageId);
    if (!completion) return undefined;

    return [
      new vscode.InlineCompletionItem(
        completion,
        new vscode.Range(position, position)
      )
    ];
  }

  private predictCompletion(prefix: string, lang: string): string | null {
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
        if (trimmed.endsWith(':')) return '\n    """Stark AI optimized handler."""\n    pass';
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
