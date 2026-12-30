#!/usr/bin/env python3
"""Flatten a .dc.html board into a plain, standalone HTML document.

Adapted from the school-design preview.py. It is not the real canvas runtime: it runs the board's
renderVals() in node, then expands sc-for, sc-if, {{ holes }} and dc-import itself. Good enough to show
layout, colour and type exactly as drawn.

Used by build.py; can also be run by hand:
    flatten.py <set-dir> <Board> [--tokenize] > Board.html
"""
import json
import pathlib
import re
import subprocess
import sys
import threading
from html.parser import HTMLParser

VOID = {'meta', 'link', 'img', 'input', 'br', 'hr', 'source', 'col', 'wbr'}

# Zuiddrecht literal -> theme role. Matched case-insensitively, in CSS only (style attributes,
# <style> blocks, svg fill/stroke/stop-color attributes), never in visible text.
ROLES = {
    '#3669a5': 'primary',
    '#234a78': 'primary-deep',
    '#eaf0f7': 'primary-light',
    '#cc0000': 'accent',
    '#a30000': 'accent-deep',
    '#1a1a1a': 'site-ink',
    '#4a4a4a': 'site-muted',
    '#d3d8df': 'site-border',
    '#f4f6f9': 'site-ground',
    '#1b1c1d': 'work-ink',
    '#3d4047': 'work-text',
    '#5e6168': 'work-muted',
    '#e4e6ea': 'work-line',
    '#eef0f3': 'work-soft',
    '#f5f6f8': 'work-ground',
    '#f0f1f3': 'work-chip',
    '#828a95': 'work-field',
    '#c64e0b': 'buildiq',
}
# KVK literal -> theme role, for the boards under screens-src/kvk/. The literals are the values of
# the KVK design tokens (nl-design-system/themes, proprietary/kvk-design-tokens), so a board drawn
# in them shows KVK with no theme loaded and still follows ?ds= like a Zuiddrecht board.
KVK_ROLES = {
    '#00526e': 'primary',        # kvk.color.accent-1.bg-default, heading colour
    '#003f54': 'primary-deep',   # accent-1.bg-hover
    '#e6f2f5': 'primary-light',  # accent-1.bg-subtle
    '#aa418c': 'accent',         # action-1.bg-default
    '#883370': 'accent-deep',    # action-1.bg-hover
    '#343434': 'work-ink',       # default.color-default
    '#757575': 'work-muted',     # default.color-subtle
    '#d9d9d9': 'work-line',      # default.border-subtle
    '#efefef': 'work-ground',    # default.bg-subtle
    '#bebebe': 'work-field',     # disabled.border-default, the form-control edge
    '#0070b9': 'link',           # action-2.bg-default
    '#ff9300': 'highlight',      # highlight.bg-default
    '#c64e0b': 'buildiq',
}
# La Frankendesk literal -> theme role, for the boards under screens-src/frankendesk/. The literals
# are the v2 "tricolore" set (screens-src/frankendesk/tokens/frankendesk-v2.css, 2 Dec 2026): the
# French flag on La Suite's current structure. Bleu France is every action and link, rouge Marianne
# the one accent, DSFR greys for text, lines and grounds (values from the open DSFR source, Etalab
# 2.0; no DSFR code). The v1 violet literals are recorded in tokens/frankendesk-v1.css.
FRANKENDESK_ROLES = {
    '#000091': 'primary',        # bleu France: buttons, links, the active row's text and rail
    '#1212ff': 'primary-deep',   # hover of a button or link (DSFR hover tone)
    '#f5f5fe': 'primary-light',  # blue-france-975: the active row and selected tab
    '#e3e3fd': 'primary-soft',   # blue-france-925: tag and counter fill, with bleu France text
    '#e1000f': 'accent',         # rouge Marianne: the band, the notification count, today
    '#c9191e': 'accent-deep',    # rouge as text (5.8:1 on white)
    '#161616': 'work-ink',       # titles and labels
    '#3a3a3a': 'work-text',      # body text, the field underline
    '#666666': 'work-muted',     # secondary text (5.7:1 on white, 5.3:1 on the ground)
    '#dddddd': 'work-line',      # hairlines and card edges
    '#eeeeee': 'work-soft',      # field fill, hover of a row
    '#f6f6f6': 'work-ground',    # the page ground behind white surfaces
    '#e5e5e5': 'work-chip',      # neutral tags and counters
    '#929292': 'work-field',     # disabled text and icons
    '#c64e0b': 'buildiq',
}
# Rijkshuisstijl literal -> theme role, for the boards under screens-src/rijkshuisstijl/. The literals are
# the values design-systems.json carries for the rijkshuisstijl system (derived by sc_from_thematiq.py from
# thematiq's css/tokens/rijkshuisstijl.css and its override layer, the NL Design System community tokens):
# lintblauw for every action and for a field's edge, donkerblauw for links, hemelblauw as the second blue,
# the cool greys for text, lines and grounds, as the source (rijkshuisstijl-community) gives each role.
RIJKSHUISSTIJL_ROLES = {
    '#154273': 'primary',        # lintblauw-500: the lint, buttons, headings, the nav bar, a field's edge
    '#162f50': 'primary-deep',   # lintblauw-600: hover
    '#dce3ea': 'primary-light',  # lintblauw-50: the hover wash, the open app's tile, chips on a blue tint
    '#007bc7': 'accent',         # hemelblauw-500: the current step, highlights
    '#01496c': 'accent-deep',    # donkerblauw hover
    '#0f172a': 'work-ink',       # cool-grey-900: text
    '#334155': 'work-muted',     # cool-grey-700: the source's subtle text (10.4:1 on white)
    '#cbd5e1': 'work-line',      # cool-grey-300: hairlines, card edges, table rules
    '#f1f5f9': 'work-soft',      # cool-grey-100: a chip's ground, soft grounds
    '#f8fafc': 'work-ground',    # cool-grey-50: the page ground
    '#e2e8f0': 'work-chip',      # cool-grey-200: the hover ground, counters
    '#64748b': 'work-field',     # cool-grey-500: a placeholder, the search icon
    '#01689b': 'link',           # donkerblauw-500: links
    '#c64e0b': 'buildiq',
}
# Provincie Zeeland literal -> theme role, for the boards under screens-src/zeeland/. The values are the six
# colours of the province's Beknopte huisstijlwijzer (May 2025): zee, meekrap and land, each light and dark,
# plus the greys zeeland.nl draws its grounds and lines with. Every pair measured AA, see ZeelandSet.buildnote.md.
ZEELAND_ROLES = {
    '#c2004b': 'primary',        # meekrap licht: the primary button, the badge, the active rail
    '#9d0318': 'primary-deep',   # meekrap donker: hover, meekrap as text on a tint
    '#fbe9ef': 'primary-light',  # meekrap tint: the selected row, a soft badge ground
    '#6d6152': 'accent',         # land donker: secondary chips, the "land" half of a motif
    '#82755a': 'accent-deep',    # land licht: a chip edge, never small text
    '#4f5f7a': 'link',           # zee licht (the guide's value): links, eyebrows, secondary buttons, the tide lines
    '#3d4853': 'work-ink',       # zee donker: headings, body text, the dark panel
    '#2b333c': 'work-text',      # deeper zee for small bold text on the light ground
    '#53606e': 'work-muted',     # muted text (6.2:1 on white, 5.5:1 on the ground)
    '#ced5dd': 'work-line',      # hairlines, card edges
    '#eff1f4': 'work-soft',      # zee-grijs: the top bar, row hover, the sign-in ground
    '#f5f6f8': 'work-ground',    # the page ground of the workplace
    '#e3e7ec': 'work-chip',      # chips, the disabled control
    '#6b7a8a': 'work-field',     # a field's edge (4.3:1 on white)
    '#c64e0b': 'buildiq',
}
# Zuidwaard Installatietechniek literal -> theme role, for the boards under screens-src/zuidwaard/. The
# literals are Conduction's own design for the fictitious installation company of the workspace-demo business
# setup (the `zuidwaard` thematiq set): navy for every action, sun orange as the one accent (never a button),
# the Zuiddrecht workplace neutrals for text, lines and grounds.
# VNG literal -> theme role, for the boards under screens-src/vng/. The literals are read from the live
# stylesheets of vng.nl (screens-src/vng/tokens/vng.css, 12 Dec 2026): congress blue for every action and
# the footer, navy for the kader, orange as the one call to action, light blue as the marker, vng.nl's
# own greys for text, lines and grounds. Cyan #009fe4 (the logo's rings) and cerulean stay as drawn.
VNG_ROLES = {
    '#004488': 'primary',        # congress blue: buttons, links, the active tab, the footer
    '#002a54': 'primary-deep',   # navy: the kader, the sign-in panel, the footer's note strip
    '#e1f5fe': 'primary-light',  # light blue: Mijn VNG, the selected row, the "Online sessie" pill
    '#e7f7fe': 'primary-soft',   # lighter blue: chips, the hover wash
    '#ef6c00': 'accent',         # orange: the call to action, the focus ring (ink on it, never white)
    '#b85300': 'accent-deep',    # orange as text (4.9:1 on white)
    '#1a1a1a': 'work-ink',       # titles, body text, the ink on orange
    '#495057': 'work-text',      # secondary text, tag text
    '#6a6a6a': 'work-muted',     # muted text (5.4:1 on white, 5.1:1 on the ground)
    '#dee2e6': 'work-line',      # hairlines, card edges, table rules
    '#e9ecef': 'work-soft',      # row hover, a disabled control
    '#f8f9fa': 'work-ground',    # the page ground, the tag fill
    '#75757c': 'work-field',     # the grey button, a field's edge (4.6:1 on white)
    '#0277bd': 'highlight',      # cerulean: the timeline, the hero's side panel
    '#c64e0b': 'buildiq',
}
# Zuidwaard Installatietechniek literal -> theme role, for the boards under screens-src/zuidwaard/. The
ZUIDWAARD_ROLES = {
    '#243b6b': 'primary',        # navy: buttons, links, headings, the selected row, the band's long part
    '#182a4f': 'primary-deep',   # hover, text on the light tint
    '#e8edf6': 'primary-light',  # the selected row, the pinned app, soft grounds
    '#f28c28': 'accent',         # sun orange: the band's sun, counters (with ink on them), today
    '#9a4d00': 'accent-deep',    # orange as text on white (6.1:1)
    '#fdeedc': 'accent-light',   # the "wacht op klant" label ground, a soft marking
    '#1b1c1d': 'work-ink',       # titles and labels
    '#3d4047': 'work-text',      # body text
    '#5e6168': 'work-muted',     # secondary text (6.2:1 on white, 5.7:1 on the ground)
    '#e4e6ea': 'work-line',      # hairlines and card edges
    '#eef0f3': 'work-soft',      # row hover, a disabled button
    '#f5f6f8': 'work-ground',    # the page ground behind white cards
    '#f0f1f3': 'work-chip',      # neutral tags
    '#828a95': 'work-field',     # a field's edge (3.5:1 on white)
    '#c64e0b': 'buildiq',
}
# Office EU literal -> theme role, for the boards under screens-src/officeeu/. The literals are
# office.eu's live CSS values (screens-src/officeeu/tokens/README.md): navy is the identity, one
# blue is the action colour, the yellow EU tag is the brand's own element (always with navy text).
OFFICEEU_ROLES = {
    '#1570ef': 'primary',        # brand-blue: buttons, the active rail, focus, checked states
    '#175cd3': 'primary-deep',   # hover of a button; link text (5.7:1 on the ground)
    '#eff8ff': 'primary-light',  # the active row, the selected tab, a soft blue ground
    '#b2ddff': 'primary-soft',   # edge of a blue tint, the progress track
    '#020434': 'site-ink',       # brand-navy: the header bar, headings, the footer, the tag on light
    '#1b1d49': 'accent-deep',    # hover of a navy surface, text on yellow
    '#ffe600': 'highlight',      # the EU tag: counters, today, the step you are on (navy text)
    '#414651': 'site-muted',     # secondary text on the public pages
    '#e4e4ef': 'site-border',    # card edges on the public pages
    '#f9f9f9': 'site-ground',    # brand-bg: the page behind the cards
    '#181d27': 'work-ink',       # titles and labels
    '#2e2e39': 'work-text',      # body text
    '#535862': 'work-muted',     # secondary text (7.1:1 on white)
    '#e9eaeb': 'work-line',      # hairlines
    '#eff0f7': 'work-soft',      # hover of a row, a soft ground
    '#fafafa': 'work-ground',    # the workplace ground
    '#f5f5f5': 'work-chip',      # neutral tag fill
    '#717680': 'work-field',     # placeholders and the field edge
    '#c64e0b': 'buildiq',
}
# Common Ground literal -> theme role, for the boards under screens-src/commonground/. The literals are
# commonground.nl's values (screens-src/commonground/tokens/README.md): navy is the ink of the logo and
# the one action colour, cyan a fill with a derived text step, yellow a fill with navy ink on it.
COMMONGROUND_ROLES = {
    '#143462': 'primary',        # navy: buttons, headings, the bar, the diamond
    '#1b4d97': 'primary-deep',   # hover of a navy button, raised surfaces on dark
    '#ebf8fd': 'primary-light',  # the light blue band: the selected row, soft grounds
    '#a9bad6': 'primary-soft',   # the progress track, muted text on dark
    '#006b99': 'accent',         # cyan as text and links (5.9:1 on white)
    '#0c1b33': 'accent-deep',    # the dark ground, the footer note
    '#ffefcd': 'accent-light',   # the cream card: a warm highlight
    '#f6ad00': 'highlight',      # the yellow circle and band: a fill only, navy ink on it
    '#5a6469': 'work-muted',     # secondary text (6.1:1 on white)
    '#e3e3e3': 'work-line',      # hairlines and card edges
    '#262d30': 'work-ink',       # titles, labels and body text
    '#eef1f5': 'work-soft',      # hover of a row
    '#f5f7fa': 'work-ground',    # the workplace ground
    '#f5f5f5': 'work-chip',      # neutral tag fill
    '#6f787d': 'work-field',     # a field's edge and placeholders (4.5:1 on white)
    '#c64e0b': 'buildiq',
}
PROXYSERVICES_ROLES = {
    '#1e1e1e': 'primary',        # Proxy black: buttons, links, headings, the selected row, the flame line
    '#0e2431': 'primary-deep',   # Proxy night (the bar colour of proxy.nl): hover, deep panels
    '#efefef': 'primary-light',  # the selected row, the pinned app, soft grounds
    '#fa3200': 'accent',         # Proxy orange: the flame, the primary button (with #000 on it), counters, today
    '#b82500': 'accent-deep',    # orange as text on white (6.4:1) and on the grey (5.5:1)
    '#fff1ec': 'accent-light',   # a soft orange marking
    '#232323': 'work-ink',       # titles and labels
    '#333333': 'work-text',      # body text (proxy.nl's #333)
    '#62717a': 'work-muted',     # secondary text (5.1:1 on white, 4.6:1 on the ground)
    '#dcdcdc': 'work-line',      # hairlines and card edges (proxy.nl's --grey)
    '#f3f3f3': 'work-soft',      # row hover, a disabled button
    '#f5f5f5': 'work-ground',    # the page ground behind white cards
    '#e8e8e8': 'work-chip',      # neutral tags
    '#6f7a84': 'work-field',     # a field's edge (4.4:1 on white)
    '#c64e0b': 'buildiq',
}
# Conduction literal -> theme role, for the boards under screens-src/conduction/. The literals are the
# brand kit's own tokens (tokens.css, theme-conduction-2026): cobalt-500 for every action, the cobalt ramp
# for every neutral, coral-600 as the text-safe orange and KNVB orange as a fill only. The set is the
# flagship of the "conduction" design system, so with that system chosen the roles resolve to the same
# ramp; drawn in another system the hex motif keeps its shape and takes that system's colours.
CONDUCTION_ROLES = {
    '#21468b': 'primary',        # cobalt-500: buttons, links, headings on white, the hero and header ground
    '#1b3a75': 'primary-deep',   # cobalt-600: hover, the hex mesh on a cobalt surface
    '#dce3f0': 'primary-light',  # cobalt-100 (surface-sunken): the selected row, the open app, a hex avatar
    '#c64e0b': 'accent',         # coral-600: the text-safe orange, the one accent per component (4.67:1 on white)
    '#833307': 'accent-deep',    # coral-700: orange as ink on the warning tint
    '#f36c21': 'highlight',      # KNVB orange: the hex bullet, a fill only, never text
    '#0a172f': 'work-ink',       # cobalt-900: titles, the footer ground
    '#152d5c': 'work-text',      # cobalt-700: body text
    '#4d69a4': 'work-muted',     # cobalt-400: secondary text and eyebrows (5.4:1 on white)
    '#b6c2dd': 'work-line',      # cobalt-200: hairlines and card edges (the system renders cobalt-100)
    '#eef2f8': 'work-ground',    # cobalt-50 (surface-subtle): the page ground, a tinted card on white
    '#8095bd': 'work-field',     # cobalt-300: a field's edge (3.0:1 on white, the kit's border-default)
}
PALETTES = {
    'zuiddrecht': {'roles': ROLES, 'font': 'Fira Sans'},
    'officeeu': {'roles': OFFICEEU_ROLES, 'font': 'Montserrat'},
    'conduction': {'roles': CONDUCTION_ROLES, 'font': 'Figtree'},
    'proxyservices': {'roles': PROXYSERVICES_ROLES, 'font': 'Poppins'},
    'commonground': {'roles': COMMONGROUND_ROLES, 'font': 'Nunito Sans'},
    'kvk': {'roles': KVK_ROLES, 'font': 'Roboto'},
    'frankendesk': {'roles': FRANKENDESK_ROLES, 'font': 'Public Sans'},
    'rijkshuisstijl': {'roles': RIJKSHUISSTIJL_ROLES, 'font': 'Fira Sans'},
    'zuidwaard': {'roles': ZUIDWAARD_ROLES, 'font': 'Source Sans 3'},
    'vng': {'roles': VNG_ROLES, 'font': 'Nunito Sans'},
    'zeeland': {'roles': ZEELAND_ROLES, 'font': 'Barlow'},
}
SVG_PAINT = ('fill', 'stroke', 'stop-color')
AI_CHAT_BUTTON = 'AiChatButton'  # the shared part document() adds to every board inside Nextcloud


class Palette:
    """The literal -> role map of one set, with its regexes built once."""

    def __init__(self, roles, font):
        self.roles = roles
        self.font = font
        self.hex = re.compile(r'(?<![\w-])#(' + '|'.join(h[1:] for h in roles) + r')(?![0-9a-fA-F])', re.I)
        self.font_re = re.compile(r"(?<!var\(--sc-font, )(['\"])" + re.escape(font) + r"\1")

    def css(self, css):
        """Wrap every role colour in var(--sc-<role>, <literal>) and the body font in var(--sc-font, ...)."""
        css = self.hex.sub(lambda m: f'var(--sc-{self.roles["#" + m.group(1).lower()]}, {m.group(0)})', css)
        return self.font_re.sub(lambda m: f"var(--sc-font, '{self.font}')", css)


ZUIDDRECHT = Palette(**PALETTES['zuiddrecht'])
HEX = ZUIDDRECHT.hex


def palette(name):
    return Palette(**PALETTES[name])


def tokenize_css(css):
    return ZUIDDRECHT.css(css)


def esc(value):
    return str(value).replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;').replace('>', '&gt;')


class Node:
    def __init__(self, tag=None, attrs=None, text=None):
        self.tag, self.attrs, self.text, self.kids = tag, attrs or [], text, []


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.root = Node('root')
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs)
        self.stack[-1].kids.append(n)
        if tag not in VOID:
            self.stack.append(n)

    def handle_startendtag(self, tag, attrs):
        n = Node(tag, attrs)
        n.selfclose = True
        self.stack[-1].kids.append(n)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        # pop to the matching open tag, tolerate stray end tags
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1].kids.append(Node(text=data))

    def handle_entityref(self, name):
        self.stack[-1].kids.append(Node(text=f'&{name};'))

    def handle_charref(self, name):
        self.stack[-1].kids.append(Node(text=f'&#{name};'))


HOLE = re.compile(r'\{\{(.*?)\}\}')


def look(path, ctx):
    path = path.strip()
    if path in ('true', 'false'):
        return path == 'true'
    cur = ctx
    for part in path.split('.'):
        if isinstance(cur, dict):
            cur = cur.get(part)
        elif isinstance(cur, list) and part.isdigit():
            cur = cur[int(part)] if int(part) < len(cur) else None
        else:
            return None
    return cur


def fill(s, ctx):
    return HOLE.sub(lambda m: '' if look(m.group(1), ctx) is None else str(look(m.group(1), ctx)), s)


def raw(value, ctx):
    m = HOLE.fullmatch((value or '').strip())
    return look(m.group(1), ctx) if m else fill(value or '', ctx)


class Flattener:
    """One per set. blobs maps '/_blob/<id>' to a logo role (logo, logo-wit, emblem, ...)."""

    def __init__(self, src, blobs, asset_prefix, tokenize=False, link_name=None):
        """tokenize: False, True (the Zuiddrecht palette) or a palette name from PALETTES."""
        self.src = pathlib.Path(src)
        self.blobs = blobs
        self.asset_prefix = asset_prefix  # e.g. '../assets/zuiddrecht/'
        self.palette = None if not tokenize else (ZUIDDRECHT if tokenize is True else palette(tokenize))
        self.tokenize = self.palette is not None
        self.link_name = link_name or (lambda board: board)  # board name -> output file stem
        self.cache = {}
        self.local = threading.local()  # build.py flattens boards in threads; each tracks its own imports

    # -- renderVals in node -------------------------------------------------
    def vals(self, file, props):
        text = (self.src / file).read_text()
        s = re.search(r"data-props='(.*?)'>\n(.*?)</script>", text, re.S)
        if not s:
            return {}, text
        declared = json.loads(s.group(1).replace('&amp;', '&').replace('&#39;', "'"))
        defaults = {k: v.get('default') for k, v in declared.items() if isinstance(v, dict) and 'default' in v}
        js = ('class DCLogic{constructor(p){this.props=p;this.state={}} setState(){} forceUpdate(){}}\n' + s.group(2) +
              '\nconst c=new Component(JSON.parse(process.argv[process.argv.length-1]));if(c.state===undefined)c.state={};'
              'process.stdout.write(JSON.stringify(c.renderVals(),(k,v)=>typeof v==="function"?undefined:v))')
        # The script goes in on stdin: a long board overflows the command line as `node -e` (32 k on Windows).
        r = subprocess.run(['node', '-', json.dumps({**defaults, **props})], input=js, capture_output=True, text=True,
                           encoding='utf-8', timeout=60)
        if r.returncode:
            raise RuntimeError(f'{file}: {r.stderr[-400:]}')
        return json.loads(r.stdout), text

    # -- rendering ----------------------------------------------------------
    def css(self, s):
        return self.palette.css(s) if self.tokenize else s

    def render(self, node, ctx, head, parent=None):
        if node.tag is None:
            text = fill(node.text, ctx) if '{{' in node.text else node.text
            return self.css(text) if parent == 'style' else text
        a = dict(node.attrs)
        kids = lambda c=ctx: ''.join(self.render(k, c, head, node.tag) for k in node.kids)  # noqa: E731
        if node.tag == 'root':
            return kids()
        if node.tag == 'helmet':
            block = kids().strip()
            if block and block not in head:
                head.append(block)
            return ''
        if node.tag == 'sc-if':
            return kids() if raw(a.get('value'), ctx) else ''
        if node.tag == 'sc-for':
            items = raw(a.get('list'), ctx) or []
            return ''.join(kids({**ctx, a.get('as', 'item'): it, '$index': i}) for i, it in enumerate(items))
        if node.tag == 'dc-import':
            props = {re.sub(r'-(\w)', lambda m: m.group(1).upper(), k): raw(v, ctx)
                     for k, v in node.attrs if k not in ('name', 'hint-size')}
            self.local.imports.add(a['name'])
            return self.page(a['name'] + '.dc.html', props, head)
        parts, extra_style, logo = [], [], None
        for k, v in node.attrs:
            if v is None:
                parts.append([k, None])
                continue
            val = raw(v, ctx)
            if k in ('checked', 'disabled', 'selected', 'open', 'hidden', 'required', 'readonly'):
                if val is False or val == 'false' or val is None:
                    continue
                parts.append([k, None])
                continue
            val = '' if val is None else str(val)
            if k.startswith('data-compdiff-') and val == '':
                continue
            if k == 'src' and val in self.blobs:
                logo = self.blobs[val]
                val = f'{self.asset_prefix}{logo}.svg'
            elif k == 'href' and val.endswith('.dc.html') and '/' not in val:
                val = self.link_name(val[:-8]) + '.html'
            elif k == 'href' and '/' not in val and re.match(r'^[A-Za-z0-9]+\.dc\.html[?#]', val):
                # a page with a query or a fragment: the work package or project it opens
                name, rest = val.split('.dc.html', 1)
                val = self.link_name(name) + '.html' + rest
            elif k == 'style':
                val = self.css(val)
            elif self.tokenize and k in SVG_PAINT and self.palette.hex.fullmatch(val.strip()):
                extra_style.append(f'{k}:{self.palette.css(val.strip())}')
            parts.append([k, val])
        if extra_style:
            st = next((p for p in parts if p[0] == 'style'), None)
            if st is None:
                parts.append(['style', ';'.join(extra_style)])
            else:
                st[1] = (st[1].rstrip().rstrip(';') + ';' if st[1].strip() else '') + ';'.join(extra_style)
        if logo and self.tokenize:
            parts.append(['data-sc-logo', logo])
        attrs = ' '.join(k if v is None else f'{k}="{esc(v)}"' for k, v in parts)
        head_tag = f'<{node.tag}{" " if attrs else ""}{attrs}>'
        if node.tag in VOID:
            return head_tag
        if getattr(node, 'selfclose', False):
            return head_tag + f'</{node.tag}>'
        return head_tag + kids() + f'</{node.tag}>'

    def page(self, file, props, head):
        v, text = self.vals(file, props)
        body = re.search(r'<x-dc>(.*)</x-dc>', text, re.S)
        if not body:
            raise RuntimeError(f'{file}: no <x-dc> block')
        t = Tree()
        t.feed(body.group(1))
        t.close()
        return self.render(t.root, v, head)

    def has_ai_chat_button(self, body):
        """Inside Nextcloud (the board draws the top bar) hermiq's AI chat button floats over every page,
        except while the chat panel is open."""
        return (self.local.imports & {'DqHeader', 'Header'} and 'data-sc-ai-chat="open"' not in body
                and (self.src / (AI_CHAT_BUTTON + '.dc.html')).exists())

    def document(self, board, title, width, extra_head=''):
        """A complete standalone HTML document for one board."""
        head = []
        self.local.imports = set()  # the shared parts this board pulls in
        body = self.page(board + '.dc.html', {}, head)
        if self.has_ai_chat_button(body):
            body += self.page(AI_CHAT_BUTTON + '.dc.html', {}, head).strip() + '\n'
        seen = set()

        def once(m):  # every helmet repeats the font link and body{margin:0}; keep the first
            if m.group(0) in seen:
                return ''
            seen.add(m.group(0))
            return m.group(0)
        head = [re.sub(r'<link [^>]*>\n?|body\{margin:0\}\n?', once, h) for h in head]
        return (
            '<!doctype html>\n<html lang="nl">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            f'<title>{esc(title)}</title>\n'
            '<style>html,body{margin:0;padding:0}body{background:#ffffff}'
            f'.sc-board{{width:{width}px;position:relative}}</style>\n'
            + '\n'.join(head) + '\n' + extra_head +
            f'</head>\n<body>\n<div class="sc-board" data-board="{esc(board)}">{body}</div>\n</body>\n</html>\n'
        )


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    src = pathlib.Path(args[0])
    blobs = json.loads((src / 'blobs.json').read_text()) if (src / 'blobs.json').exists() else {}
    f = Flattener(src, blobs, f'../assets/{src.name}/',
                  tokenize=(src.name if src.name in PALETTES else True) if '--tokenize' in sys.argv else False)
    sys.stdout.write(f.document(args[1], args[1], 1440))
