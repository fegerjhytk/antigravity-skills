# Ralph Loop for Antigravity

Brings the **Ralph Loop** autonomous AI development workflow to Antigravity. Externalizes memory into persistent files (`PRD.md` and `progress.txt`) and runs fresh subagent iterations in a loop until all tasks are complete.

## Basic Workflow

```text
1. Use Planning mode to create your PRD/spec (`PRD.md`) with discrete `## Task N:` sections
2. Initialize `progress.txt` (or let the loop create it)
3. Start the Ralph Loop (specify task file `PRD.md`, progress file `progress.txt`, and max iterations)
4. Each iteration spawns a fresh `ralph-worker` subagent that:
   - Reads `PRD.md` (read-only) and `progress.txt` (append-only)
   - Completes ONE task
   - Appends timestamped progress to `progress.txt`
   - Commits changes to Git
   - Repeats until all tasks are validated complete or max iterations is reached
```

## VSIX Package (Antigravity IDE / VS Code Build)

The official `ralph-loop-for-antigravity` VSIX (`v0.6.4`) has also been downloaded to:
`~/Downloads/ralph-loop-for-antigravity-0.6.4.vsix`
