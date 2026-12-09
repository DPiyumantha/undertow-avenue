# Launch checklist

Tick these in order. Details are in `skills/play-store-release/SKILL.md`.

## Owner
- [ ] Answered `DECISIONS_FOR_OWNER.md`
- [ ] Google Play developer account created and identity verified
- [ ] Developer invited to Play Console with release permissions (not account owner)
- [ ] Privacy policy published at a public URL
- [ ] Support email address chosen (shown on the listing)
- [ ] If on a personal account: 12+ testers recruited (Gmail addresses), willing to stay opted in for 14 days

## Build
- [ ] Capacitor project created; `appId` matches the agreed package name
- [ ] Target SDK meets Google's current rule (API 36 for new apps as of Dec 2026)
- [ ] `game/www` copied in; no network requests; no permissions in the merged manifest
- [ ] Back button, lifecycle pause, haptics, keep-awake, immersive mode, safe-area insets
- [ ] Quality setting (High, Medium, Low) and a privacy-policy link in the app
- [ ] App icon (adaptive icon layers) and splash screen
- [ ] Release build signed with the upload key; Play App Signing enrolled
- [ ] Keystore and passwords stored by the owner, outside git

## QA (`skills/mobile-game-qa/SKILL.md`)
- [ ] Low, mid and high device tiers tested on the release build
- [ ] Frame rate targets met; 15-minute heat test; 20-restart memory test
- [ ] Best score survives a force stop, a reboot and installing over the previous version
- [ ] Airplane-mode launch works

## Play Console
- [ ] Store listing: name, short and full description, icon 512×512, feature graphic 1024×500, 4–8 phone screenshots
- [ ] Category and contact details
- [ ] Content rating questionnaire done
- [ ] Target audience and content set
- [ ] Data safety form ("no data collected", unless SDKs were added)
- [ ] Ads declaration
- [ ] Privacy policy URL
- [ ] Internal test release checked
- [ ] Closed test running 14 days with 12+ opted-in testers (personal accounts)
- [ ] Pre-launch report reviewed and fixed
- [ ] Production access applied for (personal accounts) and granted
- [ ] Staged production rollout; Android vitals watched for the first week
