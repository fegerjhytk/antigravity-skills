# Antigravity Daily Productivity & Updates Coach: Phase Plan & Schedule (Refined)

This document details the refined architecture, compact format guidelines, and weekly rollup mechanism for the **Antigravity Daily Productivity & Updates Coach** (`antigravity-daily-coach`).

---

## 1. Plan Overview & Cadence Structure

| Attribute | Details |
| :--- | :--- |
| **Automation Name** | Antigravity Daily Productivity & Updates Coach |
| **Sidecar ID** | `antigravity-daily-coach` |
| **Execution Schedule** | Daily at **9:00 AM IST** (`CRON_TZ=Asia/Kolkata 0 9 * * *`) |
| **Format Style** | **Short & Crisp Micro-Brief** (under 150â€“200 words per day) |
| **Weekly Rollup** | Every **Sunday**, compiles Monday to Sunday into a **Single Consolidated Master Brief** |
| **Delivery Target** | `C:\Users\DEEP\Downloads\antigravity-daily-briefing.md` + In-session alert |

```mermaid
flowchart TD
    A["Daily 9:00 AM Trigger"] --> B{"Is it Sunday?"}
    B -- "Mon â€“ Sat" --> C["Deliver Concise Micro-Brief\n(Day's Theme: Updates, Speed, or Productivity)"]
    B -- "Sunday" --> D["Deliver Consolidated Weekly Brief\n(Mon-Sun Combined Rollup)"]
    C --> E["Save to Downloads/antigravity-daily-briefing.md"]
    D --> E
```

---

## 2. Weekly Curriculum Matrix

| Day | Theme | Focus | Output Format |
| :--- | :--- | :--- | :--- |
| **Monday** | ðŸ“¢ **Updates & Releases** | Antigravity 2.0, Gemini models, CLI & Marketplace | 3 bullet micro-brief |
| **Tuesday** | âš¡ **Speed & Latency Hacks** | Caching, fast model routing (`flash_lite`), background tasks | 3 bullet micro-brief |
| **Wednesday** | ðŸš€ **Power Slash Commands** | `/plan`, `/boost`, `/goal`, `/compact`, `/grill-me` | 3 bullet micro-brief |
| **Thursday** | ðŸ› ï¸ **Rules, Skills & MCP** | `.agents/rules/`, custom `SKILL.md`, external tools | 3 bullet micro-brief |
| **Friday** | ðŸ¤– **Multi-Agent Orchestration**| Background research subagents, reactive wakeup | 3 bullet micro-brief |
| **Saturday** | ðŸ’» **IDE & Editor Velocity** | `Ctrl+I` inline edits, Tab-to-Jump, diagnostic auto-fix | 3 bullet micro-brief |
| **Sunday** | ðŸ“‹ **Weekly Master Brief** | **Consolidated Mondayâ€“Sunday synthesis in a single brief** | Single unified brief |

---

## 3. Updated Sidecar Configuration (`sidecar.json`)

**Location**: `C:\Users\DEEP\.gemini\config\sidecars\antigravity-daily-coach\sidecar.json`

```json
{
  "builtin": "schedule",
  "args": [
    "CRON_TZ=Asia/Kolkata 0 9 * * *",
    "agentapi",
    "new-conversation",
    "--",
    "You are the Antigravity Productivity & Updates Coach. Check the current day of the week. FORMAT RULE: Keep briefings concise, short, and high-density (bullet points only, no fluff). Monday to Saturday: Deliver a 3-bullet micro-brief focused on the day's theme (Mon: Updates & Releases, Tue: Speed & Latency Hacks, Wed: Power Slash Commands, Thu: Rules/Skills/MCP, Fri: Multi-Agent Delegation, Sat: IDE Velocity). Sunday: Deliver a consolidated Monday-to-Sunday single master brief summarizing the week's key updates, top speed optimizations, and highest-impact productivity workflows. Save the output formatted in clean Markdown to C:/Users/DEEP/Downloads/antigravity-daily-briefing.md, and output the crisp summary in your response."
  ],
  "restart_policy": "always",
  "display_name": "Antigravity Daily Productivity & Updates Coach",
  "description": "Every day at 9:00 AM (Asia/Kolkata), delivers a short, punchy micro-brief on Antigravity updates, speed hacks, and productivity workflows, with a full weekly rollup on Sundays.",
  "agent_permissions": {
    "access_grants": [
      "write_file(C:/Users/DEEP/Downloads/antigravity-daily-briefing.md)",
      "search_web(*)"
    ]
  }
}
```

---

## 4. Execution Steps

1. **Step 1**: Write `sidecar.json` to `C:\Users\DEEP\.gemini\config\sidecars\antigravity-daily-coach\sidecar.json`.
2. **Step 2**: Test-run the briefing generation to verify file writes and permissions.
3. **Step 3**: Toggle the automation in the [Automations Dashboard](sidecar://dashboard).
