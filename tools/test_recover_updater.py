import hashlib
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import zipfile
import recover_updater as recovery


class RecoveryTest(unittest.TestCase):
    def test_digest_rejects_short_and_long_streams(self):
        from io import BytesIO
        self.assertIsNone(recovery.digest(BytesIO(b'ab'), 3))
        self.assertIsNone(recovery.digest(BytesIO(b'abcd'), 3))
        self.assertEqual(recovery.digest(BytesIO(b'abc'), 3), hashlib.sha256(b'abc').hexdigest())

    def test_exact_and_same_size_impostor(self):
        data = b'candidate'
        with tempfile.TemporaryDirectory() as folder, patch.object(recovery, 'APK_SIZE', len(data)), patch.object(recovery, 'APK_SHA', hashlib.sha256(data).hexdigest()):
            root = Path(folder)
            (root / 'correct.apk').write_bytes(data)
            (root / 'wrong.apk').write_bytes(b'x' * len(data))
            with zipfile.ZipFile(root / 'export.zip', 'w') as z:
                z.writestr('nested/renamed.apk', data)
                z.writestr('source/android/app/build.gradle', "versionCode 12\nversionName '0.8.2'")
            with zipfile.ZipFile(root / 'Signing-Backup.zip', 'w') as z:
                z.writestr('private.apk', data)
            report = recovery.scan([root, root / 'correct.apk'])
            kinds = [x['kind'] for x in report['matches']]
            self.assertEqual(kinds.count('exact_apk'), 2)
            self.assertEqual(kinds.count('apk_size_only'), 1)
            self.assertEqual(kinds.count('unverified_source_archive'), 1)
            self.assertTrue(report['exact_apk_found'])
            self.assertFalse(report['errors'])

    def test_source_is_not_proof_and_invalid_zip_is_reported(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            app = root / 'android' / 'app'
            app.mkdir(parents=True)
            (app / 'build.gradle').write_text('versionCode 12\nversionName "0.8.2"', encoding='utf-8')
            (root / 'inventory.json').write_text('{}', encoding='utf-8')
            (root / 'broken.zip').write_bytes(b'bad')
            result = recovery.scan([root, root / 'missing'])
            self.assertFalse(result['exact_apk_found'])
            self.assertEqual({x['kind'] for x in result['matches']}, {'unverified_source', 'unverified_inventory_name'})
            self.assertEqual(len(result['errors']), 2)

    def test_old_version_rejected(self):
        self.assertFalse(recovery.candidate_gradle("versionCode 11\nversionName '0.8.1'"))
        self.assertFalse(recovery.candidate_gradle("versionCode 120\nversionName '0.8.2'"))


if __name__ == '__main__':
    unittest.main()
