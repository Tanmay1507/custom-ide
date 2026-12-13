# MyCode IDE: Custom Desktop IDE Distribution

A modern, high-performance desktop development environment based on **Code - OSS** and Open VSX architecture, pre-configured with a native built-in AI Copilot extension, custom themes, and an automated build/release pipeline.

---

## 1. Architecture Overview

- **Core Distribution**: Built on top of Microsoft's open-source `microsoft/vscode` (Code - OSS) codebase.
- **Marketplace**: Configured out-of-the-box with **Open VSX Registry** (`open-vsx.org`) in `product.json`.
- **Built-in AI Assistant (`extensions/mycode-ai-assistant`)**:
  - Implements `vscode.WebviewViewProvider` (`mycode.aiAssistantView`) in the sidebar.
  - Bi-directional JSON message bridge between the Webview UI and Node.js Extension Host.
  - Interacts directly with Monaco buffer using `vscode.window.activeTextEditor` and `editor.edit()`.
  - Terminal orchestration using `vscode.window.createTerminal` and `terminal.sendText()`.
  - Status Bar integration (`$(sparkle) MyCode AI`).
- **Build & CI/CD Pipeline**:
  - Cross-platform build automation via GitHub Actions matrix (`.github/workflows/build.yml`) for Windows (x64), macOS (arm64), and Linux (x64).
  - Diagnostic system validator (`scripts/check-prerequisites.js`).

---

## 2. Directory Structure

```text
ide/
├── product.json                 # Distribution branding, Open VSX endpoints, & API flags
├── package.json                 # Root automation & task runner scripts
├── .github/
│   └── workflows/
│       └── build.yml            # Multi-OS CI/CD packaging pipeline (Win/Mac/Linux)
├── extensions/
│   └── mycode-ai-assistant/     # Built-in AI Copilot extension
│       ├── src/
│       │   ├── extension.ts     # Extension entry point & lifecycle hooks
│       │   ├── aiAssistantViewProvider.ts # Sidebar Webview provider & IPC bridge
│       │   ├── aiService.ts     # LLM communication & stream handler
│       │   └── webview/         # Interactive Webview UI
│       ├── themes/              # Custom modern dark theme
│       └── walkthrough/         # Getting Started onboarding guide
├── patches/
│   └── workbench/               # Core workbench modifications & layout patches
├── resources/                   # OS branding, icons, and packaging assets
└── scripts/
    ├── check-prerequisites.js   # Local environment validation
    ├── bootstrap.js             # Automated upstream sync & injection
    ├── build.js                 # Production distribution packager
    └── dev.js                   # Development watch & launch runner
```

---

## 3. Quick Start & Build Workflow

### Step 1: Environment Diagnostic
Check if your local machine satisfies the native compilation prerequisites:

```powershell
npm run check
# or
node scripts/check-prerequisites.js
```

### Step 2: Build Built-in Extensions
Compile the custom built-in AI assistant:

```powershell
npm run build:extension
```

### Step 3: Bootstrap Code - OSS
Clone upstream Code - OSS, inject `product.json`, register built-in extensions, and apply workbench patches:

```powershell
npm run bootstrap
```

### Step 4: Development Loop
Start the incremental compiler and launch the IDE:

```powershell
npm run dev
```

### Step 5: Production Packaging
To generate OS-specific installers:

```powershell
npm run build:dist
```

---

## 4. Cloud CI/CD Release Pipeline

Because local compilation of Code - OSS requires Visual Studio C++ Build Tools, Python node-gyp toolchains, and significant system memory, the recommended deployment path for releases is the included GitHub Actions workflow:

1. Push your repository to GitHub.
2. Trigger the **Build and Release MyCode IDE** workflow in the **Actions** tab (or push a git tag like `v1.96.2`).
3. The workflow builds Windows `.exe` setup installers, macOS `.dmg` / `.zip`, and Linux `.deb` packages on clean hosted runners and uploads release assets automatically.
