#!/usr/bin/env python3
"""Tests for the OpenProject runtime copy and the registry freshness check of build.py and op_registry.py.

    python3 -m unittest discover scripts/screens
"""
import json
import os
import pathlib
import sys
import tempfile
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import build  # noqa: E402
import op_registry  # noqa: E402

DATA = {'projects': [{'id': 1}], 'items': []}


def world(root):
    z = root / 'screens-src' / 'zuiddrecht'
    (z / 'registry').mkdir(parents=True)
    return z


class CopyRuntimeTest(unittest.TestCase):
    def test_op_scripts_land_next_to_the_boards(self):
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d)
            z = world(root)
            (z / 'op-twin.js').write_text('twin')
            (z / 'op-registry.js').write_text('reg')
            (z / 'other.js').write_text('not copied')
            build.copy_op_runtime(root / 'screens-src', root / 'out')
            boards = root / 'out' / 'boards'
            self.assertEqual(sorted(p.name for p in boards.iterdir()), ['op-registry.js', 'op-twin.js'])
            self.assertEqual((boards / 'op-twin.js').read_text(), 'twin')


class FreshnessTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.z = world(pathlib.Path(self.tmp.name))
        (self.z / 'registry' / 'op-registry.json').write_text(json.dumps(DATA))
        self.js = self.z / 'op-registry.js'
        self.js.write_text(op_registry.render('op-registry', 'OPREG', DATA), encoding='utf8')

    def tearDown(self):
        self.tmp.cleanup()

    def age(self, path, seconds):
        t = path.stat().st_mtime + seconds
        os.utime(path, (t, t))

    def test_a_current_js_passes(self):
        self.age(self.js, 10)
        build.check_op_registry_fresh(self.z)

    def test_a_newer_json_with_other_content_stops_the_build_and_names_the_script(self):
        (self.z / 'registry' / 'op-registry.json').write_text(json.dumps({'projects': [], 'items': []}))
        self.age(self.js, -10)
        with self.assertRaises(SystemExit) as stop:
            build.check_op_registry_fresh(self.z)
        self.assertIn('op_registry.py', str(stop.exception))
        self.assertIn('op-registry.js', str(stop.exception))

    def test_a_newer_json_with_the_same_content_passes(self):
        # a fresh git checkout gives both files nearly the same time
        self.age(self.js, -10)
        build.check_op_registry_fresh(self.z)

    def test_a_missing_js_stops_the_build(self):
        self.js.unlink()
        with self.assertRaises(SystemExit):
            build.check_op_registry_fresh(self.z)

    def test_the_committed_registry_is_fresh(self):
        self.assertEqual(op_registry.stale(), [])


class WorkPackageNumberTest(unittest.TestCase):
    """Every work package carries OpenProject's numeric id, so boards can show `#num` and link by it."""

    def test_every_item_has_a_unique_five_digit_num(self):
        data = json.loads((op_registry.Z / 'registry' / 'op-registry.json').read_text(encoding='utf8'))
        nums = [item.get('num') for item in data['items'].values()]
        missing = [key for key, item in data['items'].items() if not isinstance(item.get('num'), int)]
        self.assertEqual(missing, [])
        self.assertTrue(all(10000 <= n <= 99999 for n in nums))
        self.assertEqual(len(set(nums)), len(nums))


if __name__ == '__main__':
    unittest.main()
