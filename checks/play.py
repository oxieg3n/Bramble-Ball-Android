"""Check the signed upload file independently of the Gradle build."""
import hashlib
from pathlib import Path
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
bundle = root / 'delivery/Bramble-Ball-0.8.8-18.aab'
bt = Path(sys.argv[1])
signer = '4777FE3BD79280D143B253E370D45B755327594BB050378CCB45096E4E9A4B3E'


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def output(*args):
    return subprocess.check_output(args).decode('utf-8', errors='replace')


require(hashlib.sha256(bt.read_bytes()).hexdigest() ==
        'a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29',
        'Use official bundletool-all-1.18.3.jar')
output('java', '-jar', bt, 'validate', '--bundle=' + str(bundle))
manifest = ET.fromstring(output('java', '-jar', bt, 'dump', 'manifest', '--bundle=' + str(bundle)))
a = '{http://schemas.android.com/apk/res/android}'
require(manifest.get('package') == 'com.oxieg3n.brambleball' and
        manifest.get(a+'versionName') == '0.8.8' and manifest.get(a+'versionCode') == '18',
        'Package/version mismatch')
sdk = manifest.find('uses-sdk')
require(sdk.get(a+'minSdkVersion') == '26' and sdk.get(a+'targetSdkVersion') == '37', 'SDK mismatch')
app = manifest.find('application')
require(app.get(a+'debuggable', 'false') == 'false' and app.get(a+'allowBackup') == 'false'
        and app.get(a+'usesCleartextTraffic') == 'false', 'Unexpected release flags')
require(not any(e.tag.startswith('uses-permission') for e in manifest.iter()), 'Unexpected permission')
require([e.tag for e in app] == ['activity'] and
        app[0].get(a+'name') == 'com.oxieg3n.thornshift.MainActivity', 'Unexpected component')
result = output('jarsigner', '-J-Duser.language=en', '-verify', bundle)
require('jar verified.' in result and 'unsigned entries' not in result
        and 'internal inconsistencies' not in result, result)
cert = output('keytool', '-J-Duser.language=en', '-printcert', '-jarfile', bundle)
require(re.findall(r'SHA256: ([A-F0-9:]+)', cert.replace('\r', '')) == [':'.join(re.findall('..', signer))],
        'Unexpected upload certificate')
with ZipFile(bundle) as archive:
    names = archive.namelist()
    require(len(names) == len(set(names)) and not any(n.endswith('.so') for n in names),
            'Duplicate entries or native libraries')
    require([n for n in names if '/assets/' in n] == ['base/assets/index.html'], 'Unexpected assets')
    html = archive.read('base/assets/index.html')
    require(html == (root / 'Bramble-Ball.html').read_bytes() ==
            (root / 'android/app/src/main/assets/index.html').read_bytes(), 'Stale HTML')
    require(b"connect-src 'none'" in html and b'thornshift.profile.1' in html, 'Missing CSP/save key')
    dex = b''.join(archive.read(n) for n in names if n.endswith('.dex'))
    require(b'https://appassets.androidplatform.net/' in dex and b'thornshiftpause' in dex, 'Host mismatch')
    require(b"button('PRIVACY'" in html and b"alert('bramble-privacy')" in html
            and b'bramble-privacy' in dex, 'Missing offline privacy control')
    resources = archive.read('base/resources.pb')
    require(b'Bramble Ball Privacy Policy' in resources and b'oxiegen@oxieg3n.com' in resources,
            'Missing privacy policy or contact')
    # Ignore only the exact embedded license texts. Both OFL copyright
    # notices include the font authors' GitHub project URLs.
    code = html
    for license_path in (root / 'game/fonts').glob('*.txt'):
        notice = license_path.read_text(encoding='utf-8').replace('--', '- -').encode()
        require(code.count(notice) == 1, 'Missing typeface notice')
        code = code.replace(notice, b'')
    executable = (code + dex).lower()
    for pattern in [b'github.com', b'githubusercontent', b'.apk', b'install_packages', b'control test',
                    b'controltest', b'startupgate', b'packageinstaller', b'addjavascriptinterface']:
        require(pattern not in executable, 'Legacy path: ' + str(pattern))
    print('HTML SHA-256', hashlib.sha256(html).hexdigest())
print('PASS signed Play AAB', hashlib.sha256(bundle.read_bytes()).hexdigest())
