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
| Home page slides | `src/pages/index.astro` (add a slide to the `slides` list too, so it gets a mark) |
| Case studies | `src/pages/work/` |
| Colours, type and spacing | `src/styles/global.css` |
| The two backgrounds | `scripts/backgrounds.mjs`, then run it |
| Link previews | `scripts/share.mjs`, then run it |

## Sources

- The backgrounds are original, drawn from their equations: a breather surface on the home page and the Hopf fibration on project pages.
- ImpactMEL screenshots are from the [public documentation](https://docs.impactmel.com) and show a demo workspace with invented data.
- The Compact preview is from [runcompact.com](https://runcompact.com).
