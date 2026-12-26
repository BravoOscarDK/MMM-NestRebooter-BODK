import unittest
from unittest.mock import patch
from tempfile import TemporaryDirectory
from pathlib import Path
import manage


class Tests(unittest.TestCase):
    def test_once(self):
        with TemporaryDirectory() as folder, patch.object(manage, "DATA", Path(folder)), \
                patch.object(manage, "check", return_value=("fake", {"system_id": "test"})), \
                patch.object(manage.nest, "foyer_rest_post") as post:
            post.return_value = (200, {"operation": {"operationState": "CREATED"}})
            manage.reboot()
            manage.reboot()
            post.assert_called_once()
            self.assertIn("accepted", (Path(folder) / "status.json").read_text())

    def test_wrong_count(self):
        with TemporaryDirectory() as folder, patch.object(manage, "DATA", Path(folder)), \
                patch.object(manage, "connect", return_value=("fake", [{"system_id":"x", "num_aps":2}])):
            manage.save("account.json", {"network":"x"})
            with self.assertRaises(SystemExit):
                manage.check()
