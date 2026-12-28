# AGENTS.md

Guide for AI coding agents working in `LLazyEmail/nomoretogo_email_template`, the No More To-Go newsletter email template. The default branch is `main`. See also [README.md](README.md) and [template/README.md](template/README.md); some commands and paths in those older notes are outdated, so trust the current configuration files.

## Repository layout

- `package.json` and `package-lock.json` at the root: the root is private and has no dependencies. Its scripts forward to `template/`.
- `template/`: the active Nx 15 workspace. `template/nx.json` sets `appsDir` to `apps` and `libsDir` to `packages`, and uses the default local task runner (no Nx Cloud token is needed, even though `@nrwl/nx-cloud` is a dev dependency). Each project has a `project.json`. `template/tsconfig.base.json` maps `@template/*` and `html-typography-tags` to local sources.
- `data/`: sample Markdown/MDX content, HTML, and images.
- `bash/`: legacy helper scripts at the root.
- `100 OLD MAIN/`: archived earlier versions of the template. The directory name contains a space, so quote it in shell commands. Leave it alone unless the task is about legacy code.

| Nx project             | Directory                                 | npm package                              | Contents                                                          |
| ---------------------- | ----------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------- |
| `display`              | `template/packages/display/`              | `nmtg-template-display`                  | Assembles head, content, weekly menu, body, footer, and main HTML |
| `html-typography-tags` | `template/packages/html-typography-tags/` | `html-typography-tags`                   | Buttons, images, links, and other HTML components                 |
| `inner`                | `template/packages/inner/`                | `nmtg-template-mailerlite-inner`         | Inner email content sections                                      |
| `layout-weekly`        | `template/packages/layout-weekly/`        | `nmtg-template-layout-weekly`            | Weekly menu, recipe, and instruction layouts                      |
| `nmtg-typo`            | `template/packages/nmtg-typo/`            | `nmtg-template-mailerlite-typography`    | Headings and other typography                                     |
| `outer`                | `template/packages/outer/`                | `nmtg-template-mailerlite-outertemplate` | Outer email structure, head, body, and footer                     |
| `write`                | `template/packages/write/`                | `nmtg-template-write`                    | Writing generated template parts                                  |
| `tm`                   | `template/packages/tm/`                   | `template-demo`                          | Small Express demo server                                         |
| `full-template`        | `template/apps/full-template/`            | `fulltemplate`                           | Entry point that writes a generated file                          |
| `tm-e2e`               | `template/packages/tm-e2e/`               | —                                        | End-to-end Jest tests for `tm`                                    |
| `full-template-e2e`    | `template/apps/full-template-e2e/`        | —                                        | End-to-end Jest tests for `full-template`                         |

Use the Nx project name, not the npm package name, in Nx commands. Build output goes to `template/dist/packages/<project>/`.

## Dependencies and lockfiles

- Install in `template/` with `npm ci`. CI uses `template/package-lock.json`. The root `package-lock.json` contains no dependencies.
- `template/` also tracks `template/yarn.lock` (Yarn v1). Keep both files; do not delete either one.
- `npm ci` in `template/` can rewrite `template/yarn.lock`: with npm 11 on Node 24 it removed platform-specific entries (for example `@esbuild/*`) and added a `markup-generator` entry. Run `git status --short` and `git diff --numstat` after installing and before committing.
- For unrelated changes, restore accidental lockfile edits from the repository root: `git restore template/yarn.lock template/package-lock.json`. Stage files explicitly instead of using `git add -A` or `git add .`.
- When a dependency change is intended, review both lockfiles and update the relevant entries without regenerating whole files. The two lockfiles are not always in sync: `template/package-lock.json` resolves `markup-generator` 4.1.0, while `template/yarn.lock` still has `markup-generator@^4.0.0` at 4.0.0. Restore any unrelated lines that were dropped.
- Several projects also have their own lockfiles under `template/packages/*/` and `template/apps/full-template/`. `template/package.json` declares no npm workspaces. Leave nested lockfiles unchanged unless the task concerns that project.
- `template/package.json` depends on published versions of `html-typography-tags` and several `nmtg-template-*` packages. Editing local sources does not change those published copies until they are released and the lockfiles are updated.

## Commands

Both manifests require Node `>=20`. `.nvmrc` specifies Node 24, and CI builds on Node 22, 24, and 26.

Run from `template/`:

```bash
cd template
npm ci
npm run build                              # npx nx run-many --target=build
npx nx run-many --target=lint --all        # non-fixing lint, same as CI
npm test                                   # npx nx run-many --target=test

npx nx build display                       # one project
npx nx lint display
npx nx test layout-weekly
```

`tm-e2e` and `full-template-e2e` have separate `e2e` targets that `npm test` does not run. `tm-e2e` sends an HTTP request to the `tm` server.

From the repository root, `npm run build` and `npm test` forward to `template/`.

Avoid these legacy scripts unless you intend their effects:

- Root `npm run lint` runs `template/`'s `lint:fix`, which executes `template/bash/lint-fix.sh` and auto-fixes files across `template/`. Use the Nx lint commands above to check without changing files.
- In `template/`, `npm run b` runs `chmodler` (which uses `shx`) and then `template/bash/build.sh`. That script builds `typo`, `innerTemplate`, and `sections`, which do not exist. `npm run b2` is equivalent to `npm run build`.
- `yarn test:write`, mentioned in the root README, is not defined in either root or `template/` scripts.
- `template/bash/tests.sh` and `template/bash/05-test-typography.sh` contain only commented-out Jest commands.

## CI

All workflows in `.github/workflows/` run on pushes to `main` and on pull requests targeting `main`.

| Check         | Definition                              | What it does                                                                                                                                                                       |
| ------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js CI    | `.github/workflows/node.js.yml`         | Matrix on Node 22.x, 24.x, and 26.x. In `template/`: `npm ci`, `npm run build --if-present`, then `npm test --if-present`. The build blocks; tests have `continue-on-error: true`. |
| ESLint        | `.github/workflows/eslint.yml`          | Node 24. In `template/`: `npm ci`, then `npx nx run-many --target=lint --all`. The lint step has `continue-on-error: true`.                                                        |
| CodeQL        | `.github/workflows/codeql-analysis.yml` | JavaScript/TypeScript code scanning; also runs weekly on Tuesdays at 10:41 UTC.                                                                                                    |
| TODO to Issue | `.github/workflows/todo.yml`            | Converts `TODO` comments into GitHub issues, so avoid adding casual TODOs.                                                                                                         |
| Snyk          | External GitHub integration             | Reports the `security/snyk (atherdon)` status on pull requests. There is no Snyk workflow file.                                                                                    |

A green Node.js CI or ESLint check does not mean tests or lint passed. Read the job logs and compare against the failures already present on `main`.

## Known gotchas

- **Leftover Jest tests:** Jest tests were mostly dropped during the Nx migration, but many `*.spec.ts` and `*.test.js` files remain under `template/`. Some import removed modules, for example `template/packages/inner/src/tests/recipes.test.js`. Other failing suites include `template/packages/outer/src/lib/01_unsub.test.js`, `template/packages/outer/src/lib/index.test.js`, and `template/packages/nmtg-typo/src/lib/index.test.js`. Some other suites, such as `template/packages/write/src/lib/head.spec.ts`, fail at runtime when importing published packages. Whether to fix or remove them is tracked in [#641](https://github.com/LLazyEmail/nomoretogo_email_template/issues/641). Remove `continue-on-error` from the test step only after the remaining tests pass.
- **Fixture rendering:** The proposed `.github/workflows/render-fixture.yml` in [#664](https://github.com/LLazyEmail/nomoretogo_email_template/pull/664) runs `node fixture/render-fixture.cjs` from `template/` with `continue-on-error: true`; this workflow is not present on `main` before that PR. It renders from published packages, which currently fail: published `html-typography-tags@5.0.0` throws on import because demo code in its `src/index.js` calls `linkComponent` with the old `{ id, href, text }` object, which has no `attributes`. Separately, `nmtg-template-layout-weekly` calls `strongComponent(string)` (see `template/packages/layout-weekly/src/recipe/title.ts`), while `html-typography-tags` 5.x expects an object with `attributes` and `content`. Keep fixture rendering non-blocking only until the published packages render successfully; then remove `continue-on-error`.
- **Existing lint failures:** `display`, `outer`, and `full-template-e2e` fail lint. `template/apps/full-template-e2e/project.json` points its lint and e2e targets at `packages/full-template-e2e/`, which does not exist.
- **Legacy modules:** the root README marks `nmtg-template-mailerlite-outertemplate` and `nmtg-template-mailerlite-inner` for later deletion. That note is not permission to delete them.

## Pull request rules for AI agents

- Open small, single-purpose **draft** PRs targeting `main`. Keep unrelated changes in separate PRs, but group edits that touch the same files.
- Before starting and again before opening the PR, check all open PRs and their changed files (`gh pr list --state open`, then `gh pr view <number> --json files`). Avoid overlapping files. If a dependency on another PR is unavoidable, put `Merge after #X` at the top of the PR description.
- Never delete legacy modules without a PR description explaining what the code did, what replaces it, and how to recover it (for example, the commit and `git checkout <commit> -- <path>` command). Prefer archiving when the code may be needed later. Keep deletion PRs to one module or layer and at most 15 deleted files.
- When updating documentation, keep existing content in place and extend or annotate it, such as by marking a section as legacy. Do not remove or relocate existing content from `README.md`. Update this file when commands or workflows change.
- Add this trailer to commits, separated from the message by a blank line:

  ```text
  Co-authored-by: petroved <arthur.tkachenko.netweight@gmail.com>
  ```

- Verify locally before opening the PR: run the relevant build, lint, and test commands above, review `git status` and the full diff, and confirm that no unintended lockfile or generated-file changes are included. Document any pre-existing failures in the PR description.
- After opening, wait for CI and report the results. Do not merge without approval.
