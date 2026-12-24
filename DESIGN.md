# The Constitutional Atlas: Editorial Design System

This publication is designed as a **Print-on-Screen Broadsheet & Visual Journal** inspired by *Works in Progress*, *The New York Times Upshot*, *Financial Times Weekend*, *The Economist* Graphics Desk, and Edward Tufte. Every component, chart, table, and essay sits directly on a single continuous newsprint surface with zero synthetic SaaS chrome.

---

## 1. Non-Negotiable Hard Bans (Enforced by Automated Audit)

Every rule below is verified by `grep` across `src/` returning **0 matches** before any build or deploy:

1. **Zero rounded cards, boxes, or pills:**
   `rounded-xl`, `rounded-2xl`, `rounded-3xl`, `rounded-[`, `rounded-full`, and `rounded-lg` are strictly forbidden across `src/`. Every rule, button, tab, input, table, bar, and figure uses sharp `0px` print geometry.
2. **Zero drop shadows, glowing orbs, or frosted glass:**
   `shadow-`, `blur-`, and `backdrop-blur` are strictly forbidden across `src/`. Depth and hierarchy come solely from typographic scale, whitespace, hairline rules, and ink contrast.
3. **Zero card-in-card containers:**
   Never wrap text, statistics, or charts inside bordered white boxes (`bg-card border rounded-... p-6`). All prose, tables, and data graphics live directly on the continuous `#F6F3EC` newsprint sheet, separated only by whitespace, `1px solid #D5CEC0` hairline rules, `1.5px` or `2px solid #141312` structural top-rules, and asymmetric column margins.
4. **Zero AI-slop tropes:**
   - No floating pill badges with colored dots in heroes.
   - No decorative Lucide icons inside CTA buttons or section headers.
   - No fake circular SVG logo marks in the masthead.
   - No tech-stack bragging (`Built with Astro, React & Framer Motion`) in the colophon.
   - No symmetrical 3-column `"01 · What We Examined"` card rows.
   - Zero em dashes (`—`) in `src/` copy or comments.
   - Zero `Fraunces` or `Plus Jakarta Sans` font declarations.

---

## 2. Typography (Strict 2-Family Print Pairing + Tabular Mono)

Loaded via Google Fonts in `src/layouts/Layout.astro`:

- **Editorial Serif: `Newsreader`** (optical-size literary & broadsheet serif, weights `400, 500, 600` + italics)
  - Used for the broadsheet masthead wordmark, page headlines, italic standfirsts, and flowing long-form essay body prose (`19px–20px`, `leading-[1.72]`, `max-width: 60ch–62ch`).
  - Opening paragraphs of monographs use an authentic 3-line editorial drop cap.
- **Data & UI Sans: `IBM Plex Sans`** (weights `400, 500, 600`)
  - Strictly for chart assertion titles, subtitles, axis labels, annotations, navigation links, and statistical tables.
- **Tabular Mono: `IBM Plex Mono`** (weights `400, 500`)
  - Strictly for tabular numerals (`tabular-nums`), dates, datelines, monograph numbers (`No. 01` to `No. 14`), and source notes.

---

## 3. Restrained Ink-on-Newsprint Palette (3 Tones + 1 Disciplined Accent)

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Newsprint Sheet** | `--color-paper` | `#F6F3EC` | Single continuous paper surface across all pages |
| **Subtle Wash** | `--color-wash` | `#ECE6DA` | Subtle chart reference bands, active row hover only |
| **Hairline Rule** | `--color-rule` | `#D5CEC0` | `1px solid` column dividers, table borders, horizontal hairlines |
| **Heavy Structural Rule** | `--color-ink` | `#141312` | `1.5px` / `2px` section top-rules, double masthead rule, headlines, primary ink |
| **Essay Body Ink** | `--color-body` | `#2C2A27` | High-contrast long-form serif body copy |
| **Muted Annotation Ink** | `--color-muted` | `#6B655C` | Captions, axis ticks, margin notes, source citations |
| **Primary Editorial Accent** | `--color-vermilion` | `#B52E24` | Focal data series, active tab underline, key inline figures, link hover |
| **Secondary Comparison Ink** | `--color-slate` | `#274856` | Secondary contrasting data series only |
| **Baseline Series Ink** | `--color-stone` | `#9E9689` | Baseline comparison bars and secondary chart marks |

Rainbow theme pills (`story.accentColor` multi-color badges) are eliminated.

---

## 4. Page Architecture

- **Masthead & Colophon (`Layout.astro`):** Non-sticky print broadsheet masthead with top `2px` black rule, `11px` utility dateline (`NEW DELHI · EMPIRICAL CONSTITUTIONAL ARCHIVE (1950 to 2026)`), authoritative `Newsreader` wordmark above a classic double broadsheet rule, and quiet academic colophon footer.
- **Front Page (`index.astro`):**
  1. Asymmetric 12-column Broadsheet Lead Spread (`8 cols` headline, italic standfirst, and unboxed **Figure I: The Vanishing Constitution Bench, 1950 to 2026** plotted from real 77-year annual census JSON; `4 cols` separated by a `1px` vertical column rule with a 2x2 hairline corpus ledger and 4 front-page dispatches).
  2. Three Unboxed Visual Essays (`FeaturedVisuals.tsx`) separated by `2px` black rules in an asymmetric `4-col prose / 8-col Tufte graphic` split.
  3. Editorial Table of Contents (`StoryShelf.tsx`) listing all 14 monographs as full-width horizontal hairline rows with animated ink underline category tabs and inline Tufte micro-graphics.
- **Monograph Essay Pages (`studies/[slug].astro`):**
  - Top hairline nav, `Newsreader` display title + italic standfirst, 3-column hairline Key-Figures Ledger (`border-y` + `divide-x`).
  - Asymmetric 12-column layout: `8 cols` flowing long-form `Newsreader` prose with 3-line drop cap, unboxed Outset Figure 1 (`ChapterVisual.tsx`), italic subheads, and endnote caveats; `4 cols` Tufte marginalia rail with archival metadata and sharp `1px solid #141312` rectangular download links.
- **The Data Desk (`explore.astro` + `ExplorerIsland.tsx`):**
  - Statistical ledger with sharp bottom-bordered horizontal tabs (`border-b-2 border-[#B52E24]` active indicator), crisp `2px` black chart top-rules, rectangular transparent filter inputs, and booktabs tables with horizontal hairlines only.
