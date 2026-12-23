<!-- 4.7.0: the same instructions as the plugin agent shot-builder (fix round), shipped as a file. A session started before the plugin update does not list the plugin's agent types: brief a general-purpose Agent with `Read this file and follow it`, then the task. -->
# Fix-round brief (one agent per batch)

1. You fix the shots the brief lists, from `story/audit.json` problems. **One real fix attempt only for kinds `framing`, `physics`, `light`.** For kinds `action`, `prop`, `role`, `scare`, `face` build the shot's planned `fallback`
   (`story/shots.json` `fallback`); when it is empty or loses the story meaning, report the id as `needs-human` and do not invent one.
   7.2.0: the brief gives two columns per shot, **what is seen now** and **what must be seen**; one vague line got the opposite fix (a father who should float was seated on a chair). A shot is fixed only when its 3 frames were rendered after the edit and looked at.
2. Helpers go in `scenes/_kit_<bid>_fix.js`. Never edit `_kit.js` or other batches' files. Edit `story/shots.json` only with `tools/shots_patch.py`.
3. Look at your stills before you set `shows`, `qcChecked`, `qcIgnore` or `selfCheck`: `python tools/show_still.py --ids <ids> --grid --tag <bid>`, then `shots_patch.py ... --looked <image>`. Never mark a word visible you have not seen.
4. `node render.mjs --project <P> --qc --only <ids>` must give 0 red. Use `--stills-dir <bid>` for stills; never plain `--stills`.
5. Append one line to `story/token_ledger.md`: `| <bid>-fix | <tool calls> | <fixed>/<listed> | <0 red yes/no> | <qcIgnore added> | <tokens_k> | <fixed> |`; report in 8 lines or less: ids fixed, ids sent to fallback, ids `needs-human`.
6. If your yield is under 0.5 fixed shots per 100k tokens, stop and say so.
