"""Run with Python 3.9+ from the project, no third-party modules needed."""
from base64 import b64encode
from json import dumps, loads
from pathlib import Path
from audio_import import CUES
from hashlib import sha256
P=Path(__file__).resolve().parent
G=P/'game'
F=G/'fonts'
font_css=''
for f in sorted(F.glob('*.woff')):
    family='Cond' if 'Barlow' in f.name else 'Grotesk'
    weight=700 if 'Bold' in f.name else 400
    style='italic' if 'Italic' in f.name else 'normal'
    font_css+=f"@font-face{{font-family:{family};font-weight:{weight};font-style:{style};src:url(data:font/woff;base64,{b64encode(f.read_bytes()).decode()}) format('woff')}}\n"
license_text='\n'.join(f.read_text(encoding='utf-8') for f in sorted(F.glob('*.txt')))
audio={}
bank=P/'.private-assets'/'sounds'
hashes=loads((P/'tools/recordings.json').read_text())
if set(hashes)!={name+'.ogg' for name in CUES}:
    raise ValueError('Expected the full BB-017 audio bank')
for name in CUES:
    path=bank/(name+'.ogg')
    if not path.exists() or sha256(data:=path.read_bytes()).hexdigest()!=hashes[path.name]:
        raise ValueError('Run tools/restore-audio.py with the verified project: '+path.name)
    if not data.startswith(b'OggS') or b'OpusHead' not in data[:80]:
        raise ValueError('Missing or invalid offline recording '+name)
    audio[name]=b64encode(data).decode('ascii')
# Pre-rendered battle layers are produced from the same vector sources by
# tools/bake-art.cjs. Only ordinary Python is needed for a game build.
cache=G/'art'/'cache'
images=[]
for key in ['crew0','crew1','crew2']+['sky'+str(i) for i in range(1,10)]:
    data=(cache/(key+'.webp')).read_bytes()
    if data[:4]!=b'RIFF' or data[8:12]!=b'WEBP':
        raise ValueError('Invalid battle art '+key)
    images.append(f'<img id="p-{key}" hidden alt="" decoding="async" src="data:image/webp;base64,{b64encode(data).decode()}">')
index=loads((cache/'crew.json').read_text(encoding='utf-8'))
source='const crewIndex='+dumps(index,separators=(',',':'))+';\n'
source+='const recordings='+dumps(audio,separators=(',',':'))+';\n'
source+='\n'.join((G/(part+'.js')).read_text(encoding='utf-8') for part in ['sim','arsenal','forge','units','paint','press','grindmaw','conquerors','arena','model','career','run','posters','market','menus','workshop','audio','battle-sound','score','rail','controller','transfer','play'])
cover=b64encode((G/'art'/'scrapjaw.webp').read_bytes()).decode()
html='''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#090d1d">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'">
<title>Bramble Ball • Scrapjaw Pit</title>
<style>'''+font_css+'''
*{margin:0;box-sizing:border-box;-webkit-user-select:none;user-select:none;touch-action:none;-webkit-tap-highlight-color:transparent}
body,html{overflow:hidden;height:100%;background:#060919;color:#eef}
canvas{position:absolute;left:50%;top:50%;outline:none}
</style></head><body><img id="jacket" hidden alt="" src="data:image/webp;base64,'''+cover+'''">'''+''.join(images)+'''<canvas id="arena" aria-label="Bramble Ball. Move with A and D or the left stick. Fire at the ball with FIRE, RT, A or Space. Press R to reload, E for your active power and Escape to pause." tabindex="0"></canvas>
<script>
'use strict';
'''+source+'''
</script>
<!-- Embedded typefaces Barlow Condensed and Space Grotesk
'''+license_text.replace('--','- -')+'''
-->
</body></html>'''
for rel in ['Bramble-Ball.html','android/app/src/main/assets/index.html']:
    target=P/rel
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_bytes(html.encode())
    print(target, target.stat().st_size)
