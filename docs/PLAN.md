# AI Virtual Try-On Clothing Store — Project Plan

Dec 2, 2026 · @Chamila Jayasinghe

## Overview

Build a front-end-only menswear store in React, styled after the TINT sample, with dummy products, rich animations and one standout feature: **AI Virtual Try-On**. A shopper picks a demo model or uploads a photo, picks a garment, sees the result with a before/after wipe, then spins a 360° view. There is no backend: data lives in local files and the browser.

**Name:** Hue & Co (was TINT Studio; keep a fictional brand so the portfolio doesn't imitate a real store).

**Current state:** the AI features (Try-On, 360° view, Stylist) are built but switched off in `src/config/features.ts`, so the live site is a plain e-commerce store. Flip the flags to bring them back.

**Why it stands out in a portfolio:**

- Shows strong front-end craft: a polished store with scroll-driven animation, page transitions and micro-interactions.
- Shows real AI integration without a server: the browser calls a free Hugging Face try-on model directly.
- Shows 3D skills with React Three Fiber and a drag-to-spin 360° viewer.

**Scope rule:** UI and animation first. No backend, no real accounts, no real payments; about 30 dummy products in a local file; total cost $0.

## Features

Build the must-have column first; the nice-to-have column is what you add once the core demo looks great end to end.

| Area            | Must-have                                                                                                     | Nice to have                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Catalog         | Home, category listing, filters (size, colour, price), sort, search — all from a local products file          | Collections pages, "Complete the look" bundles           |
| Product         | Image gallery, size/colour picker, size guide, dummy reviews                                                  | 3D model viewer for 3–5 hero products                    |
| AI Try-On       | Demo mode with pre-made results for 4 demo models; live mode with your own photo; before/after wipe; download | Try a full outfit (top + bottom), save looks to wishlist |
| 360° view       | Drag-to-spin turntable from 4 angle images                                                                    | 3D try-on from the front result, labelled Beta           |
| AI Stylist      | Scripted chat that recommends products from the local catalog, with a typing animation                        | Smarter keyword matching, "build me an outfit" flow      |
| Cart & checkout | Cart drawer, promo code (HUE10), fake checkout form, animated success screen                                 | Saved addresses in the browser                           |
| Wishlist        | Saved products and looks in localStorage                                                                      | Share a look as an image                                 |
| Motion          | Smooth scroll, page transitions, scroll reveals, hover and add-to-bag micro-interactions                      | Pinned scroll story on Home, custom cursor               |
| Accessibility   | Keyboard support, reduced-motion mode, alt text                                                               | Full screen-reader pass                                  |

## How the AI try-on and 360° view work

Run the try-on in two modes: a **demo mode** that always works, using results you generate once ahead of time, and a **live mode** where the browser sends the user's photo straight to a free Hugging Face model. No server is needed for either.

**Step 1 — Demo mode (default).** Pick 4 demo models and about 10 garments. Run them through IDM-VTON once in a free Kaggle or Colab notebook, and save the results as WebP images in `public/looks/`. The studio then "generates" instantly with a fake progress animation, so recruiters always see a perfect result.

**Step 2 — Live mode (own photo).** Every public Gradio Space on Hugging Face can be called as an API, and the `@gradio/client` package works in the browser. React connects to the [IDM-VTON Space](https://huggingface.co/spaces/yisol/IDM-VTON), uploads the photo and garment image, and shows the queue status while it waits. No API key is needed for a public Space ([Hugging Face docs](https://huggingface.co/docs/hub/spaces-api-endpoints)).

Public Spaces rate-limit heavy use, and IDM-VTON runs on a shared GPU quota, so live mode can be busy. When it fails, fall back to demo mode with a friendly message. The model's licence is non-commercial, which is fine for a portfolio.

Flow in the browser: pick or upload a photo → check size and orientation → resize on a canvas → call the Space (or load the demo result) → show the reveal animation. The photo never touches your own storage.

**Step 3 — 360° view.** Ask for 4 photos: front, left, back, right. Demo models come with all four results already made; in live mode, the Space is called once per angle. Show them in a drag-to-spin turntable with inertia and crossfades between angles.

**Step 4 — 3D (nice to have).** Two separate ideas:

- **3D product viewer:** free Creative Commons GLB garment models (for example from Sketchfab), rendered with React Three Fiber and OrbitControls. Credit the model authors on the page.
- **3D try-on:** feed the front try-on result to a free image-to-3D Space on Hugging Face and show the mesh in the same viewer. Label it "Beta" since faces and backs will be approximate.

**AI Stylist (scripted).** Without a backend there is nowhere safe to hide an LLM key, so the stylist is a scripted chat: it matches keywords (occasion, colour, item) against the local catalog and replies with product cards, with a typing animation. It looks and feels real in a demo. You can swap in a real LangGraph agent later if you add a backend.

## Pages and user flows

There are 11 client-side routes (React Router); the five marked ★ are designed in the companion Design artifact.

| Route               | Page             | Key content                                                                                                                              |
| ------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `/` ★               | Home             | Promo marquee, hero with animated headline and auto-wiping before/after, categories, pinned "how it works", new arrivals, stylist teaser |
| `/shop/:category` ★ | Product listing  | Filters, sort, animated grid, Try-On badge on cards                                                                                      |
| `/product/:slug` ★  | Product detail   | Gallery, 3D tab, size/colour, Add to bag, **Try it on**, reviews, complete the look                                                      |
| `/try-on` ★         | AI Try-On Studio | Demo model or upload (1 or 4 angles), garment picker, generate, before/after, 360° spin, save/download                                   |
| `/cart` ★           | Cart             | Line items, promo code, summary                                                                                                          |
| `/checkout`         | Fake checkout    | Address and card form with dummy validation, "no real payment" note                                                                      |
| `/order/success`    | Success          | Animated check mark, order number, "try another look"                                                                                    |
| `/stylist`          | AI Stylist       | Scripted chat with product cards                                                                                                         |
| `/wishlist`         | Wishlist         | Saved products and saved looks                                                                                                           |
| `/collections`      | Collections      | Curated edits                                                                                                                            |
| `*`                 | 404              | Animated "lost?" page with links back                                                                                                    |

**Main flow — try before you buy:**

1. Shopper opens a product and taps **Try it on**.
2. Shopper picks a demo model, or uploads a photo (or 4 for 360°) after a short notice.
3. Studio plays the scan animation while the result loads.
4. Result appears with a before/after slider; drag to spin if 4 angles were given.
5. Shopper saves the look, changes size/color, or adds to cart straight from the studio.

## Animation plan

Use three free libraries, each for what it does best: Motion for component and page transitions, GSAP for scroll-driven timelines, and Lenis for smooth scrolling. GSAP is now free for everyone, including formerly paid plugins like SplitText and MorphSVG ([GSAP licence](https://gsap.com/community/standard-license/)).

| Where    | Animation                                                                                               | Tool                               |
| -------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Global   | Smooth scrolling; page transitions (fade + short slide); buttons press down slightly on click           | Lenis, Motion                      |
| Global   | On Add to bag, the product image flies into the bag icon and the count bumps                            | Motion                             |
| Home     | Headline reveals word by word on load                                                                   | GSAP SplitText                     |
| Home     | Hero before/after image wipes back and forth on a loop; gentle parallax on scroll                       | GSAP                               |
| Home     | Promo strip runs as an endless marquee                                                                  | CSS keyframes                      |
| Home     | Category tiles and product cards fade up in a stagger as they enter                                     | GSAP ScrollTrigger                 |
| Home     | "How AI Try-On works" pins while its 3 steps play through as you scroll                                 | ScrollTrigger (pin + scrub)        |
| Listing  | Grid re-flows smoothly when filters or sort change                                                      | Motion layout (or GSAP Flip)       |
| Listing  | Card hover: second image crossfades in, card lifts, "Try it on" slides up                               | Motion                             |
| Product  | Card image grows into the gallery image when a product opens                                            | Motion `layoutId` (shared element) |
| Product  | Size and colour pills spring into place; 3D model rotates in                                            | Motion, React Three Fiber          |
| Try-On   | A scan line sweeps the photo with step messages ("Detecting pose… Fitting garment…") while it generates | GSAP timeline                      |
| Try-On   | Result reveals with a wipe; drag the image to spin 360° with momentum                                   | GSAP Draggable + Inertia           |
| Cart     | Drawer slides in on a spring; removed items collapse; totals count up                                   | Motion                             |
| Checkout | Check mark draws itself on success                                                                      | GSAP DrawSVG                       |

Rules: animate only `transform` and `opacity`; keep most UI motion between 200 and 400 ms; when the user prefers reduced motion, turn off smooth scroll, parallax and pinning and keep simple fades.

## Tech stack and architecture

Everything is front-end: one React + Vite app, deployed as a free static site. No server and no database.

| Layer       | Choice                                                                            | Why                                            |
| ----------- | --------------------------------------------------------------------------------- | ---------------------------------------------- |
| App         | React 19, Vite, TypeScript, React Router                                          | Fast dev; typed code reads better to reviewers |
| Styling     | Tailwind CSS + shadcn/ui                                                          | Quick to match the TINT look                   |
| Animation   | Motion; GSAP (ScrollTrigger, SplitText, Flip, Draggable, Inertia, DrawSVG); Lenis | Best-in-class and all free                     |
| State       | Zustand with `persist` (cart, wishlist, saved looks in localStorage)              | Tiny and simple                                |
| Data        | Local TypeScript files for products, reviews and demo looks                       | No backend needed                              |
| 3D and 360° | React Three Fiber + drei; Creative Commons GLB models                             | Standard React 3D stack                        |
| AI try-on   | `@gradio/client` calling the IDM-VTON Space from the browser; pre-made demo looks | Free, no key, no server                        |
| Images      | WebP/AVIF, lazy-loaded; free stock or AI-generated flat-lays                      | Fast and licence-safe                          |
| Hosting     | Vercel Hobby or Netlify                                                           | Free static hosting                            |

&#91;embedded content: front-end architecture · 5 parts\]

The only network call is the optional live try-on; everything else ships with the site.

## Dummy data and folder structure

Dummy data lives in typed files inside the repo, so the site works offline and deploys as plain files.

| File                      | Contents                                                                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data/products.ts`        | id, slug, name, category, price, salePrice?, colours (name, hex, images), sizes, description, tryOn (garment image, type: top / bottom / outer)?, model3d?, tags |
| `data/reviews.ts`         | productId, name, rating, text                                                                                                                                    |
| `data/demoModels.ts`      | id, name, photos (front, left, back, right)                                                                                                                      |
| `data/looks.ts`           | modelId, productId, colour, results (front, left, back, right): the pre-made try-on images                                                                       |
| `data/stylist.ts`         | Keyword rules and reply templates for the scripted stylist                                                                                                       |
| localStorage `tint-store` | Cart items, wishlist, saved looks, applied promo code                                                                                                            |

Folder layout:

```
tint-studio/
  public/
    products/     # product photos (WebP)
    models/       # demo model photos
    looks/        # pre-made try-on results
    3d/           # GLB models
  src/
    pages/        # Home, Shop, Product, TryOn, Cart, Checkout...
    components/   # ui/, product/, tryon/, viewer3d/, motion/
    data/         # products.ts, looks.ts, stylist.ts...
    store/        # Zustand: cart, wishlist, looks
    lib/          # tryon client, filters, formatting
    hooks/        # useLenis, useReducedMotion, useScrollReveal
```

## Roadmap

Plan on about 5 weeks part-time; the store and its motion are finished by week 3, so the try-on builds on a site that already looks polished.

&#91;embedded content: build roadmap · 5 phases, about 5 weeks part-time\]

Do the motion pass before the try-on: smooth, consistent animation across every page is what makes the whole site feel premium.

## Risks, costs and portfolio tips

Without a backend, the risks are the live AI being unavailable and animation feeling heavy on phones.

| Risk                                            | Mitigation                                                                                     |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Live try-on Space is busy, rate-limited or down | Demo mode is the default; live mode falls back to it with a friendly message                   |
| Janky animation on phones                       | Animate only transform and opacity, lazy-load 3D and heavy sections, test on a mid-range phone |
| Motion sickness                                 | Honour the reduced-motion setting                                                              |
| Heavy images slow the site                      | WebP/AVIF, responsive sizes, lazy loading                                                      |
| Privacy of uploaded photos                      | State clearly that the photo goes to a public Hugging Face demo; demo mode needs no upload     |
| 360° expectations                               | Call it "360° from 4 photos" and label 3D try-on as Beta                                       |
| Product images                                  | Free-licence stock or AI-generated flat-lay garments; never real brand photos                  |
| Fake checkout confusion                         | A clear "Demo store — no real payment" note on cart and checkout                               |

**Total cost: $0.** Free static hosting, free open-source libraries and a free public AI model.

**Make it land with recruiters:**

- A "Try a demo model" button so visitors can test without uploading their own photo.
- A 60-second demo video and GIFs at the top of the README.
- A short "How the AI works" page showing the pipeline diagram above.
- A case-study write-up: problem, architecture, trade-offs, what you'd do next.

Sources: [IDM-VTON Space](https://huggingface.co/spaces/yisol/IDM-VTON) · [Hugging Face: Spaces as API endpoints](https://huggingface.co/docs/hub/spaces-api-endpoints) · [GSAP standard licence](https://gsap.com/community/standard-license/) · [TINT sample](https://tint-store.vercel.app/#/)
