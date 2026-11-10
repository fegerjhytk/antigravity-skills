---
name: ask-codex
description: Consult OpenAI Codex in ChatGPT.app (macOS desktop app) autonomously for programming help, deep debugging, architectural second opinions, and error analysis. Activated by /ask-codex.
---

# Ask Codex Skill (`/ask-codex`)

The `ask-codex` skill bridges Antigravity with OpenAI Codex running inside the native macOS **ChatGPT desktop app** (`com.openai.codex`). It enables autonomous, hands-free consultation whenever you encounter tricky bugs, need code reviews, want alternative architectural approaches, or want Codex's perspective on solving complex coding problems.

---

## Understood Codex Chats & Product Domains

All past and active conversations opened inside Codex are indexed and understood. The skill monitors `~/.codex/session_index.jsonl` and persists mappings in `chats.json`.

| Product / Topic Key | Active Codex Chat Title | Scope & Work Description | When to Open This Chat |
|---|---|---|---|
| `illustrator-export-whatsapp` | `"Improve Illustrator export app"` | Swift Menu Bar app (`IllustratorMenuBar.swift`), 300 PPI artboard export ExtendScript, WhatsApp daemon dispatch (`dispatch.sh`), Design Drop group & coordinators. | Any work on Illustrator-to-WhatsApp export, menu bar status items, coordinators, export automation. |
| `after-effects-puppet-animations` | `"Optimize Illustrator animation"` | ExtendScript animation engine for After Effects from `.ai` layers, recipe replication, kinetic easing, anchor point normalization, keeping Illustrator documents open. | Any work on After Effects animation scripts, puppet animation, comp generation, motion presets. |
| `canva-illustrator-uploader` | `"Find Canva upload-to-design workflow"` | Canva Connect REST API v1, Canva MCP `create-upload-url`, `POST /rest/v1/imports`, job polling, converting uploaded Illustrator/PDF files to editable designs. | Any work on uploading `.ai`/PDF files to Canva, Canva API tokens, asset import jobs, Canva MCP tools. |
| `illustrator-artboard-improver` | `"Improve artboard 2"` | Illustrator artboard layout inspection, typography hierarchy, reference matching outside artboards, pasteboard analysis, `$improver` skill. | Any work improving Illustrator layouts, typography refinements, artboard spacing, or reference comparisons. |
| `silver-okh-brand-design` | `"Identify Silver OKH brand reference"` | Silver OKH brand visual identity, Diwali Property Fest at Holiday Inn Business Bay, luxury real estate banners & developer assets. | Any work on Silver OKH branding, Property Fest marketing assets, real estate banner designs. |
| `dubai-creative-visuals` | `"Create Dubai newspaper portrait"` | Dubai high-rise creative visual assets, 9:16 vertical newspaper portrait, 4K upscale, skyline backgrounds, Dubai flag styling, text/logo removal. | Any work on Dubai photography, 9:16 portrait generations, skyline renders, 4K upscaling, flag assets. |
| `translation-thankyou-slides` | `"Create translation thank-you slide"` | Sitemanager multi-language translation slide decks (Chinese, Japanese, Korean, Spanish, Portuguese, English), KLM / Design Drop presentation templates. | Any work on translation appreciation slides, presentation layouts, multilingual text decks. |

---

## Decision Logic: Existing Chat vs. New Chat

When new work is presented, the runner decides whether to **reuse an existing chat** or **open a new chat**:

```mermaid
flowchart TD
    Start["User provides new work or task"] --> CheckExplicit{"--new or --same specified?"}
    CheckExplicit -->|"Yes: --new"| NewChat["Open NEW Chat (Cmd+N)<br/>Register new product in chats.json"]
    CheckExplicit -->|"Yes: --same"| SameChat["Reuse Active/Specified Chat<br/>Continue in existing thread"]
    CheckExplicit -->|No| MatchDomain{"Does work match any known domain?<br/>(Files, keywords, prompt, CWD)"}
    MatchDomain -->|"Matches Known Product (e.g. WhatsApp, AE Puppet, Canva, etc.)"| ExistingDomain["Route to that Product's Chat!<br/>DO NOT create new chat.<br/>Preserves full context & past code."]
    MatchDomain -->|"Unrelated / Brand New Topic"| BrandNew["Create a NEW Chat (Cmd+N)<br/>Index new topic in chats.json"]
```

### 1. Reusing an Existing Chat (Default for Returning Work)
- If the task relates to any of the 7 registered product domains above, **ask in the same chat**.
- Do **not** create a new chat every time.
- **Why**: Codex preserves previous file attachments, architecture decisions, error traces, and code patches from previous turns.

### 2. Opening a New Chat (For Genuinely New Work)
- If the task is a **new product, separate project, or decoupled problem**:
  - The runner opens a **brand new chat** in ChatGPT (`Cmd+N`).
  - ChatGPT assigns a title based on the first prompt.
  - The new session is automatically synced and registered in `chats.json`.

---

## How to Run

Execute the runner via `run_command`:

```bash
node /Users/admin/.gemini/config/skills/ask-codex/scripts/ask_codex.js \
  --product "<product-or-project-name>" \
  --prompt "<your question or problem description>" \
  [--error "<runtime error or exception trace>"] \
  [--file "<path/to/relevant/source_file>"] \
  [--context "<additional project or environment context>"]
```

### CLI Arguments

| Argument | Description | Required | Default |
|---|---|---|---|
| `--prompt "<text>"` | The primary question or request for Codex | **Yes** | — |
| `--product "<name>"` | Product/project name (e.g., `illustrator-export-whatsapp`, `after-effects-puppet-animations`, `canva-illustrator-uploader`). If omitted, auto-detected. | No | Auto-detected |
| `--error "<text>"` | Formatted runtime error, stack trace, or compiler failure | No | — |
| `--file "<path>"` | Relevant file path whose contents should be attached (can be repeated) | No | — |
| `--context "<text>"` | Extra environment details (OS, Node version, library versions) | No | — |
| `--new` / `--new-chat` | Force starts a fresh new chat in ChatGPT even if product was asked before | No | `false` |
| `--continue` / `--same` | Force continues in the current/same chat thread | No | `false` |
| `--list-chats` / `--status` | Displays all registered product chats, turns, and titles | No | `false` |
| `--timeout <sec>` | Maximum wait time in seconds for generation completion | No | `90` |

---

## Viewing Registered Product Chats

To view all products, their active chat titles, turn counts, and consultation history:

```bash
node /Users/admin/.gemini/config/skills/ask-codex/scripts/ask_codex.js --list-chats
```

---

## Output Format

The runner outputs JSON to `stdout`:

```json
{
  "success": true,
  "product": "illustrator-export-whatsapp",
  "chat_title": "Improve Illustrator export app",
  "is_new_chat": false,
  "turn_count": 3,
  "response": "<Codex's generated response in markdown format>",
  "history_file": "/Users/admin/.gemini/config/skills/ask-codex/history/codex_YYYY-MM-DDTHH-mm-ss.md",
  "elapsed_seconds": 12.3
}
```

---

## Best Practices for AI Agents Using `/ask-codex`

1. **Check Known Domains**: Before calling `/ask-codex`, inspect whether the work belongs to one of the 7 existing product domains. If so, specify `--product <key>` or pass relevant `--file` paths so the request routes to the existing chat.
2. **Preserve Iterative Context**: For bugs, refinements, or next steps on an existing product, let the runner continue in the same chat.
3. **Use `--new` for True First-Time Features**: Only force a new chat with `--new` when the user explicitly requests starting from scratch or when starting an unrelated tool.
