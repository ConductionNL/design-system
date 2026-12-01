# Europe <3 open source: the baguette, the cheese and the pretzel

Illustration: La Suite numerique (suitenumerique/docs), MIT.

| | |
|---|---|
| Original | `europe_opensource.png`, 600 x 600 px, the file as published (md5 `27e1dfe9646af2a62f74ebbaeea7f5bd`) |
| Source | https://github.com/suitenumerique/docs, `documentation/assets/europe_opensource.png` |
| Raw | https://raw.githubusercontent.com/suitenumerique/docs/main/documentation/assets/europe_opensource.png |
| History | in the Docs repository since before January 2025, first as `europe<3opensource.png`; the same PNG sits in suitenumerique/.github, hub, projects, accounts, conversations and calc |
| Licence | MIT (the repository licence, notice below) |
| Copyright | 2023 Direction Interministerielle du Numerique, Gouvernement Francais (La Suite numerique) |
| Also seen at | MinBZK's MijnBureau (`MinBZK/mijn-bureau-infra`, `docs/static/img/logos/europe_opensource.png`, commit cf83b3b) carries a byte-identical copy; that re-use is where we first found the picture, and it is not the origin |

No SVG or larger original exists publicly, so the vectors here were made by Conduction from the 600 px PNG. The characters are the picture's own: nothing was redrawn.

## MIT notice

```
MIT License

Copyright (c) 2023 Direction Interministérielle du Numérique - Gouvernement Français

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## How the SVGs were made

1. The PNG was scaled 4x (Lanczos) and every pixel snapped to the picture's own 22 flat colours.
2. The white sticker border was separated from the drawing by connectivity, so it is its own path (`#sticker`) and the tone variants can leave it out.
3. Both were traced with vtracer 1.0 (spline mode, palette locked, speckle 24, corner 60, length 6), the paths scaled back to a 600 x 600 viewBox and minified with svgo at one decimal.
4. The EU flag sticker is drawn geometrically from the traced position (centre, size, 15.4 degree tilt) with twelve real five-point stars, because the trace blurred the stars.
5. Verified by rendering at 600 and 2400 px next to the PNG (mean colour difference 3.5 of 255 over a grey ground; faces, cheese holes and salt checked by eye).

## Files

| File | Use |
|---|---|
| `europe_opensource.svg` | full colour, with the white sticker outline |
| `europe_opensource-tone.svg` | tone on tone for a light grey ground: gray-100 `#e2e2ea`, gray-150 `#d3d4e0`, gray-200 `#c5c6d5`, no sticker outline |
| `europe_opensource-tone-dark.svg` | tone on tone for a dark ground: gray-850 `#25252f`, gray-800 `#2f303d`, gray-750 `#3a3a4c`, no sticker outline |

The grey steps are the Cunningham white-label greys the La Frankendesk set is built on.
