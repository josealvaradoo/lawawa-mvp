---
name: git-workflow
description: "Trigger: git workflow, feature branch, fix branch, commit message, create commit. Enforce branch naming, English lowercase commits, small reviewable changes, and human-signed commits."
license: Apache-2.0
metadata:
  author: gentleman-programming
  version: "1.0"
---

## Activation Contract

Activate when creating branches, preparing commits, or auditing commit hygiene in this repository. Do not activate for changelog authoring (use `changelog`) or for plain code edits with no Git handoff.

## Hard Rules

- Branch names: `feature/[branch-name]` for features, `fix/[branch-name]` for fixes. Keep `[branch-name]` lowercase, kebab-case, and descriptive.
- Commit subjects: English only, fully lowercase, starting with `feat:`, `fix:`, `docs:`, or `chore:` to match the change type.
- Subject line at most 50 characters including the prefix; use imperative mood (`add`, not `added` or `adds`).
- One logical change per commit. Keep commits small, reviewable, and auditable; never mix unrelated concerns.
- The human signs every commit. Never create a commit, set an AI author/committer identity, or add AI co-author trailers.
- An agent may inspect, stage, and draft a message; the human performs the signing commit.

## Decision Gates

| Situation | Action |
| --- | --- |
| Change type unclear | Ask the human; do not guess the prefix |
| Subject over 50 characters | Shorten without dropping the scope |
| Staged diff mixes concerns | Split into separate reviewable commits before handoff |
| Human asks the agent to commit | Decline signing; hand over the exact command and message |
| Change is neither feature nor fix | Use `docs:` or `chore:` only when it truly matches |

## Execution Steps

1. Classify the change as feature, fix, docs, or chore.
2. Build the branch name with the required prefix and create or check it out as part of the workflow.
3. Review the diff and split unrelated changes into reviewable units.
4. Stage the intended files and draft the lowercase imperative subject within 50 characters.
5. Hand the branch name, staged scope, and exact commit message to the human for signing.

## Output Contract

Return: branch name, change type, staged files, proposed subject with its character count, and any split or ambiguity. State explicitly that signing was left to the human.

## References

- `../changelog/SKILL.md` — product-facing release notes derived from committed work.
