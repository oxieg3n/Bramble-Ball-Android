# Bramble Ball 0.8.6 / code 16 — BB-017 battle music

Source-only candidate, not a released APK. Based on the verified private `Bramble-Ball-0.8.5-BB-016-Source.zip` (38,331,122 bytes, SHA-256 `d86d065620582d6d36844b1cc8855e7d36ee9cd1ec9d12e552423a804e5aaad4`).

```sh
python reconstruction/0.8.6/apply.py /path/to/Bramble-Ball-0.8.5-BB-016-Source.zip /new/project/path
cd /new/project/path
python assemble.py
node checks/music-boost.js
```

At 100% the base battle gain rises from 0.38 to 0.95 and the additional boss rage stem from 0.235 to 0.5875, exactly 2.5x (+7.96 dB before the existing compressor). At 40% music slider the unducked battle mix equals the previous 100% setting. Menu gain 0.31, ducked base 0.105 and rage 0.065, ambience, effects and master gain/compressor are unchanged. The slider, profile key and native updater remain unchanged. All 212 recordings are retained byte-for-byte.

Expected generated HTML: 49,145,198 bytes, SHA-256 `b5653103fb2902ba724c94a61e6ea91976a15d934869c4f883fa83e70957b6f1` in both paths. All 13 standalone Node checks pass, including the new focused test with mocked audio nodes. FFmpeg decoded the actual recordings: conservative music-only peak bound after master gain, before compression, is 0.799033 (-1.95 dBFS). This is not a full combat-mix clipping test. Browser tests blocked by environment navigation policy; native builds and on-device listening remain pending.

Next: recover the pinned JDK/Gradle/Android SDK and existing Control Test signing identity in a capable secure workspace. Run direct and default offline release/lint builds; run browser audio/volume/layers tests and combat-mix listening/peak checks. Sign/verify only with the existing key and confirm exact packaged HTML and unchanged native security. Publish a new code 16 asset only after all release checks; verify public bytes and activate feed last. The live code 15 asset and feed remain untouched. Read the current GitHub handoff, which supersedes archived documentation.
