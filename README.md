# patrick

My website: **https://patrickndizeye.github.io/patrick/**

```bash
npm install
npm run dev       # http://localhost:4321/patrick/
npm run build     # writes the static site to dist/
npm run check     # builds, then checks links, images and copy rules
```

Pushing to `main` deploys to GitHub Pages. Pull requests run the same checks without deploying.

| To change | Edit |
| --- | --- |
| Jobs, education, awards, links | `src/data/profile.ts` |
| Home page | `src/pages/index.astro` |
| Case studies | `src/pages/work/` |
| Colours, type and spacing | `src/styles/global.css` |
| Artwork | `scripts/art/scenes.glsl`, then `node scripts/art/render.mjs` (add `--draft` for a quick look) |

## Sources

- The artwork is original. `scripts/art` describes each still life in code and path traces it in headless Chrome.
- ImpactMEL screenshots are from the [public documentation](https://docs.impactmel.com) and show a demo workspace with invented data.
- The Compact preview is from [runcompact.com](https://runcompact.com).
