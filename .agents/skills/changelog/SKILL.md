---
name: changelog
description: "Trigger: changelog, release notes, version bump, CHANGELOG.md. Write product-focused changelog entries with semantic versions without copying commit messages."
license: Apache-2.0
metadata:
  author: gentleman-programming
  version: "1.0"
---

## Activation Contract

Activate when adding an entry to `CHANGELOG.md`, cutting a version, or summarizing shipped work for users. Do not activate to draft commit messages (use `git-workflow`) or to dump raw diffs.

## Hard Rules

- Register every shipped change, classified as feature, fix, docs, or chore.
- Write short product-facing summaries: what the user can do or what changed. Never copy or paste commit subjects.
- Each release block records a version, a date (`YYYY-MM-DD` unless the project uses another convention), and a list of changes.
- Versions are `X.Y.Z`: `X` major or potentially breaking, `Y` new features, `Z` bug fixes. Raising `X` resets `Y` and `Z`; raising `Y` resets `Z`.
- Follow `assets/CHANGELOG.template.md` exactly and keep the newest release first.
- Do not invent changes that are absent from the repository history.

## Decision Gates

| Situation | Action |
| --- | --- |
| Docs/chore-only change | Patch (`Z+1`) unless the human decides otherwise; flag the assumption |
| Breaking change | Bump `X` and reset `Y` and `Z` |
| Feature and fix in one release | Bump `Y`, reset `Z`, list both |
| Work not shipped yet | Do not add an entry |
| Version already present | Update that block instead of duplicating it |

## Execution Steps

1. Read `CHANGELOG.md`, creating it from the template if absent, plus the relevant committed changes.
2. Choose the next version using the gates above.
3. Write one concise user-facing bullet per change, ordered by product impact rather than commit order.
4. Insert the dated block above the previous release.
5. Verify descending versions and the reset rules.

## Output Contract

Return: file updated, new version, date, bullets added, and any versioning assumption or unresolved ambiguity.

## References

- `assets/CHANGELOG.template.md` — exact release block format.
- `../git-workflow/SKILL.md` — commit taxonomy that feeds the changelog.
