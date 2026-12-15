# Tasks

Tracks the planned work, phase by phase. Tick items as they're done, and add a decision record in `decision/` for any choice made along the way.

## Phase 1: user list page with in-memory data ✅

- [x] Scaffold the Node project (`package.json`, Express 5, nodemon, supertest), see [0001](decision/0001-express-javascript.md)
- [x] Layered backend: routes → service → repository, see [0002](decision/0002-layered-repository-pattern.md)
- [x] In-memory user repository with 25 seed users (`src/repositories/user.repository.memory.js`, `src/data/seed-users.js`)
- [x] Repository picked by `USER_REPO` env var (`src/repositories/index.js`)
- [x] Service: input validation, query normalization, unique email (`src/services/user.service.js`)
- [x] REST API `/api/users`: list (search/role/status/sort/order/page/pageSize), get, create, update, delete; see [0003](decision/0003-server-side-query.md)
- [x] Error handling: 400 validation (with field details), 404, 409 duplicate email, 400 bad JSON, JSON 500
- [x] User list page in plain HTML/CSS/JS served by Express, see [0004](decision/0004-vanilla-frontend.md)
  - [x] Table with role/status badges
  - [x] Search (debounced), role and status filters
  - [x] Sortable column headers, pagination with page size
  - [x] Add / edit dialog with per-field server errors, delete with confirm
  - [x] Footer with a LinkedIn icon linking to the author's profile (opens in a new tab)
- [x] Tests: service and API, using `node:test` and supertest (24 tests), see [0006](decision/0006-testing-node-test.md)
- [x] CLAUDE.md updated with commands and architecture
- [x] Automatic code review: `code-reviewer` subagent plus a PostToolUse hook, see [0007](decision/0007-auto-code-review-hook.md)
- [x] GitHub MCP server connected to Claude Code, see [0008](decision/0008-github-mcp-server.md)
- [x] Published to the public GitHub repo `prashant0507/doc-claude`, with `.env`, local Claude settings and editor swap files gitignored
- [x] `README.md` with setup, environment variables, API reference, architecture and contribution notes (issue #1)
- [ ] Screenshot of the user list page in `README.md` (issue #1)

## Phase 2: database

- [ ] Choose the database and record the decision (replaces [0005](decision/0005-database-deferred.md))
- [ ] Add config via `.env` (connection string, `USER_REPO=db`) and a `.env.example`
- [ ] Implement `user.repository.<db>.js` with the same contract as the memory repository (search/filter/sort/paginate in the query)
- [ ] Register it in `src/repositories/index.js`
- [ ] Schema / migrations, plus a seed script reusing `src/data/seed-users.js`
- [ ] Run the existing service and API tests against the DB repository too (contract tests)
- [ ] Unique index on email, so the DB enforces it as well as the service

## Phase 3: hardening

- [ ] Replace hand-written validation with a schema library (e.g. zod)
- [ ] Request logging and structured error logging
- [ ] Security headers and rate limiting
- [ ] Authentication / authorization (if needed)
- [ ] Lint and format setup
