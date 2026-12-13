# Android download maintenance

The website sends readers to the official alpha-husky-webapp GitHub Release. Do not commit the APK or serve a mirror. The public URL is `https://alphahusky.win/android/`; homepage, menu, footer, QR and sitemap point to that stable page without duplicating release metadata.

For a new APK:

1. Confirm the signed package and version on a physical device, including update over the prior install and the intended account-link path. Verify the signer matches the prior official build.
2. Verify the exact uploaded file from an anonymous GitHub Releases download, not just the local APK. Use its file name, exact byte count and SHA-256 from the downloaded bytes.
3. In `android/index.html`, update the visible version/code, size (rounded decimal MB plus exact bytes), filename, checksum and both GitHub links. Update the MobileApplication JSON-LD version, fileSize and downloadUrl in the same file. Only update minimum Android support if it changed. Keep the QR fixed.
4. Run the existing Website QA and `node qa/android-download.mjs` against the served candidate. The latter asserts the official direct-download route and verifies the metadata agree. It does not download hundreds of MB during CI.
5. Do not merge or deploy before physical owner acceptance and GO. Recheck the current main, open the website PR and require the current checks; use Netlify's existing production deployment rather than a new host. After merging, verify the live home CTA and `/android/`, canonical, sitemap, and direct download. Do not describe a local test or Deploy Preview as the public activation.
6. The existing IndexNow workflow only submits after production parity. If hosting rewrites HTML and the parity gate refuses submission, leave it fail-closed. The sitemap remains discoverable; do not bypass the gate or claim that the page is indexed.

Local targeted QA uses a static server at `127.0.0.1:8765`, the same Playwright dependency and Chrome as Website QA, and `node qa/android-download.mjs`. Set `QA_BASE_URL` or `QA_CHROMIUM_EXECUTABLE` only when using different local values.
