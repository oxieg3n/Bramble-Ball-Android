# Releases and update channels

As of 2026-12-14 audit, GitHub /releases returned [], /actions/runs total_count 0, updates/control-test/latest.json 404. Public source baseline 0.7.2 is not a published GitHub APK release. Official intended distribution https://github.com/oxieg3n/Bramble-Ball-Android/releases and website https://games.oxieg3n.com/BrambleBall (live download unverified).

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
| 0.8.3 | 13 | reconstructed source candidate, same intended Control Test ID; not built, signed or released |

0.8.1 APK SHA-256 a2fb112ea71787e316bad986aef468c9948024ade0cb3844d9a8c8d9ed2a647e (fresh); certificate SHA-256 7ff82a57154053eb5bfc5e44e37b565849739aabf47792efd664ba1a355e4935 (prior verification). 0.8.2 expected Bramble-Ball-0.8.2-Control-Test.apk, 40,145,471 bytes; SHA-256 06369ea3615ade10231e901bc7e854d09e1eabe0937c4fbebba105876a530a21; same 0.8.1 certificate according to prior handoff; min SDK 26, target 36. HTML 49,145,069 bytes SHA-256 b9c2f62d0b2b610545dac3e176f48f35c87f702d31178480eecce7f1fec0027a. Other prior APK hashes in VERIFICATION.md. These are provenance records, not download links. Version 12 reserved for exact candidate; any different shipped binary uses higher code.

## Release gate and direct update protocol
1. Recover exact source/candidate, compare remote changes, commit source and tag/release only when approved. Assemble, run appropriate full tests, verify package, version, manifest, certificate v2/v3, ZIP alignment and asset identity. Secure same signing identity; never upload keys.
2. Publish immutable APK asset using authorized GitHub release UI/CLI/API or explicitly reviewed equivalent supported by updater. Connector cannot upload Release assets directly. Download from public URL independently and compare bytes/hash/version/ID/signer. Confirm content and endpoint policy. No invented release URLs.
3. Generate strict feed with recovered publisher helper and schema (exact field names require source recovery); include expected package/version code/name, HTTPS allowed URL, byte length and SHA-256, plus signing policy as implemented. Validate with native/helper tests. Activate updates/control-test/latest.json only after asset is reachable and verified; intended raw URL https://raw.githubusercontent.com/oxieg3n/Bramble-Ball-Android/main/updates/control-test/latest.json (not currently live). Record immutable commit, tag, asset URL and feed revision. Avoid overwriting immutable binaries.
4. Startup native checks, skips if not newer or offline, downloads bounded bytes with real ork progress, validates all metadata and archive identity, invokes PackageInstaller. Respect system permission and confirmation, report failure, preserve current installation, reopen if allowed or notify with tap. Never promise silent install/restart on every Android configuration.
5. Bootstrap requires one-time manual installation of updater-enabled compatible APK over Control Test 0.8.1. Future higher-code update must prove in-app download/install and save retention on device. Original preview cannot be upgraded by Control Test; retain original data. Rollback by disabling feed/fixing a higher-code release, never force downgrade or wipe data.

## Google Play planning
Separate Play-managed distribution and updater behavior. Google Play restricts REQUEST_INSTALL_PACKAGES; a game should not self-update from external APKs in its Play version. See https://support.google.com/googleplay/android-developer/answer/12085295 and https://developer.android.com/guide/playcore/in-app-updates. Prepare verified developer account, permanent ID, AAB and Play App Signing, target API check, data safety/privacy, rating, graphics, testing and review. New personal accounts after 2023-11-13 require 12 opted-in closed testers continuously for 14 days before applying for production: https://support.google.com/googleplay/android-developer/answer/14151465. Organization accounts require valid business verification/D-U-N-S when applicable: https://support.google.com/googleplay/android-developer/answer/13628312. Paid registration does not itself bypass testing. Owner has discussed organization route; enrollment not verified.

## Active 0.8.3 feed contract
Reconstruction branch `reconstruct-updater-0.8.3`; read overlay README. Fixed feed remains `updates/control-test/latest.json` on main. Schema 1 JSON canonical order: schema, packageName, versionCode, versionName, url, size, sha256. Exact asset URL `https://github.com/oxieg3n/Bramble-Ball-Android/releases/download/v<versionName>/Bramble-Ball-<versionName>-Control-Test.apk`, max 128 MiB; strict HTTPS redirects, pinned cert. `prepare_feed.py` verifies actual package/version, v2/v3 signatures, cert, alignment and public bytes before writing candidate JSON; does not activate feed. No signed 0.8.3 APK or APK hash. Version 13 is reserved for this candidate once signed; future update must use higher code. Code 12 never reused.
