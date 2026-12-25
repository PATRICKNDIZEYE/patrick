# patrick

Personal site of Patrick Ndizeye. Machine learning and software engineer in Kigali, Rwanda. Founder of [ImpactMEL](https://www.impactmel.com).

Live at **https://patrickndizeye.github.io/patrick/**

## Run it

```bash
npm install
npm run dev       # http://localhost:4321/patrick/
npm run build     # static site into dist/
```

Pushing to `main` builds and deploys to GitHub Pages through `.github/workflows/deploy.yml`. Pull requests run the build only.

## Where things are

| What | Where |
| --- | --- |
| Home page facts (now, work, experience, ...) | `src/data/profile.ts` |
| Home page | `src/pages/index.astro` |
| Case studies | `src/pages/work/` |
| Colors, type, spacing | `src/styles/global.css` |
| Images | `public/images/` |

## Design

Black and white, one column, text first. Geist for text and Geist Mono for labels and dates (both OFL-1.1, via Fontsource). Dark mode follows the system setting.
