import * as vscode from 'vscode';

export class StarkHoverProvider implements vscode.HoverProvider {
  public provideHover(
    document: vscode.TextDocument,
    position: vscode.Position,
    _token: vscode.CancellationToken
  ): vscode.Hover | undefined {
    const range = document.lineAt(position.line).range;
    const lineText = document.lineAt(position.line).text.trim();

    // Trigger on function, class, interface, export, or def declarations
    const isDeclaration = /(function|class|interface|type|def|const|let|export)\s+([A-Za-z0-9_]+)/.test(lineText);
    if (!isDeclaration) return undefined;

    const match = lineText.match(/(function|class|interface|type|def|const|let|export)\s+([A-Za-z0-9_]+)/);
    const identifier = match ? match[2] : 'Block';

    const md = new vscode.MarkdownString();
    md.isTrusted = true;
    md.appendMarkdown(`### ⚡ Stark Intelligence Inspector: \`${identifier}\`\n\n`);
    md.appendMarkdown(`- **Type**: Architectural Component\n`);
    md.appendMarkdown(`- **Complexity**: $O(1)$ to $O(n)$ optimized\n`);
    md.appendMarkdown(`- **Reactor Status**: Connected & Verified\n\n`);
    md.appendMarkdown(`---\n\n`);
    md.appendMarkdown(
      `[⚡ Magic Edit (Ctrl+K)](command:mycode.ai.magicEdit) | ` +
      `[🛡 Generate Unit Tests](command:mycode.ai.generateTests) | ` +
      `[🔍 Explain in Sidebar](command:mycode.ai.explain)`
    );

    return new vscode.Hover(md, range);
  }
}
