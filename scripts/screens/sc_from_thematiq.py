#!/usr/bin/env python3
"""Derive a screens design system's --sc-* variables from a thematiq NL Design System token set.

    python3 scripts/screens/sc_from_thematiq.py <system-id> [<rijkshuisstijl.css path or URL>]

Reads the set's `--nldesign-*` declarations the way a Nextcloud page gets them from thematiq: the
generated light file `css/tokens/<set>.css` and then the set's own hand layer
`css/token-overrides/<set>.css` when it exists (TokenSetLayers::tokenLayers loads it right after the
light file, so a value declared there wins). Only the light `:root` blocks are read; a dark block in
the override is skipped. By default both come from thematiq's development branch, where `set` is the
system's `set` field in design-systems.json; a path or URL to the light file reads the override from
the `token-overrides` directory beside it. A `var(--x)` value is resolved against everything read, so
an override may name a step of the set's own ramp.

The tokens are mapped onto the screens' roles with the same correspondences thematiq's
css/systems/nldesign/overrides.css uses for a real Nextcloud instance (primary to the primary
element, text to the main text, text-muted to the max-contrast text, border to the border,
border-dark to the control border, background-darker to the chip, the radius scale to the radius
scale), and the result is written into the system's `vars` in preview/screens/design-systems.json.

A role the Nextcloud vocabulary cannot name gets its value from the system's `adjust` block in the
same JSON (`{"--sc-work-text": {"value": "#334155", "why": "..."}}`), applied after the mapping and
kept in the file so the deviation and its reason are on record. Nothing else is typed by hand: change
the token in thematiq, run this, commit the JSON.
"""
import json
import pathlib
import re
import sys
import urllib.error
import urllib.request

HERE = pathlib.Path(__file__).resolve().parent
DS_JSON = HERE.parent.parent / 'preview' / 'screens' / 'design-systems.json'
THEMATIQ_RAW = 'https://raw.githubusercontent.com/ConductionNL/thematiq/development/css/tokens/{set}.css'

# screens role -> thematiq token (the fallback token is read when the first is not declared)
MAPPING = {
    '--sc-primary': ['--nldesign-color-primary'],
    '--sc-primary-deep': ['--nldesign-color-primary-hover'],
    '--sc-primary-light': ['--nldesign-color-primary-light'],
    '--sc-accent': ['--nldesign-color-accent', '--nldesign-color-primary'],
    '--sc-accent-deep': ['--nldesign-color-accent-text', '--nldesign-color-primary-hover'],
    '--sc-site-ink': ['--nldesign-color-text'],
    '--sc-site-muted': ['--nldesign-website-color-text-muted', '--nldesign-color-text-muted'],
    '--sc-site-border': ['--nldesign-color-border'],
    '--sc-site-ground': ['--nldesign-color-surface', '--nldesign-color-background-hover'],
    '--sc-work-ink': ['--nldesign-color-text'],
    '--sc-work-text': ['--nldesign-color-text'],
    '--sc-work-muted': ['--nldesign-color-text-muted'],
    '--sc-work-line': ['--nldesign-color-border'],
    '--sc-work-soft': ['--nldesign-color-surface', '--nldesign-color-background-hover'],
    '--sc-work-ground': ['--nldesign-component-content-surface-background-color', '--nldesign-color-surface',
                         '--nldesign-color-background-hover'],
    '--sc-work-chip': ['--nldesign-color-background-darker', '--nldesign-color-background-hover'],
    '--sc-work-field': ['--nldesign-color-border-dark'],
    '--sc-link': ['--nldesign-color-link'],
    '--sc-radius': ['--nldesign-website-border-radius', '--nldesign-border-radius-small'],
    '--sc-radius-lg': ['--nldesign-website-border-radius-large', '--nldesign-border-radius-large'],
}

VAR = re.compile(r'var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)')


def light_blocks(css: str) -> str:
    """The bodies of the top-level blocks whose selector starts with `:root`; an at-rule (a dark block) is skipped whole."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out, i = [], 0
    while True:
        start = css.find('{', i)
        if start < 0:
            break
        selector = css[i:start].strip()
        depth, j = 1, start + 1
        while j < len(css) and depth:
            depth += {'{': 1, '}': -1}.get(css[j], 0)
            j += 1
        # exactly `:root` (a list of them at most): `:root body[data-theme-dark]` is the dark scope
        if selector and all(part.strip() == ':root' for part in selector.split(',')):
            out.append(css[start + 1:j - 1])
        i = j
    return '\n'.join(out)


def declarations(css: str) -> dict:
    return {m.group(1): m.group(2).strip() for m in re.finditer(r'(--[\w-]+)\s*:\s*([^;]+);', light_blocks(css))}


def resolve(value: str, tokens: dict, depth: int = 0) -> str:
    """Replace every var(--x[, fallback]) in value by the declared token, or the fallback, up to 8 levels deep."""
    if depth > 8 or 'var(' not in value:
        return value

    def one(m):
        name, fallback = m.group(1), m.group(2)
        if name in tokens:
            return tokens[name]
        return fallback.strip() if fallback is not None else m.group(0)

    return resolve(VAR.sub(one, value), tokens, depth + 1)


def read_source(source: str):
    """The text at a path or URL, or None when there is no such file (an override is optional)."""
    if re.match(r'https?://', source):
        try:
            with urllib.request.urlopen(source, timeout=30) as r:  # noqa: S310 (a fixed GitHub raw URL)
                return r.read().decode('utf-8')
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            raise
    path = pathlib.Path(source)
    return path.read_text(encoding='utf-8') if path.exists() else None


def override_source(source: str) -> str:
    """The set's hand layer beside the light file: css/tokens/<set>.css -> css/token-overrides/<set>.css."""
    return re.sub(r'(?<![\w-])tokens/(?=[^/]+\.css$)', 'token-overrides/', source)


def font_family(value: str) -> str:
    """The set's named families in order, then system-ui and the generic: a reader without the first
    (RijksSansVF is licensed to the central government) falls through to the open stand-in the set
    names next, which is what thematiq renders too."""
    names = [n.strip().strip('\'"') for n in value.split(',')]
    named = [n for n in names if n and n not in ('system-ui', 'sans-serif', 'serif', 'monospace', 'ui-sans-serif')]
    return ', '.join(f"'{n}'" for n in named) + ', system-ui, sans-serif'


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    system_id = sys.argv[1]
    data = json.loads(DS_JSON.read_text(encoding='utf-8'))
    system = data['systems'].get(system_id)
    if system is None:
        sys.exit(f'{system_id}: not in {DS_JSON}')
    token_set = system.get('set', system_id)
    source = sys.argv[2] if len(sys.argv) > 2 else THEMATIQ_RAW.format(set=token_set)
    light = read_source(source)
    if light is None:
        sys.exit(f'{source}: not found')
    tokens = declarations(light)
    override = read_source(override_source(source))
    overridden = declarations(override) if override else {}
    tokens.update(overridden)
    vars_out, missing = {}, []
    for role, names in MAPPING.items():
        value = next((tokens[n] for n in names if n in tokens), None)
        if value is None:
            missing.append((role, names))
            continue
        value = resolve(value, tokens)
        vars_out[role] = value.lower() if value.startswith('#') else value
    if missing:
        for role, names in missing:
            print(f'{role}: none of {names} declared in {source}', file=sys.stderr)
        return 1
    for role, adjust in (system.get('adjust') or {}).items():
        if not isinstance(adjust, dict) or not adjust.get('value') or not adjust.get('why'):
            sys.exit(f'{system_id}: adjust {role} needs a value and a why')
        vars_out[role] = adjust['value']
    system['vars'] = vars_out
    if '--nldesign-font-family' in tokens:
        family = font_family(resolve(tokens['--nldesign-font-family'], tokens))
        system.setdefault('font', {})
        system['font']['family'] = family
        system['font']['heading'] = family
    system['source'] = {'thematiq': token_set, 'generator': 'scripts/screens/sc_from_thematiq.py'}
    if override:
        system['source']['overrides'] = f'css/token-overrides/{token_set}.css'
    DS_JSON.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    n = len(overridden)
    print(f'{system_id}: {len(vars_out)} variables from {source}' + (f' + {n} overrides' if n else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main())
