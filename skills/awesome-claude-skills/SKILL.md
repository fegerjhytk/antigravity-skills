---
name: awesome-claude-skills
description: Curated skill engineering patterns from travisvn/awesome-claude-skills. Implements progressive disclosure, modular SKILL.md blueprints, and context-efficient tool invocation.
---

# Awesome Skills Blueprint (`/awesome-claude-skills`)

## Core Patterns
1. **Progressive Disclosure**:
   - Keep instructions compact in top-level files; load detailed reference schemas, scripts, and examples only when a skill matches the current turn.
2. **Deterministic Outputs**:
   - Provide explicit checklists, verification assertions, and self-testing scripts for each task.
3. **Multi-Model Interoperability**:
   - Standardize skills across Google Antigravity, Claude Code, and OpenAI Codex environments using identical YAML frontmatter and markdown contracts.
