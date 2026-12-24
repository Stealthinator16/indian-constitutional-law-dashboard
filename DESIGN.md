# The Constitutional Atlas: Editorial Design System

This publication is designed as a **Print-on-Screen Editorial Journal** inspired by *Works in Progress*, *The New York Times Upshot*, *Financial Times Weekend*, *The Economist* Graphics Desk, and Edward Tufte. Every component, chart, table, and essay sits directly on a single continuous newsprint surface with zero synthetic SaaS chrome and strict typographic restraint.

---

## 1. Non-Negotiable Hard Bans (Enforced by Automated Audit)

Every rule below is verified by `grep` across `src/` returning **0 matches** before any build or deploy:

1. **Zero monospace fonts (`font-mono`):**
   `IBM Plex Mono` and `font-mono` are strictly forbidden across `src/`. All numeric alignment uses `IBM Plex Sans` with `tabular-nums`.
2. **Zero ALL-CAPS eyebrows (`uppercase`):**
   `uppercase` is strictly forbidden across `src/`. No ALL-CAPS tracked kicker labels, datelines, figure prefixes, or table headers. Use clean sentence case everywhere.
3. **Zero rounded cards, boxes, or pills:**
   `rounded-xl`, `rounded-2xl`, `rounded-3xl`, `rounded-[`, `rounded-full`, and `rounded-lg` are strictly forbidden across `src/`. Every rule, button, tab, input, table, bar, and figure uses sharp `0px` print geometry.
4. **Zero drop shadows, glowing orbs, or frosted glass:**
   `shadow-`, `blur-`, and `backdrop-blur` are strictly forbidden across `src/`. Depth and hierarchy come solely from typographic scale, whitespace, hairline rules, and ink contrast.
5. **Zero card-in-card containers:**
   Never wrap text, statistics, or charts inside bordered white boxes. All prose, tables, and data graphics live directly on the continuous `#F6F3EC` newsprint sheet, separated only by whitespace, `1px solid #D5CEC0` hairline rules, and `1px` or `2px solid #141312` structural rules.
6. **Zero decorative italic blocks & zero em dashes:**
   - Do not set standfirsts, subtitles, section subheadings, caveats, or case quotes in `italic`. Reserve `<em>` strictly for legal case names (*Puttaswamy*, *Watali*, *Arnesh Kumar*).
   - Zero em dashes (`—`) in `src/` copy or comments.
7. **Single-caption discipline (say everything once):**
   - Every chart has **one** concise title line (`IBM Plex Sans` medium) and no secondary subtitle or redundant `Source:` footer repeating the prose beside it.
   - No instructional UI filler (`Hover or tap...`, `Select any decade`, `Switch Dataset`).

---

## 2. Typography (Strict 2-Font System)

Loaded via Google Fonts in `src/layouts/Layout.astro`:

- **Editorial Serif: `Newsreader`** (roman, weights `400, 500, 600`; italic reserved strictly for case names)
  - Used for the masthead wordmark, page titles, section titles, large display numbers, and long-form essay paragraphs (`19px–20px`, `leading-[1.72]`, `max-width: 62ch`).
  - Opening paragraphs of studies use an authentic 3-line editorial drop cap.
- **Data & UI Sans: `IBM Plex Sans`** (weights `400, 500, 600`, with `tabular-nums` for numbers)
  - Used strictly for navigation links, chart titles/labels/axes, compact row metadata, and data tables.

---

## 3. Restrained Ink-on-Newsprint Palette (3 Tones + 1 Disciplined Accent)

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Newsprint Sheet** | `--color-paper` | `#F6F3EC` | Single continuous paper surface across all pages |
| **Subtle Wash** | `--color-wash` | `#ECE6DA` | Subtle chart reference bands, active row hover only |
| **Hairline Rule** | `--color-rule` | `#D5CEC0` | `1px solid` column dividers, table borders, horizontal hairlines |
| **Heavy Structural Rule** | `--color-ink` | `#141312` | `1px` / `2px` section rules, headlines, primary ink |
| **Essay Body Ink** | `--color-body` | `#2C2A27` | High-contrast long-form serif body copy |
| **Muted Annotation Ink** | `--color-muted` | `#4F4A43` | Axis ticks, margin notes, secondary metadata |
| **Primary Editorial Accent** | `--color-vermilion` | `#B52E24` | Focal data series, active tab underline, key inline figures, link hover |
| **Secondary Comparison Ink** | `--color-slate` | `#274856` | Secondary contrasting data series only |
| **Baseline Series Ink** | `--color-stone` | `#9E9689` | Baseline comparison bars and secondary chart marks |

---

## 4. Page Architecture

- **Header & Footer (`Layout.astro`):** Calm single-row header (`The Constitutional Atlas` left, `Studies · Data Desk · Blog Graph ↗` right, bounded by a `1px` ink rule) and quiet single-row footer.
- **Front Page (`index.astro`):**
  1. Asymmetric 12-column Lead Spread (`HeroSection.tsx`): `8 cols` headline, one roman lead paragraph, and the 1950–2026 Constitution Bench chart with a single title/readout row; `4 cols` with 4 hairline-divided Key Findings.
  2. Three Unboxed Visual Spreads (`FeaturedVisuals.tsx`): `Turned Away at the Door`, `Justice by Geography`, and `The Puttaswamy Paradox`, each with a single chart title line and zero redundant footers.
  3. 3-Column Table of Contents (`StoryShelf.tsx`): `All 14 Studies` with plain-text category tabs, study number, title + one-line summary, inline sparkline, and key figure.
- **Study Essay Pages (`studies/[slug].astro`):**
  - Clean breadcrumb row, roman `Newsreader` headline and subtitle, 3-column 2-line stat strip.
  - Asymmetric 12-column layout: `8 cols` long-form roman prose with drop cap, unboxed single-title chart (`ChapterVisual.tsx`), roman subheadings (`What the cases show`, `Why it matters`), and quiet caveat note; `4 cols` `Paper & Data` rail with PDF/CSV downloads and method note.
- **Data Desk (`explore.astro` + `ExplorerIsland.tsx`):**
  - Clean single-row header, 5 bottom-bordered tabs, single-heading views, and sentence-case booktabs tables with `IBM Plex Sans` `tabular-nums`.
