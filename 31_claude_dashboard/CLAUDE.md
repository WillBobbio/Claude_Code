# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static, build-free dashboard project. There is no `package.json`, no bundler, no test suite, and no lint config — everything is hand-written HTML that pulls Tailwind, icons, and fonts from files already vendored under `design-system/assets/`.

Two inputs are provided and are meant to be combined:

- `dataset/` — the e-commerce data the dashboard should visualize.
- `design-system/` — a reference page ("Aurora Garden Control") that defines the visual language new pages should follow. It is a sample of the design system, not the dashboard itself; treat it as the style source and don't rewrite it to hold dataset content.

Note: the git repository root is the *parent* directory (`Claude_Code/`), which holds unrelated sibling projects. This project's files are currently untracked.

## Running

No build step. Open an HTML file directly in a browser, or serve the directory when relative asset paths matter:

```
python -m http.server 8000
```

Then load e.g. `http://localhost:8000/design-system/index.html`.

## Dataset

Four related CSVs, all keyed on `customer_id` / `product_name` / `category`:

- `orders.csv` (~25k rows) — the fact table. One row per order line, spanning 2020–2026, with pre-computed `year`/`month`/`quarter`/`day_of_week` plus the full price breakdown (`subtotal_usd` → `discount_amount_usd` → `shipping_fee_usd` → `tax_amount_usd` → `total_amount_usd`), fulfilment fields (`order_status`, `delivery_days`, `returned`), and behavioural fields (`device_used`, `session_duration_minutes`, `pages_viewed_before_purchase`).
- `customers.csv` (~8k rows) — one row per customer, already aggregated (`total_orders`, `total_spend_usd`, `avg_order_value_usd`) with segmentation dimensions (`membership_tier`, `country`, `acquisition_channel`, `churned`).
- `monthly_revenue.csv` (75 rows) and `product_summary.csv` (140 rows) — pre-aggregated rollups by month and by product.

The two rollup files exist so a dashboard can chart trends and product tables without parsing the 4 MB `orders.csv` in the browser. Prefer them for anything they already answer; go to `orders.csv` only for cuts they don't cover. `customer_rating` in `orders.csv` is sparse (mostly empty).

## Design system conventions

`design-system/index.html` is the canonical example. Key patterns to reuse:

- **Tailwind is JIT-compiled in the browser** by `assets/resource_3fa48481346f.js` (Tailwind 3.4 standalone/Play build, loaded as a plain `<script>` in `<head>`). Utility classes in markup Just Work; there is no CSS file to rebuild. Arbitrary values (`text-[19px]`, `min-h-[280px]`) are used freely.
- **Dark canvas**: `body` is `bg-neutral-950 text-white antialiased`, with a fixed full-screen animated background div (UnicornStudio, loaded from CDN) at `-z-10`.
- **Layout**: one `max-w-7xl` container wrapping a `grid-cols-1 md:grid-cols-8 lg:grid-cols-12` grid; cards claim spans like `md:col-span-4 lg:col-span-5`.
- **Two card styles**, both `rounded-3xl` with `shadow-lg`:
  - *Glass*: `bg-gradient-to-br from-white/10 to-white/0 backdrop-blur-lg` plus an inline `style="position: relative; --border-gradient: linear-gradient(...); --border-radius-before: 24px"`. The `--border-gradient` custom property is what draws the hairline border — a shared `::before` rule in the `<head>` `<style id="border-gradient-shared-style">` block masks it into a 1px ring. Set both custom properties or the border won't render.
  - *Accent*: a solid brand color (`bg-cyan-500`, `bg-emerald-600`, `bg-sky-600`) with `border border-white/15` and a matching colored shadow (`shadow-cyan-900/40`).
- **Inside a card**: icon chip (`h-9 w-9 rounded-2xl bg-white/15 border border-white/30`), an uppercase eyebrow (`text-xs font-medium uppercase tracking-[0.14em]` in a muted tone), then the headline value at ~21px `font-semibold tracking-tight`. Muted text is `text-neutral-400` on glass, `text-<accent>-100/80` on accent cards.
- **Icons** are inline SVGs from the Iconify **solar** set (`data-icon="solar:*-bold-duotone"`), typically two paths where the backdrop path carries `opacity=".5"`. `assets/iconify_654a1ef798a3.js` swaps them at runtime; `lucide.createIcons()` is also called on `DOMContentLoaded` even though the reference page currently uses no lucide icons.
- **Fonts**: every Google font is preloaded in `<head>` as a `.font-<name>` helper class with locally vendored `.woff2` files. Use those classes rather than adding new `@font-face` or CDN font links — asset filenames are content-hashed and must be referenced exactly.
- A trailing inline script rewrites broken `<img>` sources to remote Supabase fallbacks; the only local image is `assets/917d6f93-*.jpg`.
