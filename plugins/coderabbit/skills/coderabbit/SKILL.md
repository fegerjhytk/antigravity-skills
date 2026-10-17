---
name: coderabbit
description: Run AI-powered code reviews on local uncommitted changes, staged diffs, or branches using the official CodeRabbit CLI (coderabbit review --agent). Activate when the user mentions CodeRabbit or asks for a CodeRabbit code review.
---

# CodeRabbit for Antigravity

Use this skill to run local code reviews in Antigravity using the installed **CodeRabbit CLI** (`/Users/deep/.local/bin/coderabbit`).

## 1. Check Authentication Status

Before running a review, verify if the user is authenticated:

```bash
/Users/deep/.local/bin/coderabbit auth status
```

If not signed in, run `/Users/deep/.local/bin/coderabbit auth login` (or prompt the user to complete the browser login flow).

## 2. Run Structured Agent Code Review

From the target Git repository root, execute CodeRabbit in `--agent` mode so it emits structured, actionable findings:

```bash
/Users/deep/.local/bin/coderabbit review --agent
```

### Common Flags
- `--type uncommitted` — Review only uncommitted working tree & staged changes
- `--type committed` — Review committed changes on the current branch
- `--base <branch>` — Compare against a specific base branch (e.g., `main`)
- `--config <path>` — Provide a `.coderabbit.yaml` configuration file

## 3. Remediate Findings

After `coderabbit review --agent` completes:
1. Group findings by severity (bugs/security, performance, maintainability).
2. Present a concise summary table with clickable file and line links.
3. Offer to apply fixes automatically or fix the issues requested by the user.
