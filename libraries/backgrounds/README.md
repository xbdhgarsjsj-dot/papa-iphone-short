# Backgrounds

All `.js` files here load by themselves. Each set is a function of time that returns SVG. Wrap it: `bg(yard(t,{key:0}),{k:1.3,b:5})`, where `k` is zoom and `b` is blur (0, 3, 5 or 7).

| File | Sets |
|---|---|
| `home_sets.js` | `yard` (courtyard; `now:1` = repainted teal), `lane`, `kitchen`, `store` (night store room) |
| | Props: `moto`, `keyProp`, `keyHook`, `marksheet`, `paperS`, `laddoo`, `thali`, `trunkBack` and `trunkFront`, `lantern`, `photo`, `stove`, `doorTeal`, `tulsi` |
| `balli_sets.js` | `kirana` (shop inside), `shopFront`, `gully` (dusk street), `alley`, `chase` (scrolling street), `roof` |
| | Props: `counter`, `soundbox`, `nakadSign`, `jar`, `box`, `tin`, `bin`, `crate`, `parapet` |

`lighting.json` lists the moods. Mood values are in `MOOD` in `scripts/engine/stage.js`.

A new set needs three depths, one landmark and no ink lines in the far view. Keep it in the project as `lib_<name>.js` until the user agrees to lock it.
