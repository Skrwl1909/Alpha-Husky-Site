# Update the Field Guides

1. Identify affected guide IDs from the edited game screens. Do not recapture unchanged cards.
2. Retake only those screenshots on the exact candidate game frontend using a disposable QA account and the existing Guide Factory. Never capture a real Player ID, recovery code, seed phrase or private messages. Keep raw captures out of public repositories.
3. Review the callouts and instructions at mobile size. Update the matching manifest entries: steps, route, short answer, aliases if needed, image dimensions/digest, frontend revision and verification date. Bump the manifest version; retain IDs and URLs. Keep source frontend provenance on unchanged guides.
4. Validate the 25 entries, PNG and WebP, search, deep links and privacy. Generate the site's static pages from the same public manifest, verify the results, and deploy the website first.
5. The Recap Bot uses the public manifest with a last-known-good fallback; do not deploy a second authoritative catalog. Smoke-test commands in a controlled environment and keep automatic group recaps off.

## Official website
- `guides/manifest.json` is the public catalog consumed by the website and the bot. Replace only the affected card's record and WebP; keep its ID and URL.
- Run `python tools/build_field_guides.py` to regenerate the static catalog, deep links, redirects and sitemap; then run `python tools/build_field_guides.py --check`.
- With locally available Playwright Core and Chromium, start no production interactions: `QA_CHROMIUM_EXECUTABLE=/path/to/chromium node qa/field-guides.mjs`.
