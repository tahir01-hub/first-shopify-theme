# First Shopify Theme by Tahir

A modern Shopify Online Store 2.0 starter theme scaffolded for local development with the Shopify CLI, Theme Check, and Prettier-powered formatting. The storefront ships with conversion-focused homepage sections, animation hooks, and localization geared toward the Pakistani market.

## Prerequisites

- Node.js 18 or newer and npm 9+
- Shopify CLI (installed automatically via `npm install` thanks to `@shopify/cli`)
- A Shopify store with theme access and a Theme Access token

## Getting started

1. Clone this repository and install dependencies:
   ```powershell
   npm install
   ```
2. Copy the environment template and fill in your store details:
   ```powershell
   Copy-Item .env.example .env
   ```
  Update the `.env` file with:
  - `SHOPIFY_STORE` / `SHOPIFY_FLAG_STORE`: your `*.myshopify.com` domain (for example, `my-boutique.myshopify.com`).
  - `SHOPIFY_CLI_THEME_TOKEN`: the Theme Access token generated in Shopify admin.
  The `npm` scripts automatically load these values, so once they’re set you won’t have to pass `--store` on every command.
3. Log in to your store (one time per machine):
   ```powershell
   npx shopify login --store your-store-name
   ```
4. Start the local development server:
   ```powershell
   npm run dev
   ```
   The CLI provides a local preview URL with live reloading and hot asset rebuilding.

## npm scripts

| Script | Description |
| ------ | ----------- |
| `npm run dev` | Start local development with Shopify CLI live preview (loads `.env` automatically) |
| `npm run serve` | Same as `dev`, but explicitly enables live reload |
| `npm run push` | Upload the current theme to the store defined in `.env` |
| `npm run pull` | Download the theme from the configured store |
| `npm run lint` | Run Shopify Theme Check against the theme code |
| `npm run format` | Format Liquid, JSON, JS, and CSS with Prettier |
| `npm run build:zip` | Lint, package the theme into `dist/` and copy the zip to the project root |
| `npm run deploy` | Build the zip and push the theme to your connected store via Shopify CLI |

## Theme structure quick tour

```
layout/
  theme.liquid          # Base HTML skeleton for every page
sections/
  header.liquid         # Configurable site header with nav + search
  footer.liquid         # Footer with menu + optional newsletter form
  main-banner.liquid    # Animated hero banner with dual CTAs + feature list
  promo-countdown.liquid# Scarcity timer with localized `t` labels
  value-props.liquid    # Trust badges & COD messaging cards
  collection-showcase.liquid # Grid of curated collections for multiproduct setups
  featured-collection.liquid # Homepage collection grid or carousel
  product-spotlight.liquid   # Feature product with bullets + CTAs
  customer-testimonials.liquid # Review grid with disclosure slot
  social-proof.liquid   # Partner/press logos for credibility
  faq.liquid            # Accessible accordion FAQ block
  main-product.liquid   # Product template section
  main-collection.liquid# Collection template section
  ...
templates/
  index.liquid          # Homepage hooking into dynamic sections
  collection.liquid     # Collection page entry point
  product.liquid        # Product page entry point
  customers/*.liquid    # Customer account templates
assets/
  theme.css             # Core theme styles + scroll animations & section layouts
  theme.js              # Sticky header, countdown timers, FAQ toggles, animations
config/
  settings_schema.json  # Theme customizable settings
  settings_data.json    # Default section configuration + content
locales/
  en.default.json       # Translation strings used across the theme
```

## Conversion-ready building blocks

- **Hero banner** (`main-banner.liquid`): badge, tagline, highlight line, dual CTAs, feature bullets, and optional scroll indicator. Content alignment is drag-and-drop configurable.
- **Promo countdown**: configurable ISO deadline with automatic timing logic and disclaimer slot to stay compliant with offer rules.
- **Collection showcase**: highlight up to six collections with custom images, badges, and CTA copy—perfect for multi-category catalogs.
- **Value propositions**: up to six cards for COD, shipping, warranty, etc., with optional icons.
- **Product spotlight**: showcases a product with fallback messaging, dual CTAs, and benefit bullets tailored for local shoppers.
- **Testimonials & social proof**: blocks for ratings, quotes, and partner logos plus disclosure text tied to theme settings.
- **FAQ accordion**: accessible toggles that respect reduced-motion preferences and reuse translations for open/close labels.

## Localization, compliance, and settings

- English (`en.default.json`) and Urdu (`ur.default.json`) locales ship out of the box—Switch the store language to see localized strings for countdown units, CTA labels, FAQ toggles, etc.
- Theme settings include:
  - **Regional contact & support copy**: manage Pakistani support numbers, WhatsApp, and policy reminders from `settings_schema.json`.
  - **Testimonials disclaimer** and **promo disclaimer**: ensure marketing blocks stay within Shopify’s advertising guidelines.
  - **Animation controls**: toggle section reveal animations or force reduced-motion behavior globally.
- Default `settings_data.json` seeds a persuasive homepage layout (hero → value props → countdown → featured collection → product spotlight → testimonials → social proof → FAQ) so merchants can iterate via drag-and-drop.

### Multiproduct quick start

1. Open the **Collection showcase** section in the theme editor and assign collections to each card block. Use badges like “Bestseller” or “New” to surface key assortments.
2. Duplicate the **Featured collection** section for different categories or switch its layout to carousel when showcasing larger catalogs.
3. Combine the showcase with the countdown and testimonial sections to drive traffic toward seasonal collections or bundles.

## Interactivity & accessibility

- `theme.js` powers:
  - Sticky header hide/reveal on scroll.
  - IntersectionObserver-based section reveals with reduced-motion fallbacks.
  - Countdown timers that auto-expire and clean up when sections unload in the Shopify editor.
  - FAQ accordion toggles with ARIA state management and localized labels.
- CSS animates `[data-animate]` elements and provides responsive layouts for each homepage module.
- All interactive features degrade gracefully when JavaScript is disabled; the `<body>` `no-js` class falls back accordingly.

## Recommended workflow

1. Run `npm run dev` for a live theme preview.
2. Edit Liquid/JSON/CSS/JS files; Shopify CLI watches and syncs changes to your development theme.
3. Run `npm run lint` to catch Liquid issues before pushing.
4. Commit often—`settings_data.json` is ignored by default to keep store-specific content out of version control.
5. When you’re happy with the changes, package the theme with `npm run build:zip` (upload the generated zip in Shopify admin) or push directly with `npm run deploy`.

## Publishing & deployment

- **Upload the zip**: After `npm run build:zip`, you’ll have `dist/first-shopify-by-tahir-theme.zip` (and a copy in the repo root). Upload it in Shopify admin under **Online Store → Themes → Add theme → Upload zip file**.
- **CLI deploy**: Use `npm run deploy` to lint, package, and push the theme to the store referenced in `.env` without leaving the terminal.
- **GitHub workflow**:
  1. Initialise Git (if you haven’t already):
     ```powershell
     git init
     git add .
     git commit -m "Initial theme commit"
     ```
  2. Create a repo on GitHub and add it as a remote, e.g. `git remote add origin https://github.com/you/first-shopify-theme.git`.
  3. Push your branch (`git push -u origin main`).
  4. In Shopify admin, choose **Add theme → Connect from GitHub**, authorize Shopify’s GitHub app, and select the repository/branch. Future pushes update the connected theme automatically.

## Theme check configuration

Theme Check is configured via `.theme-check.yml` and uses the recommended rule set while ignoring common build artifacts (`dist`, `node_modules`). Customize the rule set or ignored paths as needed.

## Formatting

Prettier is configured through `prettier.config.cjs` with the official Shopify Liquid plugin so that Liquid, JSON, CSS, and JS stay consistent across the project. Run `npm run format` before committing or enable format-on-save in your editor.

## Troubleshooting

- **`shopify` command not found?** Ensure `node_modules/.bin` is on your PATH or use `npx shopify ...` in place of `shopify ...`.
- **Authentication errors?** Refresh your Theme Access token in the Shopify admin and update `.env` and `shopify.theme.toml` accordingly.
- **Theme check fails immediately?** Log in with `npx shopify login` and make sure your environment variables match the target store.

Happy building! 🎉
