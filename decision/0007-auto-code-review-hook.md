# 0007. Automatic code review after each source file change

- Status: Accepted
- Date: 2026-12-15

## Context
The user wants every changed file reviewed by a subagent that lives in this repo and follows good review practice.

## Decision
- **Subagent** `.claude/agents/code-reviewer.md`: read-only (tools `Read, Grep, Glob, Bash`, with Bash limited to read-only commands by its prompt). It reviews against `CLAUDE.md` and `decision/`, confirms each bug before reporting it, and gives a verdict plus findings ranked blocker / major / minor / nit, each with a fix.
- **Hook** in `.claude/settings.local.json`: a `PostToolUse` hook on `Write|Edit` runs `.claude/hooks/request-review.sh`. A hook can't start a subagent itself, so the script returns `additionalContext` telling Claude to run `code-reviewer` on the file, and shows "Code review requested for …" to the user.
- Only source files inside the repo are reviewed (`.js .mjs .cjs .ts .tsx .jsx .html .css .scss .sh`). `node_modules/`, `dist/`, `coverage/`, `.angular/`, `.git/`, `.claude/`, docs, and JSON are skipped.
- After several edits in a row, Claude runs **one** review covering all changed files, not one per edit, to keep cost and noise down.

## Consequences
- Each code change costs one extra subagent run. To turn it off, remove the hook from `settings.local.json`, or use `/hooks`.
- The reviewer has no write tools, so it can't trigger the hook itself and start a loop.
- The setup lives in `settings.local.json`, so it's personal to this machine. Move the `hooks` block to `.claude/settings.json` to share it with others through git.
- A new agent file is picked up only when a Claude Code session starts.
