# Hue & Co — Design direction

The visual rules for every page. Tokens live in `src/index.css` (`@theme`); the live reference is the `/styleguide` route.

## 1. Direction

**Quiet, confident, editorial.** Hue & Co should feel like a gallery or a printed lookbook, not a shop. Warm off-white "paper", near-black ink, very large tightly-set headlines against a lot of empty space, and the clothes doing the talking. Small uppercase captions with wide tracking (like museum labels) carry categories, prices and section names. Thin hairlines separate things instead of boxes and shadows.

**References, in words:** a minimalist Scandinavian or Japanese label's website; a fashion lookbook; an exhibition catalogue. Few words, big images, asymmetric rhythm (a wide image beside a narrow column of text).

**The AI layer** is the one place the site gets playful. Electric blue is the only saturated colour on the site, so wherever it appears it means "AI": Try-On buttons, AI badges, the stylist. It comes with a sparkle icon, a thin scan line that sweeps images, a dotted-grid texture behind AI panels, and a soft shimmer on AI buttons. Nothing more.

**Avoid:**
- Generic store tells: drop-shadowed cards, coloured promo banners, rows of star ratings, three competing buttons per section, bubbly corners everywhere.
- AI clichés: neon gradients, purple glows, robots, "magic" wands.
- Emoji, clip-art icons, centring everything, more than one accent colour on screen.

## 2. Colour

| Token (Tailwind name) | Hex | Use |
|---|---|---|
| `canvas` | `#F4F2EE` | Page background |
| `surface` | `#FFFFFF` | Inputs, panels, dropdowns, drawers |
| `sunken` | `#EAE6DF` | Footer, filter bars, quiet panels |
| `placeholder` | `#E4E0D8` | Image placeholders only |
| `ink` | `#141312` | Headings, prices, primary buttons, promo strip |
| `ink-soft` | `#2B2926` | Hover state of ink buttons |
| `body` | `#4A4641` | Paragraph text |
| `subtle` | `#5E5A55` | Meta text, captions, helper text (4.5:1+ on canvas, surface and sunken) |
| `line` | `#DCD7CE` | Every border and divider |
| `ai` | `#2448D8` | **AI features only**: Try-On buttons, AI badges, stylist |
| `ai-strong` | `#1C3AB8` | Hover state of AI buttons |
| `ai-soft` | `#E9EDFC` | Background of AI badges and AI panels |
| `sale` | `#B3261E` | **Sale prices, Sale nav link and form errors only** |
| `success` | `#1E7A46` | Success confirmations only |

Rules:
- One accent per screen area: if a section has an AI button, nothing else in it is coloured.
- Never use `ai` for non-AI links or focus rings. Focus rings are `ink`.
- Never put `ai` or `sale` text on `ink` backgrounds (contrast fails); use `canvas` text there.
- shadcn's semantic colours (`primary`, `muted`, `border`, …) are mapped onto these tokens, so shadcn components follow the palette automatically.

## 3. Typography

Inter Tight for display and headings, Inter for everything else. Sizes scale fluidly from 375 px to 1440 px (phone → desktop). Each style is a Tailwind utility.

| Utility | Font | Size (phone → desktop) | Weight | Tracking | Line-height |
|---|---|---|---|---|---|
| `text-display-xl` | Inter Tight | 52 → 104 px | 600 | −0.04em | 0.92 |
| `text-display` | Inter Tight | 40 → 72 px | 600 | −0.035em | 0.95 |
| `text-h1` | Inter Tight | 34 → 48 px | 600 | −0.025em | 1.05 |
| `text-h2` | Inter Tight | 28 → 36 px | 600 | −0.02em | 1.1 |
| `text-h3` | Inter Tight | 20 → 24 px | 600 | −0.015em | 1.2 |
| `text-h4` | Inter Tight | 18 px | 600 | −0.01em | 1.3 |
| `text-lead` | Inter | 18 px | 400 | 0 | 1.6 |
| `text-copy` (default) | Inter | 16 px | 400 | 0 | 1.6 |
| `text-small` | Inter | 14 px | 400 | 0 | 1.45 |
| `text-label` | Inter | 12 px | 500 | +0.12em, uppercase | 1.2 |
| Logo (`<Logo />`) | Inter Tight | 20–22 px | 600 | +0.24em, uppercase | 1 |

- Headings use sentence case. Uppercase is for labels, badges and the logo only.
- Prices and counts use `tabular-nums`.
- At most three type sizes in one section. Paragraphs max ~65 characters wide (`max-w-prose`).

## 4. Spacing and layout

- 8 px base unit (Tailwind's 4 px scale, used in steps of 2: 8, 16, 24, 32, 48, 64…).
- **Page container** (`page-container` utility): content is max **1280 px** wide, centred, with side gutters that grow with the screen. Hero and editorial images may go full-bleed.
- **Section spacing**: 64 px phone, 96 px tablet, 128 px desktop between sections. `section-y` adds it top and bottom (for sections with their own background); `section-t` adds it on top only, for sections stacked on the canvas, so gaps are never doubled.

| Width | Grid | Gutter (sides) | Column gap | Product grid | Nav |
|---|---|---|---|---|---|
| 375 | 4 columns | 20 px | 16 px | 2 columns | Hamburger |
| 768 | 8 columns | 32 px | 24 px | 3 columns | Hamburger + AI pill |
| 1280 | 12 columns | 48 px | 24 px | 4 columns | Full nav |
| 1440 | 12 columns, content centred at 1280 | 48 px+ | 24 px | 4 columns | Full nav |

Full nav appears from 1024 px (`lg`).

## 5. Components

**Radius:** `rounded-input` 8 px (inputs), `rounded-card` 12 px (cards and images), `rounded-panel` 16 px / `rounded-panel-lg` 20 px (panels, drawers, menus), `rounded-full` (buttons, badges, pills, icon buttons).

**Borders vs shadows:** 1 px `line` borders everywhere. Shadows only on things that float above the page (drawer, dropdown, popover), and the sticky header gets a hairline + blur, not a shadow.

**Image aspect ratios**

| Use | Ratio |
|---|---|
| Product card and product gallery | 4:5 |
| Category tile | 3:4 |
| Try-on photo / demo model / 360° view | 3:4 |
| Hero | 16:9 desktop, 4:5 phone |
| Editorial / collection banner | 3:2 |
| Avatar / swatch | 1:1 |

**Buttons** (`<Button>`): pills. Sizes `sm` 44 px, `md` 48 px (default), `lg` 56 px; all meet the 44 px touch target.
- `primary`: ink fill, canvas text. The one main action in a section.
- `ai`: blue fill, white text, sparkle icon, soft shimmer on hover. Only for AI actions.
- `outline`: 1 px ink border, transparent fill. Secondary actions.
- `ghost`: no border or fill until hover. Tertiary actions, toolbars.
- `link`: underlined text, for inline actions.
- States: hover darkens (or fills `sunken` for outline/ghost), press scales to 97 % (`pressable`), focus shows a 2 px ink ring with offset (§8), disabled is 40 % opacity.

**Icon buttons** (`<IconButton>`, `<IconLink>`): 44 px round, ghost by default, always with an `aria-label`. Optional count badge (cart) in ink with canvas text.

**Badges** (`<Badge>`): small pills with label-style text: `neutral` (outline), `new` (ink), `sale` (red), `ai` ("Try-On ready", blue on `ai-soft` with sparkle), `soldout` (sunken, subtle text), `success`.

**Inputs:** 48 px tall, `rounded-input`, white surface, 1 px `line` border, label above in `text-small font-medium`, helper text in `subtle`. Focus: ink border + ring. Error: `sale` border and a message linked with `aria-describedby`.

**Product card** (built in the catalog phase): no box, no shadow. 4:5 image (second image fades in on hover), then name, colour and price below in a tight stack, and a "Try-On ready" badge on garments that support try-on.

## 6. Imagery

- Real images: WebP/AVIF, explicit `width`/`height`, `loading="lazy"` below the fold, always `alt` text.
- **Placeholders** (`<ImagePlaceholder>`): a flat `placeholder`-coloured block at the right aspect ratio, a faint HUE & CO wordmark in the centre, and a small uppercase caption bottom-left (e.g. "OVERSHIRT · SAND"). Exposed to screen readers as an image with that caption.
- **Never a broken image.** Any image that fails to load falls back to the placeholder.
- Photography direction (when real images arrive): flat-lays or models on warm neutral backdrops, soft daylight, no busy backgrounds, consistent crops.

## 7. Rules

1. **Generous whitespace.** When in doubt, add space, not elements.
2. **Clear hierarchy.** One big thing per section: a headline or an image, not both competing.
3. **One primary action per section.** Everything else is outline, ghost or link.
4. **No clutter.** No decorative borders, no stacked badges (max one per card), no auto-playing carousels.
5. **Consistent alignment.** Left-aligned by default and snapped to the grid; centre only short hero moments.
6. **Colour means something.** Blue = AI, red = Sale or error, green = success. Everything else is ink on paper.
7. **Accessible by default.** 4.5:1 text contrast, 44 px targets, visible focus, reduced motion respected.

## 8. Motion

Motion is quiet and quick: it explains what changed, it never decorates. Only `transform` and `opacity` animate; colour changes (hover fills, borders) are instant.

**Tokens.** CSS variables and utilities in `src/index.css`; the same values in `src/lib/motion.ts` (seconds) for Motion and GSAP. Change both together.

| Token | Value | CSS | JS | Used for |
|---|---|---|---|---|
| press | 100 ms | `duration-press` | `DURATION.press` | Press-down scale |
| fast | 200 ms | `duration-fast` | `DURATION.fast` | Hover, small fades, page exit, dialog close |
| base | 300 ms | `duration-base` | `DURATION.base` | Most UI: page enter, dialogs, tabs, fold-outs |
| slow | 500 ms | `duration-slow` | `DURATION.slow` | Drawers and sheets, progress bars, scroll reveals |
| enter | `cubic-bezier(0.22, 1, 0.36, 1)` | `ease-enter` | `EASE.enter` | Things arriving: fast start, soft settle |
| exit | `cubic-bezier(0.4, 0, 1, 1)` | `ease-exit` | `EASE.exit` | Things leaving |
| move | `cubic-bezier(0.65, 0, 0.35, 1)` | `ease-move` | `EASE.move` | A to B: Lenis scroll-to, carousels |
| spring | stiffness 380, damping 32 | | `SPRING` | Motion springs (pills, grid glide, lists) |
| panel spring | stiffness 380, damping 40 | | `PANEL_SPRING` | Panels sliding in from an edge (cart drawer): no overshoot |
| distance | 12 px page, 24 px reveal | | `DISTANCE` | Slide lengths |
| stagger | 80 ms | | `STAGGER` | Gap between revealed children |

Plain `transition-*` classes default to `fast` + `enter`. Never write raw `duration-300` or `ease-out`; looping animations (marquee, shimmer) keep their own timing.

**Patterns.**
- **Press:** add `pressable` to anything you press (buttons, pills, size and colour options, steppers, tabs): scale 0.97 while held, `press` + `enter`. `<Button>` and `<IconButton>` already have it.
- **Focus:** one global `:focus-visible` style, a 2 px ink outline offset 2 px, keyboard only. On ink sections add `dark-surface` to the container and the ring turns canvas. Inputs use their ink border + ring instead (§5).
- **Page transitions** (`<PageTransition>` in the layout): the old page fades out (`fast`, `exit`), then the new one fades in rising 12 px (`base`, `enter`). Only path changes animate; filters, sort and colour (query changes) update in place, and shop categories share one page.
- **Scroll on navigation** (`scrollManager.ts`): new pages start at the top with focus on `<main>`; Back and Forward restore the position; `#hash` links scroll to the section below the sticky header.
- **Smooth scroll:** Lenis, one instance driven by GSAP's ticker and synced to ScrollTrigger. It pauses while a dialog is open; panels with their own scroll stay native. Scroll from code with `scrollToY` / `scrollToElement` (`src/lib/smoothScroll.ts`), never `scrollIntoView({ behavior: 'smooth' })`.
- **Scroll reveal:** `<Reveal>` fades and rises 24 px once as it enters the view (`slow`, `enter`); `<Reveal stagger>` with `<RevealItem>` children for grids. Never on above-the-fold content.
- **Dialogs and drawers:** panels open `slow` / `enter` and close `fast` / `exit`; overlays and menus open `base`.
- **GSAP:** import from `src/lib/gsap.ts` (plugins registered once; eases `enter`, `exit`, `move`). Animate inside `useGSAP` with a scope, and branch with `gsap.matchMedia()` on `MEDIA.motion` / `MEDIA.reduce` / `MEDIA.pinnable` so pins, parallax and loops switch off live with reduced motion. Pin only where the pinned content fits below the header (`MEDIA.pinnable`: at least 1024 × 760). Start on-load timelines paused and play them once fonts are ready: GSAP otherwise skips through them while the first load blocks the main thread.
- **Home:** headline word reveal (SplitText), looping before/after wipe (transforms only, pauses on hover and off screen) with scroll parallax, pinned scrubbed "How it works" on desktop, stylist chat that types when it scrolls into view.
- **Store micro-interactions:** card hover (second photo fades in, image lifts 4 px, "Try it on" pill slides up; the pill is always shown on touch screens); shop grid glides on filter and sort (Motion `layout`, `popLayout`); size fill and colour ring slide to the new choice (`layoutId`, `SPRING`), filter pills pop; drawer slides in on `PANEL_SPRING` (no overshoot past the edge); removed cart lines slide out and the rest glide up (no height animation); money totals count with `<AnimatedNumber>`; order success tick draws with DrawSVG (the one stroke animation).
- **Flying images** (`src/lib/flight.ts`): a fixed copy that moves with transforms only and outlives the page that started it. Opening a card grows its image into the gallery photo (instead of `layoutId`, which can't cross the fade-out page transition and the scroll to top); Add to bag flies the photo into the bag icon and the badge bumps on landing. Mark parts of a source image that shouldn't be copied with `data-flight-skip`.
- **Reduced motion is checked explicitly** with `useReducedMotion()`: `MotionConfig reducedMotion="user"` does not stop `layoutId` slides or every layout glide.
- **Which library:** Motion for component and page transitions, layout animations, shared elements, springs and reveals. GSAP for scroll-driven timelines (ScrollTrigger scrub and pin), SplitText, Draggable + Inertia, DrawSVG.

**Reduced motion** (`useReducedMotion()`, which updates live; every animation checks it):
- no smooth scroll (Lenis is not created) and no animated scroll-to: jumps instead;
- no slides, parallax, pinning, scale-on-press or autoplay loops;
- simple fades stay: pages, reveals and dialogs fade only.
- `<MotionConfig reducedMotion="user">` is a safety net for any Motion component.

