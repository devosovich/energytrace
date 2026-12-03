# EnergyTrace

Static site built with [AnalogJS](https://analogjs.org) (Angular 22 + Vite), prerendered at build time and deployed to GitHub Pages.

## Develop

```bash
npm install
npm run dev      # http://localhost:5174/energytrace/
npm test
npm run build    # output: dist/analog/public
npm run preview
```

Pages live in `src/app/pages` (file-based routing: `index.page.ts` → `/`). Add each new route to `prerender.routes` in `vite.config.ts`.

## Landing page

One Ukrainian page: `src/app/landing` (one component per section), shared header, footer and logo in `src/app/shared`, brand tokens (`--et-*`) and shared classes in `src/styles.css`.

Before going live:

- **Lead form → BerryTrace CRM.** The form posts from the browser to the CRM's `POST /api/v1/leads/energytrace`, which files the request in the CRM's separate EnergyTrace list. Set the repository variable `LEADS_URL` (build env `VITE_LEADS_URL`) to that URL, and add this site's origin to `LEADS_ALLOWED_ORIGINS` on the CRM. Without it the form shows a send error.
- Replace the `[…]` placeholders (figures, phones, durations) and the Telegram and WhatsApp links. Phones and links are in `src/app/site-config.ts`.
- Set `VITE_SITE_URL` (repository variable `SITE_URL`) if the domain is not `https://energytrace.com.ua`.
- The privacy, terms and cookie links in the footer lead nowhere yet.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`. The site is served under `/energytrace/`; for a custom domain set the repository variable `BASE` to `/`.
