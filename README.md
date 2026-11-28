# EnergyTrace

Static site built with [AnalogJS](https://analogjs.org) (Angular 22 + Vite), prerendered at build time and deployed to GitHub Pages.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173/energytrace/
npm test
npm run build    # output: dist/analog/public
npm run preview
```

Pages live in `src/app/pages` (file-based routing: `index.page.ts` → `/`). Add each new route to `prerender.routes` in `vite.config.ts`.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`. The site is served under `/energytrace/`; for a custom domain set the repository variable `BASE` to `/`.
