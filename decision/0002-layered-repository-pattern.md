# 0002. Layered backend with a swappable repository

- Status: Accepted
- Date: 2026-12-14

## Context
Phase 1 has no database, but a later phase will. The page, API and business rules should not need rewriting when that happens.

## Decision
Split the backend into three layers, each depending only on the one below:

- **Routes** (`src/routes/`): HTTP only. Read the request, call the service, choose the status code.
- **Service** (`src/services/`): validation, query normalization and business rules (e.g. unique email). It throws domain errors from `src/errors.js`, which `app.js` maps to HTTP statuses.
- **Repository** (`src/repositories/`): the only layer that touches storage. Its contract is `list, getById, findByEmail, create, update, remove`, all async, and it is documented at the top of `user.repository.memory.js`.

`src/repositories/index.js` picks the implementation from the `USER_REPO` env var (`memory` for now). `createApp({ userRepository })` also accepts one directly, which is how tests inject a fresh store.

## Consequences
- Phase 2 means adding one repository file and one `case` in `index.js`. Routes, service and UI stay as they are.
- The in-memory data resets on every server restart. That is expected in phase 1.
- Every method is async even though memory doesn't need it, so callers stay the same once a DB is used.
