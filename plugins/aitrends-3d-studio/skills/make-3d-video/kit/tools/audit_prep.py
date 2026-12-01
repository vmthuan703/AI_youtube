#!/usr/bin/env python3
"""tools/audit_prep.py — 3.3.0 stills for the shot audit (the "does the picture show the line?" pass, done by looking).

  python tools/audit_prep.py --project projects/<slug>                 every shot
  python tools/audit_prep.py --project projects/<slug> --only s012,s040  re-audit the fixed ones
  python tools/audit_prep.py --project projects/<slug> --scale 0.6       still size (default 0.6 of the export width)

For each shot it renders one still at the moment that matters (the first hand action's `t` + 0.3 s, a walk's middle, else 60% of
the shot) into build/audit/, and writes build/audit/index.md: shot id, time, the spoken line, the planned visual beat
(story/visual_beats.json), the template data (cast, do, props, place, look) and the image path. The aitrends-3d-studio:shot-auditor
agent reads that file and the images and writes story/audit.json; fix what it fails, then re-run with --only.
"""
import argparse, json, os, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def key_time(sh):
    tpl = sh.get('tpl') or {}; d = sh['end'] - sh['start']
    for c in tpl.get('cast', []):
        if c.get('do'): return sh['start'] + min(d - 0.05, (c['do'].get('t') or 0.5) + 0.3)
        if c.get('walk'): return sh['start'] + d * 0.5
    return sh['start'] + d * 0.6


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--project', required=True); ap.add_argument('--only'); ap.add_argument('--scale', default='0.6'); a = ap.parse_args()
    P = os.path.abspath(a.project); S = json.load(open(os.path.join(P, 'story', 'shots.json'), encoding='utf-8'))['shots']
    if a.only: keep = set(a.only.split(',')); S = [s for s in S if s['id'] in keep]
    bp = os.path.join(P, 'story', 'visual_beats.json'); B = json.load(open(bp, encoding='utf-8')) if os.path.exists(bp) else {}
    times = [round(key_time(s), 2) for s in S]
    r = subprocess.run(['node', 'render.mjs', '--project', P, '--stills', ','.join(str(t) for t in times), '--scale', a.scale], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace')
    print((r.stdout or '').strip().splitlines()[-1] if r.stdout else r.stderr[-400:])
    src = os.path.join(P, 'build', 'stills'); out = os.path.join(P, 'build', 'audit'); os.makedirs(out, exist_ok=True)
    files = sorted(os.listdir(src)) if os.path.isdir(src) else []
    lines = ['# Shot audit sheet', '', 'For each shot: does the PICTURE show the LINE (who, the action, the props, the place, the time of day)? Is anything floating,',
             'hidden, unreadable, or not Vietnamese in a Vietnamese video? Write story/audit.json (see agents/shot-auditor.md).', '']
    for sh, t in zip(S, times):
        img = next((os.path.join(src, f) for f in files if f.startswith(f"{t:g}") or f.startswith(f"{t}")), '')
        tpl = sh.get('tpl') or {}
        cast = ', '.join(f"{c.get('id')}{'(' + c['do']['name'] + ')' if c.get('do') else ''}{'+' + c['hold']['name'] if c.get('hold') else ''}" for c in tpl.get('cast', []))
        lines += [f"## {sh['id']}  @{t:.2f}s  {sh.get('place', '')}  {sh.get('look', '')}  {'manual' if not sh.get('auto') else tpl.get('kind', '') + '/' + str(tpl.get('cam', ''))}",
                  f"- line: {sh.get('line', '')}", f"- beat: {json.dumps(B.get(sh['id'], {}), ensure_ascii=False)}", f"- cast: {cast}  prop: {(tpl.get('prop') or {}).get('name', '')}",
                  f"- image: {img}", '']
    open(os.path.join(out, 'index.md'), 'w', encoding='utf-8').write('\n'.join(lines))
    print(f'RESULT ok {len(S)} shot(s) -> build/audit/index.md (images in build/stills)')


if __name__ == '__main__':
    main()
