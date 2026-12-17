import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://de-tigo-a-claro.vercel.app',
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        // The site promises that form data never leaves the browser; this makes the browser enforce it.
        "connect-src 'none'",
        "img-src 'self' data:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
    },
  },
});
