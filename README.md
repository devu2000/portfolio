# Portfolio

Devanshu's personal portfolio site, built with [Astro](https://astro.build) and deployed as static assets on Cloudflare Workers.

## Requirements

- Node.js 22.23.4 or newer (see `engines` in `package.json`)
- npm
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/), only needed for deploying (`npm install -D wrangler` or run it with `npx wrangler`)

## Getting started

```sh
npm install
npm run dev
```

The dev server runs at http://localhost:4321 and reloads on save.

## Commands

Run these from this folder (the one containing `package.json`):

| Command             | What it does                                   |
| :------------------ | :--------------------------------------------- |
| `npm install`       | Install dependencies                           |
| `npm run dev`       | Start the dev server at `localhost:4321`       |
| `npm run build`     | Build the static site into `./dist/`           |
| `npm run preview`   | Serve the built site locally before deploying  |
| `npm run astro ...` | Run Astro CLI commands, e.g. `astro add`, `astro check` |

## Project structure

```text
portfolio/
├── public/              # Static files copied as-is (favicons, images)
├── src/
│   └── pages/
│       └── index.astro  # Home page, served at /
├── astro.config.mjs     # Astro configuration
├── tsconfig.json
└── package.json
```

Each `.astro` or `.md` file in `src/pages/` becomes a route named after the file, so `src/pages/about.astro` is served at `/about`. Shared components usually go in `src/components/`.

## Deployment

The site is served by Cloudflare Workers as static assets. The Wrangler config is `wrangler.jsonc`:

```jsonc
{
  "name": "portfolio",
  "compatibility_date": "2026-12-23",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page"
  },
  "previews": {}
}
```

- `assets.directory` points at the Astro build output.
- `not_found_handling: "404-page"` serves `404.html` for unknown paths once you add `src/pages/404.astro`.
- `previews` turns on preview URLs for non-production deploys.

To deploy:

```sh
npm run build
npx wrangler deploy
```

> **Note:** `wrangler.jsonc` currently sits one level up (`d:\TBH\portfolio\wrangler.jsonc`), outside this Astro project. Wrangler resolves `./dist` relative to the config file, so it would look for `d:\TBH\portfolio\dist`, which doesn't exist. Either move `wrangler.jsonc` into this folder, or change `assets.directory` to `./portfolio/dist`.

## Resources

- [Astro docs](https://docs.astro.build)
- [Cloudflare Workers static assets](https://developers.cloudflare.com/workers/static-assets/)
- `AGENTS.md` has notes for AI coding agents working in this repo.
