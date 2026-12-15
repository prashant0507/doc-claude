# 0004. Plain HTML/CSS/JS frontend served by Express

- Status: Accepted
- Date: 2026-12-14

## Context
The user wants Node to load the HTML. The page is a single screen, so a framework and build pipeline would add more than they give at this stage.

## Decision
Serve `public/` statically from Express. The page is `index.html`, `css/styles.css`, and two ES modules:

- `js/api.js`: the **only** place that calls `fetch`. It throws `ApiError` with the server's `details`.
- `js/app.js`: UI state (filters, sort, page), rendering, and the add/edit `<dialog>`.

Rows are built with DOM methods and `textContent`, never `innerHTML`, so user data can't inject markup.

## Consequences
- No build step or frontend dependencies.
- Moving to a framework later (e.g. Angular, which `.gitignore` already allows for) only needs the same REST API. `api.js` shows the calls to port.
- Responses that arrive after a newer request are dropped, so fast typing in search can't show stale results.
