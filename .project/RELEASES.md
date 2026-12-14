# Releases and update channels

## Current live channel — 0.8.5/code 15

[Control Test prerelease v0.8.5](https://github.com/oxieg3n/Bramble-Ball-Android/releases/tag/v0.8.5) published 2026-12-14T20:40:31Z. Release ID 482267045; asset ID 881640274; tag commit `7a6ac0b94645e2bab022da21168f4bcb3cbce319`; source/build commit `cdaa917b681966de763494fb85bc86aeea897cfd`. APK 38,298,369 bytes, SHA-256 `aa5afd37ab304193199683b73097c4ced4819af3789162af4800a9c7f61644d9`. Existing original Control Test package/certificate, v2/v3 and alignment verified; exact original Runner artwork, game/save behavior preserved.

Public APK 28/28 and independent release/tag identity 11/11 checks pass. Feed activated last in `1acac2593cdcbab7ca486c7b278dc475d2727459`; actual fixed feed/original-policy 17/17 checks pass. Feed 342 bytes, SHA-256 `90bc8f710022116950378f96893f5bc37a1b9a852f5e27e45b54bbda04ff50f0`. Both builds/lint and 71 independent APK checks pass. Source/APK backups retained; exact provenance in [BB-016 report](evidence/BB-016.md).

The owner reports successful prior 0.8.3→0.8.4 updating. Physical 0.8.5 appearance/update and detailed device/save/failure results remain feedback. Old 0.8.4 paints the new download; original Runner becomes visible after installing/reopening 0.8.5 and during future updates. Preserve published 0.8.4/code 14 and 0.8.5/code 15 under project immutability policy; any changed future APK uses code 16+. GitHub immutable-release flag is false; this does not authorize replacing bytes. Website and Play were not changed. Preparation records below are historical.

At the historical initial 2026-12-14 audit, GitHub /releases returned [], /actions/runs total_count 0, updates/control-test/latest.json 404. Public source baseline 0.7.2 is not a published GitHub APK release. Official intended distribution https://github.com/oxieg3n/Bramble-Ball-Android/releases and website https://games.oxieg3n.com/BrambleBall (live download unverified).

| Version | Code | ID / state |
|---|---:|---|
| 0.5.0 | 5 | com.oxieg3n.thornshift.preview; earlier owner artifact |
| 0.6.0 | 6 (historical) | original preview |
| 0.7.0 | 7 | original preview, source e00adf1 |
| 0.7.1 | 8 | original preview, source bc92aba |
| 0.7.2 | 9 | original preview, source 8daaa28 |
| 0.8.0 | 10 | original preview, private signed archive; original signer unavailable now |
| 0.8.1 | 11 | com.oxieg3n.brambleball.controltest; Bramble Ball Test, separate save; recovered APK and source ZIP |
| 0.8.2 | 12 | same Control Test ID; historical lost candidate, reserved code |
| 0.8.3 | 13 | signed/verified private Control Test candidate, BB-013 complete; owner reports installed; no public release |
| 0.8.4 | 14 | PUBLIC Control Test prerelease; exact APK/feed verified; successful in-app update OWNER-REPORTED; immutable |
| 0.8.5 | 15 | PUBLIC Control Test prerelease; exact APK/feed/identities verified; original Runner, same signer; physical appearance feedback pending |

0.8.1 APK SHA-256 a2fb112ea71787e316bad986aef468c9948024ade0cb3844d9a8c8d9ed2a647e (fresh); certificate SHA-256 7ff82a57154053eb5bfc5e44e37b565849739aabf47792efd664ba1a355e4935 (fresh BB-013 verification). 0.8.2 expected Bramble-Ball-0.8.2-Control-Test.apk, 40,145,471 bytes; SHA-256 06369ea3615ade10231e901bc7e854d09e1eabe0937c4fbebba105876a530a21; same 0.8.1 certificate according to prior handoff; min SDK 26, target 36. HTML 49,145,069 bytes SHA-256 b9c2f62d0b2b610545dac3e176f48f35c87f702d31178480eecce7f1fec0027a. Other prior APK hashes in VERIFICATION.md. These are provenance records, not download links. Version 12 reserved for exact candidate; any different shipped binary uses higher code.

## Release gate and direct update protocol
1. Use the exact verified source/candidate for the intended version, compare remote changes and rerun affected checks if bytes change; tag/release only when approved. Assemble, run appropriate full tests, verify package, version, manifest, certificate v2/v3, ZIP alignment and asset identity. Secure same signing identity; never upload keys.
2. Publish immutable APK asset using authorized GitHub release UI/CLI/API or explicitly reviewed equivalent supported by updater. Connector cannot upload Release assets directly. Download from public URL independently and compare bytes/hash/version/ID/signer. Confirm content and endpoint policy. No invented release URLs.
3. Generate the strict schema-1 feed with the current active-branch `reconstruction/0.8.3/prepare_feed.py` and the contract below; include expected package/version code/name, HTTPS allowed URL, byte length and SHA-256, plus signing policy as implemented. Validate with native/helper tests. Activate updates/control-test/latest.json only after asset is reachable and verified; intended raw URL https://raw.githubusercontent.com/oxieg3n/Bramble-Ball-Android/main/updates/control-test/latest.json (live at 0.8.4; advance only after the next release passes these gates). Record immutable commit, tag, asset URL and feed revision. Avoid overwriting immutable binaries.
4. Startup native checks, skips if not newer or offline, downloads bounded bytes with real ork progress, validates all metadata and archive identity, invokes PackageInstaller. Respect system permission and confirmation, report failure, preserve current installation, reopen if allowed or notify with tap. Never promise silent install/restart on every Android configuration.
5. Bootstrap requires one-time manual installation of updater-enabled compatible APK over Control Test 0.8.1. Future higher-code update must prove in-app download/install and save retention on device. Original preview cannot be upgraded by Control Test; retain original data. Rollback by disabling feed/fixing a higher-code release, never force downgrade or wipe data.

## Google Play planning
Separate Play-managed distribution and updater behavior. Google Play restricts REQUEST_INSTALL_PACKAGES; a game should not self-update from external APKs in its Play version. See https://support.google.com/googleplay/android-developer/answer/12085295 and https://developer.android.com/guide/playcore/in-app-updates. Prepare verified developer account, permanent ID, AAB and Play App Signing, target API check, data safety/privacy, rating, graphics, testing and review. New personal accounts after 2023-11-13 require 12 opted-in closed testers continuously for 14 days before applying for production: https://support.google.com/googleplay/android-developer/answer/14151465. Organization accounts require valid business verification/D-U-N-S when applicable: https://support.google.com/googleplay/android-developer/answer/13628312. Paid registration does not itself bypass testing. Owner has discussed organization route; enrollment not verified.

## Established feed contract — introduced with 0.8.3
Reconstruction branch `reconstruct-updater-0.8.3`; read overlay README. Fixed feed remains `updates/control-test/latest.json` on main. Schema 1 JSON canonical order: schema, packageName, versionCode, versionName, url, size, sha256. Exact asset URL `https://github.com/oxieg3n/Bramble-Ball-Android/releases/download/v<versionName>/Bramble-Ball-<versionName>-Control-Test.apk`, max 128 MiB; strict HTTPS redirects, pinned cert. `prepare_feed.py` verifies actual package/version, v2/v3 signatures, cert, alignment and public bytes before writing candidate JSON; does not activate feed. At the historical BB-013 checkpoint, the signed private 0.8.3 APK was verified but no public asset/feed existed; current live 0.8.4 status is recorded above. Version 13 is assigned to this candidate; future update must use higher code. Code 12 never reused.

## Verified BB-013 candidate (2026-12-14)
- Source/build commit `9d858137ad98d5936bd57a19d93e476cb40ec1f3` on `reconstruct-updater-0.8.3`.
- `Bramble-Ball-0.8.3-Control-Test.apk`, 37,810,874 bytes; SHA-256 `079be7cbd7445ffb82734d81bbc8eabc8d1aa0b679d1407d01185800bd2b7ac0`. Durable owner-private deliverable; no public download URL claimed.
- Actual ID `com.oxieg3n.brambleball.controltest`, name/code 0.8.3/13, min26/target 36, non-debuggable, verified v2/v3 and 4-byte alignment. Certificate SHA-256 `7ff82a57154053eb5bfc5e44e37b565849739aabf47792efd664ba1a355e4935`, matching original 0.8.1 Control Test.
- Both release builds/lint pass; direct permissions exactly INTERNET, REQUEST_INSTALL_PACKAGES, POST_NOTIFICATIONS; offline none. Game HTML hash unchanged. See [BB-013 verification](evidence/BB-013.md).
- BB-014 device bootstrap, preserved saves and controlled code 14+ in-app update remain required. BB-015 immutable publication/public-byte verification/activation remain pending. No release/tag/feed/website change made; current candidate will treat missing/offline feed as no update and allow play.

Private verified build-source backup: `Bramble-Ball-0.8.3-BB-013-Source.zip`, 37,798,656 bytes, SHA-256 `5ff1b6a9a272bf4095281214346e553d11f4d24045984f298715341620ac7e3b`. ZIP integrity passed; all 255 game files and final native build inputs verified; no signing material, generated APKs/pages or build caches. Its code matches source/build commit `9d858137ad98d5936bd57a19d93e476cb40ec1f3`; fetch current repository memory before continuing work.

## Prepared BB-014 update (2026-12-14)
`Bramble-Ball-0.8.4-Control-Test.apk`, 37,810,874 bytes, SHA-256 `20c98e856d9ce3f90f59dfcf77101c5fb3cf49b89751d011e9186da64de914f8`; same Control Test ID/certificate as 0.8.3, code 14, verified v2/v3, alignment and unchanged game/background. Native installed-version label and first-launch confirmation only. Both builds/lint pass. Public overlay `reconstruction/0.8.4/` on `test-update-0.8.4` pins private BB-013 source backup. See evidence/BB-014.md.

No 0.8.4 GitHub Release/tag or active feed at preparation. The authenticated GitHub release form is available; the connector cannot upload release assets. Publication is now authorized under D-017: use the existing signed APK without rebuilding, published prerelease tag `v0.8.4`, exact APK filename, independent public byte verification through the existing 0.8.3 publisher, then main feed last. Draft/private artifacts cannot exercise installed 0.8.3. Shared feed reaches all compatible lower-code Control Test installations; this legitimate small update is distinct from synthetic invalid-package tests. The owner must test from installed 0.8.3, not manually install 0.8.4 as the primary in-app test.

BB-014 final preparation evidence: **59/59 independent APK checks passed**, including exact 0.8.3 policy acceptance of the real code 14 metadata and bytes. Source/build commit `d4e782beb1465149ec85685b9bef908841aa59b9`. Signed APK and complete private source backup are durably retained; exact backup hash and recovery instructions are in HANDOFF.md. Public HTTP/feed and device update remain unverified.

## Owner distribution clearance and publication authorization (2026-12-14)

The owner confirmed that the artwork and audio are 100% original creations of theirs and cleared for distribution in response to the prepared 0.8.4 publication question. D-017 authorizes public distribution of the bundled assets in this verified Control Test APK and closes B-08 for that scope. Full source archives, audio masters, signing material and private recovery records remain private. Next: authenticated GitHub release upload, independent verification of the exact public APK bytes, and activation of `main/updates/control-test/latest.json` last. Record actual publication and device results separately; this authorization alone establishes neither.

## Preserve published 0.8.4 bytes
APK SHA-256 `20c98e856d9ce3f90f59dfcf77101c5fb3cf49b89751d011e9186da64de914f8`, 37,810,874 bytes. Feed 342 bytes, SHA-256 `b9b08f283372c4a3e9f2e8c9de5b19e48c9490597bc99a2a9522e59fbfd77ae7`. Original 0.8.3 policy accepts actual returned feed and public APK bytes; code 14 ignores itself. Never replace this asset or reuse code 14 for different bytes; future changed APK requires code 15+ and a new immutable release. Source archives, masters and signing key remain private. Website/Play were not changed.
