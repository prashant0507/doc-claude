# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A user list page (table, search/filter, sort, pagination, add/edit/delete) served by Node + Express 5, in plain JavaScript (CommonJS). It is built in phases: **phase 1 (done)** keeps users in memory, **phase 2** adds a database, **phase 3** hardens it. See `task.md` for the task list and `decision/` for why things are the way they are.

This folder is its own git repository, nested inside the parent repository at `/Volumes/Data/git-prashant0507/claude`. Run git commands from here.

## Commands

```bash
npm install
npm run dev          # http://localhost:3000, restarts on change (nodemon)
npm start            # same, without restart
npm test             # all tests (node:test)
node --test test/users.api.test.js                       # one file
node --test --test-name-pattern="duplicate email"         # tests whose name matches
```

Env vars: `PORT` (default 3000) and `USER_REPO` (default `memory`, the only one so far).

## Architecture

`routes → service → repository`, each layer depending only on the one below (decision 0002):

- `src/app.js` builds the app: JSON body parsing, static `public/`, `/api/users`, a JSON 404 for other `/api` routes, and the error handler. `createApp({ userRepository })` lets tests inject a store. `src/server.js` only listens.
- `src/services/user.service.js` holds validation, query normalization and the unique-email rule. It throws errors from `src/errors.js` (`ValidationError` 400 with `details: [{field, message}]`, `NotFoundError` 404, `ConflictError` 409), and `app.js` turns them into responses. Routes have no try/catch, because Express 5 forwards async errors.
- **Repository contract**, documented at the top of `src/repositories/user.repository.memory.js`: `list({search, role, status, sort, order, offset, limit}) → {items, total}`, `getById`, `findByEmail`, `create`, `update`, `remove`, all async. Filtering, sorting and paging happen **in the repository** so a DB can do them in its query (decision 0003). A new storage backend means a new repository file plus a `case` in `src/repositories/index.js`, and nothing else changes.
- Frontend: `public/js/api.js` is the only module that calls `fetch`, and `public/js/app.js` holds UI state and rendering. Rows are built with `textContent`, never `innerHTML`.

## Working rules

- Ask the user before creating any folder, whether by running `mkdir` or by writing a file into a directory that doesn't exist yet.
- Keep the docs current with every change: tick or add items in `task.md`, and add a numbered record in `decision/` (and its README table) for each new decision.
- After editing source files, a PostToolUse hook asks for a review: run the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`) once over all changed files before ending the turn, then fix blocker/major findings or explain why not (decision 0007).
- The UI has no automated tests. After UI changes, check by hand with `npm run dev`: the list loads, search/filters/sort/paging work, add/edit show field errors, and delete removes the row.
