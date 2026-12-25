# patrick

Personal site of Patrick Ndizeye. Software engineer and founder in Kigali, Rwanda. Founder of [ImpactMEL](https://www.impactmel.com) and creator of [Compact](https://runcompact.com).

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
| Portfolio facts, plates and records | `src/data/profile.ts` |
| Home page | `src/pages/index.astro` |
| Case studies (`impactmel`, `compact`, `civil-registration`) | `src/pages/work/` |
| Shared shell, masthead, theme toggle, Kigali clock | `src/layouts/Base.astro` |
| Components (tabs, pipeline diagram, Compact demo, ledger, command palette) | `src/components/` |
| Design tokens, typography, transitions | `src/styles/global.css` |
| Product and portrait images | `public/images/` |

## Design

Warm archival paper and machined obsidian dark mode, paired grotesque and italic serif typography (Hanken Grotesk, Instrument Serif, JetBrains Mono via Fontsource), hairline architectural grids, interactive product plates, keyboard-first command menu (`Cmd/Ctrl+K`), native CSS scroll progress and cross-document view transitions. Dark mode follows the system setting with a manual two-state override.
