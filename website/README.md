# PlayNCode website

The marketing / showcase site for the PlayNCode app: what it is, the problem it solves,
how a round works, features, the full course list, a playable sample quiz, and FAQ.

Built with **React 19 + TypeScript + Vite + Tailwind CSS v4**. Fully static: no server needed.

## Run locally

Requires Node.js 20+.

```powershell
cd website
npm install
npm run dev
```

Open http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check and build the production site into `dist/` |
| `npm run preview` | Serve the built `dist/` locally to check it before hosting |
| `npm run lint` | Lint with oxlint |

## Structure

```
website/
├── index.html              page title, description, social-share tags, favicons
├── public/                 favicon.ico, app icons (copied as-is)
└── src/
    ├── App.tsx             page order: Hero → Problem → How it works → Features →
    │                       Courses → Try a round → Under the hood → FAQ → Download
    ├── config.ts           download / source links (edit when the app is published)
    ├── index.css           design tokens: colours, fonts, shadows (Tailwind @theme)
    ├── lib.ts              small helpers
    ├── components/ui.tsx   shared pieces: Container, Section, SectionHeader, Button, Phone, Logo…
    ├── sections/           one file per page section
    ├── data/courses.ts     course list + sample quiz, generated from backend/seed/*.json
    └── assets/             real app screenshots (screens/) and mascot artwork (brand/), WebP
```

## Design system

- **Colour**: the app's teal (`brand-600` = `#008B79`) with a 50–950 scale, ink `#0B1220` for text,
  a mint-tinted `paper` for alternating sections. The mascot's yellow is reserved for accents.
- **Type**: Plus Jakarta Sans for headings, Inter for body, JetBrains Mono for code. Self-hosted, no external requests.
- **Spacing**: 4px grid; sections use `py-20 sm:py-28`, content max-width 72rem.
- **Accessibility**: semantic landmarks, skip link, keyboard-operable tabs, visible focus rings,
  alt text on every screenshot, `prefers-reduced-motion` respected.

## Updating content

- **App links**: edit `src/config.ts` (`downloadUrl` → Play Store or APK link once published).
- **Courses / sample quiz**: they come from `backend/seed/*.json`. After changing lessons,
  regenerate `src/data/courses.ts` (it lists the lesson titles and descriptions per language).
- **Screenshots**: replace files in `src/assets/screens/` (600 × 1227 WebP, status bar cropped).

## Hosting

`npm run build` produces a static `dist/` folder that works on any static host
(Netlify, Vercel, GitHub Pages, Cloudflare Pages, or any web server).
Build command `npm run build`, output directory `dist`, base directory `website`.
