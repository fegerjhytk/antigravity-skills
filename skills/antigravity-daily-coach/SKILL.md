---
name: antigravity-daily-coach
description: Delivers high-density daily briefings on Google Antigravity updates, speed hacks, latency reductions, and productivity workflows. Triggers every day at 11:00 AM IST via sidecar automation or on demand.
metadata:
  schedule: "CRON_TZ=Asia/Kolkata 0 11 * * *"
  author: Deepanshu Kumar
---

# Antigravity Daily Productivity & Updates Coach

The `antigravity-daily-coach` skill generates and delivers high-impact, actionable micro-briefings designed to continuously improve Antigravity velocity, reduce turn latency, and maximize productivity.

---

## 1. Automation Schedule & Trigger

- **Automated Cadence**: Every day at **11:00 AM IST** (`CRON_TZ=Asia/Kolkata 0 11 * * *`).
- **Sidecar ID**: `antigravity-daily-coach` (`~/.gemini/config/sidecars/antigravity-daily-coach/sidecar.json`).
- **Target Output File**: `C:/Users/DEEP/Downloads/antigravity-daily-briefing.md`.
- **On-Demand Execution**: Whenever the user asks for Antigravity tips, updates, speed advice, or triggers `/antigravity-daily-coach`.

---

## 2. Weekly Curriculum Matrix

| Day | Thematic Focus | Core Deliverables | Format |
| :--- | :--- | :--- | :--- |
| **Monday** | ðŸ“¢ **Updates & Releases** | Antigravity 2.0 changes, Gemini model upgrades, CLI flags, Marketplace plugins | 3-bullet micro-brief |
| **Tuesday** | âš¡ **Speed & Latency Hacks** | Prefix caching, model routing (`flash_lite`), background async executions | 3-bullet micro-brief |
| **Wednesday** | ðŸš€ **Power Slash Commands** | `/plan`, `/boost`, `/goal`, `/compact`, `/grill-me`, autonomous Ralph loops | 3-bullet micro-brief |
| **Thursday** | ðŸ› ï¸ **Rules, Skills & MCP** | `.agents/rules/`, modular `SKILL.md`, external devtools/MCP integrations | 3-bullet micro-brief |
| **Friday** | ðŸ¤– **Multi-Agent Orchestration** | Isolated research subagents, reactive wakeups (no polling), branching | 3-bullet micro-brief |
| **Saturday** | ðŸ’» **IDE & Editor Velocity** | `Ctrl+I` inline edits, Tab-to-Jump, Tab-to-Import, diagnostic auto-fixes | 3-bullet micro-brief |
| **Sunday** | ðŸ“‹ **Weekly Master Brief** | **Consolidated Monday-to-Sunday single synthesis** of top speed & workflow tips | Single unified brief |

---

## 3. Formatting Guidelines & Quality Rules

1. **Strictly Concise & High-Density**:
   - Monday to Saturday briefings **must not exceed 150â€“200 words** (3 punchy bullet points, no generic filler).
   - Sunday consolidated brief synthesizes all 7 days into a structured, skimmable master summary.
2. **Actionable Takeaways**:
   - Every tip must give a concrete setting, shortcut, or command the user can test in 2 minutes.
3. **Delivery Protocol**:
   - Always write the generated briefing to `C:/Users/DEEP/Downloads/antigravity-daily-briefing.md`.
   - Render the formatted markdown briefing directly in the active conversation response.
