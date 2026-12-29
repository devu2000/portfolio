# Devanshu Yadav, hung up to dry

My portfolio. A turquoise wall in Pune with my work hanging from strings to dry, a ceiling fan you can turn down to 0 to get just the CV, and Pintu, a safety pin who helps.

It is an Angular 22 app, but every page is prerendered to plain HTML at build time, so Cloudflare only ever serves files. With JavaScript off, every page is still there and readable.

The design rules are in [design/DESIGN.md](design/DESIGN.md), and the same design working in a browser is in [design/reference](design/reference).

## Run it

Needs Node 24 (see `.nvmrc`; 22.22.3+ and 26+ work too) and npm.

```sh
npm ci
npm start          # dev server, http://localhost:4200 (or npm run dev)
```

To see the built site the way Cloudflare serves it, with the same headers and 404 page:

```sh
npm run build
npm run preview    # http://localhost:4322
```

Tests (Playwright, axe, and a pixel comparison against `design/reference`):

```sh
npx playwright install chromium firefox webkit   # once
npm test
```

## Pages

| Address | Page |
|---|---|
| `/` | the wall |
| `/making/sentinel` | Sentinel |
| `/leave-office` | Leave Application Office |
| `/wiring` | behind the switchboard |
| `/cv` | the CV on its own |
| anything else | the 404 page |

## How it gets to Cloudflare

The site is a Cloudflare Worker with static assets and no Worker code. Cloudflare's Git integration builds every push:

1. It installs with `npm ci`, using the Node version in `.nvmrc`.
2. It runs `npm run build`. Angular prerenders every route into `dist/`, and `scripts/postbuild.mjs` copies `dist/404/index.html` to `dist/404.html`.
3. It deploys `dist/` as configured in `wrangler.jsonc`: no trailing slashes, `404.html` for missing pages, and preview URLs for branches.

`main` is the live site. Any other branch gets a preview URL. `public/_headers` sets the security policy, which allows no inline styles and no inline scripts, and caches fonts for a year.

To deploy by hand: `npx wrangler deploy`. To check what would go up without deploying: `npx wrangler deploy --dry-run`.

### If `wrangler dev` won't start on Windows

Wrangler supports Windows 11 only. If `npm run preview` fails, serve `dist/` any other way to look at it. The headers and 404 handling then won't match Cloudflare's.
