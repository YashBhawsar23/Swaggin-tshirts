# SWAGGIN — Storefront Design System

This specification documents the unified visual design tokens and component standards enforced across `frontend/src/`.

---

## 1. Color Palette

| Token | CSS Variable / Value | Usage & Contrast Notes |
|---|---|---|
| Primary Surface | `#FAF9F6` (`--swaggin-bg-main`) | Global warm off-white page canvas |
| Card / Elevated Surface | `#FFFFFF` (`--swaggin-surface`) | Forms, modals, cart summary, active inputs |
| Secondary Surface | `#F0EEE9` (`--swaggin-bg-secondary`) | Newsletter band, image placeholders, table headers |
| Primary Ink / Primary CTA | `#171717` / `#181818` (`--swaggin-text-primary`) | Headings, body focus, announcement bar, dark sections, primary CTAs |
| Secondary Text | `#595959` (`--swaggin-text-secondary`) | Labels, metadata, captions (`>=5.88:1` AA contrast on `#F0EEE9`, `>=6.53:1` on `#FAF9F6`) |
| Border / Divider | `#E5E5E5` (`--swaggin-border`) | Sharp `1px` structural grid borders and dividers |
| Brand Highlight Accent | `#C6F432` (`--swaggin-accent`) | Selection highlight & lightbox index marker |
| Success | `#15803D` (`--swaggin-success`) | Positive inventory & alert states |
| Error / Destructive | `#B91C1C` / `#DC2626` (`--swaggin-error`) | Form alerts (`#B91C1C` for >=4.5:1 contrast), out-of-stock / delete hover states |

---

## 2. Typography System

- **Display Font (`--font-display`):** `Space Grotesk`, bold/semibold uppercase headings (`h1`–`h6`, `letter-spacing: -0.02em`), hero display scale `clamp(2.25rem, 6.6vw, 6.5rem)`.
- **Body / UI Font (`--font-sans`):** `Inter`, neutral readable body copy (`14px–16px`, `leading-relaxed`) and tracked micro-labels (`10px–12px`, uppercase `tracking-[0.12em]`–`[0.2em]`).

---

## 3. Spacing, Containers, Radii & Depth

- **Containers:** `max-w-[1400px]` / `max-w-7xl` with responsive horizontal gutters `px-4 sm:px-6 lg:px-10` (or `lg:px-8`).
- **Border Radius:** `0px` sharp editorial rectangular geometry across buttons, inputs, cards, modals, and monochrome toast bars.
- **Shadows:** Flat border-driven hierarchy (`1px solid #E5E5E5`); drop shadows reserved solely for floating modals/drawers (`shadow-xl` / `shadow-2xl`).

---

## 4. Responsive Breakpoints & Grid Patterns

- **Viewports:** `320px` (small mobile), `375px–430px` (standard mobile), `640px` (`sm`), `768px` (`md`), `1024px` (`lg`), `1280px+` (`xl`).
- **Product Grids:** 2 columns on mobile (`grid-cols-2`), 3 on tablet (`sm:grid-cols-3` / `md:grid-cols-3`), 5 on desktop Drop 001 collection (`xl:grid-cols-5` / `lg:grid-cols-5`).
- **Mobile Footer:** Compact `grid-cols-2` below `md` (`col-span-2` brand block + side-by-side **Explore** / **Policies** columns), expanding to `md:grid-cols-4`.

---

## 5. Interactive Controls, Buttons & Accessibility

- **Primary Button:** `bg-[#171717] text-[#FAF9F6]`, uppercase tracked `12px` (`text-xs tracking-[0.16em]`), `h-11` (`44px`) to `min-h-[48px]`, `hover:bg-[#2a2a2a]`, `disabled:opacity-50`.
- **Secondary / Outline Button:** `border border-[#171717] bg-white text-[#171717]`, inverting smoothly on hover.
- **Form Inputs:** Standardized `h-11` (`44px`), `#FAF9F6` resting fill transitioning to `#FFFFFF` on focus, sharp `1px solid #E5E5E5` -> `#171717` border, paired with explicit `<label htmlFor>` + `autoComplete`.
- **Focus & Motion:** `:focus-visible { outline: 2px solid #171717; outline-offset: 2px; }` and global `prefers-reduced-motion: reduce` rule disabling transitions/animations (`0.01ms`).
- **Notifications (`react-toastify`):** Sharp rectangular `#171717` editorial bar (`toast.css`, `hideProgressBar`, `icon={false}`, `autoClose={2400}`).
