# 0003. Search, filter, sort and paging run on the server, inside the repository

- Status: Accepted
- Date: 2026-12-14

## Context
The page needs search, role/status filters, sorting and pagination. These could run in the browser over the full list, or on the server.

## Decision
Run them on the server: `GET /api/users?search=&role=&status=&sort=&order=&page=&pageSize=` returns `{ data, total, page, pageSize }`.

The **service** validates and normalizes the query (allowed sort fields, page ≥ 1, pageSize 1–100) and turns `page` into `offset`/`limit`. The **repository** does the actual filtering, sorting and slicing. The plan first put that logic in the service, but it was moved to the repository so a database can do it in its query rather than loading every row.

## Consequences
- The browser only ever receives one page, which still works with large tables.
- A phase-2 DB repository must implement `list({ search, role, status, sort, order, offset, limit })` → `{ items, total }`. `sort` is always one of the whitelisted field names, so it's safe to map to a column.
- Search is a case-insensitive "contains" on name and email. A DB should match that, e.g. `ILIKE` in Postgres.
