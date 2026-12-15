# Decisions

One file per decision (an architecture decision record, or ADR), numbered in order. Each one says what was decided, why, and what follows from it. When a decision is replaced, mark the old one **Superseded by NNNN** instead of deleting it.

| # | Decision | Status |
|---|----------|--------|
| [0001](0001-express-javascript.md) | Node + Express 5 in plain JavaScript (CommonJS) | Accepted |
| [0002](0002-layered-repository-pattern.md) | Layered backend with a swappable repository | Accepted |
| [0003](0003-server-side-query.md) | Search, filter, sort and paging run on the server, inside the repository | Accepted |
| [0004](0004-vanilla-frontend.md) | Plain HTML/CSS/JS frontend served by Express | Accepted |
| [0005](0005-database-deferred.md) | Database choice deferred to phase 2 | Accepted |
| [0006](0006-testing-node-test.md) | Tests with the built-in `node:test` runner and supertest | Accepted |
| [0007](0007-auto-code-review-hook.md) | Automatic code review (subagent + PostToolUse hook) after each source change | Accepted |
| [0008](0008-github-mcp-server.md) | GitHub MCP server, with the token read from `.env` | Accepted |

Template for a new record:

```markdown
# NNNN. Title

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD

## Context
## Decision
## Consequences
```
