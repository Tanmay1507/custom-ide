declare module 'vscode' {
  export interface Disposable {
    dispose(): any;
  }

  export class Uri {
    static file(path: string): Uri;
    static joinPath(base: Uri, ...pathSegments: string[]): Uri;
    readonly fsPath: string;
    readonly path: string;
    readonly scheme: string;
  }

  export interface ExtensionContext {
    subscriptions: { push(...items: Disposable[]): void };
    extensionUri: Uri;
    extensionPath: string;
  }

  export interface CancellationToken {
    isCancellationRequested: boolean;
  }

  export interface WebviewOptions {
    enableScripts?: boolean;
    localResourceRoots?: readonly Uri[];
  }

  export interface Webview {
    options: WebviewOptions;
    html: string;
    onDidReceiveMessage(listener: (e: any) => any, thisArgs?: any, disposables?: Disposable[]): Disposable;
    postMessage(message: any): Thenable<boolean>;
    asWebviewUri(localResource: Uri): Uri;
  }

  export interface WebviewViewResolveContext {
    readonly state?: any;
  }

  export interface WebviewView {
    readonly viewType: string;
    readonly webview: Webview;
    show?(preserveFocus?: boolean): void;
  }

  export interface WebviewViewProvider {
    resolveWebviewView(
      webviewView: WebviewView,
      context: WebviewViewResolveContext,
      token: CancellationToken
    ): Thenable<void> | void;
  }

  export interface WebviewViewResolveOptions {
    webviewOptions?: {
      retainContextWhenHidden?: boolean;
    };
  }

  export enum StatusBarAlignment {
    Left = 1,
    Right = 2,
  }

  export interface StatusBarItem extends Disposable {
    alignment: StatusBarAlignment;
    priority?: number;
    text: string;
    tooltip?: string;
    command?: string;
    color?: string;
    show(): void;
    hide(): void;
  }

  export class Position {
    constructor(line: number, character: number);
    readonly line: number;
    readonly character: number;
    translate(lineDelta?: number, characterDelta?: number): Position;
  }

  export class Range {
    constructor(start: Position, end: Position);
    constructor(startLine: number, startCharacter: number, endLine: number, endCharacter: number);
    readonly start: Position;
    readonly end: Position;
    readonly isEmpty: boolean;
  }

  export interface Selection extends Range {
    active: Position;
    anchor: Position;
  }

  export interface TextEditorEdit {
    replace(location: Selection | Range | Position, value: string): void;
    insert(location: Position, value: string): void;
    delete(location: Selection | Range): void;
  }

  export interface TextDocument {
    uri: Uri;
    fileName: string;
    languageId: string;
    lineCount: number;
    getText(range?: Range | Selection): string;
    lineAt(line: number): { text: string; range: Range };
  }

  export interface TextEditor {
    document: TextDocument;
    selection: Selection;
    selections: Selection[];
    edit(callback: (editBuilder: TextEditorEdit) => void): Thenable<boolean>;
  }

  export interface Terminal extends Disposable {
    name: string;
    sendText(text: string, addNewLine?: boolean): void;
    show(preserveFocus?: boolean): void;
    hide(): void;
  }

  export interface TerminalOptions {
    name?: string;
    shellPath?: string;
    cwd?: string | Uri;
    env?: { [key: string]: string | null | undefined };
  }

  export interface InputBoxOptions {
    title?: string;
    prompt?: string;
    placeHolder?: string;
    value?: string;
    password?: boolean;
    ignoreFocusOut?: boolean;
  }

  export interface QuickPickOptions {
    title?: string;
    placeHolder?: string;
    canPickMany?: boolean;
  }

  export interface QuickPickItem {
    label: string;
    description?: string;
    detail?: string;
    picked?: boolean;
  }

  export enum ProgressLocation {
    Notification = 15,
    Window = 10,
  }

  export interface Progress<T> {
    report(value: T): void;
  }

  export class MarkdownString {
    constructor(value?: string, supportThemeIcons?: boolean);
    appendText(value: string): MarkdownString;
    appendMarkdown(value: string): MarkdownString;
    appendCodeblock(value: string, language?: string): MarkdownString;
    isTrusted?: boolean;
  }

  export class Hover {
    constructor(contents: MarkdownString | string, range?: Range);
    readonly contents: (MarkdownString | string)[];
    readonly range?: Range;
  }

  export class InlineCompletionItem {
    constructor(insertText: string, range?: Range);
    insertText: string;
    range?: Range;
  }

  export interface InlineCompletionContext {
    selectedCompletionInfo?: any;
  }

  export interface InlineCompletionItemProvider {
    provideInlineCompletionItems(
      document: TextDocument,
      position: Position,
      context: InlineCompletionContext,
      token: CancellationToken
    ): Thenable<InlineCompletionItem[] | undefined> | InlineCompletionItem[] | undefined;
  }

  export interface HoverProvider {
    provideHover(
      document: TextDocument,
      position: Position,
      token: CancellationToken
    ): Thenable<Hover | undefined> | Hover | undefined;
  }

  export namespace window {
    export let activeTextEditor: TextEditor | undefined;
    export const terminals: readonly Terminal[];
    export function registerWebviewViewProvider(
      viewId: string,
      provider: WebviewViewProvider,
      options?: WebviewViewResolveOptions
    ): Disposable;
    export function createStatusBarItem(alignment?: StatusBarAlignment, priority?: number): StatusBarItem;
    export function createTerminal(options: TerminalOptions): Terminal;
    export function showInformationMessage(message: string, ...items: string[]): Thenable<string | undefined>;
    export function showWarningMessage(message: string, ...items: string[]): Thenable<string | undefined>;
    export function showErrorMessage(message: string, ...items: string[]): Thenable<string | undefined>;
    export function showInputBox(options?: InputBoxOptions): Thenable<string | undefined>;
    export function showQuickPick<T extends QuickPickItem>(items: T[] | Thenable<T[]>, options?: QuickPickOptions): Thenable<T | undefined>;
    export function withProgress<R>(
      options: { location: ProgressLocation; title?: string; cancellable?: boolean },
      task: (progress: Progress<{ message?: string; increment?: number }>) => Promise<R>
    ): Promise<R>;
    export function onDidChangeActiveTextEditor(listener: (e: TextEditor | undefined) => any): Disposable;
    export function onDidChangeTextEditorSelection(listener: (e: any) => any): Disposable;
  }

  export namespace languages {
    export function registerInlineCompletionItemProvider(
      selector: string | { [key: string]: any },
      provider: InlineCompletionItemProvider
    ): Disposable;
    export function registerHoverProvider(
      selector: string | { [key: string]: any },
      provider: HoverProvider
    ): Disposable;
  }

  export namespace commands {
    export function registerCommand(command: string, callback: (...args: any[]) => any): Disposable;
    export function executeCommand<T = unknown>(command: string, ...rest: any[]): Thenable<T>;
  }

  export interface FileStat {
    type: number;
    ctime: number;
    mtime: number;
    size: number;
  }

  export namespace workspace {
    export const fs: {
      readFile(uri: Uri): Thenable<Uint8Array>;
      writeFile(uri: Uri, content: Uint8Array): Thenable<void>;
      stat(uri: Uri): Thenable<FileStat>;
    };
    export function getConfiguration(section?: string): WorkspaceConfiguration;
    export function findFiles(include: string, exclude?: string, maxResults?: number): Thenable<Uri[]>;
    export function asRelativePath(pathOrUri: string | Uri): string;
  }

  export interface WorkspaceConfiguration {
    get<T>(section: string, defaultValue?: T): T;
    update(section: string, value: any, configurationTarget?: boolean): Thenable<void>;
  }
}
