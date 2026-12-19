# Hall of Legacy V1 — Final visual release candidate (19 December 2026)

Status: HOLD for owner approval; no production publishing, PR or Actions.

- Builds on the RC2 canonical imagery and official 256x256 Heart of the Pack insignia. No new image, script, font, API or runtime dependencies. Existing route, canonical, recipient, date and dedication wording preserved.
- Full moon visible in desktop hero; a softer transition from sanctuary to archive; compact heading hierarchy; plaque with recessed metal insignia mount, detailed ring and restrained brass corners.
- The final clause of the dedication is typographically emphasised, without altering its words.
- Mobile first screen shows the recipient, award, insignia and complete dedication at the simulated 412x915 viewport. Total height 1794 CSS px (RC1: 2599; RC2: 1840). Desktop at 1440x900: 1885 CSS px (RC1: 2255; RC2: 2029).
- Local Chromium layout checks PASS at 320, 360, 390, 412, 600, 700, 701, 768, 930, 1024, 1240, 1241, 1440 and 1920 CSS px: no overflow, missing images, JS errors or insignia/title overlap; recipient name on one line; mobile menu open/Escape and honouree anchor work.
- Full-page and mobile-first-screen previews rendered from this code, with matching local Fontsource font files. Physical S26, other browser engines and full-site regression still require acceptance before production GO.

Rollback: keep final RC unmerged or review RC2. No change to backend, game state, workflows or existing production branch. 
