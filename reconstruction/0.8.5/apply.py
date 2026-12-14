#!/usr/bin/env python3
"""Create 0.8.5 from the exact private, verified BB-014 source backup.

The destination must be new. Signing material is never read or generated.
"""
import argparse
import hashlib
from pathlib import Path, PurePosixPath
import shutil
import zipfile

EXPECTED = "218f926a73bcc57301717536ceba3485892f4db031edfe0112ee6876cca091bb"
PREFIX = "Bramble-Ball-0.8.4/project/"
HERE = Path(__file__).resolve().parent


def apply(archive, destination):
    if hashlib.sha256(archive.read_bytes()).hexdigest() != EXPECTED:
        raise ValueError("Expected the verified Bramble-Ball-0.8.4-BB-014-Source.zip")
    if destination.exists():
        raise FileExistsError(destination)
    destination.mkdir(parents=True)
    with zipfile.ZipFile(archive) as source:
        if source.testzip() is not None:
            raise ValueError("Source ZIP integrity check failed")
        for member in source.infolist():
            if member.is_dir() or not member.filename.startswith(PREFIX):
                continue
            relative = PurePosixPath(member.filename[len(PREFIX):])
            if relative.is_absolute() or ".." in relative.parts:
                raise ValueError("Invalid source path")
            target = destination.joinpath(*relative.parts)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(source.read(member))

    gradle = destination / "android/app/build.gradle"
    text = gradle.read_text(encoding="utf-8")
    for old, new in [("versionCode 14", "versionCode 15"),
                     ("versionName '0.8.4'", "versionName '0.8.5'")]:
        if text.count(old) != 1:
            raise ValueError("Unexpected source version")
        text = text.replace(old, new, 1)
    gradle.write_text(text, encoding="utf-8")
    gate = destination / "android/app/src/direct/java/com/oxieg3n/thornshift/StartupGate.java"
    shutil.copyfile(HERE / "StartupGate.java", gate)
    atlas = destination / "game/art/cache/crew0.webp"
    if hashlib.sha256(atlas.read_bytes()).hexdigest() != "1d30501861d845bd8c86bdb41b19bb9f2b424418f5dc0fef600aa6ebd6671359":
        raise ValueError("Unexpected original crew artwork")
    shutil.copyfile(atlas, destination / "android/app/src/direct/assets/update-runner.webp")
    (destination / "RECONSTRUCTION.md").write_text(
        "0.8.5 / code 15, BB-016 crystal-runner update. Based on exact verified "
        "BB-014 source; game and save format unchanged. Native direct-channel runner "
        "uses the original mint Runner sprite, measured byte progress, and a static "
        "ready pose in the existing first-launch version notice. Read current GitHub "
        "START-HERE.md and .project/HANDOFF.md for build, release and device evidence. "
        "Use -PcontrolTest=true and the existing private Control Test signer.\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    apply(args.archive, args.destination)
