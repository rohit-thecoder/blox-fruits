# Release verification

## Executed checks
GitHub Actions run [48064538672](https://github.com/rohit-thecoder/blox-fruits/actions/runs/48064538672), source commit `ceb09d7ce7c68f9fbe3de96c0c4ae8738a803e74` (December 8, 2026): dependency installation, lint, full TypeScript check, 7/7 unit and backend integration tests, Expo Doctor (20/20), and Android JS/assets export passed. The lockfile was captured from that run. Local DNS prevented package installation; pure domain type checking and the same seven tests also passed locally before CI.

## Remaining release gates
- Legacy sample: 43 fruit variants and 7 gamepasses; no authorized live market/stock/codes provider or artwork redistribution license supplied. Market estimates are not current quotes. No random stock, fabricated price trends or unverified live badges.
- Manual Android/iOS device tests, authorized provider smoke tests, remote push notifications and production APK/AAB builds remain unverified. Background push, genuine recorded price history and licensed original fruit artwork are not shipped. Favorite-stock alerts are foreground only.
- Development icon is a 128×128 derivative of the supplied 512×512 icon. Review rights and replace with a high-resolution version before publication.
- Deploy the backend and configure authorized providers, and configure Gemini only on the server. Production hosting, device testing and EAS signing require the owner's account and infrastructure.

## Pre-first-build native readiness
- OTA library, fingerprint runtime policy, automatic startup checks and development/preview/production channels configured in source. Real EAS project ID and update URL must be created by the owner using eas init / eas update:configure; do not build until check:release passes. Preview OTA smoke test required.
- Notification SDK, Android channels, opt-in daily reminder, local test and tap routing included. Firebase is optional for local notifications and OTA; the release preflight warns rather than fails when it is intentionally absent. Firebase client config and EAS FCM v1 key are required for remote push readiness, and adding the client config later requires a new native build. Copy the development token and test an actual remote message. Background watchlist push needs a deployed opt-in token subscription and verified stock provider, neither exists yet.
- Avoid adding speculative native packages: each increases binary size, permissions and maintenance. Existing native modules cover ads, consent, OTA, notifications, images, fonts, storage, clipboard, haptics and navigation. Any later native change must get a new compatible build.

OTA/notification source validation: [CI run 48302533434](https://github.com/rohit-thecoder/blox-fruits/actions/runs/48302533434) passed installation, lint, type checking, tests, Expo Doctor, Android JS export and Android prebuild. This does not verify OTA delivery or device notifications; actual EAS linking and release APK smoke tests remain mandatory; Firebase credentials are required only for remote push.
