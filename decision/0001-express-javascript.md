# 0001. Node + Express 5 in plain JavaScript

- Status: Accepted
- Date: 2026-12-14

## Context
The user wants a Node server that serves the HTML page, starting without a real backend and adding one later. Options considered: Express with JavaScript, Express with TypeScript, or the plain `http` module.

## Decision
Use **Express 5** with **plain JavaScript (CommonJS)**, chosen by the user. Node ≥ 20 is required (v26 is installed).

## Consequences
- No build step: `npm start` runs the source directly, and `npm run dev` restarts it with nodemon.
- Express 5 passes errors from `async` route handlers to the error handler automatically, so the routes need no try/catch.
- No compile-time types. If that becomes a problem, TypeScript can be added later as its own decision.
