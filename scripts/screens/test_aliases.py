#!/usr/bin/env python3
"""Tests for aliases.py: old board names, school keys and gallery ids resolve to the current ones.

    python3 -m unittest scripts/screens/test_aliases.py
"""
import json
import pathlib
import sys
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from aliases import FILE, load, resolve  # noqa: E402

A = {'boards': {'DqZaak': 'DqCase', 'Kop': 'Header'}, 'ids': {'dossiq/DqZaak': 'dossiq/DqCase'}}


class ResolveTest(unittest.TestCase):
    def test_old_name(self):
        self.assertEqual(resolve('DqZaak', aliases=A), 'DqCase')

    def test_school_key(self):
        self.assertEqual(resolve('wilgenboom-Kop', aliases=A), 'wilgenboom-Header')

    def test_gallery_id(self):
        self.assertEqual(resolve('dossiq/DqZaak', aliases=A), 'dossiq/DqCase')
        self.assertEqual(resolve('huisstijl/Kop', aliases=A), 'huisstijl/Header')

    def test_known_board_is_kept(self):
        self.assertEqual(resolve('DqZaak', known={'DqZaak'}, aliases=A), 'DqZaak')

    def test_unknown_name_is_kept(self):
        self.assertEqual(resolve('DqNiets', aliases=A), 'DqNiets')


class MapTest(unittest.TestCase):
    def test_new_names_are_unique_and_never_old(self):
        a = load()
        new = list(a['boards'].values())
        self.assertEqual(len(new), len(set(new)))
        self.assertFalse(set(new) & set(a['boards']), 'a new name may not be another board\'s old name')

    def test_ids_follow_the_names(self):
        a = load()
        for old, new in a['ids'].items():
            self.assertEqual(new.rsplit('/', 1)[1], a['boards'][old.rsplit('/', 1)[1]], old)

    def test_published_copy_matches(self):
        copy = FILE.parents[1] / 'preview' / 'screens' / 'board-aliases.json'
        self.assertEqual(json.loads(copy.read_text()), json.loads(FILE.read_text()))


if __name__ == '__main__':
    unittest.main()
