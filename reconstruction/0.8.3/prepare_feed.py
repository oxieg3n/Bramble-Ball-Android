#!/usr/bin/env python3
"""Generate a *candidate* update feed only after local APK and published bytes verify.
No uploads or Git changes. Do not run with untrusted Android SDK executables.
"""
import argparse, hashlib, json, pathlib, re, subprocess, time
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.parse import urlsplit

ID='com.oxieg3n.brambleball.controltest'
CERT='7ff82a57154053eb5bfc5e44e37b565849739aabf47792efd664ba1a355e4935'
ROOT='https://github.com/oxieg3n/Bramble-Ball-Android/releases/download/'
MAX=128*1024*1024

class StrictRedirect(HTTPRedirectHandler):
    max_redirections=4
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        u=urlsplit(newurl)
        if (u.scheme!='https' or u.hostname not in ('release-assets.githubusercontent.com','objects.githubusercontent.com') or u.port not in (None,443) or u.username is not None or u.password is not None or u.fragment or len(newurl)>8192):
            raise ValueError('Blocked release redirect')
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def metadata(code,version,apk):
    if type(code) is not int or not 13<=code<=2147483647 or not re.fullmatch(r'[0-9]{1,4}\.[0-9]{1,4}\.[0-9]{1,4}',version): raise ValueError('Invalid release version')
    name=f'Bramble-Ball-{version}-Control-Test.apk'
    if apk.name!=name: raise ValueError('Unexpected APK filename')
    size=apk.stat().st_size
    if not 1<=size<=MAX: raise ValueError('APK size out of policy')
    with apk.open('rb') as f: digest=stream_hash(f,size)
    return dict(schema=1,packageName=ID,versionCode=code,versionName=version,url=ROOT+f'v{version}/{name}',size=size,sha256=digest)

def stream_hash(stream,size,deadline=None):
    h=hashlib.sha256();count=0
    while True:
        if deadline is not None and time.monotonic()>deadline: raise ValueError('Download timeout')
        b=stream.read(65536)
        if not b: break
        count+=len(b)
        if count>size: raise ValueError('Oversize APK')
        h.update(b)
    if count!=size: raise ValueError('Incomplete APK')
    return h.hexdigest()

def run(tool,*args):
    result=subprocess.run([str(tool),*map(str,args)],check=True,capture_output=True,text=True,timeout=90)
    return result.stdout+'\n'+result.stderr

def check_package(badging, signing, feed):
    match=re.search(r"^package: name='([^']+)' versionCode='([^']+)' versionName='([^']+)'",badging,re.M)
    if not match or match.groups()!=(ID,str(feed['versionCode']),feed['versionName']): raise ValueError('APK package/version mismatch')
    certs=re.findall(r'^Signer #\d+ certificate SHA-256 digest: ([0-9a-fA-F]+)\s*$',signing,re.M)
    if [v.lower() for v in certs]!=[CERT]: raise ValueError('Unexpected APK certificate')
    for scheme in ('v2','v3'):
        if not re.search(r'^Verified using '+scheme+r' scheme.*: true\s*$',signing,re.M): raise ValueError('Missing verified '+scheme+' signature')

def verify_remote(feed, opener=None):
    opener=opener or build_opener(StrictRedirect())
    # The caller always constructs the fixed URL from metadata(), not user input.
    req=Request(feed['url'],headers={'Accept-Encoding':'identity','User-Agent':'BrambleBall-Release-Verification/1'})
    with opener.open(req,timeout=10) as response:
        if response.status!=200 or response.headers.get('Content-Encoding','identity').lower()!='identity': raise ValueError('Unexpected remote response')
        length=response.headers.get('Content-Length')
        if length is not None and length!=str(feed['size']): raise ValueError('Remote length mismatch')
        if stream_hash(response,feed['size'],time.monotonic()+180)!=feed['sha256']: raise ValueError('Published bytes differ')

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('apk',type=pathlib.Path);p.add_argument('version');p.add_argument('code',type=int);p.add_argument('build_tools',type=pathlib.Path);p.add_argument('output',type=pathlib.Path)
    args=p.parse_args();feed=metadata(args.code,args.version,args.apk)
    import os
    def tool(name):
        return args.build_tools/(name+('.bat' if name=='apksigner' else '.exe') if os.name=='nt' else name)
    check_package(run(tool('aapt'),'dump','badging',args.apk),run(tool('apksigner'),'verify','--verbose','--print-certs',args.apk),feed)
    run(tool('zipalign'),'-c','-v','4',args.apk)
    verify_remote(feed)
    # Refuse to overwrite an existing manifest; operator reviews and commits separately.
    with args.output.open('x',encoding='utf-8') as f: json.dump(feed,f,indent=2);f.write('\n')
    print('Candidate feed written; no publication performed.')

if __name__=='__main__': main()
