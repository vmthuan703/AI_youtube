# Shorts (4.3.0)

Every Short has three parts. Never just cut a straight segment of the long video.

1. **HOOK, 0-4 s**: ONE shocking line as big outlined text (the card covers 0-2.9 s) over the first image/sound of the Short.
2. **Body**: one or more cut segments of the long video (a few seconds to ~25 s each), captions only of the words inside the segment, 0.03 s audio fades at each cut.
3. **END**: the last frame freezes ~3.4 s, darkened and slowly zooming, a stinger plays, an open question appears (two cards: the first part, then the punch line 1.1 s later).

Builder: `tools/make_short.py` (+ `tools/cardlib.py`), no hard-coded paths.

```
python tools/make_short.py --root <studio> --project projects/<slug>-short --spec story/short1.json [--long projects/<slug>] [--dry]
```
- `--project`: the 9:16 copy of the long project (config `aspect: "9:16"`, same scenes and `timeline/`); segments render there with `render.mjs --from/--to`.
- `--long`: the long project, its `build/mix.wav` is the soundtrack and the MP4 lands in its `out/` (default: `--project` without `-short`).
- spec.json: `{"id","out","hook":[[text,y,size,"W|R|G"]],"segs":[[from,to],...],"end1":[...],"end2":[...],"freeze":<sec>}` (colours W white, R red, G green).
- `--dry` prints the commands only. Existing `seg*.mp4` in `<project>/build/<id>/` are re-used: delete them to re-render.
- `viet-kich-ban` writes 3 Shorts per script (hook line, segment times, end question): copy them into the spec.
Check the hook card on a still first (user rule: stills before video), and that no Short starts mid-sentence.
