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
| Case study artwork | `scripts/draw-art.mjs`, then run it |
| Village map | `src/components/VillageMap.astro` |

## Sources

- The village map is built by `scripts/build-villages.mjs` from [rwanda-geo-map](https://github.com/PATRICKNDIZEYE/rwanda-geo-map). Boundaries: Rwanda Natural Resources Authority, 2012.
- The case study artwork is original, drawn by `scripts/draw-art.mjs`. The patterns follow [imigongo](https://en.wikipedia.org/wiki/Imigongo), a traditional Rwandan relief painting.
- ImpactMEL screenshots are from the [public documentation](https://docs.impactmel.com) and show a demo workspace with invented data.
- The Compact preview is from [runcompact.com](https://runcompact.com).
