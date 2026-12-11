# Suyash Pandey — Portfolio

An editorial, high-performance portfolio for freelance web developer Suyash Pandey.
Built as a single-page React application: warm ivory paper, oversized editorial type,
a Three.js hero sculpture, a pinned horizontal project gallery, and scroll-driven
motion (GSAP + ScrollTrigger, Lenis, Framer Motion).

## Stack

React 18 · Vite 5 · TypeScript · Three.js · GSAP/ScrollTrigger · Framer Motion · Lenis · Tailwind CSS

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server (includes the `/api/contact` dev middleware) |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the built bundle locally |
| `npm start` | Production server (`server/index.mjs`, serves `dist/` + `/api/*`) |
| `npm test` | Vitest unit and integration suites |
| `npm run check` | Typecheck + lint + tests |

## Project layout

- `src/components/` — section and UI components (Hero, About, Services, Work, Process,
  Tech, Why, Testimonials, Contact, Nav, MobileMenu, Cursor, ScrollProgress, Marquee)
- `src/components/three/` — Three.js hero sculpture
- `src/data/` — editable content: projects, services, process stages, technology,
  value points, stats, testimonials
- `src/lib/` — validation, contact submission, scroll (Lenis), GSAP setup, reveals,
  and a shared rAF scroll ticker (`scroll-engine.ts`) that drives every
  scroll-linked effect without per-frame React re-renders
- `src/styles/` — the single stylesheet (design tokens + per-section layout)
- `server/` — Express app, shared contact service, and tests
- `vite/contact-api.ts` — dev-only `/api/contact` middleware

## Contact delivery

The contact form validates in the browser and again server-side, then delivers through
Gmail SMTP (Nodemailer) or a JSON webhook. No fake success state: the form only shows
a confirmation reference after the server returns `ok: true`; if delivery is not
configured it falls back to a prefilled `mailto:` with an explicit message.

Configure via environment variables (see `.env.example`):

```bash
GMAIL_SMTP_USER=you@gmail.com
GMAIL_SMTP_PASS=your-app-password
CONTACT_FROM="Suyash Pandey <suyashpandey8088@gmail.com>"
CONTACT_TO=suyashpandey8088@gmail.com
# Optional parallel delivery:
CONTACT_WEBHOOK_URL=https://example.com/hooks/portfolio-contact
```

`npm run dev` picks these up from `.env`; the production server reads them from the
process environment.

## Performance notes

- The Three.js hero scene is code-split and loads after first paint; its render
  loop pauses when the hero leaves the viewport or the tab is hidden, and uses a
  reduced pixel ratio and geometry budget on smaller screens.
- All scroll-linked values (progress hairlines, parallax, pinned gallery
  translation, stage activation) are written to CSS custom properties inside a
  single `requestAnimationFrame` ticker — no layout reads per scroll event.
- Project imagery ships as WebP with a JPEG fallback; the marquee and reveal
  effects are transform/opacity based.
- `prefers-reduced-motion` disables Lenis smoothing, the entrance timelines and
  the scroll-linked transforms.

## Deployment notes

- Static build: upload `dist/` to any host, or serve it with `npm start`.
- `POST /api/contact` accepts JSON up to 16 KB and rate-limits to 5 submissions per
  hour per client IP + email.
- Content is intentionally editable in `src/data/` — placeholders are labelled as
  concepts, and statistics and testimonials are verified-only.
