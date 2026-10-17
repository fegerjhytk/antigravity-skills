# CodeRabbit for Antigravity

Integrates **CodeRabbit** AI code reviews directly into Antigravity via the official CodeRabbit CLI (`~/.local/bin/coderabbit` v0.9.0) and provides the official VS Code extension package (`v0.23.0`).

## Quick Setup & Usage

1. **Authenticate (one-time)**:
   ```bash
   ~/.local/bin/coderabbit auth login
   ```
2. **Review local changes**:
   Ask Antigravity to *"Run a CodeRabbit review on my local changes"* or run:
   ```bash
   ~/.local/bin/coderabbit review --agent
   ```
3. **VS Code Extension VSIX (for Antigravity IDE builds)**:
   Saved at `~/Downloads/coderabbit.coderabbit-vscode-0.23.0.vsix`.
