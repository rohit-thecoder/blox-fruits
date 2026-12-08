# Release verification

## Executed checks
GitHub Actions run [48064538672](https://github.com/rohit-thecoder/blox-fruits/actions/runs/48064538672), source commit `ceb09d7ce7c68f9fbe3de96c0c4ae8738a803e74` (December 8, 2026): dependency installation, lint, full TypeScript check, 7/7 unit and backend integration tests, Expo Doctor (20/20), and Android JS/assets export passed. The lockfile was captured from that run. Local DNS prevented package installation; pure domain type checking and the same seven tests also passed locally before CI.

## Remaining release gates
- Legacy sample: 43 fruit variants and 7 gamepasses; no authorized live market/stock/codes provider or artwork redistribution license supplied. Market estimates are not current quotes. No random stock, fabricated price trends or unverified live badges.
- Manual Android/iOS device tests, authorized provider smoke tests, remote push notifications and production APK/AAB builds remain unverified. Background push, genuine recorded price history and licensed original fruit artwork are not shipped. Favorite-stock alerts are foreground only.
- Development icon is a 128×128 derivative of the supplied 512×512 icon. Review rights and replace with a high-resolution version before publication.
- Deploy the backend and configure authorized providers, and configure Gemini only on the server. Production hosting, device testing and EAS signing require the owner's account and infrastructure.
