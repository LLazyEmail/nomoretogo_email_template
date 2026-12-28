# Next-cycle execution plan

Snapshot: 2026-12-29, `main` at `5e67718f` (merge of #637). This is a proposal for Arthur to approve once; each item below is then executed as a small draft PR. Nothing in this document changes runtime behavior.

## 1. Current state snapshot

### Default branch and layout

- The default branch is `main`. The repository is public and not archived.
- The root `package.json` only forwards to the active workspace: `build`, `test` and `lint` run the matching script in `template/`. It declares `engines.node >= 20`; `.nvmrc` says `24`.
- `template/` is an Nx 15 workspace (`nx` 15.7.2, `@nrwl/*` 15.x) with `apps/full-template` (+ `-e2e`) and `packages/`: `display`, `html-typography-tags`, `inner`, `layout-weekly`, `nmtg-typo`, `outer`, `tm` (+ `-e2e`), `write`. `template/nx.json` uses the default task runner (no Nx Cloud).
- `template/` has both `package-lock.json` (what CI installs from) and `yarn.lock`.
- `100 OLD MAIN/` (`1`, `2`, `copy-from-past`, `typography`) is legacy code kept for reference; Dependabot still scans its lockfiles.
- There is **no `AGENTS.md`** and no `docs/` directory on `main`.

### Workflows

| Workflow | File | When it runs | What it does |
| --- | --- | --- | --- |
| Node.js CI | `.github/workflows/node.js.yml` | push and PR to `main` | In `template/`: `npm ci`, `npm run build` (Nx `run-many --target=build`) on Node 22, 24 and 26. `npm test` runs with `continue-on-error: true` because the leftover Jest specs are stale. |
| ESLint | `.github/workflows/eslint.yml` | push and PR to `main` | Node 24, `npm ci`, `npx nx run-many --target=lint --all`, with `continue-on-error: true`. |
| CodeQL | `.github/workflows/codeql-analysis.yml` | push and PR to `main`, weekly | JavaScript code scanning (`github/codeql-action/*@v2`). |
| TODO to Issue | `.github/workflows/todo.yml` | push and PR to `main` | `alstr/todo-to-issue-action@v4.9.1`. |

- **Node.js CI is green on `main`**: on `5e67718f` (2026-12-28 23:32 Kyiv time) `build (22.x)`, `build (24.x)`, `build (26.x)`, ESLint, CodeQL and TODO to Issue all succeeded. The build was fixed by `ac2588e1` (nmtg-typo heading attributes) and `54ebb5d0` (expired Nx Cloud runner removed).
- #664 (not merged yet) adds a fifth workflow, `.github/workflows/render-fixture.yml`, plus `template/fixture/render-fixture.cjs`.

### Auto-rebase

- This repository has **no auto-rebase workflow**. LLazyEmail repositories standardize on `LLazyEmail/pr-rebase/.github/workflows/reusable-auto-rebase.yml` (for example `LLazyEmail/v-school` and `LLazyEmail/markdown-regex` call it at `@v1` from `.github/workflows/auto-rebase-prs.yml`).

### Open issues

42 open issues. Most are old `todo`-labelled notes from 2022–2023. The recent ones:

- #663 "Treat as generate-template test fixture: document and render in CI" (the #664 body says it closes #663).
- #641 "Leftover Jest tests: keep and fix, or delete? (#639 makes npm test non-blocking)": still unanswered; options 1 (keep and fix), 2 (delete leftovers), 3 (leave as is).
- #634 "move plain template outside into the root folder".
- #21 Renovate "Dependency Dashboard".

### Dependabot alerts

594 open Dependabot alerts (29 critical, 280 high, 212 medium, 73 low), mostly in `template/package-lock.json` and `template/yarn.lock`, plus some in `100 OLD MAIN/*` lockfiles.

## 2. Open PR merge order and Dependabot triage

26 open PRs: 2 authored by `atherdon` (#664, #640) and 24 by Dependabot.

### 2.1 Ready to merge (green, `MERGEABLE`/`CLEAN`, 0 commits behind `main`)

| Order | PR | What it changes | Notes |
| --- | --- | --- | --- |
| 1 | #664 docs+ci: document as a generator test fixture, render in CI | `.github/workflows/render-fixture.yml`, `.gitignore`, `README.md`, `template/fixture/render-fixture.cjs` | 9/9 checks green. The render step is `continue-on-error: true`; re-checked locally on 2026-12-29, the fixture still fails with `Cannot convert undefined or null to object` from `html-typography-tags@5.0.0`'s demo `linkComponent` call on import. |
| 2 | #640 fix(deps): bump postcss and semver in template lockfile (supersedes #628, #633) | `README.md`, `template/package-lock.json` | 8/8 checks green. Body says "Closes #628" and "Closes #633". `postcss` 8.4.21 → 8.5.33, `less/node_modules/semver` 5.7.1 → 5.7.3, root `semver` 6.3.0 → 6.3.2. |

#664 and #640 both edit `README.md`, but in different sections (top vs. the CI table), and a local merge of the two heads is clean.

### 2.2 Dependabot PRs that are green and current (0 commits behind `main`)

| PR | Title | Files |
| --- | --- | --- |
| #658 | Bump axios and @nrwl/nx-cloud in /template | `template/package.json` (`axios` `^1.0.0` → `^1.23.0`), `template/package-lock.json`, `template/yarn.lock` |
| #651 | Bump qs and express in /template | `template/package.json` (`express` `~4.18.1` → `~4.22.3`), lockfiles |
| #649 | Bump body-parser and express in /template | `template/package.json` (`express` `~4.18.1` → `~4.22.3`), lockfiles |
| #646 | Bump terser from 5.16.6 to 5.51.4 in /template | lockfiles |

All four merge cleanly with #664 and #640. They mostly conflict with each other on the lockfiles (local merge check: #651+#658, #649+#658, #646+#658, #646+#651 and #646+#649 conflict; #649+#651 merges cleanly), so merge them one at a time and let Dependabot rebase the rest.

### 2.3 Stale Dependabot PRs, 6 commits behind `main` (need `@dependabot rebase`)

#665 (node-forge 1.3.1 → 1.5.0), #661 (brace-expansion), #660 (source-map-js in `100 OLD MAIN/copy-from-past`), #659 (proxy-addr in `100 OLD MAIN/2`), #657 (compression), #656 (proxy-addr in `template/packages/tm`), #655 (source-map-js), #654 (proxy-addr), #653 (serialize-javascript), #650 (postcss-selector-parser), #648 (cross-spawn in `100 OLD MAIN/copy-from-past`), #647 (tar and @nrwl/nx-cloud).

- All 12 are `MERGEABLE`/`UNSTABLE`: `build (22.x)`, `build (24.x)` and `build (26.x)` fail.
- The failing logs show the old `TS2345` error in `packages/nmtg-typo/src/components/heading.ts` and (except #647) the Nx Cloud 401 "workspace is more than three days old" error. Both were fixed on `main` by `ac2588e1` and `54ebb5d0`.
- Checked locally: merging `main` into #665 is clean, and `npm ci && npm run build` then succeeds (all 9 projects).

### 2.4 `@nrwl/node` 15 → 19 Dependabot PRs failing `npm ci` on Node 22

#662 (css-what and @nrwl/node), #652 (decode-uri-component and @nrwl/node), #645 (websocket-driver and @nrwl/node), #643 (webpack-dev-middleware and @nrwl/node).

- All four are 0 commits behind `main`, change `template/package.json` `@nrwl/node` from `^15.8.6` to `^19.8.4`, and fail only `build (22.x)`; `build (24.x)` and `build (26.x)` pass.
- The `build (22.x)` log fails at `npm ci`: "Missing: babel-plugin-macros@3.1.0 from lock file" and "Missing: cosmiconfig@7.1.0 from lock file".
- They are also a partial major upgrade (one `@nrwl/*` package to 19 while the others stay on 15.x).

### 2.5 Dependabot PRs from 2023

| PR | Title | State |
| --- | --- | --- |
| #626 | Bump tough-cookie from 4.1.2 to 4.1.3 in /template | `MERGEABLE`/`CLEAN`, 22 commits behind, no checks ever ran. `main` still locks `tough-cookie` 4.1.2. Locally, merging `main` is clean and `npm ci && npm run build` succeeds. |
| #629 | Bump word-wrap from 1.2.3 to 1.2.4 in /template | `MERGEABLE`/`CLEAN`, 22 commits behind, no checks ever ran. `main` still locks `word-wrap` 1.2.3. Locally, merging `main` is clean and `npm ci && npm run build` succeeds. |
| #628 | Bump semver from 5.7.1 to 5.7.2 in /template | `CONFLICTING`/`DIRTY`, 22 behind, no checks. Superseded by #640. |
| #633 | Bump postcss from 8.4.21 to 8.4.31 in /template | `CONFLICTING`/`DIRTY`, 22 behind, no checks. Superseded by #640. |

### 2.6 Proposed merge order

1. #664
2. #640 (then #628 and #633 close through the "Closes" lines)
3. #658, #651, #649, #646, one at a time (Dependabot rebases the others after each merge)
4. The 12 stale PRs after `@dependabot rebase`
5. #626 and #629 after `@dependabot rebase`
6. #662, #652, #645, #643 only after a decision (see section 4)

## 3. Next-cycle execution milestones

Each milestone is one small draft PR unless noted. Planned PRs add new files or touch files only after the PRs that own them are merged.

### M1: Clear the ready PRs and the Dependabot backlog (no new PR)

- Arthur merges #664, then #640.
- Merge the green Dependabot PRs #658, #651, #649, #646 one at a time.
- Ask Dependabot to rebase the 12 stale PRs and #626/#629 (`@dependabot rebase`), then merge the ones that turn green.
- After #640 merges, confirm #628 and #633 are closed; close them by hand only if they are still open.

### M2: Make the fixture render pass, then make it blocking

| Step | PR | Scope |
| --- | --- | --- |
| M2.1 | Fix `layout-weekly` `strongComponent` call | In `template/packages/layout-weekly/src/recipe/title.ts` line 15, `strongComponent(string)` passes a string, while the in-repo `template/packages/html-typography-tags/src/components/strong.ts` destructures `{ attributes, content }`. Change the call to the object form. The local package is at version 1.1.1; npm has only 1.0.0 and 1.1.0. |
| M2.2 | Publish `nmtg-template-layout-weekly` (Arthur, or with his approval) | Publishing is a release, so it is not done by a bot PR. |
| M2.3 | Bump the fixture dependencies | After #664 merges: in `template/`, move `html-typography-tags` from the locked 5.0.0 to 5.3.0 (latest on npm) and `nmtg-template-layout-weekly` to the fixed release. Checked locally on #664: with 5.3.0 alone the import error moves to `strongComponent` called from `nmtg-template-layout-weekly/src/recipe/title.js`, so both bumps are needed. |
| M2.4 | Remove `continue-on-error` from the render step | After M2.3 is green and the fixture renders, drop `continue-on-error: true` from `.github/workflows/render-fixture.yml` and update the README fixture note. |

### M3: Add auto-rebase

- One draft PR adding `.github/workflows/auto-rebase-prs.yml` that calls `LLazyEmail/pr-rebase/.github/workflows/reusable-auto-rebase.yml@v1`, following the `LLazyEmail/v-school` caller. `delegate-bot-rebase` is worth enabling here because 24 of the 26 open PRs are Dependabot's.
- New file, so no overlap with open PRs.

### M4: `AGENTS.md` and workspace hygiene

| Step | PR | Scope |
| --- | --- | --- |
| M4.1 | Add `AGENTS.md` | New file: workspace layout (`template/` is active, `100 OLD MAIN/` is legacy), how to reproduce CI (`cd template && npm ci && npm run build`), which lockfile CI uses, the non-blocking test and lint steps, draft-PR and README conventions. |
| M4.2 | README pointer to the plan and `AGENTS.md` | After #664 and #640 are merged (both edit `README.md`): add a short link, keeping existing README content in place. |
| M4.3 | Leftover Jest tests | Follow-up to #641 once Arthur picks option 1, 2 or 3. |

## 4. Open decisions for Arthur

1. **Merge #664 and then #640 now?** Both are green and mergeable. Yes / No.
2. **Dependabot backlog:** OK to comment `@dependabot rebase` on the 12 stale PRs and on #626/#629, and to merge the green Dependabot PRs one at a time? Yes / No.
3. **`@nrwl/node` 15 → 19 PRs (#662, #652, #645, #643):** close them (recommended, since they upgrade only one `@nrwl/*` package and their lockfile breaks `npm ci` on Node 22), or open one superseding PR with a repaired lockfile? Close / Supersede.
4. **Auto-rebase:** OK to add a draft PR calling `LLazyEmail/pr-rebase/.github/workflows/reusable-auto-rebase.yml@v1`? Yes / No.
5. **Leftover Jest tests (#641):** keep and fix (1), delete leftovers (2), or leave non-blocking (3)?
