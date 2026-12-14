#!/usr/bin/env python3
"""Read-only discovery of the unpublished Bramble Ball 0.8.2 candidate."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import zipfile

APK_SIZE = 40145471
APK_SHA = '06369ea3615ade10231e901bc7e854d09e1eabe0937c4fbebba105876a530a21'
HTML_SIZE = 49145069
HTML_SHA = 'b9c2f62d0b2b610545dac3e176f48f35c87f702d31178480eecce7f1fec0027a'
SKIP = {'.git', 'node_modules', '.gradle', '__pycache__'}


def digest(stream, size):
    h = hashlib.sha256()
    remaining = size
    while remaining:
        chunk = stream.read(min(remaining, 1024 * 1024))
        if not chunk:
            return None
        h.update(chunk)
        remaining -= len(chunk)
    return None if stream.read(1) else h.hexdigest()


def candidate_gradle(data):
    return bool(re.search(r'\bversionCode\s*(?:=\s*)?12\b', data)
                and re.search(r'''\bversionName\s*(?:=\s*)?['"]0\.8\.2['"]''', data))


def scan(roots):
    found = []
    errors = []
    seen = set()

    def record(kind, location, **extra):
        found.append(dict(kind=kind, location=str(location), **extra))

    def inspect(path):
        if path.is_symlink() or not path.is_file():
            return
        key = os.path.normcase(str(path.resolve()))
        if key in seen:
            return
        seen.add(key)
        name = path.name.lower()
        # Never open signing backups or private credential archives.
        if any(s in name for s in ('signing', 'keystore', 'credential', 'secret', 'password')):
            return
        try:
            size = path.stat().st_size
            if path.suffix.lower() == '.apk' and size == APK_SIZE:
                with path.open('rb') as f:
                    sha = digest(f, APK_SIZE)
                record('exact_apk' if sha == APK_SHA else 'apk_size_only', path, sha256=sha)
            elif name == 'build.gradle' and path.parent.name == 'app' and path.parent.parent.name == 'android' and size <= 128 * 1024:
                if candidate_gradle(path.read_text(encoding='utf-8')):
                    record('unverified_source', path.parent.parent.parent)
            elif name in ('bramble-ball.html', 'index.html') and size == HTML_SIZE:
                with path.open('rb') as f:
                    sha = digest(f, HTML_SIZE)
                if sha == HTML_SHA:
                    record('matching_game_html_not_updater_proof', path, sha256=sha)
            elif path.suffix.lower() == '.zip':
                with zipfile.ZipFile(path) as archive:
                    for member in archive.infolist():
                        parts = member.filename.replace('\\', '/').lower().split('/')
                        if any(any(s in part for s in ('signing', 'keystore', 'credential', 'secret', 'password')) for part in parts):
                            continue
                        location = f'{path}!/{member.filename}'
                        if parts[-1].endswith('.apk') and member.file_size == APK_SIZE:
                            with archive.open(member) as f:
                                sha = digest(f, APK_SIZE)
                            record('exact_apk' if sha == APK_SHA else 'apk_size_only', location, sha256=sha)
                        elif parts[-3:] == ['android', 'app', 'build.gradle'] and member.file_size <= 128 * 1024:
                            with archive.open(member) as f:
                                data = f.read(128 * 1024 + 1).decode('utf-8')
                            if candidate_gradle(data):
                                record('unverified_source_archive', location)
            elif path.suffix.lower() in ('.json', '.jsonl', '.tsv', '.csv', '.txt') and any(s in name for s in ('inventory', 'blob-map', 'blob_map', 'ledger')):
                record('unverified_inventory_name', path)
        except (OSError, ValueError, RuntimeError, zipfile.BadZipFile, NotImplementedError) as exc:
            errors.append(dict(location=str(path), error=type(exc).__name__))

    for root in roots:
        if root.is_symlink():
            errors.append(dict(location=str(root), error='symlink_skipped'))
        elif root.is_file():
            inspect(root)
        elif root.is_dir():
            def onerror(exc):
                errors.append(dict(location=str(exc.filename), error=type(exc).__name__))
            for folder, dirs, files in os.walk(root, followlinks=False, onerror=onerror):
                dirs[:] = sorted(d for d in dirs if d not in SKIP and not (Path(folder) / d).is_symlink())
                for name in sorted(files):
                    inspect(Path(folder) / name)
        else:
            errors.append(dict(location=str(root), error='missing_root'))
    return {'expected_apk_sha256': APK_SHA, 'matches': found, 'errors': errors,
            'exact_apk_found': any(x['kind'] == 'exact_apk' for x in found),
            'note': 'Source/inventory hits require manual verification. Matching HTML is shared with 0.8.1. No files changed or uploaded.'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('roots', nargs='+', type=Path, help='Owner-authorized folders or archive/APK files')
    args = parser.parse_args()
    result = scan(args.roots)
    print(json.dumps(result, indent=2, ensure_ascii=True))
    return 0 if result['exact_apk_found'] and not result['errors'] else 2


if __name__ == '__main__':
    sys.exit(main())
