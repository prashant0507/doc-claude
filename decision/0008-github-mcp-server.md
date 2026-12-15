# 0008. GitHub MCP server, with the token read from .env

- Status: Accepted
- Date: 2026-12-15

## Context
The user wants Claude Code to use the GitHub MCP server (https://github.com/github/github-mcp-server), with the access token kept in `.env`. Claude Code doesn't load `.env` itself.

## Decision
- Use GitHub's hosted server, `https://api.githubcopilot.com/mcp/`, registered as `github` in **local scope** (this user, this project).
- Its `headersHelper` runs `.claude/github-mcp-headers.sh`, which reads `GITHUB_PERSONAL_ACCESS_TOKEN` from `.env` and prints the `Authorization` header.

## Consequences
- The token is stored only in `.env` (gitignored), not copied into Claude's config. To rotate it, edit `.env` and reconnect with `/mcp`.
- What Claude can do on GitHub is limited by the token's permissions.
- The registration isn't shared through git, and it holds an absolute path: if the project moves, add the server again.
- Remove it with `claude mcp remove github -s local`.
