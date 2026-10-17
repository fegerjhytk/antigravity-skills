# Roo Code for Antigravity

Connects Roo Code workflows, multi-model role personas (**Architect**, **Code**, **Ask**, **Debug**, **Orchestrator**), and project-level `.roo/mcp.json` / `.roorules` configurations to Antigravity.

## Features

1. **Role-Based Modes**:
   - **Architect Mode**: High-level system design, specifications, and technical trade-offs without premature code edits.
   - **Code Mode**: Full-access implementation, refactoring, and test execution.
   - **Debug Mode**: Root-cause diagnosis, hypothesis testing, and targeted fixes.
   - **Ask Mode**: Read-only codebase exploration and architectural Q&A.
   - **Orchestrator (Boomerang) Mode**: Delegates isolated subtasks to specialized subagents and synthesizes results.
2. **Project MCP & Rules Compatibility**:
   - Reads `.roo/mcp.json` and `.roorules` / `.roo/rules/` in any workspace and bridges them into Antigravity's `.agents/` or MCP configuration.
3. **VSIX Package**:
   - For Antigravity IDE (VS Code build), the VSIX package is also saved at `~/Downloads/RooVeterinaryInc.roo-cline-3.54.0.vsix`.
