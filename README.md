# Akshat Singh — The City in Type

Seven primary pages and two project case studies. Build with Node.js 22 or newer. The animated index uses the Web Animations API.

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

## Bidirectional transition graph

The Index and footer give every page access to all seven chapters. The hub below represents those links, not an extra page. The horizontal chain follows the footer’s Next links. Home also links directly to About, Experience, Projects, Research and Recognition.

```mermaid
flowchart TD
  I{Index or footer} <--> H[Home]
  I <--> A[About]
  I <--> E[Experience]
  I <--> P[Projects]
  I <--> R[Research]
  I <--> N[Recognition]
  I <--> C[Contact]
  H --> A --> E --> P --> R --> N --> C --> H
  H <--> X[Cryptix]
  H <--> D[DevHacks]
  P <--> X
  P <--> D
  X <--> D
  X --> I
  D --> I
```

For any pair, take the later page in the table. Its mask reveals the new page when moving down the list and retracts the old page when moving up. This applies to links, Back and Forward. Both directions use the same 480 ms curve with a slow start and finish. A visible matching case poster travels between the gallery and the case cover.

| Page in route order | Mask |
| --- | --- |
| Home | Start of sequence |
| About | Vertical wipe |
| Experience | Shutter |
| Projects | Vertical wipe |
| Research | Expanding ink |
| Recognition | Vertical wipe |
| Contact | Split |
| Cryptix | Shutter |
| DevHacks | Split |

```mermaid
stateDiagram-v2
  Reading --> Opening: Index
  Opening --> Browsing: Reveal completes
  Opening --> Closing: Dismiss
  Browsing --> Browsing: Hover or focus changes print
  Browsing --> Closing: Escape, summary or outside click
  Closing --> Opening: Reopen
  Closing --> Reading: Reverse completes
  Browsing --> Reading: Follow link
  Reading --> Reading: Scroll either way, jump to top or skip to content
```

The menu clips moving prints inside a fixed frame. Short screens retain vertical access to every link. Home and Experience scrub the same glyph positions in both directions. Reduced motion uses static layouts and immediate menu changes. Selecting the current chapter replays its mask and returns to the top. External links and email follow browser defaults. Browsers without cross-document view transitions use ordinary navigation.
