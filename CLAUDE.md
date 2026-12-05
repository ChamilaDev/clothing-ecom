# Hue & Co — Claude Code guide

Front-end-only portfolio e-commerce site for a fictional menswear brand, **Hue & Co** (wordmark "HUE & CO").

**The AI features are switched off for now.** `src/config/features.ts` has `FEATURES.aiTryOn` (Try-On Studio, 360° view, saved looks, every "Try it on" entry point) and `FEATURES.stylist` (AI Stylist page, home teaser, bag suggestion), both `false`. Their code, data and images stay in the repo; with a flag off, its routes fall through to the 404 page and its entry points are not rendered. Gate any new AI entry point behind these flags. Internal names stay as they are (`tint-store` localStorage key, CSS token names).
The full plan is in `docs/PLAN.md`. Read it before starting any phase, and build only the phase you are asked for.

## Hard rules

- **No backend.** No server, database, auth service or real payments. Everything runs in the browser.
- **Dummy data only.** Products, reviews, demo models and pre-made try-on looks live in `src/data/*.ts`.
- **Persistence** = Zustand `persist` to localStorage (key `tint-store`): cart, wishlist, saved looks, promo code.
- **No secrets in code.** No API keys. The only network call is the optional live try-on to a public Hugging Face Space.
- Brand is fictional: never use real brand names or logos. Product photos may be free-licence stock photos (Unsplash/Pexels licence) of **unbranded** clothing only: no visible logos, labels or brand marks. Credit each photo on the Credits page.
- Total cost is $0: free libraries and free static hosting only (Vercel Hobby).

## Stack

- React 19 + Vite + TypeScript (strict) + React Router
- Tailwind CSS + shadcn/ui
- Animation: `motion` (Motion for React), `gsap` (ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin, DrawSVGPlugin), `lenis`
- State: Zustand
- 3D: `@react-three/fiber` + `@react-three/drei`
- AI try-on: `@gradio/client` → Space `yisol/IDM-VTON`
- Don't add other dependencies without asking first.

## Folder layout

```
public/
  products/   # product photos (WebP)
  models/     # demo model photos
  looks/      # pre-made try-on results
  3d/         # GLB models
src/
  pages/      # Home, Shop, Product, TryOn, Cart, Checkout, OrderSuccess, Stylist, Wishlist, Collections, NotFound
  components/ # ui/, layout/, home/, product/, tryon/, viewer3d/, motion/, styleguide/
  data/       # products.ts, reviews.ts, demoModels.ts, looks.ts, stylist.ts
  store/      # Zustand: one persisted store, useStore (wishlist so far)
  lib/        # tryon client, filters, formatting
  hooks/      # useLenis, useReducedMotion, useScrollReveal
```

## Routes

`/` · `/shop/:category` · `/product/:slug` · `/try-on` · `/cart` · `/checkout` · `/order/success` · `/stylist` · `/wishlist` · `/collections` · `/styleguide` (design review, not linked in nav) · `*` (404)

## Design tokens

Full design direction, type scale, layout grid and component rules: `docs/DESIGN.md`. Live reference: `/styleguide`.
Tailwind names in brackets (defined in `src/index.css`).

- Background `#F4F2EE` (`canvas`), surface `#FFFFFF` (`surface`), sunken `#EAE6DF` (`sunken`), image placeholder `#E4E0D8` (`placeholder`)
- Ink `#141312` (`ink`), ink hover `#2B2926` (`ink-soft`), body text `#4A4641` (`body`), muted `#5E5A55` (`subtle`), borders `#DCD7CE` (`line`)
- AI accent `#2448D8` (`ai`), hover `#1C3AB8` (`ai-strong`), tint `#E9EDFC` (`ai-soft`): use these **only** for AI features (Try-On buttons, badges, stylist)
- Sale red `#B3261E` (`sale`): Sale prices/links and form errors only. Success green `#1E7A46` (`success`)
- Fonts: Inter Tight (display, headings, logo with wide letter-spacing), Inter (body), from Google Fonts. Type utilities: `text-display-xl`, `text-display`, `text-h1`–`text-h4`, `text-lead`, `text-copy`, `text-small`, `text-label`
- Radius: 8 px inputs (`rounded-input`), 12 px cards (`rounded-card`), 16–20 px panels (`rounded-panel`, `rounded-panel-lg`), pills fully rounded
- Content max-width 1280 px (`page-container`); section spacing `section-y`; pages must work at phone width (375 px)
- Text contrast at least 4.5:1; touch targets at least 44 px
- There are no mockups: follow `docs/DESIGN.md`.

## Animation rules

- Motion = component and page transitions, layout animations, shared elements (`layoutId`), springs.
- GSAP = scroll-driven timelines (ScrollTrigger), SplitText, Draggable + Inertia, DrawSVG.
- Lenis = smooth scrolling, synced to ScrollTrigger.
- Animate only `transform` and `opacity`. Most UI motion 200–400 ms.
- Use `useGSAP` (from `@gsap/react`) or proper cleanup so nothing leaks between routes.
- **Reduced motion is required:** when `prefers-reduced-motion` is set, turn off smooth scroll, parallax, pinning and autoplay loops, and keep simple fades.
- Lazy-load heavy parts (3D viewer, GSAP-heavy sections) with `React.lazy`.

## AI try-on (off: `FEATURES.aiTryOn`)

- **Demo mode is the default** and must always work offline: load results from `src/data/looks.ts`, with a fake scan/progress animation of about 2–3 s.
- **Live mode:** `Client.connect("yisol/IDM-VTON")`, then send the photo (resized on a canvas first) and the garment image. Show the queue status.
- On any live-mode error or timeout, fall back to demo mode with a friendly message. Never show a raw error.
- 360° = 4 angle images (front, left, back, right) in a drag-to-spin turntable.
- Keep all try-on network code in `src/lib/tryon.ts`.

## AI Stylist (off: `FEATURES.stylist`)

Scripted only: keyword rules in `src/data/stylist.ts` match occasion, colour and item to catalog products, and the reply shows product cards with a typing animation. No LLM calls.

## Code style

- Function components and hooks; typed props; no `any`.
- Small components, roughly one per file; named exports.
- Use real `<button>`, `<a>` and `<label>`; alt text on every image; aria-label on icon-only buttons.
- Images: WebP/AVIF, `loading="lazy"`, explicit width and height.
- Never use a bare `<img>` for catalog, model or look images: use `<ProductImage>` or `<ImageWithFallback>`. They check `virtual:public-images` (a small Vite plugin in `vite.config.ts` that lists files in `public/`) and show a tinted `<ImagePlaceholder>` when the file is missing or fails to load.
- Catalog helpers live in `src/lib` (`catalog.ts`, `filters.ts`, `format.ts`); always format money with `formatPrice`.

## Workflow

- Work one phase (or the sub-task you are given) at a time. Propose a plan before large changes.
- After each task: `npm run build` and `npm run lint` must pass. Fix errors before saying you're done.
- Briefly list the files changed and anything left unfinished.
- Don't commit unless asked.

## Commands

- `npm run dev` · `npm run build` · `npm run lint` · `npm run preview`
