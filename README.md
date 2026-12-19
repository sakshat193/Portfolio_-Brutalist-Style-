# Akshat Singh — The City in Type

Eight static HTML pages. The build uses Node.js 22 or newer and has no package dependencies.

## Local preview

Run these commands from the repository root.

```sh
node build.mjs
python -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4173/ and rebuild after editing. Serve only `dist` at the web root. The build copies assets and overwrites generated pages. Use a fresh output directory for release builds.

## Source

- `build.mjs` holds the routes, shared markup and chapter copy.
- `site/style.css` defines the print treatments, layouts and page transitions.
- `site/motion.js` maps scroll progress to replay, word paths, ink masks and CSS movement. Reduced motion leaves the static reading layout intact.
- `site/assets` contains original AI-generated architectural illustrations, procedural paper textures and Anton under the included SIL Open Font License.

## Browser checks

With the preview running, install the Python Playwright package and its Chromium browser, then run `python tests/check.py`. The checks exercise the eight routes, menu navigation, history, replay, reversible canvas frames, fixed stencil background, reduced motion and script-free links. Local screenshots go to `preview`.

Keep the repository allowlist in place. Private planning documents, evidence, generated previews and build output stay local.
