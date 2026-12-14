import io, pathlib, tempfile, unittest
from unittest.mock import Mock
import prepare_feed as p

class PublisherTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.apk=pathlib.Path(self.tmp.name)/'Bramble-Ball-0.8.3-Control-Test.apk';self.apk.write_bytes(b'apk')
        self.feed=p.metadata(13,'0.8.3',self.apk)
    def test_metadata(self):
        self.assertEqual(list(self.feed),['schema','packageName','versionCode','versionName','url','size','sha256'])
        self.assertEqual(self.feed['size'],3)
        for code,version in [(12,'0.8.3'),(13,'../x'),(13,'0.8.4'),(2**31,'0.8.3')]:
            with self.assertRaises(ValueError):p.metadata(code,version,self.apk)
    def test_package(self):
        badging=f"package: name='{p.ID}' versionCode='13' versionName='0.8.3'"
        sign=f'Signer #1 certificate SHA-256 digest: {p.CERT}\nVerified using v2 scheme (APK Signature Scheme v2): true\nVerified using v3 scheme (APK Signature Scheme v3): true\n'
        p.check_package(badging,sign,self.feed)
        for b,s in [(badging.replace('13','12'),sign),(badging,sign.replace(p.CERT,'ab')),(badging,sign.replace('true','false')),(badging,sign+f'Signer #2 certificate SHA-256 digest: {p.CERT}\n')]:
            with self.assertRaises(ValueError):p.check_package(b,s,self.feed)
    def test_stream(self):
        self.assertEqual(p.stream_hash(io.BytesIO(b'apk'),3),self.feed['sha256'])
        for data in (b'a',b'apkk'):
            with self.assertRaises(ValueError):p.stream_hash(io.BytesIO(data),3)
    def test_remote(self):
        class Response(io.BytesIO):
            status=200
            headers={'Content-Length':'3'}
        for body,valid in [(b'apk',True),(b'bad',False),(b'a',False),(b'apkk',False)]:
            opener=Mock();opener.open.return_value=Response(body)
            if valid:p.verify_remote(self.feed,opener)
            else:
                with self.assertRaises(ValueError):p.verify_remote(self.feed,opener)
    def test_redirect(self):
        from urllib.request import Request
        h=p.StrictRedirect();req=Request(self.feed['url'])
        self.assertIsNotNone(h.redirect_request(req,None,302,'',{},'https://release-assets.githubusercontent.com/x?a=b'))
        for url in ['http://objects.githubusercontent.com/x','https://objects.githubusercontent.com.evil/x','https://a@objects.githubusercontent.com/x','https://objects.githubusercontent.com:444/x']:
            with self.assertRaises(ValueError):h.redirect_request(req,None,302,'',{},url)

if __name__=='__main__':unittest.main()
