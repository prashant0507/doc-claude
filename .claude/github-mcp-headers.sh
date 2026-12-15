#!/usr/bin/env bash
# headersHelper for the "github" MCP server: prints the Authorization header as JSON,
# reading the token from the project's .env so it isn't copied into Claude's config.
set -euo pipefail

env_file="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/.env"
token="$(sed -n 's/^GITHUB_PERSONAL_ACCESS_TOKEN=//p' "$env_file" | tail -n 1 | tr -d "\"'\r ")"

if [[ -z "$token" ]]; then
  echo "GITHUB_PERSONAL_ACCESS_TOKEN is missing from $env_file" >&2
  exit 1
fi

printf '{"Authorization":"Bearer %s"}\n' "$token"
