# Arclet Developer Docs

[English](https://ostapyrih.github.io/Arclet-Docs/) · [Українська](https://ostapyrih.github.io/Arclet-Docs/uk/)

One documentation site for developers building games for Arclet handhelds. The quickstart goes from a clean Python environment to a signed native game, two simulator captures and a private Store submission. Hardware and public publishing are separate, explicit steps.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev` and open the URL with the **/Arclet-Docs/** base. Run `npm run build` for static output, Pagefind search and link, fragment and locale checks. Inspect the result with `npm run preview`.

Edit both `src/content/docs/` (English) and its `uk/` counterpart. Keep paths paired and update the sidebar in `astro.config.mjs`. Keep the CLI and SDK references usable on this site without sending readers to repository READMEs. Derive CLI syntax from the published executable's `--help` and derive SDK behavior from the released payload headers, schemas and examples. Link to GitHub for downloads and release notes; keep the instructions and working examples here. Check the version matrix, release assets, digests and generated starter after each tool release.

## Current versions

Write the current tool and firmware versions as tokens, not numbers: `%SDK%` (game SDK for new projects), `%SDK_TAG%` and `%SDK_MANAGER%` (its SDK release and manager), `%SDK_ZIP_SHA256%`, `%CLI%`, `%STUDIO%` and `%OS%`. `src/versions-plugin.mjs`, an mdast plugin for Astro's Sätteri Markdown processor, replaces them in text, code blocks and links at build time. Keep minimum versions ("needs SDK 0.1.7 or newer") as plain numbers.

`scripts/versions.mjs` reads the values from the `release.json` of the latest Arclet-CLI, Arclet-Studio and Arclet releases and of the SDK release that ships the CLI's new-project SDK, and writes `src/data/versions.json` and `public/versions.json`. CI runs it before every build, and every hour; the hourly run rebuilds and deploys only when the values differ from the live site's `versions.json`. Offline, the committed `src/data/versions.json` is used. The build fails if a token is left unreplaced.

## Guides and reference

Use the CLI and SDK guide sections for end-to-end tasks. Keep flags, types, return values, capability checks and failure modes under the matching reference topic. Keep old entry URLs and inbound fragments, including `cli/#sim`, working in both languages.

SDK reference pages use `<Api names="…"/>` in MDX. Each key resolves to one declaration group in `src/data/sdk.json`; an overload set shares a key. The A–Z index links to those groups at build time. Normal builds require neither Python nor the SDK. They fail for mismatched, missing or duplicate declaration groups or index links in either locale.

To verify the snapshot, download the **game payload** `arclet-sdk-0.1.9.zip` from the SDK v0.1.9 release, then run:

```sh
python3 scripts/sdk-signatures.py /path/to/arclet-sdk-0.1.9.zip --check
```

For an SDK update, review the new archive digest, adjust the pin and header selectors in the extractor, run without `--check` and inspect the diff. This is a release-specific extractor, not a general C++ parser. It preserves all SystemApi function slots, the arclet.h wrappers and selected public library declarations. Review behavioral changes separately and update both locales. Reference pages show the snapshot's version from `src/data/sdk.json`; the build warns when it is older than the current SDK in `src/data/versions.json`. SDK declarations: see [MIT notice](public/SDK-LICENSE.txt).

## Verification and deployment

The two PNGs are frame 90 from the documented Jumper commands on Linux. The Arclet mark comes from [Arclet Network](https://github.com/ostapyrih/Arclet-Network/blob/main/web/favicon.svg). Keep the images free of private data. Never include a developer key or token.

Pull requests build only. A successful build on main publishes the static dist directory via GitHub Pages (source: GitHub Actions). The site has no custom domain. No firmware, SDK or Store releases run here.

## License

[MIT](LICENSE), for both the text and the code examples.
