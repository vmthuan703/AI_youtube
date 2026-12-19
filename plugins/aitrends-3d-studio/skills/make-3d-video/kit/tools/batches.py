"""tools/batches.py — 6.0.0 cut the shots into build batches (the batch half of the old gen_shots.py; shot templates are gone).

  python tools/batches.py --project projects/<slug>                  story/batches.json and story/slices/<bid>.json
  python tools/batches.py --project projects/<slug> --batch-size 18

Every shot is hand-built with the Tiệm Ảnh Thờ 2.5D people (engine/nguoi25d, references/quy-tac-nguoi-25d.md). Shots go in story order, about
--batch-size per batch, each cut nudged (±2) onto a place change: m01, m02 … ; tier K shots get their own batches of ≤ 10, k01 …,
built by the strongest model. Each slice holds its shots' full entries and the ids just before and after it (neighbours) so a
batch can match their spots, faces and screen direction. Ends with one line: RESULT ok|fail ...
"""
import argparse, json, os, sys
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
from collections import OrderedDict


def place(s): return s.get('place') or s.get('set') or 'x'


def cut(shots, size):
    """story-order chunks of about size shots, each cut moved by up to 2 shots onto a place change"""
    if not shots: return []
    k = max(1, round(len(shots) / size)); cuts = [0]
    for i in range(1, k):
        c0 = round(i * len(shots) / k); best = c0
        for d in (0, 1, -1, 2, -2):
            j = c0 + d
            if 0 < j < len(shots) and place(shots[j]) != place(shots[j - 1]): best = j; break
        cuts.append(best)
    cuts.append(len(shots))
    return [shots[a:b] for a, b in zip(cuts, cuts[1:]) if b > a]


def batches(shots, story, size):
    order = [s['id'] for s in shots]; idx = {k: i for i, k in enumerate(order)}
    key = [s for s in shots if s.get('tier') == 'K']
    man = [s for s in shots if s.get('tier') != 'K']
    out = [('m', L) for L in cut(man, size)] + [('k', key[j:j + 10]) for j in range(0, len(key), 10)]
    sl = os.path.join(story, 'slices'); os.makedirs(sl, exist_ok=True)
    for f in os.listdir(sl):
        if f.endswith('.json'): os.remove(os.path.join(sl, f))
    B, n = [], {'m': 0, 'k': 0}
    for kind, L in out:
        n[kind] += 1; bid = f'{kind}{n[kind]:02d}'; ids = [s['id'] for s in L]; inb = set(ids); nb = set()
        for sid in ids:
            for d in (-1, 1):
                j = idx[sid] + d
                if 0 <= j < len(order) and order[j] not in inb: nb.add(order[j])
        places = list(OrderedDict.fromkeys(place(s) for s in L))
        B.append({'id': bid, 'key': kind == 'k', 'shots': ids, 'places': places, 'file': f'scenes/shots/{bid}_{places[0]}.js',
                  'slice': f'story/slices/{bid}.json', 'neighbours': sorted(nb, key=idx.get)})
        with open(os.path.join(sl, f'{bid}.json'), 'w', encoding='utf-8') as fh:
            json.dump({'batch': bid, 'places': places, 'neighbours': [s for s in shots if s['id'] in nb], 'shots': L}, fh, ensure_ascii=False, indent=1)
    with open(os.path.join(story, 'batches.json'), 'w', encoding='utf-8') as fh:
        json.dump({'note': '6.0.0: every shot hand-built (no templates); k.. = tier K shots', 'batches': B}, fh, ensure_ascii=False, indent=1)
    return B


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--project', required=True); ap.add_argument('--batch-size', type=int, default=18)
    a = ap.parse_args()
    story = os.path.join(os.path.abspath(a.project), 'story'); shots_p = os.path.join(story, 'shots.json')
    if not os.path.exists(shots_p): print('RESULT fail no story/shots.json (run pipeline.py plan first)'); sys.exit(1)
    shots = json.loads(open(shots_p, encoding='utf-8').read().lstrip('﻿'))['shots']
    B = batches(shots, story, a.batch_size)
    for b in B: print(f"  {b['id']}: {len(b['shots'])} shots {'/'.join(b['places'])}  {b['shots'][0]}..{b['shots'][-1]}")
    print(f'RESULT ok {len(shots)} shots, {len(B)} batch(es) -> story/batches.json')


if __name__ == '__main__':
    main()
