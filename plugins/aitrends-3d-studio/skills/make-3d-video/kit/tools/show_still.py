#!/usr/bin/env python3
"""tools/show_still.py (4.7.0) - one still (or a small grid) of given shots to LOOK at, in its own folder.

  python tools/show_still.py --project <slug|path> --ids s012,s046,s047 [--tag show] [--frames 1|3] [--grid]

Writes build/stills_<tag>/ (never touches other agents' stills) and prints the image path(s). With --grid the stills of up to 6 shots go into ONE image
(3 columns, shot id in the file name and printed in order), so a check of 20 shots costs 4 images, not 20.
--frames 3 renders early / middle / late frames per shot (for hand actions and walks).
Use it for: checking a fixed shot, deciding a `shows` word (then tools/shots_patch.py --looked <this image>), a quick look for the user.
"""
import argparse, json, os, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audit_prep import resolve, render_stills, grid, key_time, three_times   # noqa: E402


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--project', required=True); ap.add_argument('--ids', required=True); ap.add_argument('--tag', default='show')
    ap.add_argument('--frames', type=int, default=1, choices=[1, 3]); ap.add_argument('--grid', action='store_true'); ap.add_argument('--scale', default='0.6'); a = ap.parse_args()
    P = resolve(a.project); S = {s['id']: s for s in json.load(open(os.path.join(P, 'story', 'shots.json'), encoding='utf-8-sig'))['shots']}
    ids = [i for i in a.ids.split(',') if i in S]
    if not ids: sys.exit('RESULT fail none of the ids is in shots.json')
    tm = {i: (three_times(S[i]) if a.frames == 3 else [round(key_time(S[i]), 2)]) for i in ids}
    img = render_stills(P, sorted({t for v in tm.values() for t in v}), a.scale, 'show_' + a.tag)
    if not a.grid:
        for i in ids: print(i, ' '.join(img[t] for t in tm[i]))
        print(f'RESULT ok {len(ids)} shot(s) -> build/stills_show_{a.tag}'); return
    out = os.path.join(P, 'build', 'stills_show_' + a.tag); n = 0
    per = 6 if a.frames == 1 else 3
    for k in range(0, len(ids), per):
        grp = ids[k:k + per]; n += 1; f = os.path.join(out, f'grid_{n:02d}.jpg')
        if a.frames == 1: grid([img[tm[i][0]] for i in grp], 3, 640, 360, f)
        else: grid([img[t] for i in grp for t in tm[i]], 3, 640, 360, f)
        print(f'{f}: ' + ('left-to-right, top-to-bottom: ' if a.frames == 1 else 'one row per shot (early/middle/late): ') + ' '.join(grp))
    print(f'RESULT ok {len(ids)} shot(s) -> {n} grid image(s) in build/stills_show_{a.tag}')


if __name__ == '__main__':
    main()
