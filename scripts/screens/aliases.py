#!/usr/bin/env python3
"""Old board names resolve to their current names, from screens-src/board-aliases.json.

    from aliases import resolve
    resolve('DqZaakTaken', known)        # 'DqCaseTasks' when 'DqZaakTaken' is not a known board
    resolve('wilgenboom-Kop', known)     # 'wilgenboom-Header' (a school board key)
    resolve('dossiq/DqZaak', known)      # 'dossiq/DqCase' (a gallery id)

A key that is a known board is kept as it is, so an alias never shadows a board that exists.
"""
import json
import pathlib

FILE = pathlib.Path(__file__).resolve().parents[2] / 'screens-src' / 'board-aliases.json'
_cache = {}


def load(path=FILE):
    """The alias map: {'boards': {old: new}, 'ids': {old id: new id}}; empty when the file is missing."""
    path = pathlib.Path(path)
    if path not in _cache:
        data = json.loads(path.read_text()) if path.exists() else {}
        _cache[path] = {'boards': data.get('boards', {}), 'ids': data.get('ids', {})}
    return _cache[path]


def resolve(key, known=(), aliases=None):
    """The current key, id or name for one that may be old. A key in `known` is returned unchanged."""
    if key in known:
        return key
    a = aliases if aliases is not None else load()
    if key in a['ids']:
        return a['ids'][key]
    for sep in ('/', '-'):
        head, _, tail = key.rpartition(sep)
        if head and tail in a['boards']:
            return head + sep + a['boards'][tail]
    return a['boards'].get(key, key)
