# Akshat Singh — The City in Type

Seven primary pages and two project case studies. Build with Node.js 22 or newer. The animated index uses a local copy of GSAP.

## Local preview

Run these commands from the repository root.

```sh
npm ci
npm run build
python -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4173/ and rebuild after editing. Serve only `dist` at the web root. The build copies assets and overwrites generated pages. Use a fresh output directory for release builds.

## Deployment

The live site is [sakshat193-portfolio.vercel.app](https://sakshat193-portfolio.vercel.app/). Pushes to `main` run the browser checks, build the static site and deploy the `dist` output to Vercel with the pinned Vercel CLI.

GitHub Actions owns production deployment. Vercel's native Git deployment trigger is disconnected to avoid duplicate deployments. Set these repository Actions secrets for the workflow:

- `VERCEL_TOKEN` — a project-scoped Vercel access token
- `VERCEL_ORG_ID` — the Vercel account or team ID
- `VERCEL_PROJECT_ID` — the Vercel project ID

The workflow can also be started manually from the GitHub Actions tab.

## Source

- `build.mjs` holds the routes, shared markup and chapter copy.
- `site/style.css` and `site/pages.css` define print treatments, layouts and page transitions.
- `site/motion.js` animates the index and maps scroll progress to word paths, ink masks and CSS movement. Reduced motion leaves the static reading layout intact.
- `site/assets` contains original AI-generated architectural illustrations, procedural paper textures and Anton under the included SIL Open Font License.

## Browser checks

With the preview running, install the Python Playwright package and its Chromium browser, then run `npm test`. The checks exercise the nine routes, menu navigation, gallery history, reversible canvas frames, fixed stencil backgrounds, reduced motion and script-free links. Local screenshots go to `preview`.

Keep the repository allowlist in place. Private planning documents, evidence, generated previews and build output stay local.
