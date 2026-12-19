# Hall of Legacy V1 — RC1 (19 December 2026)

Status: release HOLD until visual browser acceptance and owner content approval. No production change or GitHub Actions requested.

## Scope
- Static canonical route `/legacy/` (bare `/legacy` resolves via normal directory-index handling, as Android does).
- One editorial community record: Certifiedlone32, Heart of the Pack. No account IDs, wallet data, API calls, runtime grants, or in-game equipment claims. The month identifies the proposed public record, not a verified grant timestamp. Confirm spelling, copy and consent to publish before release.
- Existing shared header, footer, logo, type and color tokens. A single navigation link is injected on secondary pages, with static links on homepage and Legacy. Expanded mobile navigation breakpoint prevents the longer desktop header from overflowing.
- Original generated Hall artwork is editorial environment art, not a screenshot or an announced in-game location. WebP variants (1600px and 880px) and a share JPG.
- Canonical insignia is the unmodified public game asset `assets/heart_of_the_pack/badge-128.webp` from Skrwl1909/alpha-husky-webapp commit `9a75d314272755b56d88575d5969bf0cc32213d0`, SHA-256 `a602d419b565b698dfab0ce25a803d73f973563e798dcf5ac4ec1a6c77309495`. It is award art, not private player data.

## Local acceptance
- PASS: HTTP directory route, all internal page destinations/assets, unique IDs, static homepage navigation links, sitemap, image integrity, official badge hash and asset budgets.
- PASS: JS syntax, git diff whitespace, existing Proof of Building evidence and Build Log validation.
- HOLD: Chromium executable not present in the execution environment; remote browser could not access the local server. Responsive/browser interaction QA is prepared, not claimed passed.

To complete browser QA, serve repo root locally and run using an installed Chromium/Chrome:
```sh
python3 -m http.server 8765 --bind 127.0.0.1
# Separate terminal, using local Playwright Core already installed:
QA_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome node qa/legacy-smoke.mjs
```
Review legacy screenshots at 390px and 1440px and physically check a narrow mobile viewport. Confirm the full navigation and no overflow on homepage and existing routes. Run existing site-smoke and Android QA locally as regression checks. No PR until approval (PR paths trigger Actions).

## Release / rollback
Review branch diff against the pinned base (1bcd139f7d5f952c5d590744f53e27a6d0e330d7).
Confirm no automatic production publishing or branch policy surprises. Following explicit GO, integrate the RC using the owner's usual release mechanism; main pushes can trigger IndexNow, so separately decide how to avoid Actions per release policy. Do not change workflows just to suppress them.
Before merge, rollback is simply leaving the branch unmerged. After a later approved release, revert the single RC commit via the owner's normal release process. No data migration needed.
