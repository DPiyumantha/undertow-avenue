# Decisions the owner must make

The developer should collect these answers before Phase 1, or agree on the default shown. Items marked **permanent** can't be changed after the first Play upload.

| # | Decision | Default if undecided | Notes |
|---|---|---|---|
| 1 | **App name** on Play (30 characters max) | Undertow Avenue | Search Play and do a basic trademark check first. |
| 2 | **Package name / application ID** (permanent) | none, must be chosen | For example `com.<yourname>.undertowavenue`. Use a domain or name you control. |
| 3 | **Developer account**: personal or organization | none | A personal account created after 13 Nov 2023 needs a closed test with 12 testers for 14 days before production. An organization account needs a D-U-N-S number. |
| 4 | **Who owns the account and signing**: the owner, not the developer | owner | The developer gets user access to Play Console. Keys stay in the owner's storage. |
| 5 | **Price and money**: free, paid, or free with ads | free, no ads | Ads add an SDK, network access, a consent flow in some regions, Data safety changes and a privacy policy update. |
| 6 | **Analytics or crash reporting** | none | Same consequences as ads, though smaller. Play Console's Android vitals gives crash data without an SDK. |
| 7 | **Orientation** | portrait and landscape both allowed | The game supports both. Portrait suits one-handed play; landscape shows more of the street. |
| 8 | **Target age group** | 13 and over | Choosing under-13 brings in Google's Families policies. |
| 9 | **Privacy policy URL** | owner hosts the draft in `STORE_LISTING_DRAFT.md` | Required by Play for all apps, plus a link inside the app. |
| 10 | **Icon and feature graphic** | developer proposes from the game's art | Final art approved by the owner. |
| 11 | **Languages** | English only | Very little text: about 40 short strings. |
| 12 | **Countries** | all | |
| 13 | **Leaderboards (Play Games Services)** | not in version 1 | Needs network access and sign-in. |
| 14 | **Back on the start screen** | minimise the app | Or exit the app. |
| 15 | **Launch timing** | avoid launching during or just after a real tsunami or flood disaster, and around 26 December (anniversary of the 2004 Indian Ocean tsunami) | This is about sensitivity, and the Sensitive Events policy. |
