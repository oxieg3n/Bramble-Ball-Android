#!/usr/bin/env python3
"""Create 0.8.4 from the exact private, verified BB-013 source backup.

The destination must be new. Signing material is never read or generated.
"""
import argparse
import hashlib
from pathlib import Path, PurePosixPath
import shutil
import zipfile

EXPECTED = "5ff1b6a9a272bf4095281214346e553d11f4d24045984f298715341620ac7e3b"
PREFIX = "Bramble-Ball-0.8.3/project/"
HERE = Path(__file__).resolve().parent


def apply(archive, destination):
    if hashlib.sha256(archive.read_bytes()).hexdigest() != EXPECTED:
        raise ValueError("Expected the verified Bramble-Ball-0.8.3-BB-013-Source.zip")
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
    for old, new in [("versionCode 13", "versionCode 14"),
                     ("versionName '0.8.3'", "versionName '0.8.4'")]:
        if text.count(old) != 1:
            raise ValueError("Unexpected source version")
        text = text.replace(old, new, 1)
    gradle.write_text(text, encoding="utf-8")
    gate = destination / "android/app/src/direct/java/com/oxieg3n/thornshift/StartupGate.java"
    shutil.copyfile(HERE / "StartupGate.java", gate)
    (destination / "RECONSTRUCTION.md").write_text(
        "0.8.4 / code 14, BB-014 controlled update candidate. Based on exact verified "
        "BB-013 source; game and save format unchanged. Native direct-channel version "
        "label and first-launch running-version confirmation. Read current GitHub "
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
