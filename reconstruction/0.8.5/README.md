# Bramble Ball 0.8.5 — original Runner artwork

BB-016 replaces the generic native progress character with the game's original mint Runner. This overlay is based on the verified full 0.8.4 source backup, not the older public main gameplay. Published 0.8.4/code 14 and the 0.8.3/0.8.4 overlays remain unchanged.

## Reconstruct the source

Required owner-private archive: `Bramble-Ball-0.8.4-BB-014-Source.zip`, 37,799,376 bytes, SHA-256 `218f926a73bcc57301717536ceba3485892f4db031edfe0112ee6876cca091bb`.

```sh
python reconstruction/0.8.5/apply.py /path/to/Bramble-Ball-0.8.4-BB-014-Source.zip /new/project/path
cd /new/project/path
python assemble.py
```

The destination must not already exist. The script verifies the archive and original artwork, safely extracts the fixed project prefix, changes the version to **0.8.5 / code 15**, installs the native gate, and copies the exact original crew atlas into the direct source set. It neither reads nor creates signing material. A failed extraction may leave a partial destination; use a new directory on retry.

## Artwork and rendering

| Source | Value |
|---|---|
| Original atlas | `game/art/cache/crew0.webp` |
| Atlas bytes / SHA-256 | 485,980 / `1d30501861d845bd8c86bdb41b19bb9f2b424418f5dc0fef600aa6ebd6671359` |
| Actual `crew.json` key | `Runner/#41ffd3/0/0` |
| Atlas rectangle | x 864, y 432, width 144, height 144 |
| Direct asset | `android/app/src/direct/assets/update-runner.webp` |

The character retains its original mint cap and armor, orange goggles, green face, tusks and lavender/blue crystal. The native view decodes/crops once and releases the full atlas. Small boot lifts, bob and lean animate only the pose; the horizontal anchor follows the clamped measured download percentage. Endpoint margins include the animated silhouette. Percentage text uses font metrics to stay inside the 76dp row. Drawing reuses its bitmap and drawing objects.

Checking shows the idle character. At completion or while paused/stopped, the pose is static. The existing first-launch version notice now keeps the character visible in a neutral **Ready** state, with no download bar or percentage. Play/Back and the existing acknowledgement preference keep their behavior.

The installed 0.8.4 app renders the download of 0.8.5 with its old runner. The new artwork appears after installing/reopening 0.8.5, then during downloads started by 0.8.5. Browser Canvas previews are layout/pose representations, not Android-device screenshots.

## Build and verification

Use the established JDK 21.0.2, Gradle 8.13, AGP 8.13.2, Android Platform 36 and Build Tools 35.0.0. From `android/`:

```sh
/path/to/gradle --no-daemon --console=plain --max-workers=2 -PcontrolTest=true :app:assembleRelease :app:lintRelease
```

Build the default offline configuration in a separate fresh tree without `-PcontrolTest=true`. These are property-selected source sets, not Gradle product flavors. Run builds sequentially when sharing the Gradle cache. The offline APK must omit all direct updater assets, permissions and implementation.

The 255 game files, 212 Ogg recordings, game page, background, UpdatePolicy, UpdateReceiver, MainActivity, manifests and save behavior are unchanged. Both generated game pages retain SHA-256 `b9c2f62d0b2b610545dac3e176f48f35c87f702d31178480eecce7f1fec0027a` (49,145,069 bytes). Read current `.project/evidence/BB-016.md` for tests actually run, exact APK and current publication status.

## Signing and delivery

Align and sign the direct release only with the existing private Control Test identity. Package `com.oxieg3n.brambleball.controltest`; pinned certificate SHA-256 `7ff82a57154053eb5bfc5e44e37b565849739aabf47792efd664ba1a355e4935`. Never generate a replacement key or include signing material in source backups.

Verify actual signature, package, code/name, permissions, alignment and asset equality. Publish a new immutable `v0.8.5` asset named `Bramble-Ball-0.8.5-Control-Test.apk`, independently verify public bytes using `reconstruction/0.8.3/prepare_feed.py`, and activate the fixed main feed last. Preserve all prior release assets; do not reuse reserved code 12 or published code 14. Current repository handoff is authoritative over this source snapshot. No Android device result is inferred from compilation, previews or artifact checks.
