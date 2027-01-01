#!/usr/bin/env python3
"""Every work package of the OpenProject registry carries a unique five-digit number.

    python3 -m unittest discover scripts/screens
"""
import json
import pathlib
import unittest

REGISTRY = pathlib.Path(__file__).resolve().parents[2] / 'screens-src' / 'zuiddrecht' / 'registry' / 'op-registry.json'


class RegistryNumbers(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(REGISTRY.read_text(encoding='utf8'))

    def test_every_work_package_has_a_five_digit_number(self):
        for key, item in self.data['items'].items():
            with self.subTest(key=key):
                self.assertIsInstance(item.get('num'), int)
                self.assertGreaterEqual(item['num'], 10000)
                self.assertLessEqual(item['num'], 99999)

    def test_numbers_are_unique(self):
        numbers = [item['num'] for item in self.data['items'].values()]
        self.assertEqual(len(numbers), len(set(numbers)))

    def test_the_number_map_answers_every_number_with_its_key(self):
        expected = {str(item['num']): key for key, item in self.data['items'].items()}
        self.assertEqual(self.data['nums'], expected)


if __name__ == '__main__':
    unittest.main()
