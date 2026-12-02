# trebro.cz

Website for Trebro (arboristika). Migrated from Wix.

- **Astro** builds a fully static site.
- **Sanity** holds all content. Content is read at build time, and images are served from the Sanity CDN.
- **Cloudflare Workers** serves the built files, using the `cf` CLI. The project has no Wrangler file.

## Develop

```bash
npm install
npm run dev       # http://localhost:4321 (reads published content from Sanity)
npm run build     # → dist/
```

Sanity Studio lives in `studio/` and has its own `package.json`:

```bash
cd studio
npm install
npm run dev       # http://localhost:3333
npm run deploy    # → https://trebro.sanity.studio
```

## Structure

| Path | What |
|---|---|
| `src/lib/sanity.ts` | Sanity client, GROQ queries, types, image helpers |
| `src/layouts/BaseLayout.astro` | `<head>`/SEO, header, footer |
| `src/components/home/*` | Homepage sections |
| `src/components/rich-text/*` | Rich text for articles and pages: floated figures, figure rows, callouts |
| `src/components/ui/SanityImage.astro` | Responsive `<img>` from the Sanity CDN (respects crop and hotspot) |
| `src/pages/[slug].astro` | Standard pages (services, Biouhel, Kontakt), built from sections |
| `src/components/sections/*` | Page sections: text + photo/video halves, team contacts |
| `src/lib/palette.ts` | Section background colours (same list as the Studio palette) |
| `src/pages/clanky/[slug].astro` | Article pages |
| `src/pages/404.astro` | Not-found page (served by Cloudflare with status 404) |
| `src/assets` | Design graphics only (logo, footer map, decorations). Content images live in Sanity. |
| `studio/schemaTypes` | Content model |
| `studio/scripts/import-wix.ts` | One-off importer of the Wix content (re-runnable; `--pages-only` for the standard pages) |
| `studio/scripts/wix-pages.ts` | Section-by-section definitions of the Wix pages used by the importer |
| `studio/scripts/deploy-webhook.ts` | Creates the Sanity webhook that rebuilds the site |
| `cloudflare.config.ts` | Worker config: assets only, URL handling, 404 page, custom domains |

URLs mirror the old Wix ones (`/kontakt`, `/biouhel`, …) with no trailing slash, using `build.format: 'file'` and `htmlHandling: 'drop-trailing-slash'`.

## Domain and DNS

The site is served at **https://www.trebro.cz**. DNS for `trebro.cz` is hosted on Cloudflare: the domain at WEDOS uses the `ingrid` and `vin.ns.cloudflare.com` nameservers.

- `www.trebro.cz` and `trebro.cz` are Worker **Custom Domains**, listed under `domains` in `cloudflare.config.ts`. Cloudflare manages their DNS records and certificates. Every production deploy applies this list, so keep it on `main`.
- A zone **redirect rule** (Rules → Redirect Rules) sends `trebro.cz/*` to `https://www.trebro.cz/*` with a 301.
- **E-mail stays at WEDOS.** The MX, `smtp`/`imap`/`pop3`, DKIM (`key1`/`key2.wedos-dkim._domainkey`) and wildcard `*` records point to the WEDOS NoLimit hosting. Keep them DNS only (not proxied).
- `workersDev` is off, so there is no duplicate copy of the site on workers.dev. `previewUrls` stays on for branch previews.

## Deploy

**Workers Builds** is connected to this repository:

| Trigger | What happens |
|---|---|
| Push to `main` | `npm run build`, then `npx cf deploy ./dist` (production) |
| Push to any other branch | `npm run build`, then `npx cf previews deploy ./dist` (a Preview URL per branch) |
| Publish, unpublish or delete in Sanity | The Sanity webhook calls the Workers Builds deploy hook, which rebuilds `main` |

Changes only under `studio/` don't start a website build.

Deploy by hand, using the `cf` login on your machine:

```bash
npm run deploy           # production
npm run deploy:preview   # Preview of the current branch
```

`cf` can't build Astro 6+ itself during its beta, so the scripts build with Astro and upload `dist/` as static assets.
