// Cloudflare Workers configuration for the `cf` CLI (no Wrangler file).
// The site is fully static: `astro build` writes dist/, `cf deploy ./dist` uploads it
// as an assets-only Worker — no server code runs per request.
import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'trebro',
    compatibilityDate: '2026-11-27',
    assets: {
      // dist/kontakt.html is served at /kontakt; /kontakt/ and /kontakt.html redirect there (Wix-style URLs)
      htmlHandling: 'drop-trailing-slash',
      // unknown URLs get dist/404.html with a 404 status
      notFoundHandling: '404-page',
    },
    // Custom Domains: Cloudflare creates the DNS records and certificates.
    // www is canonical; a zone redirect rule sends trebro.cz/* to https://www.trebro.cz/* (301).
    domains: ['www.trebro.cz', 'trebro.cz'],
    // No duplicate production copy on trebro.<subdomain>.workers.dev …
    workersDev: false,
    // … but keep per-version/branch Preview URLs for Workers Builds previews.
    previewUrls: true,
    observability: { enabled: true },
  },
});
