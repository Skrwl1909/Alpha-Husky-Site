# Hall of Legacy V1 — Premium RC2 (19 December 2026)

Status: HOLD for owner visual/content approval. No production or game runtime changes.

## Scope
- Original RC1 sanctuary, route, navigation, metadata, name and dedication retained.
- Editorial plaque: inset gold corner details, unified inscription, improved contrast and clearer award/title hierarchy.
- Uses byte-identical 256x256 official Share Card insignia, from `Skrwl1909/alpha-husky-webapp` at `9a75d314272755b56d88575d5969bf0cc32213d0` / `assets/heart_of_the_pack/share/hearth-v1/hearth-insignia.webp`. SHA-256: `4d551cfd252c19578761de79cb3b77507edbc7fc11ffa41060d31b08cd267980`. Size 35,414 bytes; original RC1 asset retained for provenance, not requested by the page.
- Mobile: recipient and crest placed side by side; compact hero and editorial spacing. At 412x915 CSS pixels, first screen includes name, insignia and beginning of citation. Page height reduced from 2599 to 1840 CSS pixels (-29.2%).

## Preview evidence
- Chromium screenshots at 1440x900 and 412x915 (mobile simulated). Fonts provided locally from Fontsource in matching weights; artwork and page code unchanged by the render harness.
- Local layout checks PASS at 320, 360, 390, 412, 600, 700, 701, 768, 930, 1024, 1240, 1241, 1440 and 1920 CSS px: valid page and images, zero horizontal overflow, no name/crest overlap, menu open/escape and honouree anchor. No page JS errors.
- Not a physical S26 QA or cross-browser certification; existing full-site regression suite remains required before production GO.

## Release
Separate RC2 branch, extending RC1. No PR, no main change, no GitHub Actions. Review screenshots and award text; release only after explicit owner GO. Roll back by leaving RC2 unmerged or selecting RC1 for review.
