# patrick

My website: **https://patrickndizeye.github.io/patrick/**

```bash
npm install
npm run dev       # http://localhost:4321/patrick/
npm run build     # writes the static site to dist/
npm run check     # builds, then checks links, images, link previews and copy rules
```

Pushing to `main` deploys to GitHub Pages. Pull requests run the same checks without deploying.

| To change | Edit |
| --- | --- |
| Jobs, education, awards, links | `src/data/profile.ts` |
| Home page | `src/pages/index.astro` |
| Case studies | `src/pages/work/` |
| Colours, type and spacing | `src/styles/global.css` |
| The 3D objects | The maths is in `src/objects/shapes.ts`, the drawing in `src/objects/viewer.ts`, the words in `src/components/objects/` |
| Link previews | `scripts/share.mjs`, then run it |

## Sources

- The 3D objects are drawn live from their equations. The stills in `public/objects` show while they load, or if a browser has no WebGL 2.
- ImpactMEL screenshots are from the [public documentation](https://docs.impactmel.com) and show a demo workspace with invented data.
- The Compact preview is from [runcompact.com](https://runcompact.com).
