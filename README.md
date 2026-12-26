# Devanshu Yadav — Portfolio

A single-page editorial portfolio built with Astro and deployed as static assets to Cloudflare Workers.

## Development

Requires Node.js 22.23.4 or newer and npm.

```sh
npm install
npm run dev
```

The local site runs at http://localhost:4321.

## Build and preview

```sh
npm run build
npm run preview
```

## Deploy

The Wrangler configuration in this project points to `./dist`:

```sh
npx wrangler deploy
```

Connect the deployed Worker to your domain in Cloudflare after verifying the build and preview.

## Before publishing

- Replace `devanshuy7@gmail.com` in `src/pages/index.astro` with the email address you want public.
- Replace the LinkedIn and GitHub destination URLs with your profiles.
- Verify the wording of your role, experience, stack and project stages. The site intentionally labels independent ideas as concepts/explorations rather than shipped products.
- Add your own images using the guidance in `public/images/README.md`; the current image areas are deliberate designed placeholders, not broken image links.
- Add project-specific links only when the relevant work is ready to be public.

## Structure

```text
src/pages/index.astro   Main portfolio
src/pages/404.astro     Custom not-found page
public/favicon.svg      Site favicon
public/images/README.md Image slot and photography guidance
wrangler.jsonc          Cloudflare Workers static asset configuration
```
