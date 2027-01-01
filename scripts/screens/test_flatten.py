#!/usr/bin/env python3
"""Tests for the link rewrite of flatten.py: Name.dc.html?query#fragment becomes the output file name.

    python3 -m unittest discover scripts/screens
"""
import pathlib
import sys
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from flatten import Flattener, Tree  # noqa: E402


def flat(html, link_name=None):
    fl = Flattener('.', {}, '../assets/x/', link_name=link_name)
    t = Tree()
    t.feed(html)
    t.close()
    return fl.render(t.root, {}, [])


class LinkRewriteTest(unittest.TestCase):
    def test_a_plain_board_link(self):
        self.assertIn('href="OpHome.html"', flat('<a href="OpHome.dc.html">x</a>'))

    def test_the_query_is_kept(self):
        self.assertIn('href="OpWorkPackage.html?id=12"', flat('<a href="OpWorkPackage.dc.html?id=12">x</a>'))

    def test_the_fragment_is_kept(self):
        self.assertIn('href="OpProject.html#members"', flat('<a href="OpProject.dc.html#members">x</a>'))

    def test_query_and_fragment_are_kept_together(self):
        self.assertIn('href="OpProject.html?id=3#members"', flat('<a href="OpProject.dc.html?id=3#members">x</a>'))

    def test_the_output_name_comes_from_link_name(self):
        out = flat('<a href="OpHome.dc.html?id=1">x</a>', link_name=lambda b: 'wilgenboom-' + b)
        self.assertIn('href="wilgenboom-OpHome.html?id=1"', out)

    def test_other_links_stay(self):
        self.assertIn('href="https://example.org/a.dc.html?x=1"', flat('<a href="https://example.org/a.dc.html?x=1">x</a>'))
        self.assertIn('href="#top"', flat('<a href="#top">x</a>'))


if __name__ == '__main__':
    unittest.main()
