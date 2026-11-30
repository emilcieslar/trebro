// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.trebro.cz',
  // Keep the Wix URLs (/kontakt, /biouhel, …) working without trailing slashes.
  trailingSlash: 'never',
  build: { format: 'file' },
  image: {
    responsiveStyles: true,
  },
});
