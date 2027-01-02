# Characters

`person(CAST, state, t)` draws a whole figure from one rig. All sizes are in D, the head diameter.

| File | Cast |
|---|---|
| `marksheet_cast.js` | `GUDDU`, `GUDDU_A` (adult), `PAPA`, `PAPA_O` (old), `MUMMY`, `BETA`, `DADA` |
| `balli_cast.js` | `SHARMA`, `BALLI`, `YAAR`, `BCHOR`, `BSANT` |

`GUDDU` here is only a name in the marksheet story. It is not the character of the separate Guddu-style skill.

**State:** `D, x, y` (head centre), `face` 1 or -1, `rot`, `ex` (expression), `gaze [x,y]`, `curve` (smile), `blink [times]`, `nods [times]`, `R` and `L` arms `{to:[x,y] in D, pose:'fist'|'open'|'relax'|'point', rot, hold}`, `noleg:'reason'` (a plain `noleg:1` is refused), `still`, `legs {g}`.

`back:1` marks a blurred person behind others. `allow:{cut:'reason'}` accepts one finding of the rig check.

**Ready poses:** `...acts('point')`, or `acts('point',-1)` when facing left. **Safe positions:** `place([1,.9],{zoom:1.06})` gives `D, x, y` for each person. Both are explained in `agents/agent_rig_pose.md`.

**New person:** copy a cast constant into the project's `lib_cast.js`; change hair, palette, clothes and one identity mark. Keep the ratios of `STYLE_SPEC.md`. The `name` is the speaker code used in `CAPS`.

`expressions.json` lists the moods the rig knows. `poses.jpg` shows every ready pose.
