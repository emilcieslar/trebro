# trebro.cz

Static site for Trebro (arboristika), built with [Astro](https://astro.build). Migrated from Wix. Planned stack: Sanity for content, Cloudflare Pages for hosting.

## Develop

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # → dist/
npm run preview
```

## Structure

| Path | What |
|---|---|
| `src/layouts/BaseLayout.astro` | `<head>`/SEO, header, footer |
| `src/components/SiteHeader.astro`, `SiteFooter.astro` | Shared chrome (nav with services dropdown, mobile menu) |
| `src/components/home/*` | Home page sections |
| `src/data/site.ts`, `src/data/home.ts` | Content. Shaped like the future Sanity documents, so only the data source changes later. |
| `src/styles/global.css` | Design tokens (colours, fonts, container widths) taken from the Wix site |
| `src/assets/images`, `src/assets/svg` | Source images and illustrations (Astro generates responsive WebP at build) |
| `scripts/import-wix-images.mjs` | Imports original-resolution images from the Wix scrape (`../scrape`) into `src/assets/images`, capped at 2400 px |

URLs mirror the old Wix ones (`/kontakt`, `/biouhel`, …, no trailing slash) via `build.format: 'file'`.

### Importing images for a new page

Add a mapping file such as `scripts/images/kontakt.json` with entries like `[{ "src": "<wix file>", "out": "kontakt/..." }]`. Find the Wix file names in `../scrape/manifest.json`. Then run:

```bash
npm run import-images -- scripts/images/kontakt.json
```
