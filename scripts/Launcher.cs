using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

namespace MyCode
{
    static class Program
    {
        [STAThread]
        static void Main(string[] args)
        {
            try
            {
                string appDir = AppDomain.CurrentDomain.BaseDirectory;
                string extDir = Path.Combine(appDir, "extensions", "mycode-ai-assistant");
                string profileDir = Path.Combine(appDir, ".mycode");
                string userDataDir = Path.Combine(profileDir, "user-data");
                string extensionsDir = Path.Combine(profileDir, "extensions");
                string userSettingsDir = Path.Combine(userDataDir, "User");

                // Ensure profile directories exist
                Directory.CreateDirectory(userSettingsDir);
                Directory.CreateDirectory(extensionsDir);

                // Write custom configuration
                string settingsFile = Path.Combine(userSettingsDir, "settings.json");
                string defaultSettings = @"
{
  ""workbench.colorTheme"": ""MyCode Modern Dark"",
  ""workbench.startupEditor"": ""welcomePage"",
  ""workbench.editor.restoreViewState"": false,
  ""window.title"": ""Stark IDE - ${activeEditorShort}${dirty}"",
  ""telemetry.telemetryLevel"": ""off"",
  ""editor.fontFamily"": ""'Cascadia Code', 'Fira Code', Consolas, monospace"",
  ""editor.fontSize"": 14,
  ""editor.fontLigatures"": true,
  ""editor.smoothScrolling"": true,
  ""editor.cursorBlinking"": ""expand"",
  ""editor.cursorSmoothCaretAnimation"": ""on"",
  ""editor.bracketPairColorization.enabled"": true,
  ""editor.guides.bracketPairs"": ""active"",
  ""editor.inlineSuggest.enabled"": true,
  ""workbench.tree.indent"": 16,
  ""workbench.tree.renderIndentGuides"": ""always"",
  ""terminal.integrated.defaultProfile.windows"": ""PowerShell""
}";
                File.WriteAllText(settingsFile, defaultSettings);

                // Find Code.exe runtime
                string codeExe = FindCodeExe(appDir);
                if (string.IsNullOrEmpty(codeExe) || !File.Exists(codeExe))
                {
                    MessageBox.Show(
                        "Could not locate the desktop IDE runtime.\nPlease ensure VS Code or VSCodium is installed.",
                        "MyCode IDE - Missing Runtime",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Error
                    );
                    return;
                }

                string targetWorkspace = args.Length > 0 ? ("\"" + args[0] + "\"") : ("\"" + appDir + "\"");
                string arguments = string.Format(
                    "--extensionDevelopmentPath=\"{0}\" --user-data-dir=\"{1}\" --extensions-dir=\"{2}\" --disable-restore-windows {3}",
                    extDir, userDataDir, extensionsDir, targetWorkspace
                );

                ProcessStartInfo psi = new ProcessStartInfo();
                psi.FileName = codeExe;
                psi.Arguments = arguments;
                psi.UseShellExecute = false;
                psi.CreateNoWindow = true;

                Process.Start(psi);
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Error launching MyCode IDE:\n" + ex.Message,
                    "MyCode IDE Launch Error",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
            }
        }

        static string FindCodeExe(string appDir)
        {
            // 1. Check local portable runtime
            string localExe = Path.Combine(appDir, "runtime", "Code.exe");
            if (File.Exists(localExe)) return localExe;

            // 2. Check local user AppData (standard Windows installation)
            string localAppData = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string userCode = Path.Combine(localAppData, "Programs", "Microsoft VS Code", "Code.exe");
            if (File.Exists(userCode)) return userCode;

            // 3. Check Program Files
            string pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
            string pfCode = Path.Combine(pf, "Microsoft VS Code", "Code.exe");
            if (File.Exists(pfCode)) return pfCode;

            string pfX86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
            string pfX86Code = Path.Combine(pfX86, "Microsoft VS Code", "Code.exe");
            if (File.Exists(pfX86Code)) return pfX86Code;

            // 4. Check VSCodium
            string codium = Path.Combine(localAppData, "Programs", "VSCodium", "VSCodium.exe");
            if (File.Exists(codium)) return codium;

            return null;
        }
    }
}
