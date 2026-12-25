# patrick

Personal folio of Patrick Ndizeye. Software engineer and founder in Kigali, Rwanda. Founder of [ImpactMEL](https://www.impactmel.com) and creator of [Compact](https://runcompact.com).

Live at **https://patrickndizeye.github.io/patrick/**

## Run it

```bash
npm install
npm run dev       # http://localhost:4321/patrick/
npm run build     # static site into dist/
```

Pushing to `main` builds and deploys to GitHub Pages through `.github/workflows/deploy.yml`. Pull requests run the build only.

## Structure

| What | Where |
| --- | --- |
| Facts, specs, pipeline stages and records | `src/data/profile.ts` |
| Official simplified Rwanda province shapes and counts | `src/data/rwanda-map.ts` |
| Fixed left index rail, mobile bar, theme toggle, loupe | `src/layouts/Base.astro` |
| Interactive components (ImpactMEL trail, pipeline specimen, Rwanda atlas, index dialog) | `src/components/` |
| Home folio | `src/pages/index.astro` |
| Case studies (`impactmel`, `compact`, `civil-registration`) | `src/pages/work/` |
| Paper/carbon/vermilion tokens and fonts | `src/styles/global.css` |
| Product plates and portrait | `public/images/` |

## Attribution

Rwanda ADM1 province boundaries in `src/data/rwanda-map.ts` are simplified from [geoBoundaries](https://www.geoboundaries.org/) (CC BY 4.0) and paired with the administrative counts from [`rwanda-geo-map`](https://github.com/PATRICKNDIZEYE/rwanda-geo-map).
