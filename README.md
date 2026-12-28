[![Gitpod ready-to-code](https://img.shields.io/badge/Gitpod-ready--to--code-blue?logo=gitpod)](https://gitpod.io/#https://github.com/LLazyEmail/nomoretogo_email_template)

# nomoretogo_email_template

## Generator test fixture

This repository is **not archived**. It is a real newsletter (No More To-Go weekly menu) and serves as a **test fixture for the LLazyEmail template generator** ([`generate-template`](https://github.com/LLazyEmail/generate-template)): a template with real content, several packages and a hand-built layout, which the generator has to keep rendering. It also feeds the gallery at https://llazyemail.github.io/free-email-templates-to-try (roadmap: LLazyEmail/free-email-templates-to-try#17).

| What | Where |
| --- | --- |
| Active workspace (Nx) | `template/` (`packages/display`, `layout-weekly`, `inner`, `outer`, `html-typography-tags`, ...) |
| Source content for the newsletter | `data/*.md`, `data/images/` |
| Original email this was built from | [`Korean Barbecue Beef ... Skewers.html`](https://github.com/LLazyEmail/free-email-templates-to-try/blob/main/01%20Food%20%26%20Recipes/nmgt/Korean%20Barbecue%20Beef%20_%20Pork%20Schnitzel%20_%20Bahn%20Mi%20Meatball%20Skewers.html) in the gallery repo |
| Legacy, kept for reference, not part of the fixture | `100 OLD MAIN/` and the modules marked "delete this module later" below |
| Fixture check | `template/fixture/render-fixture.cjs`, run by `.github/workflows/render-fixture.yml` |

Render it locally:

```bash
cd template
npm ci
node fixture/render-fixture.cjs        # writes fixture/out/nomoretogo-email.html
```

The check passes when `nmtg-template-display` produces a non-empty HTML string under Gmail's 102 KB clip limit.

**Current state (checked 2026-12-11): the check fails.** The published packages do not render together:
`nmtg-template-layout-weekly@1.1.0` calls `strongComponent(string)`, while `html-typography-tags@5.x` expects `strongComponent({ attributes, content })`; and `html-typography-tags@5.0.0` (the version in `template/package-lock.json`) throws on import because of demo code at the bottom of its `src/index.js`. Importing `nmtg-template-display` therefore throws before any HTML exists. The same API mismatch is why the existing `Node.js CI` build has been failing on `main` since 2026-10-29 (`TS2345` in `packages/nmtg-typo/src/components/heading.ts`). The render step in `render-fixture.yml` is `continue-on-error` for now, so it reports this as a warning and in the job summary; remove that line once a fixed `nmtg-template-layout-weekly` is published.

> **Update 2026-12-29:** the `Node.js CI` build is green on `main` again since the `nmtg-typo` heading fix (`ac2588e1`) and the Nx Cloud runner removal (`54ebb5d0`) were merged, and this branch has been updated with `main`. The fixture render itself still fails (re-checked 2026-12-29: `html-typography-tags@5.0.0` throws `Cannot convert undefined or null to object` from its demo `linkComponent` call on import), so the render step stays `continue-on-error`. The paragraph above is kept as the original 2026-12-11 finding.

Rendering through `generate-template` itself (the next fixture step) needs a token with `read:packages` for the private `@llazyemail/generate-template` package. Until then, the nomoretogo template is rendered through the generator by [`_playing_with_lit`](https://github.com/LLazyEmail/_playing_with_lit) (its `nomoretogo` render job) and published to the gallery from there.

typography: 
- html-typography-tags
- nmtg-template-mailerlite-typography

- nmtg-template-mailerlite-outertemplate

- nmtg-template-layout-weekly

- nmtg-template-mailerlite-inner

- nmtg-template-display



yarn nx g @nrwl/js:lib layout-content

https://nx.dev/getting-started/integrated-repo-tutorial


https://www.youtube.com/watch?v=-OmQ-PaSY5M&ab_channel=Nx-Smart%2CFast%2CExtensible

https://stackblitz.com/edit/typescript-qzlpln?file=index.ts

`yarn test:write` for testing how template is generating right now

template from:
https://github.com/LLazyEmail/free-email-templates-to-try/blob/main/01%20Food%20%26%20Recipes/nmgt/Korean%20Barbecue%20Beef%20_%20Pork%20Schnitzel%20_%20Bahn%20Mi%20Meatball%20Skewers.html


project structure will be similar to: https://github.com/LLazyEmail/_trying-lit/blob/main/components/Typography/src/templates/image.js


delete this module later
- nmtg-template-mailerlite-outertemplate
- nmtg-template-mailerlite-inner


*Sadly, in order to speed up process, we removed tests + Jest, Display class, Error class and component Universal class*

I removed factory class, component universal and errors class from some of our packages in order to avoid errors from our new setup


## CI / GitHub Actions

All workflows live in `.github/workflows/` and run against `main`.

| Workflow | File | When it runs | What it does |
| --- | --- | --- | --- |
| Node.js CI | `node.js.yml` | push and PR to `main` | In `template/`: `npm ci`, then `npm run build` (Nx `run-many --target=build`) on Node 22, 24 and 26. `npm test` also runs but is non-blocking (`continue-on-error`) because the old Jest specs are stale, see the note above. |
| ESLint | `eslint.yml` | push and PR to `main` | Installs `template/` on Node 24 and runs `npx nx run-many --target=lint --all`. |
| CodeQL | `codeql-analysis.yml` | push and PR to `main`, plus weekly (Tuesday 10:41 UTC) | GitHub code scanning for JavaScript/TypeScript; findings show under Security → Code scanning. |
| TODO to Issue | `todo.yml` | push and PR to `main` | Turns new `TODO` comments into GitHub issues. |

Nx runs locally only: `template/nx.json` uses the default task runner (no Nx Cloud), so no token or account is needed. To reproduce CI: `cd template && npm ci && npm run build`.

### Examples of source.md files
- https://github.com/LLazyEmail/nomoretogo_email_template/blob/main/data/source.md
- https://github.com/LLazyEmail/nomoretogo_email_template/blob/main/data/source-wrapped-recipes.md
- https://github.com/LLazyEmail/nomoretogo_email_template/blob/main/data/source-front-matter.md


## TODO
- [ ] Add validator for error messages and passed parameters 

---

https://www.nomoretogo.com/weekly-menu/

---

### static images

https://raw.githubusercontent.com/LLazyEmail/nomoretogo_email_template/main/data/images/twitter.webp
https://raw.githubusercontent.com/LLazyEmail/nomoretogo_email_template/main/data/images/amazon.png
https://raw.githubusercontent.com/LLazyEmail/nomoretogo_email_template/main/data/images/facebook.webp
https://raw.githubusercontent.com/LLazyEmail/nomoretogo_email_template/main/data/images/instagram.webp
https://raw.githubusercontent.com/LLazyEmail/nomoretogo_email_template/main/data/images/logo.jpeg
https://raw.githubusercontent.com/LLazyEmail/nomoretogo_email_template/main/data/images/recipe1.jpeg
https://raw.githubusercontent.com/LLazyEmail/nomoretogo_email_template/main/data/images/recipe2.jpeg
https://raw.githubusercontent.com/LLazyEmail/nomoretogo_email_template/main/data/images/recipe3.jpeg
https://raw.githubusercontent.com/LLazyEmail/nomoretogo_email_template/main/data/images/recipe4.jpeg
https://raw.githubusercontent.com/LLazyEmail/nomoretogo_email_template/main/data/images/recipe5.jpeg
https://raw.githubusercontent.com/LLazyEmail/nomoretogo_email_template/main/data/images/recipe6.jpeg

---





```bash
├── xxx
│   ├── xxx
│   │   ├── **/*.xxx
│   ├── xxx
│   ├── images
│   ├── xxx
│   ├── js
│   │   ├── **/*.js
│   └── xxx
├── dist (or build)
├──
├── components
│   ├── innerTemplate (not working)
│   │   ├── src
│   │       ├── components/contentMainTableWrap.js
│   │       ├── index.te-st.js
│   ├── miscellaneous
│   │   ├── src
│   │       ├── components/address.js
│   │       ├── components/social-media.js
│   │       ├── components/unsubscribe-link.js
│   │       ├── components/view-in-browser-link.js
│   ├── outerTemplate-partially-works
│   │   ├── src
│   │       ├── components
│   │       ├── test
│   │       ├── index.te-st.js
│   ├── typography
│   │   ├── src
│   │       ├── components/headings.js
│   │       ├── components/paragraph.js
│   │       ├── components/strong.js
│   │       ├── index.js
│   │   ├── test
│   │       ├──index.te-st.js
│   └── config.js
├── data
│   ├── images
│   └── startTemplate.html
├── src
│   ├── components
│   ├── display
│   │       ├── displayAfterSupportComponent.js
│   │       ├── displayBodyComponent.js
│   │       ├── displayContent.js
│   │       ├── displayContentMainTableWrap.js
│   │       ├── displayFooter.js
│   │       ├── displayHead.js
│   │       ├── displayInstruction.js
│   │       ├── displaySupportContact.js
│   │       ├── old_displayBody.js
│   │       ├── old_displayEmptyTemplate.js
│   │       ├── old_displayFooter.js
│   │       ├── old_displayMain.js
│   ├── domain
│   ├── config.js
│   └── index.js
├── test
│   └── index.test.js
├── README.md
├── package.json
├──
└── .gitignore
```

```bash
├── headComponent
│   ├── subheadComponents (import)
│       ├── blobHead (import)
│       ├── bodyStyle (import)
│       ├── font1 (import)
│       ├── font2 (import)
│       ├── headMeteTags (import)
│       ├── ifstyle (import)
│       ├── mediaStyle(import)
│       ├── style(import)
│       └──  style2(import)
├── bodyComponent
│   ├── contentMainTableWrap (import)
│       ├── topPanelViewinBrows (import)
│       │   ├── viewinBrowserLink (import)
│       ├── tableHeaderBlockLogo (import)
│   ├── contentComponent (import)
│       ├── titleText (inline)
│       ├── subTitleText (inline)
│       ├── textDescription (inline)
│       ├── tableWitchTwoRecipes (import)
│           ├── recipeComponent (import)
│               ├── titleComponent (inline)
│               ├── textComponent (inline)
│               ├── imageComponent (inline)
│       ├── buttonBlock (inline)
│       ├── emptyBlock (import)
│   ├── instructionComponent (import)
│       ├── createtitle (inline)
│       ├── createtext (inline)
│   ├── supportContact (import)
│       ├── createSupportLink (inline)
│       ├── createSupportTitle (inline)
│       ├── createSupportTextTop (inline)
│       ├── createSupportMail (inline)
│       ├── createSupportBottom (inline)
│       ├── emptyBlock (import)
│   ├── afretSupportContact (import)
│       ├── createImage (inline)
│       ├── emptyBlock (import)
│   ├── footerComponent (import)
│       ├── address (inline)
│       ├── discription (inline)
│       ├── createUnsubscribe (inline)
│       ├── createSocialPanel (import)
```
---


```
// import { BodyHTMLString } from '../src/display/displayBody';
// import ContentHTMLString from '../src/display/displayContent';
// import { FooterHTMLString } from '../src/display/displayFooter';
// import HeadHTMLString from '../src/display/displayHead';
// import { MainHTMLString } from '../src/display/displayMain';


// describe('all display methods must be initialized', () => {
//     // test('display body', () => {
//     //   expect(BodyHTMLString === true).toBe(true);
//     // });
  
//     test('display body', () => {
//       expect(typeof BodyHTMLString === 'string').toBe(true);
//     });

// });
```

#### Arthur Tkachenko articles

* [https://hackernoon.com/5-reasons-why-newsletters-should-be-part-of-your-business-strategy](https://hackernoon.com/5-reasons-why-newsletters-should-be-part-of-your-business-strategy)
* [https://hackernoon.com/organizing-an-advanced-structure-for-html-email-template](https://hackernoon.com/organizing-an-advanced-structure-for-html-email-template)
* [https://hackernoon.com/how-i-started-to-build-react-components-for-email-templates](https://hackernoon.com/how-i-started-to-build-react-components-for-email-templates)
* [https://hackernoon.com/introducing-a-simple-npm-module-with-email-templates](https://hackernoon.com/introducing-a-simple-npm-module-with-email-templates)
* [https://hackernoon.com/glossary-for-non-technies](https://hackernoon.com/glossary-for-non-technies)
* [https://hackernoon.com/email-marketing-and-how-to-curate-an-effective-business-newsletter](https://hackernoon.com/email-marketing-and-how-to-curate-an-effective-business-newsletter)
* [https://hackernoon.com/exploring-substack-for-building-your-newsletter](https://hackernoon.com/exploring-substack-for-building-your-newsletter)
* [https://hackernoon.com/building-a-design-system-for-email-templates-react](https://hackernoon.com/building-a-design-system-for-email-templates-react)
* [https://hackernoon.com/together4victory-list-of-email-marketing-tools](https://hackernoon.com/together4victory-list-of-email-marketing-tools)
* [https://hackernoon.com/cool-newsletters-for-developers-part-1](https://hackernoon.com/cool-newsletters-for-developers-part-1)
* [https://hackernoon.com/cool-resources-for-sending-emails](https://hackernoon.com/cool-resources-for-sending-emails)
* [https://hackernoon.com/businesses-have-messy-emails](https://hackernoon.com/businesses-have-messy-emails)
* [https://hackernoon.com/businesses-have-messy-emails-the-relationship-between-security-and-sales](https://hackernoon.com/businesses-have-messy-emails-the-relationship-between-security-and-sales)


## [Linkedin page of LLazyEmail](https://www.linkedin.com/company/llazyemail/)
