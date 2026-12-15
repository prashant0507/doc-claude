# 0006. Tests with the built-in node:test runner and supertest

- Status: Accepted
- Date: 2026-12-14

## Context
The service rules and the API need automated tests, without adding much tooling.

## Decision
- Use Node's built-in **`node:test`** runner and `node:assert/strict`, run with `npm test` (`node --test`, which finds `test/*.test.js`).
- Use **supertest** for API tests against `createApp()`, with no open port.
- Every test gets a fresh in-memory repository, so tests can't affect each other.

## Consequences
- The only test dependency is supertest. There's no Jest or Mocha config.
- In phase 2 the same tests can run against the DB repository to show it meets the contract.
- The browser UI is not tested automatically yet. It's checked by hand (see CLAUDE.md).
