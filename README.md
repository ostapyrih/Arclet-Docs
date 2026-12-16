# Arclet Developer Docs

[English](https://ostapyrih.github.io/Arclet-Docs/) · [Українська](https://ostapyrih.github.io/Arclet-Docs/uk/)

One documentation site for developers building games for Arclet handhelds. The quickstart goes from a clean Python environment to a signed native game, two simulator captures and a private Store submission. Hardware and public publishing are separate, explicit steps.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev` and open the URL with the **/Arclet-Docs/** base. Run `npm run build` for static output, Pagefind search and link, fragment and locale checks. Inspect the result with `npm run preview`.

Edit both `src/content/docs/` (English) and its `uk/` counterpart. Keep paths paired and update the sidebar in `astro.config.mjs`. Prefer tagged upstream references for stable features and explicit pinned commits for previews. Check the version matrix, release assets, digests and generated starter after each tool release. Do not copy upstream READMEs into the site.

## Verification and deployment

The two PNGs are frame 90 from the documented Jumper commands on Linux. The Arclet mark comes from [Arclet Network](https://github.com/ostapyrih/Arclet-Network/blob/main/web/favicon.svg). Keep the images free of private data. Never include a developer key or token.

Pull requests build only. A successful build on main publishes the static dist directory via GitHub Pages (source: GitHub Actions). The site has no custom domain. No firmware, SDK or Store releases run here.
