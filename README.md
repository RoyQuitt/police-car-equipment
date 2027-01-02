# police-car-equipment

Hebrew (RTL) installable PWA for filling out a police patrol car equipment checklist:
✓/✗ per item with notes, tap-to-mark damage on car drawings, comments, draft autosave,
saved-forms history, copy as text, print, and share/download as a PNG image. Works offline.

Built with Vite + TypeScript (strict). Data is stored only in the browser (`localStorage`).

## Commands

```sh
npm ci              # install
npm run dev         # dev server
npm run build       # typecheck + production build into dist/
npm run preview     # serve the production build
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint
npm run format      # Prettier
npm test            # Vitest unit tests
```

## Layout

- `src/data/` – equipment groups
- `src/state/` – form model/transitions, store, `localStorage` wrapper
- `src/ui/` – DOM rendering (checklist, car damage marks, history, toast/confirm)
- `src/export/` – text summary, PNG renderer, car SVG, share/download
- `src/styles/` – CSS
- `public/` – icons, web manifest and service worker (copied as-is)
- `public/counter.js` – optional anonymous visit counter (GoatCounter). Set `GOATCOUNTER_CODE` at the
  top of the file; while it is empty nothing is loaded or sent. It counts page opens only.
- `public/install.html` – Hebrew install guide for iPhone and Android, served at `/install.html`
  and linked from the app header; has a button that shares its own link
- `docs/install/` – the same guide as two pictures to forward. The iPhone screens are real captures;
  the Android ones are drawn in `source/screens.html`. They show the web address, so if it changes,
  run `node docs/install/source/render.cjs <new address>` (needs Playwright) for Android and both
  pictures, and record the iPhone steps again

Pushes to `main` are built and deployed to GitHub Pages by `.github/workflows/pages.yml`.
