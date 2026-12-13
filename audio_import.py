"""Re-encode the 22 P1 masters using FFmpeg. Normal builds use tracked Ogg files."""
import argparse
from pathlib import Path
import shutil
import subprocess
import tempfile
import wave

CUES = """music_title music_scrapjaw music_grindmaw win loss
shot_pulse active_burst spike_hit spike_rail shield_block goal_enemy goal_home
rig_ko orc_hit orc_down crystal_drop crystal_pickup crystal_bank crew_level
boss_warning ui_tap ui_confirm""".split()
OUTPUT = Path(__file__).resolve().parent / 'game' / 'sounds'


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
                parser.error(f'Found duplicate takes for {key}. Select a single folder.')
            wavs[key] = f
    missing = sorted(set(CUES) - set(wavs))
    if missing:
        parser.error('Missing P1 recordings in the selected folder: ' + ', '.join(missing))
    with tempfile.TemporaryDirectory() as temp:
        for name in CUES:
            stereo = name.startswith('music_') or name in ('win', 'loss')
            with wave.open(str(wavs[name]), 'rb') as wav:
                seconds = wav.getnframes() / wav.getframerate()
                if seconds <= 0 or (name == 'boss_warning' and abs(seconds - 1.5) > .005):
                    parser.error(f'Invalid length for {name} ({seconds:.3f}s)')
            # No gain changes, cuts, tempo changes or added silence. Opus preserves
            # the input length with the pre-skip and end granule in its Ogg stream.
            target = Path(temp) / (name + '.ogg')
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(wavs[name]),
                            '-map', '0:a:0', '-map_metadata', '-1', '-ac', '2' if stereo else '1',
                            '-ar', '48000', '-c:a', 'libopus', '-b:a', '128k' if stereo else '80k',
                            '-vbr', 'constrained', '-fflags', '+bitexact', '-flags:a', '+bitexact',
                            str(target)], check=True)
            print(f'{name:<20} {seconds:7.3f} s  {target.stat().st_size:9d} bytes')
        OUTPUT.mkdir(exist_ok=True)
        for name in CUES:
            shutil.copyfile(Path(temp) / (name + '.ogg'), OUTPUT / (name + '.ogg'))


if __name__ == '__main__':
    main()
