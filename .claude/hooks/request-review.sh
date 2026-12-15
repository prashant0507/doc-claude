#!/usr/bin/env bash
# PostToolUse hook (Write|Edit): after a source file in this repo changes, tells
# Claude to run the code-reviewer subagent (.claude/agents/code-reviewer.md) on it.
#
# A hook can't start a subagent by itself, so this one adds a note to Claude's
# context (hookSpecificOutput.additionalContext) asking it to do so. Files that
# aren't source code, or are outside this repo, are skipped silently.

set -euo pipefail

input="$(cat)"
file="$(jq -r '.tool_input.file_path // .tool_response.filePath // empty' <<<"$input")"
[[ -z "$file" ]] && exit 0

project_dir="${CLAUDE_PROJECT_DIR:-$(pwd)}"

# Only files inside this repo.
[[ "$file" == "$project_dir"/* ]] || exit 0
rel="${file#"$project_dir"/}"

# Skip dependencies, build output, Claude config, and git internals.
case "$rel" in
  node_modules/*|dist/*|coverage/*|.angular/*|.git/*|.claude/*) exit 0 ;;
esac

# Only source code; docs, data, and lock files are not reviewed.
case "$rel" in
  *.js|*.mjs|*.cjs|*.ts|*.tsx|*.jsx|*.html|*.css|*.scss|*.sh) ;;
  *) exit 0 ;;
esac

jq -n --arg rel "$rel" '{
  systemMessage: ("Code review requested for " + $rel),
  hookSpecificOutput: {
    hookEventName: "PostToolUse",
    additionalContext: ("Source file changed: " + $rel + ". Run the code-reviewer subagent (Agent tool, subagent_type \"code-reviewer\") on it. If you are making several edits in a row, finish them first and then run one review covering every changed file, before ending your turn. Pass the file paths in the prompt. Then fix any blocker or major findings, or tell the user why you did not.")
  }
}'
