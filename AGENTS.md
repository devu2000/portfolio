# Working on this site

Devanshu Yadav's portfolio: "Hung up to dry". Angular 22, every page prerendered to plain files and served by Cloudflare Workers as static assets. Nothing runs on a server.

**Read `design/DESIGN.md` before changing anything a visitor sees.** `design/reference/` is the same design working in a browser.

## Commands

```
npm ci              install exactly what the lock file says
npm start           dev server on http://localhost:4200 (npm run dev does the same)
npm run build       prerender every page into dist/ (postbuild copies dist/404/index.html to dist/404.html)
npm run preview     wrangler dev --port 4322: serves dist the way Cloudflare will
npm test            build, preview, then Playwright at 390, 820, 1366 and 1440 wide
npx wrangler deploy --dry-run   check that Wrangler finds dist
```

If `wrangler dev` won't start on Windows, see README.md. Ignore Wrangler's banner about `cf`.

## Where things live

| Path | What |
|---|---|
| `src/app/pages/*` | one component per page, each a lazy route in `app.routes.ts`, all prerendered (`app.routes.server.ts`) |
| `src/app/cv-sheet/` | the CV sheet, used by `/` (fan at 0) and by `/cv` |
| `src/app/engine/` | the kit's scripts (`wall.js` and one per page) with a `.d.ts` beside each; `run-engine.ts` starts one on a page's `.room` |
| `src/styles/` | every stylesheet, listed in `angular.json` under `styles`. Components have no styles of their own |
| `src/styles/places.css` | positions that were `style=""` in the kit, as doubled classes (`.at12.at12`) |
| `public/` | copied to dist as is: fonts, favicons, `_headers` |
| `tests/` | Playwright specs, and `serve-kit.mjs`, which serves `design/` for the pixel comparison |
| `wrangler.jsonc` | Cloudflare static assets config |

## Rules that still matter

- Never touch `main`: it is the live site. Work on a branch; Cloudflare builds a preview for each push.
- Never invent a fact about Devanshu. What is yellow (`<mark>`) in the kit stays yellow until he gives the fact.
- No `style="…"` attributes in templates. The security policy in `public/_headers` blocks them (`style-src 'self'`), and the wall collapses. Use a class. Setting styles from JavaScript is fine.
- No inline scripts either (`script-src 'self'`). Keep `inlineCritical: false` in `angular.json`.
- No `<base>` tag in `src/index.html`: Firefox and Safari then lose every `<use href="#pin">`. The base href comes from `APP_BASE_HREF` in `app.config.ts`, and `deployUrl: "/"` keeps asset URLs absolute.
- The sentinel, leave-office and wiring stylesheets are wrapped in `:where(.sentinel-page) { }` and so on, because they repaint each other when loaded together. Keep `@keyframes` outside the wrapper. A new page stylesheet gets the same treatment and its page component a host class.
- Angular strips line breaks in templates. Text that needs them (the leave letter, `p.ty`) carries `ngPreserveWhitespaces`. `@` in text must be written `&#64;`.
- Links between pages are plain `<a href>`, not `routerLink`.
- The engines are the kit's own code: only change them on purpose. A page starts its engine in `afterNextRender` and stops it on destroy (`runEngine`).
- Every script runs on Windows and on Cloudflare's Linux. Write them in Node, not with `cp` or `rm`. Line endings are LF (`.gitattributes`).
- Before regenerating `package-lock.json`, delete `node_modules`, or the lock misses Linux packages and `npm ci` fails on Cloudflare.
- Don't add a `CLAUDE.md`: Claude Code would stop reading this file by itself.

## Angular habits

- Standalone components only. No NgModules.
- Signals for state; `input()` and `output()`, not decorators.
- Built-in control flow: `@if`, `@for`, `@switch`.
- `ViewEncapsulation.None` and no component styles (`"style": "none"` in the schematics).

## Tests

`npm test` checks, for every page: no console errors, exactly one h1, no axe violations, no sideways scroll (`/wiring` is allowed for now). `/`, `/making/sentinel`, `/leave-office` and `/wiring` must match their `design/reference` file: same height, under 1% of pixels different. When that fails, look for a style leaking between pages or a lost line break. Firefox and WebKit check that the pins are drawn on `/cv` and `/making/sentinel`.

After a deliberate visual change, the reference comparison for that page no longer applies: compare with a fresh screenshot of the page itself instead.
