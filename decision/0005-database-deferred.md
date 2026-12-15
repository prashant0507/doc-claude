# 0005. Database choice deferred to phase 2

- Status: Accepted
- Date: 2026-12-14

## Context
A database will be connected in a later phase. The user chose not to pick one yet.

## Decision
Phase 1 uses only the in-memory repository. The repository contract (see 0002 and 0003) stays database-neutral: plain objects in and out, string ids, and no SQL- or Mongo-specific shapes.

## Consequences
- Phase 2 starts with a new decision record that names the database and marks this one superseded.
- Ids are strings, which suits UUIDs, Mongo ObjectIds, or numeric keys converted to strings.
- Email uniqueness is checked in the service now. The DB should add a unique index as well, because two requests at the same moment can both pass the service check.
