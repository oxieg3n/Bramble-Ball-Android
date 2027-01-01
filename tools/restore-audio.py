"""Restore only verified private game recordings from the owner's BB-017 project."""
import hashlib
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
bank = root / '.private-assets' / 'sounds'
bank.mkdir(parents=True, exist_ok=True)
manifest = json.loads((root / 'tools/recordings.json').read_text())
for name, expected in manifest.items():
    target = bank / name
    data = (Path(sys.argv[1]) / 'game/sounds' / name).read_bytes()
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError('Wrong BB-017 recording: ' + name)
    if target.exists():
        if target.read_bytes() != data:
            raise ValueError('Existing private file differs: ' + name)
    else:
        with target.open('xb') as stream:
            stream.write(data)
print('Verified', len(manifest), 'private recordings')
