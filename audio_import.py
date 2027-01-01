"""Convert the complete Bramble Ball WAV library to offline Ogg Opus assets."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import wave

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / '.private-assets' / 'sounds'
FOLDERS = json.loads((ROOT / 'game/sounds/index.json').read_text(encoding='utf-8'))
CUES = [name for group in FOLDERS.values() for name in group]
if len(set(CUES)) != 212 or len(CUES) != len(set(CUES)):
    raise ValueError('Expected 212 unique sound assignments')


def encode(src, dest):
    name = src.stem.lower()
    with wave.open(str(src), 'rb') as wav:
        channels = wav.getnchannels()
        rate = wav.getframerate()
        frames = wav.getnframes()
        if channels not in (1, 2) or frames == 0:
            raise ValueError('Empty or unsupported recording ' + name)
        if (name == 'boss_warning' or name.endswith('_warn')) and frames*2 != 3*rate:
            raise ValueError('Warning needs exactly 1.5 seconds: ' + name)
    # Preserve each supplied mix and exact time span, including paired rage stems.
    bitrate = '112k' if channels == 2 else '56k' if name.startswith(('amb_', 'vo_', 'rival_')) else '80k'
    target = dest / (name + '.ogg')
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(src),
                    '-map', '0:a:0', '-map_metadata', '-1', '-ar', '48000',
                    '-c:a', 'libopus', '-b:a', bitrate, '-vbr', 'constrained',
                    '-fflags', '+bitexact', '-flags:a', '+bitexact', str(target)], check=True)
    return name, frames / rate, target.stat().st_size


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path, nargs='?', default=OUTPUT.parents[1] / 'audio')
    args = parser.parse_args()
    if not shutil.which('ffmpeg'):
        parser.error('Install FFmpeg with libopus to convert masters.')
    wavs = {}
    for f in args.directory.rglob('*'):
        key = f.stem.lower()
        if f.is_file() and f.suffix.lower() == '.wav' and key in CUES:
            if key in wavs:
                parser.error(f'Duplicate take for {key}. Select a single folder.')
            wavs[key] = f
    missing = sorted(set(CUES) - set(wavs))
    if missing:
        parser.error('Missing recordings: ' + ', '.join(missing))
    manifest = args.directory / 'manifest.json'
    if manifest.is_file():
        entries = json.loads(manifest.read_text(encoding='utf-8'))['files']
        expected = {Path(e['file']).stem: e['sha256'] for e in entries}
        for name, path in wavs.items():
            if hashlib.sha256(path.read_bytes()).hexdigest() != expected.get(name):
                parser.error('Source checksum differs from manifest for ' + name)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        with ThreadPoolExecutor(max_workers=4) as pool:
            results = list(pool.map(lambda k: encode(wavs[k], Path(temp)), CUES))
        lengths = {k: d for k, d, _ in results}
        for k in CUES:
            if k.startswith('rage_') and lengths[k] != lengths['music_' + k[5:]]:
                parser.error('Rage and base durations must match for ' + k)
        for name, seconds, size in results:
            print(f'{name:<24} {seconds:8.3f} s  {size:9d} bytes')
            shutil.copyfile(Path(temp) / (name + '.ogg'), OUTPUT / (name + '.ogg'))


if __name__ == '__main__':
    main()
