# Fruit Calculator & Stock
Independent fan companion for Blox Fruits, built with React Native, TypeScript, Expo SDK 58, Expo Router and AsyncStorage. Not affiliated with Roblox or Gamer Robot. No WebView or Roblox login.

## Run the native app
Node 22.13+ or 24, Bun, and Expo Go matching SDK 58 (or a development build).
```sh
bun install
bunx expo install --check
bunx expo start
```
Scan the QR code using the compatible Expo Go app. For dependency mismatches use `bunx expo install --fix` then commit the generated Bun lockfile. No lockfile was generated in the restricted build environment. Core functions work without API configuration. For Android emulator use `bunx expo start --android`. For a physical phone, use the same Wi-Fi network or Expo tunnel.

## API
The backend is a separate dependency-free Node HTTP service. Copy backend/.env.example to backend/.env; run `bun run api` or `node --env-file-if-exists=backend/.env backend/server.mjs`. Put only the backend URL in root .env as EXPO_PUBLIC_API_BASE_URL. Local development may use http://<computer LAN IP>:8787; production requires HTTPS. Deploy backend behind HTTPS on a Node host, with firewall and trusted reverse proxy/rate limiting. Never put provider or Gemini credentials in the app. Restart Expo when changing env.
Routes: GET /api/v1/health, /catalog, /stock, /codes; POST /api/v1/ai/advice. The last three data routes use configured authorized HTTPS JSON providers only. Set AUTHORIZED_PROVIDER_HOST to the exact trusted hostname and PROVIDER_STOCK_URL, PROVIDER_CATALOG_URL and PROVIDER_CODES_URL only after permission and schema validation. No arbitrary URL parameter is accepted. Provider must return the contract shown in docs/API.md. Caches are process-local; restart clears backend last-good data, while mobile retains its own cache. No verified provider credentials or redistribution agreement were supplied, so stock and codes default to unavailable; external tracker links remain usable. Catalog fallback is the supplied 50 legacy entries, not a current quote. A separately sourced Beli/Robux price snapshot is included for 42 fruit variants; Venom and unsourced gamepass prices remain unknown. Demand and trends remain unavailable until sourced. The AI feature is disabled by default; enable only with a valid server-only key/model, daily cap and production abuse protections. Its numerical result is checked server-side, but supplied market estimates remain estimates.

## Tests and builds
```sh
bun run lint
bun run typecheck
bun run test
bun run doctor
bunx expo export --platform android
bunx eas-cli login
bunx eas-cli build:configure
bunx eas-cli build --platform android --profile development
bunx eas-cli build --platform android --profile preview
bunx eas-cli build --platform android --profile production
```
Preview creates an APK; production creates an AAB. Suggested package ID com.infineticstudios.fruitcalculator must be checked for ownership before store publication. Local alerts currently appear only while the app is open. Remote background push is not implemented; it would require explicit consent, deployed token subscriptions and a custom development or production build. Verify TalkBack, keyboard, small screens, device offline/restart and actual provider responses before release. The repository does not claim a successful device or store build.

## Data and assets
Market estimates are not dealer prices. The ordinary physical-price rule is separately estimated as abs(BeliGive - BeliReceive) / max(BeliGive, BeliReceive) <= 40%; stored Robux product restrictions are not guaranteed. Unknown Beli prices produce Unknown. Source research: official game https://www.roblox.com/games/2753915549/Blox-Fruits, independent calculator https://fruityblox.com/trade-calculator, catalog https://fruityblox.com/blox-fruits-value-list, stock https://fruityblox.com/stock, https://bloxfruitsvalues.com/stock and https://www.vulcanvalues.com/stock, community rules https://blox-fruits.fandom.com/wiki/Trading, candidate architecture https://github.com/AnushGurung11/BloxNotify, Play listing https://play.google.com/store/apps/details?id=com.bloxfruitsvalues. Reviewed December 8 2026; Trading wiki could not be opened during verification. Reported dealer prices cross-checked against https://oofwiki.com/blox-fruits/fruits and https://progameguides.com/roblox/all-fruits-in-roblox-blox-fruits/; the newer https://timesaver.gg/blog/blox-fruits-value-list reports Venom off dealer, so its shop prices are left unknown. Dragon variants share reported base shop prices, not proof of stored trade eligibility. No third-party fruit artwork is bundled or hotlinked without permission. Emoji are clearly fallback illustrations, not original game art. Development icon is a reduced 128×128 PNG derived from the supplied icon, not the original high-resolution file; replace with original/high-resolution rights-cleared asset before release. See docs/API.md and docs/RELEASE.md.
