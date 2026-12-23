# techstore-kz

65 hardware listings, autocomplete, filters, comparison, saved cart, DEMO10, local checkout and an eight-part PC builder with six compatibility checks.

[Live demo](https://naiman-dev.github.io/techstore-kz/) · [Mobile capture](mobile.webp)

![Desktop preview](desktop.webp)

## Run

Use Node 26 and npm (npm.cmd on Windows).

    npm ci
    npm run dev
    npm test
    npm run build
    node flow.mjs
    npm run preview

The Playwright flow requires installed Google Chrome and a production build.

## Architecture

React, TypeScript, Vite, Lucide, Fontsource and local CSS. main.tsx composes hash routes with shared primitives in ui.tsx. Relative assets support Pages subdirectories and refreshes. No remote database, payment or authentication. Use fictional data. Clear site storage to remove saved state. Open #admin for local catalogue CRUD, preview, image replacement, JSON import/export and reset. Use exports from this app only. It is not a protected server CMS. The catalogue uses generated illustrative images. See CREDITS.md for Unsplash photography. Products, photos, pricing, power figures and specs are illustrative. Verify manufacturer documents before purchasing.

## Deployment

Enable GitHub Pages with GitHub Actions. Push main or run Pages manually to build, test and publish dist. Change the canonical host in metadata, sitemap and robots for a fork.
