#!/usr/bin/env python3
"""tools/yield_report.py (4.7.0) - what did each agent run buy per 100k tokens, and should the next one run at all?

  python tools/yield_report.py --project <slug|path>               table from story/token_ledger.md; ends with RESULT ok|stop
  python tools/yield_report.py --project P --min 0.5               change the stop line (default 0.5 shots fixed per 100k tokens)

Ledger line (one per agent run, appended by the agent): `| <bid> | <tool calls> | <done>/<total> | <0 red yes/no> | <qcIgnore> | <tokens_k> | <fixed> |`
  tokens_k = the agent's total tokens in thousands (the harness prints it when the agent ends); fixed = shots that now pass (fix rounds: re-audit result).
Older 5-column lines still count as runs; only the lines with tokens_k and fixed give a yield.
me-doa-2 (2026-12-11): the fix round passed 38 of 154 shots (25%) at roughly 2M tokens: about 1.9 shots per 100k at the start, far less for the last agents; nobody
looked at the yield until the 5-hour limit was hit. Rule: two fix-round agents in a row under the line = stop the round, use the fallback or ask the user.
"""
import argparse, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--project', required=True); ap.add_argument('--min', type=float, default=0.5); a = ap.parse_args()
    P = a.project if os.path.isdir(a.project) else os.path.join(ROOT, 'projects', a.project)
    f = os.path.join(P, 'story', 'token_ledger.md')
    if not os.path.exists(f): sys.exit('RESULT ok no ledger yet (story/token_ledger.md)')
    rows = []
    for line in open(f, encoding='utf-8'):
        c = [x.strip() for x in line.strip().strip('|').split('|')]
        if len(c) < 5 or c[0].lower() in ('bid', 'agent', '---', '') or set(c[0]) <= set('-: '): continue
        tok = float(c[5]) if len(c) > 5 and re.fullmatch(r'[\d.]+', c[5]) else None
        fx = float(c[6]) if len(c) > 6 and re.fullmatch(r'[\d.]+', c[6]) else None
        rows.append((c[0], c[2], tok, fx))
    print('| run | done/total | tokens k | fixed | fixed per 100k |\n|---|---|---|---|---|')
    ys = []
    for r in rows:
        y = (r[3] / (r[2] / 100)) if r[2] and r[3] is not None else None
        if y is not None: ys.append((r[0], y))
        print(f"| {r[0]} | {r[1]} | {r[2] if r[2] is not None else '?'} | {r[3] if r[3] is not None else '?'} | {f'{y:.2f}' if y is not None else '?'} |")
    tot_t = sum(r[2] for r in rows if r[2] and r[3] is not None); tot_f = sum(r[3] for r in rows if r[2] and r[3] is not None)
    if tot_t: print(f'total: {tot_f:.0f} shots for {tot_t:.0f}k tokens = {tot_f / (tot_t / 100):.2f} per 100k')
    last2 = [y for _, y in ys[-2:]]
    if len(last2) == 2 and all(y < a.min for y in last2):
        print(f'RESULT stop the last two runs fixed under {a.min} shots per 100k tokens: end the fix round, use the fallbacks, or ask the user')
    else:
        print(f'RESULT ok {len(rows)} run(s), {len(ys)} with a yield')


if __name__ == '__main__':
    main()
