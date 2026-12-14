#!/usr/bin/env python3
"""Reconstruct the BB-017 candidate from the exact private 0.8.5 source."""
import argparse
import hashlib
from pathlib import Path, PurePosixPath
import shutil
import zipfile

EXPECTED = 'd86d065620582d6d36844b1cc8855e7d36ee9cd1ec9d12e552423a804e5aaad4'
PREFIX = 'Bramble-Ball-0.8.5/project/'
HERE = Path(__file__).resolve().parent
PATCHES = {
    'game/audio.js': [
        ('const musicLevels={menu:.31,battle:.38,duck:.105};',
         '// BB-017: 2.5x battle ceiling; retain menu and warning/result duck levels.\nconst musicLevels={menu:.31,battle:.95,duck:.105,rage:.5875,rageDuck:.065};')],
    'game/score.js': [('const gain=duck?.065:.235;', 'const gain=duck?musicLevels.rageDuck:musicLevels.rage;')],
    'checks/volume.cjs': [('mix.gain===.38', 'mix.gain===.95', 2), ('mix.gain),.38', 'mix.gain),.95', 2)],
    'android/app/build.gradle': [('versionCode 15', 'versionCode 16'), ("versionName '0.8.5'", "versionName '0.8.6'")],
}

def apply(archive, destination):
    if hashlib.sha256(archive.read_bytes()).hexdigest() != EXPECTED:
        raise ValueError('Expected verified Bramble-Ball-0.8.5-BB-016-Source.zip')
    if destination.exists():
        raise FileExistsError(destination)
    destination.mkdir(parents=True)
    with zipfile.ZipFile(archive) as source:
        if source.testzip() is not None:
            raise ValueError('Source ZIP integrity check failed')
        for member in source.infolist():
            if member.is_dir() or not member.filename.startswith(PREFIX):
                continue
            relative = PurePosixPath(member.filename[len(PREFIX):])
            if relative.is_absolute() or '..' in relative.parts:
                raise ValueError('Invalid source path')
            target = destination.joinpath(*relative.parts)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(source.read(member))
    for rel, replacements in PATCHES.items():
        target = destination / rel
        content = target.read_text(encoding='utf-8')
        for old, new, *count in replacements:
            if content.count(old) != (count[0] if count else 1):
                raise ValueError('Unexpected baseline text: ' + rel)
            content = content.replace(old, new)
        target.write_text(content, encoding='utf-8')
    shutil.copyfile(HERE / 'music-boost.js', destination / 'checks/music-boost.js')
    (destination / 'RECONSTRUCTION.md').write_text(
        '0.8.6 / code 16, BB-017 candidate. Based on exact verified BB-016 source. '
        'Battle base and rage maximum gains are 2.5x; menu, ducked warning/result music, '
        'effects, save format and native updater are unchanged. Read current GitHub '
        'START-HERE.md and .project/HANDOFF.md before building. No signed APK or publication '
        'is implied. Use -PcontrolTest=true and the existing private Control Test signer.\n', encoding='utf-8')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('destination', type=Path)
    args = parser.parse_args()
    apply(args.archive, args.destination)
