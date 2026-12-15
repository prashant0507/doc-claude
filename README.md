# User list

A user list page with a REST API, built with Node and Express 5 in plain JavaScript. There is no build step.

It is built in phases. Phase 1 (done) keeps users in memory, phase 2 adds a database, and phase 3 hardens it. See [task.md](task.md) for progress.

> **Note:** data is stored in memory, so every restart resets it to the 25 sample users. There is no authentication yet, so don't expose the app to the internet.

## Features

- Table of users with role and status badges
- Search by name or email, and filters for role and status
- Sortable columns and pagination
- Add, edit and delete users, with an error message next to each invalid field

## Getting started

You need [Node.js](https://nodejs.org/) 20 or later.

```bash
git clone https://github.com/prashant0507/doc-claude.git
cd doc-claude
npm install
npm run dev
```

Then open <http://localhost:3000>.

| Command | What it does |
|---------|--------------|
| `npm run dev` | Starts the app and restarts it when files change |
| `npm start` | Starts the app without automatic restarts |
| `npm test` | Runs all tests |

## Environment variables

Both are optional. Set them in the shell, for example `PORT=4000 npm start`. The app does not load a `.env` file.

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Port the server listens on |
| `USER_REPO` | `memory` | Where users are stored. `memory` is the only option so far |

## API reference

The base path is `/api/users`. Requests and responses use JSON.

| Method | Path | Description | Success |
|--------|------|-------------|---------|
| `GET` | `/api/users` | List users | `200` |
| `GET` | `/api/users/:id` | Get one user | `200` |
| `POST` | `/api/users` | Create a user | `201`, with a `Location` header |
| `PUT` | `/api/users/:id` | Replace a user's details | `200` |
| `DELETE` | `/api/users/:id` | Delete a user | `204`, no body |

### List users

All query parameters are optional.

| Parameter | Default | Allowed values |
|-----------|---------|----------------|
| `search` | none | Text to find in the name or email, ignoring case |
| `role` | all | `admin`, `editor`, `viewer` |
| `status` | all | `active`, `inactive` |
| `sort` | `name` | `name`, `email`, `role`, `status`, `createdAt` |
| `order` | `asc` | `asc`, `desc` |
| `page` | `1` | 1 or more |
| `pageSize` | `10` | 1 to 100 |

```bash
curl "http://localhost:3000/api/users?search=a&role=admin&pageSize=2"
```

```json
{
  "data": [
    {
      "id": "1",
      "name": "Aarav Sharma",
      "email": "aarav.sharma@example.com",
      "role": "admin",
      "status": "active",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "13",
      "name": "Aditya Das",
      "email": "aditya.das@example.com",
      "role": "admin",
      "status": "active",
      "createdAt": "2026-01-13T00:00:00.000Z"
    }
  ],
  "total": 9,
  "page": 1,
  "pageSize": 2
}
```

`total` counts every match, not just the users on this page.

### Create or update a user

`POST` and `PUT` take the same body:

| Field | Required | Rules |
|-------|----------|-------|
| `name` | Yes | Up to 100 characters |
| `email` | Yes | A valid email address that no other user has. Saved in lowercase |
| `role` | Yes | `admin`, `editor` or `viewer` |
| `status` | No | `active` or `inactive`. Defaults to `active` |

`PUT` expects the full body, not only the changed fields. If you leave out `status`, it is set to `active`.

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Dana White","email":"dana@example.com","role":"viewer"}'
```

```json
{
  "id": "12f655f8-6b3d-44dc-8800-6c7622bdf99b",
  "name": "Dana White",
  "email": "dana@example.com",
  "role": "viewer",
  "status": "active",
  "createdAt": "2026-12-15T19:18:24.409Z"
}
```

### Errors

Every error has an `error` message. Validation and duplicate-email errors also have `details`, with one entry per problem:

```json
{
  "error": "Validation failed",
  "details": [
    { "field": "name", "message": "is required" },
    { "field": "email", "message": "must be a valid email address" }
  ]
}
```

| Status | Meaning |
|--------|---------|
| `400` | Invalid fields, query parameters or JSON |
| `404` | No such user or API route |
| `409` | Another user already has this email |
| `500` | Unexpected server error |

## Architecture

The backend has three layers, and each one depends only on the one below it:

```
routes  ->  service  ->  repository
(HTTP)      (rules)      (storage)
```

| Path | Purpose |
|------|---------|
| `src/routes/` | Reads requests and sends responses |
| `src/services/` | Validation and business rules, such as unique emails |
| `src/repositories/` | Storage, including search, sorting and paging |
| `src/app.js` | Builds the Express app and turns errors into responses |
| `public/` | The web page, in plain HTML, CSS and JavaScript |
| `test/` | Service and API tests |
| `decision/` | Records of why the project is built this way |

To add a database, write a new repository with the same methods and register it in `src/repositories/index.js`. See [decision 0002](decision/0002-layered-repository-pattern.md) and [decision 0003](decision/0003-server-side-query.md), or the [full list of decisions](decision/README.md).

## Contributing

1. Create a branch from `main`.
2. Make your change, and add or update tests for any change in behavior.
3. Run `npm test`. The web page has no automated tests, so check UI changes by hand with `npm run dev`.
4. Update [task.md](task.md), and add a record in [decision/](decision/README.md) for any new design decision.
5. Open a pull request.

Never commit `.env` files, tokens or passwords. `.gitignore` already excludes `.env`.
