# DX Packages website

[![Deploy](https://github.com/dx-packages/dx-packages.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/dx-packages/dx-packages.github.io/actions/workflows/deploy.yml)

The source of <https://dx-packages.github.io>: one website for `dx-object-js`, `dx-save-js`, `dx-data-js`, `dx-central-js` and `dx-bind-js`: documentation in English and Spanish, live demos and a playground. Built with [VitePress](https://vitepress.dev).

## Develop

Needs Node.js 22.15 or newer.

```bash
npm install
npm run dev
```

The libraries are read from `../dx-libs/` (`../dx-libs/dx-object-js`…) or, if that folder doesn't exist, from the folders next to this one. `npm run sync`, which runs before `dev` and `build`, copies them into `vendor/`; the site is built only from those copies, so it also builds where the library folders don't exist. Set `DX_LIBS_DIR` to read them from somewhere else.

## Check

```bash
npm run check
```

It syncs, runs the tests, checks the TypeScript examples and builds the site.

- `test/snippets.test.mjs` runs every example and compares its output with its `// →` (log), `// ⚠` (warning) and `// ✖` (error) comments.
- `test/frameworks.test.mjs` mounts the Vue and React examples.
- `test/pages.test.mjs` keeps both languages in step and checks that every "Run" button leads to an example.
- `npm run test:types` type-checks `docs/snippets/ts/`.

After updating a library, run `npm run check`: an example whose output changed fails there.

## Build

```bash
npm run build
npm run preview
```

The static site is in `docs/.vitepress/dist`; any static host can serve it, with "clean URLs" (`/save/forms` → `save/forms.html`). It is built to live at the root of its domain; to serve it under a path, set `SITE_BASE=/path/` when building.

## Publish

Every push to `main` runs the checks and publishes the site to GitHub Pages ([deploy.yml](.github/workflows/deploy.yml)). The repository needs this once: **Settings → Pages → Source → GitHub Actions**.

The library folders don't exist there, so the site is built from the committed `vendor/`: run `npm run sync` and commit it when a library changes. Publish those versions to npm first, so that `npm install` gives readers the behaviour the site describes.

## Add content

| To add… | Do this |
| --- | --- |
| A page | Write `docs/<section>/<page>.md` and `docs/es/<section>/<page>.md`, and add it to `docs/.vitepress/config/pages.mts`. |
| An example | Write `docs/snippets/<library>/<name>.js` with its `// →` comments. Show it with `<<< @/snippets/<library>/<name>.js`. |
| A "Run" button | Add `<RunExample id="<library>/<name>" />` and list the id in `docs/.vitepress/theme/lib/examples.js`. |
| A string in a component | Components keep their own `en` / `es` dictionary (`useI18n`). |

## Where things are

```
docs/
  .vitepress/
    config.mts, config/     navigation, sidebars, interface texts
    theme/                  components, demos, playground, styles
  snippets/                 the examples (tested)
  guide/ object/ save/ …    pages in English
  es/                       the same pages in Spanish
brand/                      the mark (SVG) and the avatar for the GitHub organization
scripts/sync.mjs            copies the libraries into vendor/
test/
vendor/                     the libraries, as the site documents them
```

## Brand

- **Mark**: the edges of a box, a regular hexagon. Some of them form a D (the right half of the lid) and an X; all have the same width and end at the outline. `brand/mark.svg` (light backgrounds) and `brand/mark-dark.svg`; in the site it is drawn by `BrandMark.vue`, and `docs/public/favicon.svg` has thicker lines for browser tabs.
- **Type**: [Schibsted Grotesk](https://fonts.google.com/specimen/Schibsted+Grotesk) for text, [JetBrains Mono](https://www.jetbrains.com/lp/mono/) for code. Both are open (SIL OFL) and served by the site itself.
- **Color**: graphite and cardboard, neutral on purpose, so that each library keeps its own color. The variables are at the top of `docs/.vitepress/theme/styles/theme.css`.
