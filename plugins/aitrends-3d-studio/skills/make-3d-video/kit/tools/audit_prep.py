#!/usr/bin/env python3
"""tools/audit_prep.py — 3.3.2 stills for the shot audit, built to be cheap to look at.

  python tools/audit_prep.py --project projects/<slug>                   risky shots + 1 in 4 of the rest, 2x2 tiles, chunks of 6 tiles
  python tools/audit_prep.py --project projects/<slug> --all             every shot
  python tools/audit_prep.py --project projects/<slug> --only s012,s040  re-audit fixed shots (single, full-size stills, no tiles)
  python tools/audit_prep.py --project projects/<slug> --merge           merge story/audit/*.json -> story/audit.json, print a short summary

Why (measured 2026-12-01): an auditor reading 168 full stills one turn after another re-sends every earlier image each turn, about
5.8M input tokens per video. Four shots per image (2x2 tiles) and chunks of six tiles, each judged by its own auditor in parallel,
bring that to about 0.2M; picking the risky shots halves it again.
Risky = a hand action (`do`), a held/placed prop, an insert, a K shot, a hand-made shot not self-checked (4.1.0), the first shot of each place, a shot that
tools/line_check.py or the motion QC (build/qc_motion.json) flags. Others: one in four (--every N).
Output: build/audit/tile_NN.jpg (1536x864, four 768x432 cells: top-left, top-right, bottom-left, bottom-right),
build/audit/chunk_NN.md (the tiles of one auditor: per cell the shot id, time, line, planned beat, template data),
build/audit/index.md (the chunk list). Each auditor writes story/audit/chunk_NN.json.
"""
import argparse, glob, json, os, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CELLS = ['top-left', 'top-right', 'bottom-left', 'bottom-right']


def key_time(sh):
    tpl = sh.get('tpl') or {}; d = sh['end'] - sh['start']
    for c in tpl.get('cast', []):
        if c.get('do'): return sh['start'] + min(d - 0.05, (c['do'].get('t') or 0.5) + 0.3)
        if c.get('walk'): return sh['start'] + d * 0.5
    return sh['start'] + d * 0.6


def risky_ids(P, shots):
    ids, seen_place = set(), set()
    for s in shots:
        tpl = s.get('tpl') or {}; cast = tpl.get('cast', [])
        # 4.1.0: a hand-made shot the shot-builder self-checked against its beat ("selfCheck": true) is no longer risky by itself;
        # it joins the 1-in-4 sample unless QC or line_check flags it. K shots stay risky.
        if (not s.get('auto') and not s.get('selfCheck')) or s.get('tier') == 'K' or tpl.get('kind') == 'insert' or tpl.get('prop') or any(c.get('do') or c.get('hold') for c in cast): ids.add(s['id'])
        pl = s.get('place') or s.get('set')
        if pl not in seen_place: seen_place.add(pl); ids.add(s['id'])
    try:
        r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'line_check.py'), '--project', P, '--json'], capture_output=True, text=True, encoding='utf-8')
        ids |= {m[0] for m in json.loads(r.stdout).get('misses', [])}
    except Exception: pass
    q = os.path.join(P, 'build', 'qc_motion.json')
    if os.path.exists(q):
        try:
            d = json.load(open(q, encoding='utf-8')); it = d.get('issues') or d.get('items') or (d if isinstance(d, list) else [])
            ids |= {i.get('shot') or i.get('id') for i in it if isinstance(i, dict)}
        except Exception: pass
    return ids


def render_stills(P, times, scale):
    r = subprocess.run(['node', 'render.mjs', '--project', P, '--stills', ','.join(f'{t}' for t in times), '--scale', scale], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode: print(r.stdout[-300:], r.stderr[-300:])
    src = os.path.join(P, 'build', 'stills'); files = os.listdir(src) if os.path.isdir(src) else []
    return {t: next((os.path.join(src, f) for f in files if f.startswith(f'{t:g}s') or f.startswith(f'{t}s')), '') for t in times}


def tile(paths, out):
    ins, f = [], []
    for i in range(4):
        if i < len(paths) and paths[i]: ins += ['-i', paths[i]]
        else: ins += ['-f', 'lavfi', '-i', 'color=c=black:s=768x432']
        f.append(f'[{i}:v]scale=768:432,setsar=1[c{i}]')
    f.append('[c0][c1][c2][c3]xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0[o]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(f), '-map', '[o]', '-frames:v', '1', '-q:v', '3', out], check=True)


def light(path):
    """4.1.0: 'overexposed' / 'too dark' from the still's luminance (s144: washed out, nobody saw it until the audit)."""
    try:
        from PIL import Image
        g = Image.open(path).convert('L').resize((160, 90)); px = list(g.getdata()); m = sum(px) / len(px); hi = sum(v > 245 for v in px) / len(px)
        return 'OVEREXPOSED' if m > 185 or hi > 0.25 else 'TOO DARK' if m < 28 else ''
    except Exception:
        return ''


def describe(sh, t, B):
    tpl = sh.get('tpl') or {}
    cast = ', '.join(f"{c.get('id')}{'(' + c['do']['name'] + ')' if c.get('do') else ''}{'+' + c['hold']['name'] if c.get('hold') else ''}" for c in tpl.get('cast', []))
    kind = 'manual' if not sh.get('auto') else f"{tpl.get('kind', '')}/{tpl.get('cam', '')}"
    return (f"{sh['id']} @{t:.2f}s {sh.get('place', '')} {sh.get('look', '')} {kind} | line: {sh.get('line', '')} | beat: "
            f"{json.dumps(B.get(sh['id'], {}), ensure_ascii=False)} | cast: {cast} | prop: {(tpl.get('prop') or {}).get('name', '')}")


def merge(P):
    out, fails = {}, []
    for f in sorted(glob.glob(os.path.join(P, 'story', 'audit', '*.json'))):
        try: out.update(json.load(open(f, encoding='utf-8')))
        except Exception as e: print('bad', f, e)
    json.dump(out, open(os.path.join(P, 'story', 'audit.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    kinds = {}
    for k, v in out.items():
        if not v.get('ok'):
            fails.append(k)
            for p in v.get('problems', []): kinds[p.get('kind', '?')] = kinds.get(p.get('kind', '?'), 0) + 1
    print(f"RESULT {'ok' if not fails else 'fail'} audit: {len(out) - len(fails)}/{len(out)} passed; failed: {' '.join(fails[:30])}{' …' if len(fails) > 30 else ''}; kinds: {kinds} -> story/audit.json")


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--project', required=True); ap.add_argument('--only'); ap.add_argument('--all', action='store_true')
    ap.add_argument('--every', type=int, default=4); ap.add_argument('--chunk', type=int, default=6); ap.add_argument('--scale', default='0.6'); ap.add_argument('--merge', action='store_true'); a = ap.parse_args()
    P = os.path.abspath(a.project)
    if a.merge: return merge(P)
    S = json.load(open(os.path.join(P, 'story', 'shots.json'), encoding='utf-8'))['shots']
    bp = os.path.join(P, 'story', 'visual_beats.json'); B = json.load(open(bp, encoding='utf-8')) if os.path.exists(bp) else {}
    out = os.path.join(P, 'build', 'audit'); os.makedirs(out, exist_ok=True); os.makedirs(os.path.join(P, 'story', 'audit'), exist_ok=True)
    for f in glob.glob(os.path.join(out, '*')): os.remove(f)
    if a.only:   # re-audit: a few fixed shots at full size, one chunk
        keep = set(a.only.split(',')); S = [s for s in S if s['id'] in keep]; times = [round(key_time(s), 2) for s in S]; img = render_stills(P, times, '0.75')
        lines = ['# Re-audit (full-size stills)', ''] + [f"- {describe(s, t, B)} | image: {img[t]}" + (f' | LIGHT: {lt}' if (lt := light(img[t])) else '') for s, t in zip(S, times)]
        open(os.path.join(out, 'chunk_01.md'), 'w', encoding='utf-8').write('\n'.join(lines)); open(os.path.join(out, 'index.md'), 'w', encoding='utf-8').write('chunks: build/audit/chunk_01.md\n')
        print(f'RESULT ok {len(S)} shot(s), 1 chunk -> build/audit/chunk_01.md'); return
    risky = set() if a.all else risky_ids(P, S); rest = [s for s in S if s['id'] not in risky]
    pick = S if a.all else [s for s in S if s['id'] in risky or (rest.index(s) % max(1, a.every) == 0 if s in rest else False)]
    times = [round(key_time(s), 2) for s in pick]; img = render_stills(P, times, a.scale)
    tiles = [pick[i:i + 4] for i in range(0, len(pick), 4)]; chunks = [tiles[i:i + a.chunk] for i in range(0, len(tiles), a.chunk)]; n = 0
    for ci, ch in enumerate(chunks, 1):
        lines = [f'# Audit chunk {ci:02d}: judge each cell of each tile against its line and beat; write story/audit/chunk_{ci:02d}.json', '']
        for tl in ch:
            n += 1; tp = os.path.join(out, f'tile_{n:02d}.jpg'); tile([img[round(key_time(s), 2)] for s in tl], tp)
            lines += [f'## tile_{n:02d}  image: {tp}'] + [f'- {CELLS[k]}: {describe(s, round(key_time(s), 2), B)}' + (f' | LIGHT: {lt}' if (lt := light(img[round(key_time(s), 2)])) else '') for k, s in enumerate(tl)] + ['']
        open(os.path.join(out, f'chunk_{ci:02d}.md'), 'w', encoding='utf-8').write('\n'.join(lines))
    open(os.path.join(out, 'index.md'), 'w', encoding='utf-8').write('chunks (one shot-auditor each, in parallel):\n' + '\n'.join(f'build/audit/chunk_{i:02d}.md' for i in range(1, len(chunks) + 1)) + '\n')
    print(f'RESULT ok {len(pick)}/{len(S)} shot(s) ({len(risky)} risky) -> {n} tile(s), {len(chunks)} chunk(s): build/audit/index.md')


if __name__ == '__main__':
    main()
