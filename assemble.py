"""Run with Python 3.9+ from the project, no third-party modules needed."""
from base64 import b64encode
from pathlib import Path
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
source='\n'.join((G/(part+'.js')).read_text(encoding='utf-8') for part in ['sim','forge','units','paint','press','grindmaw','conquerors','arena','model','career','run','posters','market','menus','workshop','play'])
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
</style></head><body><img id="jacket" hidden alt="" src="data:image/webp;base64,'''+cover+'''"><canvas id="arena" aria-label="Bramble Ball. Drag to fire. Hold space to track the spike. Press E for your active power and Escape to pause." tabindex="0"></canvas>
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
