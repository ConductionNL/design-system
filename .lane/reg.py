"""Register a board in screens-src/conduction/canvas.json: reg.py <row> <Board> <h> <title> <note>"""
import json, sys, collections
row, board, h, title, note = sys.argv[1:6]
p = 'screens-src/conduction/canvas.json'
d = json.load(open(p), object_pairs_hook=collections.OrderedDict)
for r in d['rows']:
    if r[0] == row and board not in r[2]:
        r[2].append(board)
d['boards'][board + '.dc.html'] = {"title": title, "w": 1440, "h": int(h)}
d['notes']['cap_' + board] = {"text": note}
json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2); open(p, 'a').write('\n')
