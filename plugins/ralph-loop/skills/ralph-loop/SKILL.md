---
name: ralph-loop
description: Autonomous iterative development loop for Antigravity using PRD.md (read-only task spec) and progress.txt (append-only log) with fresh subagent context per iteration. Activate when the user asks to create a Ralph PRD, start/run a Ralph Loop, or check Ralph Loop progress.
---

# Ralph Loop for Antigravity

Ralph Loop solves context window exhaustion and manual oversight by externalizing memory to disk (`PRD.md` and `progress.txt`) and spawning a fresh subagent per task iteration.

## 1. Phase A: Create PRD (`PRD.md`)

When the user asks to prepare or plan for a Ralph Loop:
1. Create `PRD.md` in the workspace root (and initialize an empty `progress.txt` if it does not exist).
2. Structure `PRD.md` into self-contained, atomic `## Task N:` sections that can each be completed in a single iteration:

```markdown
# PRD: <Project Title>

## Overview
<Concise project summary and architecture constraints>

## Task 1: <Atomic Task Name>
<Clear description and acceptance criteria>
- Deliverable 1
- Deliverable 2

## Task 2: <Atomic Task Name>
...
```

## 2. Phase B: Run the Ralph Loop

When the user asks to **start** or **run** the Ralph Loop:

1. **Parameters**:
   - `taskFile`: Defaults to `PRD.md`
   - `progressFile`: Defaults to `progress.txt`
   - `maxIterations`: Defaults to `10` (or user-specified count)
   - `model`: Defaults to `"inherit"` (or `"flash"` for fast mode, `"pro"` for deep reasoning)
   - `doneMarker`: `===RALPH_LOOP_DONE===`

2. **Loop Execution**:
   For `iteration = 1` up to `maxIterations`:
   - Read the last 5 lines of `progressFile`. If `===RALPH_LOOP_DONE===` is present:
     - Verify every `## Task N:` in `taskFile` has a corresponding `Completed:` entry in `progressFile`.
     - If verified, stop the loop and report completion!
   - Otherwise, spawn a fresh `ralph-worker` subagent via `invoke_subagent`:
     - `TypeName`: `"ralph-worker"`
     - `Role`: `"Ralph Iteration <iteration>/<maxIterations>"`
     - `Model`: `<model>`
     - `Prompt`: Pass the `taskFile`, `progressFile`, and `doneMarker` (`===RALPH_LOOP_DONE===`), instructing it to complete **exactly one** uncompleted task from `taskFile`, append timestamped progress to `progressFile`, commit changes if in a git repo, and append `===RALPH_LOOP_DONE===` only when **all** tasks in `taskFile` are finished.
   - Wait for the subagent to report back, then immediately proceed to the next iteration until `===RALPH_LOOP_DONE===` is validated or `maxIterations` is reached.
