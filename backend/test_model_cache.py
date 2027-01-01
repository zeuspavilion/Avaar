"""CPU-only checks for verified model reuse and failed downloads."""
import hashlib
import io
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import model_cache as cache


class CacheTests(unittest.TestCase):
    @patch("model_cache.time.sleep")
    def test_repair_and_reuse(self, sleep):
        data = b"model"
        key = hashlib.sha256(data).hexdigest()
        item = ("https://example.org/weights", key, len(data))
        with TemporaryDirectory() as directory:
            root = Path(directory)
            path = root / key
            def download(*args, **kwargs):
                return io.BytesIO(data)
            self.assertTrue(cache.ensure(item, root, download))
            self.assertFalse(cache.ensure(item, root, self.fail))
            path.write_bytes(b"wrong")
            self.assertTrue(cache.ensure(item, root, download))
            self.assertEqual(path.read_bytes(), data)
            path.unlink()
            with self.assertRaises(ValueError):
                cache.ensure(item, root, lambda *a, **kw: io.BytesIO(b"wrong"))
            self.assertEqual(list(root.iterdir()), [])
            self.assertEqual(sleep.call_count, 2)

    def test_manifest(self):
        for dest, (url, key, size) in cache.entries().items():
            self.assertTrue(dest.startswith(("/srv/models/", "/srv/backend/MuseTalk/", "/srv/torch/")))
            self.assertNotIn("..", Path(dest).parts)
            self.assertRegex(url, r"^https://(huggingface.co|www.adrianbulat.com)/")
            self.assertRegex(key, r"^[a-f0-9]{64}$")
            self.assertGreater(size, 0)


if __name__ == "__main__":
    unittest.main()
