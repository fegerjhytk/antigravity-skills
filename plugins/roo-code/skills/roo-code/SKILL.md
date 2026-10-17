---
name: roo-code
description: Multi-model role-based workflows (Architect, Code, Ask, Debug, Orchestrator/Boomerang) and .roo/mcp.json + .roorules compatibility for Antigravity. Activate when the user mentions Roo Code, Roo modes (Architect, Orchestrator, Boomerang), or .roo/mcp.json.
---

# Roo Code Workflows for Antigravity

Use this skill when the user wants to use **Roo Code** modes, multi-model subagent delegation, or `.roo/mcp.json` / `.roorules` configurations inside Antigravity.

## 1. Roo Code Modes

Operate in the requested Roo mode:

- **Architect Mode (`architect`)**: Focus strictly on system architecture, technical specifications, Mermaid diagrams, API contracts, and trade-off analysis. Only edit `.md` specification/plan files until the user approves switching to Code mode.
- **Code Mode (`code`)**: Full implementation mode—write production code, run tests, and verify builds.
- **Debug Mode (`debug`)**: Formulate 2–3 root-cause hypotheses, add minimal instrumentation or reproduction tests, verify the exact failure mechanism, and apply a surgical fix.
- **Ask Mode (`ask`)**: Read-only codebase explanation and Q&A using `view_file` and search tools without modifying files.
- **Orchestrator / Boomerang Mode (`orchestrator`)**: Break complex workflows into self-contained subtasks and spawn dedicated subagents via `invoke_subagent` (passing `Model: "flash"` for fast lookups or `Model: "pro"` for deep reasoning). Each subagent returns a concise summary ("boomerang") to keep the parent context clean.

## 2. Bridging `.roo/mcp.json` and `.roorules`

When working in a repository that uses Roo Code configuration files:

1. **Project MCP (`.roo/mcp.json`)**:
   - Inspect `.roo/mcp.json` in the workspace root.
   - To make those MCP servers active in Antigravity, merge the `mcpServers` entries into `~/.gemini/config/mcp_config.json` (or `.agents/mcp_config.json` in the project).
2. **Project Rules (`.roorules` or `.roo/rules/*.md`)**:
   - Read any `.roorules` or `.roo/rules-<mode>/` files in the project root and enforce them alongside `AGENTS.md` / `GEMINI.md`.

## 3. Antigravity IDE (VS Code Extension Route)

If the user is running the VS Code-based Antigravity IDE build:
- Open the **Extensions** panel and search for **Roo Code** (`RooVeterinaryInc.roo-cline`), or install the downloaded VSIX directly from `~/Downloads/RooVeterinaryInc.roo-cline-3.54.0.vsix`.
