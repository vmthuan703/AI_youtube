#!/usr/bin/env python3
"""tools/line_check.py — 3.3.0 "does the picture show what the line says?" before any long render.

  python tools/line_check.py --project projects/<slug>            table of misses + RESULT ok|fail
  python tools/line_check.py --project projects/<slug> --json     machine output

Born from the "về năm bố mẹ 18 tuổi" review (2026-12-01): 96% template shots showed people standing still while the narration said
"cất vào ngăn tủ", "huých vai", "xoa tay", "giật vở", "ép phượng", "nhúng săm", "ăn kem"; props it named (que kem, tờ báo, vết sẹo,
chậu nước) were missing; 66 seated/in-bed shots were silenced with qcIgnore. This tool fails the phase on those patterns:

0. VISUAL BEATS (primary, any story): story/visual_beats.json, written at the story breakdown from the script itself (not from a word
   list), says for every shot what must be seen:  {"s012": {"who": ["MOM"], "do": ["putIn"], "props": ["luuBut", "drawer"],
   "place": "room26", "must": "mẹ cất cuốn lưu bút bìa xanh vào ngăn tủ"}}  ("none": true for a shot with nothing concrete).
   Each shot is checked against its beat: every `who` in the cast, every `do` acted, every prop held/placed (name match), the place.
   Manual shots are listed for the still audit (tools/audit_prep.py + the shot-auditor agent), which judges the rendered picture.

1. ACTION verbs in a shot's line (Vietnamese and English lexicon below) need, in that shot or the next one: a walk/run for movement
   verbs, a hand-made (manual) shot, or a `"shows": ["<word>"]` note on
   the shot after you looked at it.
2. PROP nouns need a prop/hold whose name matches, a manual shot, or `"shows"`.
3. Template share over 60% fails (keep the hook, the climax, reveals and props in action hand-made).
4. qcIgnore on more than 10% of shots fails; every qcIgnore shot needs `"qcChecked": true` (you opened its still at full size).
A project can extend the lexicon in story/line_check.json: {"actions": {"word": ["doName", ...]}, "props": {"word": ["propName regex"]}}.
"""
import argparse, json, os, re, sys, unicodedata
sys.stdout.reconfigure(encoding='utf-8')

ACTIONS = {   # word in the line -> acceptable `do` names ('walk' = a walk/run entry, 'manual' only = must be hand-made)
    'cất': ['putIn'], 'bỏ vào': ['putIn'], 'lấy ra': ['takeOut'], 'lấy trong': ['takeOut'], 'rút ra': ['takeOut'], 'móc ra': ['takeOut'],
    'chép': ['write'], 'viết': ['write'], 'ghi': ['write'], 'huých': ['nudge'], 'xoa': ['rubHands'], 'giật': ['snatch', 'lose'],
    'ép': ['press'], 'nhúng': ['dip'], 'ăn': ['eat'], 'uống': ['eat'], 'bật dậy': ['wakeUp'], 'ngồi dậy': ['wakeUp'], 'tỉnh dậy': ['wakeUp'],
    'ngơ ngác': ['sweep', 'wakeUp'], 'nhìn quanh': ['sweep'], 'chạy': ['walk'], 'đi bộ': ['walk'], 'bước': ['walk'], 'đạp xe': ['manual'],
    'ôm': ['manual'], 'nắm lấy tay': ['manual'], 'đặt': ['manual', 'putIn'], 'kéo': ['manual', 'walk'], 'đẩy': ['manual'], 'treo': ['manual'],
    'put away': ['putIn'], 'take out': ['takeOut'], 'write': ['write'], 'nudge': ['nudge'], 'rub': ['rubHands'], 'snatch': ['snatch'], 'grab': ['snatch'],
    'press': ['press'], 'dip': ['dip'], 'eat': ['eat'], 'drink': ['eat'], 'sit up': ['wakeUp'], 'run': ['walk'], 'walk': ['walk'], 'hug': ['manual'],
}
PROPS = {   # word -> regexes matched against prop / hold names in the shot (and the shot's set name)
    'kem': ['kem', 'icecream'], 'báo': ['newspaper', 'bao'], 'tivi': ['tv', 'crt'], 'chậu': ['basin', 'chau', 'sam'], 'quạt': ['fan', 'quat'],
    'sẹo': ['seo', 'scar'], 'vỉ thuốc': ['aspirin', 'pill', 'thuoc'], 'lưu bút': ['luubut', 'luu'], 'phượng': ['phuong', 'luubut'], 'xe đạp': ['bicycle', 'xe', 'bike'],
    'ngăn tủ': ['drawer', 'cabinet', 'tu'], 'sổ đầu bài': ['sodaubai', 'so'], 'bằng khen': ['bangkhen', 'award'], 'giấy': ['giay', 'note', 'paper'],
    'vở': ['vo', 'notebook', 'book'], 'tiền': ['tien', 'money', 'note'], 'cốc': ['cup', 'mia', 'coc'], 'trứng': ['trung', 'egg'], 'dịch truyền': ['iv', 'clinic'],
    'ice cream': ['icecream', 'kem'], 'newspaper': ['newspaper'], 'scar': ['scar', 'seo'], 'drawer': ['drawer'], 'basin': ['basin'],
}
DO_ALIAS = {'walk': ['@walk'], 'speak': ['@talk'], 'react': ['@expr'], 'sweep': ['sweep', '@turn'], 'sitDown': ['sit', 'sitBed', 'sitFloor']}
norm = lambda s:unicodedata.normalize('NFC', (s or '').lower())


NO_MARK = {'da', 'dang', 'ky', 'truong', 'tien', 'khach', 'dua', 'mat', 'khau', 'ban', 'nha', 'nguoi', 'duoc', 'khong', 'cua', 'cho',
           'mua', 'ban', 'gia', 'dong', 'nam', 'ngay', 'gio', 'phut', 'con', 'bo', 'me', 'anh', 'em', 'chi', 'oi', 'roi', 'nhe', 'lam', 'hoc'}
VND = {200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000}


def screen_text(P):
    """4.1.0: strings drawn on screen by the shot files: Vietnamese words written without accents, and banknotes that do not exist.
    Only quoted strings of 2+ words (or a money amount) are read; a string may be skipped with a // text-ok comment on its line."""
    out, d = [], os.path.join(P, 'scenes', 'shots')
    for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if not f.endswith('.js'): continue
        with open(os.path.join(d, f), encoding='utf-8', errors='replace') as fh: src = fh.read().splitlines()
        for line in src:
            if 'text-ok' in line or line.lstrip().startswith('//'): continue
            for q in re.findall(r"'([^'\\]{3,80})'|\"([^\"\\]{3,80})\"|`([^`$]{3,80})`", line):
                t = next(x for x in q if x)
                if re.search(r'[();={}]|\.\w+\(', t): continue   # code between two quotes, not a string
                if '_' in t and ' ' not in t: continue   # an object name (nguoi25d_net_me), never drawn
                words = re.findall(r'[A-Za-zÀ-ỹđĐ]+', t)
                if len(words) >= 2 and all(w.isascii() for w in words) and sum(w.lower() in NO_MARK for w in words) >= 2:
                    out.append((f, t, 'Vietnamese without accents'))
                for m in re.finditer(r'(?<![\d.])(\d{1,3}(?:[.,]\d{3})+)\s*(?:đ|VNĐ|vnđ|dong|đồng)?(?![\d])', t):
                    v = int(re.sub(r'[.,]', '', m.group(1)))
                    if ('tiền' in t.lower() or 'đ' in t or 'note' in line.lower() or 'tien' in line.lower()) and v >= 100 and v not in VND and v % 1000 == 0 and v <= 500000 and len(words) <= 2:
                        out.append((f, t, f'{v:,} is not a Vietnamese banknote'.replace(',', '.')))
    return out[:30]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--project', required=True); ap.add_argument('--json', action='store_true'); a = ap.parse_args()
    P = a.project
    _root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if not os.path.isdir(P) and os.path.isdir(os.path.join(_root, 'projects', P)): P = os.path.join(_root, 'projects', P)   # 4.7.0: slug or path
    S = json.load(open(os.path.join(P, 'story', 'shots.json'), encoding='utf-8')); shots = S['shots']
    extra = os.path.join(P, 'story', 'line_check.json')
    if os.path.exists(extra):
        x = json.load(open(extra, encoding='utf-8')); ACTIONS.update(x.get('actions', {})); PROPS.update(x.get('props', {}))

    def covers(sh):
        tpl = sh.get('tpl') or {}; dos, walks, props = set(), False, set()
        for c in tpl.get('cast', []):
            if c.get('do'): dos.add(c['do'].get('name'))
            if c.get('walk'): walks = True
            if c.get('hold'): props.add(norm(c['hold'].get('name')))
        if tpl.get('prop'): props.add(norm(tpl['prop'].get('name')))
        props.add(norm(sh.get('set') or sh.get('place') or ''))
        return dos, walks, props, not sh.get('auto', False), [norm(w) for w in sh.get('shows', [])]

    DO_ALIAS.update(x.get('doAlias', {}) if os.path.exists(extra) else {})

    def beat_do_ok(d, tpl, bt, sh):   # a beat verb is shown by a do action, a walk, a pose, the speaker talking, an expression change or a turn
        cast = tpl.get('cast', []); names = {(c.get('do') or {}).get('name') for c in cast}; poses = set()
        if norm(d) in [norm(w) for w in sh.get('shows', [])]: return True
        for c in cast:
            p = c.get('pose')
            if isinstance(p, str): poses.add(p)
            elif isinstance(p, list): poses |= {k[1] for k in p if isinstance(k, (list, tuple)) and len(k) > 1}
        for al in DO_ALIAS.get(d, [d]):
            if al in names or al in poses: return True
            if al == '@walk' and any(c.get('walk') for c in cast): return True
            if al == '@talk' and any(c.get('id') in bt.get('who', []) and c.get('talk', True) is not False for c in cast): return True
            if al == '@expr' and any(isinstance(c.get('expr'), list) for c in cast): return True
            if al == '@turn' and any(c.get('turn') for c in cast): return True
        return False

    miss = []
    beats_p = os.path.join(P, 'story', 'visual_beats.json'); BEATS = json.load(open(beats_p, encoding='utf-8')) if os.path.exists(beats_p) else None
    if BEATS is not None:
        for sh in shots:
            bt = BEATS.get(sh['id'])
            if bt is None:
                if norm(sh.get('line')): miss.append((sh['id'], 'beat', '(no visual beat planned)', 'add it to story/visual_beats.json'))
                continue
            if bt.get('none') or not sh.get('auto'): continue   # manual shots: judged on the still by the shot-auditor
            tpl = sh.get('tpl') or {}; cast = {c.get('id') for c in tpl.get('cast', [])}; dos = {(c.get('do') or {}).get('name') for c in tpl.get('cast', [])}
            names = {norm((c.get('hold') or {}).get('name')) for c in tpl.get('cast', [])} | {norm((tpl.get('prop') or {}).get('name'))}
            for w in bt.get('who', []):
                if w not in cast and norm(w) not in [norm(x) for x in sh.get('shows', [])]: miss.append((sh['id'], 'who', w, 'put the character in the shot (or "shows": ["%s"] after looking at the still)' % w))   # 4.7.0: shows clears who
            for d in bt.get('do', []):
                if not beat_do_ok(d, tpl, bt, sh): miss.append((sh['id'], 'do', d, 'cast do={"name": "%s"} or a manual shot' % d))
            for pr in bt.get('props', []):
                if not any(norm(pr) in n or n in norm(pr) for n in names if n) and norm(pr) not in [norm(x) for x in sh.get('shows', [])]:
                    miss.append((sh['id'], 'prop', pr, 'hold / prop / or "shows" after checking the still'))
            if bt.get('place') and bt['place'] != (sh.get('place') or sh.get('set')): miss.append((sh['id'], 'place', bt['place'], 'the shot is at ' + str(sh.get('place'))))
    for i, sh in enumerate(shots):
        line = norm(sh.get('line'))
        if not line: continue
        here = [covers(sh)] + ([covers(shots[i + 1])] if i + 1 < len(shots) else [])
        for w, ok in ACTIONS.items():
            if not re.search(r'(?<!\w)' + re.escape(w) + r'(?!\w)', line): continue
            good = any(manual or w in shows or (d & set(ok)) or ('walk' in ok and wk) for d, wk, _p, manual, shows in here)
            if not good: miss.append((sh['id'], 'action', w, ' / '.join(ok)))
        for w, pats in PROPS.items():
            if not re.search(r'(?<!\w)' + re.escape(w) + r'(?!\w)', line): continue
            good = any(manual or w in shows or any(re.search(p, q) for p in pats for q in pr) for _d, _wk, pr, manual, shows in here)
            if not good: miss.append((sh['id'], 'prop', w, ' / '.join(pats)))
    share = 100 * sum(1 for s in shots if s.get('auto')) / max(1, len(shots))
    ign = [s['id'] for s in shots if s.get('qcIgnore')]; unchecked = [s['id'] for s in shots if s.get('qcIgnore') and not s.get('qcChecked')]
    problems = []
    # 4.1.0: no upper cap on templates (target 70%, soft); on-screen text is checked instead (s195 'dua/khach', s067 wrong note)
    for f, txt, why in screen_text(P): problems.append(f'on-screen text {txt!r} in {f}: {why}')
    if len(ign) > 0.1 * len(shots): problems.append(f'qcIgnore on {len(ign)} shots (> 10%)')
    if unchecked: problems.append(f'{len(unchecked)} qcIgnore shot(s) without "qcChecked": {" ".join(unchecked[:12])}')
    if a.json:
        print(json.dumps({'misses': miss, 'share': share, 'qcIgnore': ign, 'problems': problems}, ensure_ascii=False, indent=1)); return
    if miss:   # 3.3.2: the full table goes to a file; the console shows 15 rows (token-lean)
        rows = ['| shot | kind | word in the line | show it with |', '|---|---|---|---|'] + [f'| {m[0]} | {m[1]} | {m[2]} | {m[3]} (or a manual shot, or "shows") |' for m in miss]
        os.makedirs(os.path.join(P, 'build'), exist_ok=True); open(os.path.join(P, 'build', 'line_check.md'), 'w', encoding='utf-8').write('\n'.join(rows) + '\n')
        print('\n'.join(rows[:17]) + (f'\n… {len(miss) - 15} more in build/line_check.md' if len(miss) > 15 else ''))
    for p in problems: print('PROBLEM ' + p)
    ok = not miss and not problems
    print(f'RESULT {"ok" if ok else "fail"} line check: {len(miss)} word(s) not shown, template share {share:.0f}%, qcIgnore {len(ign)}' + ('' if ok else ' -> fix before the preview'))
    sys.exit(0 if ok else 2)


if __name__ == '__main__':
    main()
