---
name: play-store-release
description: Sign, build and publish the Undertow Avenue Android app on Google Play, including the store listing, policy forms and the closed-testing rule for new personal accounts. Use for every release, first launch or update.
---

# Releasing on Google Play

Google changes these rules every year. Check each requirement in the Play Console Help Center before you submit. Facts below were current in December 2026.

## Before the first upload

1. **Developer account.** It is the owner's, not the developer's. The account type matters:
   - A personal account created after 13 November 2023 must run a **closed test with at least 12 testers, opted in for 14 days in a row**, before it can apply for production access.
   - An organization account (needs a D-U-N-S number) is exempt from that rule but takes longer to verify.
2. **Package name** (`applicationId`): agreed with the owner. Permanent after the first upload.
3. **Target SDK:** new apps must target Android 16 (API level 36) or higher. Use the Capacitor version whose target SDK matches.
4. **Privacy policy:** Google Play requires a link in Play Console and inside the app, even for an app that collects nothing. The owner hosts it at a stable public URL. A plain-language draft is in `docs/STORE_LISTING_DRAFT.md`. The owner should have it checked; it is not legal advice.

## Signing

- Create an **upload key** (`keytool -genkeypair -v -keystore upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload`).
- Enrol in **Play App Signing**, so Google holds the app signing key. If the upload key is lost, the owner can ask Google to reset it.
- Keep `upload.jks` and its passwords in the owner's password manager or secret storage. Never in git or chat. Pass them to Gradle through environment variables or a `keystore.properties` file listed in `.gitignore`.
- Increase `versionCode` on every upload. Use `versionName` like `1.0.0`.

## Build

```
./gradlew bundleRelease   # app/build/outputs/bundle/release/app-release.aab
```

Turn on R8 minify and resource shrinking for the release build, then test that release build on a device. The web assets aren't affected, but plugins can be.

## Play Console setup

- **Store listing:** app name (30 characters max), short description (80 max), full description (4,000 max), 512×512 PNG icon, 1024×500 feature graphic, and at least 2 phone screenshots (aim for 4–8, from real devices, not emulators). Category: Games, Racing or Arcade. Drafts are in `docs/STORE_LISTING_DRAFT.md`.
- **Content rating (IARC questionnaire):** answer honestly. It has no blood, no people being hurt on screen, no gore, gambling or user chat. There is peril and destruction, and vehicles crashing into debris. Expect a low age rating, but let the questionnaire decide.
- **Target audience:** decide with the owner. Choosing ages under 13 brings in the Families policies (stricter rules for ads and SDKs). 13+ is simpler unless the owner wants a children's audience.
- **Data safety:** with no ads, analytics or crash SDKs and no INTERNET permission, the answer is "no data collected or shared". Re-check this whenever an SDK is added. SDKs count as your data collection.
- **Ads declaration:** "no ads", unless the owner chooses ads.
- **Sensitive events:** Google Play doesn't allow apps that capitalise on, or are insensitive towards, real natural disasters. This game is clearly fiction set in an invented flood. Keep the listing, screenshots and marketing fictional and adventurous. Never tie it to a real tsunami, real victims or a current disaster, and avoid launching during one.
- **App access:** none needed (no login).

## Testing tracks

1. **Internal testing:** fast, up to 100 testers, for your own checks. It doesn't count towards the 12-tester rule.
2. **Closed testing:** required first for new personal accounts. Recruit at least 12 real testers before you start, have them opt in through the Play link and install from Play, and keep them opted in for 14 continuous days. Ship your best build at the start rather than many small updates, and ask testers to really play it. Google asks questions about the test when you apply for production.
3. **Pre-launch report:** read it on every upload. Fix crashes, accessibility warnings that matter, and any outside requests.
4. **Production:** staged rollout (for example 10%, then 50%, then 100%), watching Android vitals for crashes and ANRs.

## Every update

- [ ] Rebuild the game, copy `www`, `npx cap sync android`
- [ ] Increase `versionCode`
- [ ] Test the release build on low, mid and high-end devices (see the `mobile-game-qa` skill)
- [ ] Check the best score survives installing over the previous version
- [ ] Update Data safety if any SDK changed
- [ ] Write release notes and use a staged rollout
- [ ] Each year before 31 August: confirm the current target-SDK rule and upgrade Capacitor if needed
