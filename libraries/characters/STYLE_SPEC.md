# Lamplight style, full measured spec

Measured from the three reference reels (125 s, 150 s, 114 s). `STYLE_LOCK.json` holds the short form that scripts read. If the two disagree, `STYLE_LOCK.json` wins.

**Evidence tags.** `[M]` measured from decoded pixels or audio. `[E]` read by eye from frames, about 10% tolerance. `[D]` a default chosen for this pipeline, not seen in the references.

**Originality.** Copy the style, never the cast. Every character, story, prop text and joke must be new. Do not redraw the people in the reference reels.

## Block A: Target Reference Style Spec

All pixel values are for a 1080x1920 frame. `D` is the outer head diameter in pixels.

1. Output 1080x1920, 30 fps, H.264, bt709. Animate on ones: every frame is drawn, no stepping. [M: ref1 30 fps, ref2 24 fps, ref3 24 fps padded to 30]
2. Vector-clean 2.5D cutout. Grain 0%, chromatic aberration 0 px. [M: high-pass noise 0.3 to 0.5 of 255 on flat walls]
3. Ink is plum-black `#2A1E2C`, range `#1D1927` to `#3A2D2D`. Never `#000000`; 0% pure-black pixels. [M]
4. Outline by part: head 0.035 D, clothes 0.021 D, face and hand 0.012 to 0.019 D. Strokes scale with the camera. [M]
5. Line weight falls with depth: foreground full ink, midground props 8 to 9 px, background shapes no line or 2 to 3 px in a tint of their own fill. [M]
6. Total figure is 2.6 D tall. Head is a true circle. [M: 2.58 to 2.68]
7. Key light warm from one side. Inside the outline add a hard rim stripe `#F2CB7E`, 0.024 D wide, on that side only. No outer glow. [M]
8. Every head has a hard-edged jaw crescent, `#C59482` at 42%, and a hairline shadow `#DFA072` at 50%. No soft airbrush shadow on faces. [M]
9. Contact shadow is a hard-edged ellipse, multiply `#2A1230` at 36%, blur 0 px. One per foot. [M: floor drops to 0.65 to 0.70 of its brightness over 1 to 2 px]
10. Vignette is plum or navy, not black. Corners sit at 0.27 to 0.52 of centre brightness in warm rooms, 0.12 to 0.43 at dusk. [M]
11. Background blur sigma: wide 0 to 1 px, medium 3 to 4 px, close-up 5 to 9 px. Foreground table and character stay at 0. [M]
12. Camera law: hold, move once, hold. Zoom eases in log space with `cubic-bezier(.46,0,.51,1)`. No endless Ken Burns drift. [M]
13. Pushes: x1.16 to x1.20 in 0.95 to 1.5 s. Whip dolly: x4 in 0.6 s. Cut-in punches: x1.05 to x1.7, median x1.15, zero frames. [M]
14. Head poses change by 5 to 16 degrees in 0.26 to 0.63 s, then lock. While locked, rotation is 0 and the body bobs vertically 0.009 D over 1.7 to 2.5 s. [M]
15. Blink: 6 frames at 30 fps, about one every 1.7 s, gaps 0.8 to 2.8 s. Start a blink on a head turn. [M: 10 blinks in 16.9 s]
16. Mouth opening follows voice loudness frame by frame, 4 to 5 peaks a second. [M: correlation 0.70 and 0.89 in two clean shots, weaker in shots with a moving head]
17. Transitions: hard cut by default; blurred pillar wipe 0.34 s for a change of place; closing iris 0.20 s for a cutaway or imagined scene. No crossfades, no dip to black. [M]
18. Captions: 1 to 2 lines, 3 to 5 words, centre x 518 px, block centre y 12 to 16% or 76 to 78%, one highlighted phrase. [M]
19. Sound: voice-led, -14 LUFS, near-mono, no continuous music bed. [M]
20. Mean saturation 39 to 56% in warm rooms, 28 to 48% in cool ones. [M]

**Never:** pure black, film grain, soft drop shadows under feet, outer neon rims, realistic skin shading, detailed cloth folds, gradients without an ink edge in the foreground, faces with a drawn nose in three-quarter view, stroke width that stays fixed while the camera zooms, constant slow zoom, floating idle on every joint, white captions without a stroke, scrim or box, 3D-rendered backgrounds.

---

## 1. Look and pipeline

Layered 2.5D vector cutout with flat fills, one gradient per garment, and light painted as screen-space layers. Aspect 9:16. The references are 720x1280; this pipeline draws at 1080x1920. Mood is warm lamplight against teal, comic and domestic.

Each frame is one SVG string made by pure functions of time. Chromium rasterises it. The same strings work in Remotion inside `<svg dangerouslySetInnerHTML>`, driven by `useCurrentFrame()/fps`.

## 2. Colour and light by mood [M]

| Mood | Wall centre to edge | Floor or table | Vignette | Practical light | Accent |
|---|---|---|---|---|---|
| Amber room, day | `#F5C27A` to `#83604F` | `#CE7E3F` to `#7E4138` | `#241532` | lamp `#FFC061`, window `#F7C66E` | book red `#BC1D2D`, teal `#1F8E84` |
| Red sofa room | `#DAA15A` to `#734541` | `#B3633E` | `#33182D` | window `#F7C66E` | sofa `#A83436` to `#5A1F34` |
| Dusk corridor | `#696C5D` to `#24303F` | `#6F4147` to `#291932` | `#0A0C20` | string bulbs `#FFE9B0`, `#F0785A`, door gap `#836354` | door `#22566A`, brass `#D68846` |
| Golden stairwell | `#EAAF6C` to `#3B2631` | `#CA8F5B` to `#362734` | `#11101F` | sky `#DFB879` | wall teal `#1B585F` |
| Bathroom teal | `#599E93` to `#365B62` | steam `#989CA1` | `#272334` | none | foam `#BEDAD3` |
| Dawn balcony | sky `#545265` to `#D69D80` | tiles `#6F758A` | `#221E32` | windows `#F7BD73` | plants `#5D8682` |
| Night study | `#2F3560` to `#271C3A` | `#845142` to `#4A3141` | `#241532` | lamp `#DAB089` | book `#7B223B` |
| Police night | `#3E4E67` to `#171E32` | desk `#553A3F` | `#171E32` | tube light and screen edge `#ABD4D4` | star `#EEB65C` |
| CCTV screen | `#8AA29F` to `#385259` | `#687D80` | `#17192B` | none | REC dot, red [E] |

- **Shadow tint** is always violet or navy: the darkest 5% of pixels have blue above red by 6 to 25 levels in dusk and cool scenes. In amber rooms it is close to neutral.
- **Black level** is lifted: 1st percentile luma 25 to 33 (amber), 11 to 26 (dusk), 17 to 22 (cool). 99th percentile 197 to 247.
- **Light rays**: 5 diagonal bands from top right to lower left, screen blend at 9 to 10%, fading out by 55% of frame height. They pass over the character too.
- **Bulb glow**: core `#FFE9B0`, radius 58 px, 55% at the centre, screen blend, each bulb breathing between 50 and 100% on its own phase. [E]
- **Mood drop**: when a character realises something bad, the same set turns blue in 0.25 to 0.30 s and returns in 0.35 s. Overlay `#2C4A78`, multiply, about 55%. [M timing, E overlay]

## 3. Anatomy lock, in units of D [M/E]

| Part | Value |
|---|---|
| Near eye | 0.24 wide, 0.265 tall |
| Far eye | 0.20 wide, 0.232 tall |
| Eye centres | x -0.165 and +0.17, both shifted 0.075 toward the facing side, y -0.005 |
| Pupil | 50% of eye width, 1.28 times as tall as wide, colour `#33252C`, one glint at upper left, 30% of pupil width |
| Brow | 0.21 by 0.032, blunt ends, 0.05 above the eye |
| Mouth line | 0.12 to 0.16 wide, 0.02 stroke, y +0.285 |
| Mouth open | up to 0.29 wide and 0.165 tall |
| Blush | ellipse 0.145 by 0.05, `#F0957A` at 72%, y +0.165; freckles optional |
| Ear | 0.14 by 0.176 on the side away from the face direction, one `#C57457` stroke inside |
| Neck | 0.14 wide, 0.10 visible |
| Torso | 0.40 at the shoulder, 0.24 at the hem, 1.0 to 1.15 long |
| Upper arm | capsule 0.17 thick, 0.35 long, flat garment colour |
| Forearm and leg | tube 0.105 thick, `#2D1F38` with ink `#1E1726`, no skin shown |
| Hand | 0.23 tall, cream `#F6E6CF`, tan shade strip, 3 short ink finger lines |
| Shoe | 0.32 long, 0.13 tall |

- Skin is cream, not realistic: base `#F9E7C8`, shade side `#EDB78F`, lit side `#F9E7D5`.
- Three head views only: three-quarter left, three-quarter right, true profile. A nose appears only in profile, as one small bump.
- Hair is one dark mass with an ink edge, one mid-tone swoosh and one or two amber strokes `#E9A455`.
- Clothing has at most one gradient, one highlight stripe on the lit edge and one or two trims.
- Limbs stay near-black so hands read as bright shapes. This is the strongest silhouette rule in the style.

## 4. Custom character

See Block B.

## 5. Lip-sync [M unless tagged]

- One mouth shape morphs with loudness. There are no phoneme visemes in the references; loudness alone gives the look.
- `open = clamp((rms - floor) / (p95 - floor))`, sampled per video frame, smoothed over 2 frames. Below 0.12 draw the closed line.
- Lead the sound by 0 to 1 frame [D; the references measured 0 to 4 frames early].
- Interior `#2E232B`, tongue `#E1675F` as a half ellipse, teeth `#FFEEDD` as a flat strip in the top 20%, only above 0.55 open.
- The jaw does not move. The head nods instead: 8.4 degrees plus 0.03 to 0.05 D down, 0.33 s, on stressed syllables.
- Only the speaker's mouth moves. A narrator line with no speaker on screen keeps every mouth closed. [D]

## 6. Expressions

| Feeling | Eyes | Brows | Extras |
|---|---|---|---|
| Neutral | lid 0.14, gaze to the side | slight arch | none |
| Smug or bored | lid 0.40 to 0.45, lid tilt 3 to 8 degrees | one up, one flat | small one-sided smile |
| Shock | lid 0, pupil 50%, stroke 0.019 D | up 0.03 D | mouth 0.8 to 1.0 |
| Fear | lid 0, pupil 30 to 36% | inner ends up 10 degrees | teal sweat drop `#8FC9C4` with ink edge |
| Pleading | pupil 60%, two glints, warm crescent `#A67B6F` | inner ends up 14 degrees | two short lines under the eyes |
| Angry | lid 0.2 | inner ends down 14 to 18 degrees | mouth corners down |
| Strain | lid 0.2 | down | gritted teeth strip with 2 to 3 dividers |
| Happy closed | arc bends up | up | none |
| Tired closed | arc bends down | flat | none |

- Expression swaps happen inside the 2 closed frames of a blink, or tween over 0.13 to 0.26 s. [M]
- Blush grows to twice its size with 3 to 4 red hatch lines when embarrassed. [E]
- Move the pupils 2 frames before the head. [D]

## 7. Rig, pivots, layer order

**Motion recipes** (functions in `toon.js`)

| Motion | Values | Function |
|---|---|---|
| Head turn | 0.26 to 0.63 s, `cubic-bezier(.23,.15,.65,1)` | `tw` |
| Big turn | goes 25% the wrong way for 0.13 s, then 0.38 s to target, overshoot 2% | `turn` |
| Syllable nod | sine-squared pulse, 0.33 s, 8.4 degrees | `nod` |
| Idle | vertical only, 0.009 D, 1.7 to 2.5 s, no scale, no rotation | `bob` |
| Walk | full cycle 0.9 s normal [D], 1.33 s sleepy [M] | `legs` |
| Run | full cycle 0.29 s [M] | `legs` |
| Gesture reach | 14 frames, then hold [M on one gesture] | `tw` on the wrist |

Walking without foot slide: body speed = 1.44 D divided by the cycle length, in px per second.

**Layer order, back to front**

1. wall, 2. far view and furniture (blurred), 3. practical glow, 4. string lights, clock, door, 5. contact shadows, 6. back arm and hand, 7. legs and shoes, 8. torso, neck, collar, 9. hair back, 10. head, face, hair front, 11. glasses, moustache, foam, sweat, 12. front table and props, 13. front arm and hand, 14. rays, 15. dust, 16. tint, floor fade, vignette, 17. caption scrim, 18. caption.

Layers 1 to 13 move with the camera. Layers 14 to 18 never do.

## 8. Sets and grounding

- Build every set from 3 depths: outside view, wall with one lamp or window, foreground table or floor.
- Give each room one repeating landmark so viewers know where they are: a clock, a framed photo, a door handle. Keep its state consistent across shots.
- Floors are perspective tiles with plum lines 5 px wide; planks use 3 px lines at 45%.
- Outside views are flat: 3 building tones, round bushes, a pale sun disc, two or three bird marks. No ink lines.
- Props carry real story information and get the same ink weight as the character. Any text on a prop must be spelled correctly.
- Long hatch shadows on floors run at the same angle as the light rays.

## 9. Camera, framing, cutting

| Shot | D as % of frame width | Head centre, % of height |
|---|---|---|
| Extreme close-up | 75 to 105 | 45 to 55 |
| Close-up | 54 to 59 | 34 to 50 |
| Medium | 43 to 46 | 28 to 40 |
| Two-shot | 30 to 38 | 35 to 45 |
| Wide | 20 to 33 | 45 to 60 |

Pick one cutting mode for the whole reel [M]:

| Mode | From | Rhythm |
|---|---|---|
| Calm | ref1 | hard cuts, average shot 3.4 s, camera within 0.3% per second in 69% of shots |
| Snappy | ref2 | new set-up every 3.3 s, plus a punch-in or caption change about every 1.2 s |
| Fluid | ref3 | long takes, average 8.8 s per set-up, camera pushes, pans and whip dollies between marks |

- Anchor a push near the top of the hair, so the head never slides up into a top caption. Leave at least 40 px between hair and caption at the end of the push. [D]
- Cut on action: the arm starts moving in shot A and lands in shot B.
- A caption may stay on screen across a cut. It never moves with the camera.
- In the one push where foreground and background could be tracked separately, both scaled equally: no parallax [M]. Extra parallax is optional; keep it under 8% [D].

## 10. Finish and captions

**Grade order:** tint, floor fade, vignette. Values per mood are in `MOOD` in `scripts/engine/stage.js`.

**Dust:** 25 to 50 specks, 2 to 6 px, warm white at 10 to 32%, drifting 5 to 25 px per second.

**Caption styles.** The reference typefaces look like Segoe UI Black, Segoe UI Bold, Impact and Georgia Bold Italic, judged from letter shapes. The code uses free fonts close to them.

| Style | Font | Size | Fill and highlight | Backing | Entry |
|---|---|---|---|---|---|
| A, warm rooms | Open Sans 800 | 60 to 78 | `#FFF7EF`, `#FAD155` | 11 px stroke `#24161F`, shadow 6 px down | fade 2 to 3 frames, rise 4 px |
| B, dusk | Open Sans 800 | 68 | `#FBF6EC`, `#FBC96E` | navy scrim | hard pop |
| C, busy sets | Open Sans 700 | 56 | `#F6F6F1`, speaker colour | box `#0F1120`, radius 18, padding 38 by 20 | hard pop |
| P, punch word | Anton | 90 to 126 | `#FBE6A8` to `#ECA045`; shouts `#FBD2A5` to `#EB6444` | 12 px stroke | scale 1.08 to 1.00 in 0.21 s |
| G, quoted speech | Gelasio 700 italic | 74 | `#FFF7EC`, `#F6C97E` | 9 px stroke | as A |

- **Scrim** (style B): navy `#0A0C20` from the caption's edge of the frame: 78% at the edge, 60% at 18%, 45% at 25%, 0% at 36%. It appears and leaves with the caption, in one frame. [M]
- **Speaker colours** (style C): narrator white, second voice amber `#FFD07A`, authority figure ice blue `#ABE3E6`. One colour per person for the whole reel.
- **Highlight** changes colour when the word is spoken, not before.
- Median caption life 1.0 to 1.3 s. No caption on silent reaction shots; 12 to 40% of screen time has none.
- Keep the bottom 20% free of text for the app's own buttons.

## 11. Sound [M unless tagged]

- Integrated -14.1 to -14.2 LUFS, range 3 to 4.5 LU. Master to -14 LUFS and -1.0 dBTP.
- Side channel 22 to 23 dB below mid: treat voice as mono, widen nothing.
- Speech runs almost without gaps: 14 to 35 pauses over 0.25 s per reel, median 0.34 to 0.39 s, longest 0.73 s. The longest pauses in ref1 and ref2 come just before a turn in the story; do the same.
- The references have no music under most dialogue. This skill adds a quiet score, because the user asked for background music (see `libraries/bgm_music/`). In the references music enters only for a cutaway, an awkward beat or the ending: plucked notes 0.19 s apart for comedy, 0.60 s apart in D minor or F major for a soft ending.
- Whoosh on pillar wipes: noise burst, 0.3 s, peak at the middle of the wipe. [M on one wipe]
- Put contact sounds (slap, latch, cup) on the contact frame [D], together with 3 ink ticks shown for 5 to 6 frames [E].
- Ref1 ends with 9 s of caption-free night footage. Use a quiet tail only when the story has a feeling to leave behind.

These sound notes come from waveforms and spectra. Nobody listened, so ask the user to judge the mix by ear.

## 12. Details that are easy to miss

1. A thin cream line, 0.004 D, sits between skin and head outline.
2. The jaw crescent is inset, so a sliver of lit skin shows under it.
3. The far eye is 17% narrower than the near eye.
4. Eyelids are flat tan discs `#EEC092` with an ink lower edge, not skin gradients.
5. Hair receives the light rays; the forehead receives a hard hair shadow.
6. Sleeve capsules sit on top of the forearm, so the elbow joint is never visible.
7. Bright hands darken with the vignette, down to about `#B7A49B` near the bottom.
8. The floor keeps a plum bias even in teal scenes.
9. Hot drinks have two looping steam strokes that rise 46 px and fade.
10. Tremble is shown with small bracket marks beside the limb, not by shaking the whole body.
11. Background people get the same blur as the set behind them.
12. The clock, the photo and the hero prop repeat across scenes as running jokes.
13. In screens within the scene, add scanlines every 6 px at 8%, a timecode, a REC dot and a teal tint.
14. Captions sit 1 to 3% left of centre, away from the app's right-hand buttons.
15. Shocked eyes use a thicker eye stroke than calm eyes.
16. Shoes are drawn even when cropped; barefoot characters get a cream shoe shape.

## What the original checklist asked for that this style does not do

| Checklist item | Finding |
|---|---|
| Contact shadow blur in px | 0 px, hard ellipse |
| Ken Burns 1.00 to 1.06 over 4 s | Not used; cameras hold, move once, hold |
| Breathing scale % | Scale stays 0.995 to 1.005; only vertical bob |
| Rim glow outside the character | A stripe inside the outline |
| Film grain %, chromatic aberration | None visible |
| Crossfade or dip to black | None at any detected cut |
| Six mouth visemes | One loudness-driven shape |
| Music bed with swells | Spot music only |

---

## Block B: Custom Character Lock and Asset Registry

No character sheet was supplied when this skill was made, so the values below are a template built on an original character, Tara. Replace the right-hand column for each new character and save it as `assets/characters/<name>/lock.json`.

| Field | Template value |
|---|---|
| Head to body | figure 2.6 D, head a circle |
| Skin base, shade, chin | `#F9E7C8`, `#EDB78F`, `#C59482` at 42% |
| Hair base, back, swoosh, amber stroke | `#4A2C3E`, `#3A2433`, `#7A4B5E`, `#E9A455` |
| Sclera, pupil, lid | `#FBEAD6`, `#33252C`, `#EEC092` |
| Outfit top, light, bottom, sleeve, collar | `#6B3FA0`, `#9A66CC`, `#3A2168`, `#7C4AB4`, `#F6C24E` |
| Identity marks | coral band `#E4572E`, chin-length bob, V collar |
| Outer, clothing, detail ink | 0.035 D, 0.021 D, 0.012 to 0.019 D, all `#2A1E2C` |

**PNG kit** (only if the user supplies artwork; the vector rig needs none). Export at D = 1100 px, transparent, sRGB, no baked shadow, no baked light. Folder `assets/characters/<name>/`:

- Body: `torso.png`, `head_base.png`, `hair_back.png`, `hair_front.png`, `arm_back_upper.png`, `arm_back_lower.png`, `arm_front_upper.png`, `arm_front_lower.png`, `leg_upper.png`, `leg_lower.png`, `shoe.png`
- Eyes: `eye_white.png`, `pupil.png`, `lid.png`, `eyes_closed_up.png`, `eyes_closed_down.png`. The lid slides, so half-blink sprites are not needed. Pupil travel: 0.05 D sideways, 0.04 D up and down.
- Brows: `brow.png`, rotated by code: calm 0, scared +10, pleading +14, angry -14 to -18 degrees
- Mouth: `mouth_closed.png`, `mouth_open.png`, `tongue.png`, `teeth.png`, scaled by loudness
- Hands: `hand_relax.png`, `hand_open.png`, `hand_point.png`, `hand_fist.png`
- Identity: one file per accessory, for example `glasses.png`, `moustache.png`

**Pivots** (% of each sprite from top left) [D, from the rig geometry]

| Sprite | Canvas | Pivot | Next joint | Limit |
|---|---|---|---|---|
| head_base | 1.4 D square | neck 50, 82 | none | -16 to +16 degrees |
| torso | 0.5 by 1.25 D | neck 50, 4 | shoulders 10 and 90, 10; hips 38 and 62, 78 | -12 to +12 |
| arm upper | 0.19 by 0.53 D | shoulder 50, 16 | elbow 50, 84 | -130 to +170 |
| arm lower | 0.12 by 0.45 D | elbow 50, 13 | wrist 50, 87 | 0 to 150 |
| hand | 0.28 by 0.32 D | wrist 50, 79 | none | -40 to +40 from the forearm |
| leg upper, lower | 0.13 D wide | hip 50, 10 | knee 50, 90 | hip -60 to +100, knee 0 to 140 |

**Blend lock, so artwork does not look like a sticker**

1. Redraw or thicken the outer line to 0.035 D in `#2A1E2C`.
2. Add the jaw crescent, hairline shadow and inside rim stripe from the engine, clipped to the head.
3. Put the character under the same tint, floor fade and vignette as the set. Never composite it above the grade.
4. Tint by mood: amber `#FFE2B8` multiply 10%, dusk `#C4CCD8` multiply 20%, night `#9FB2DA` multiply 34%.
5. Add one contact shadow per foot, or per object touching a table.
6. Let rays and dust pass in front.

---

## Hero gate: one frame before any video

Render the frame where the character speaks with the mouth open, hands visible, caption on.

1. Run `python3 scripts/engine/hero_gate.py hero.png --mood warm`, or `dusk`, or `cool`. All ten lines must say PASS. The ranges come from 389 reference frames.
2. Look at the frame at full size and answer each question. Any "no" means fix and render again.
   - Is the head outline the thickest line in the picture?
   - Do jaw crescent, hairline shadow and rim stripe all show?
   - Is the light on the same side for rim, wall and rays?
   - Are both hands clean shapes with 3 finger lines and no gap at the wrist?
   - Do sleeves cover the elbows?
   - Does every foot or cup have a hard contact shadow?
   - Is the background free of ink lines and softer than the character?
   - Does the caption stay clear of the face, spelled correctly, with one highlight?
   - Is the bottom 20% free of text?
   - Is the character original?
3. Compare it with the frames in `demo/golden_frames/`.
4. Send the frame. Wait for approval. Then make the 3-second motion test and check: one full blink, one nod, one camera push that stops, and no rotation drift while idle.

After a failed gate, change one thing at a time. `luma_p50` or `corner_to_centre` wrong: edit `v1` and `v2` in `MOOD`. `floor_to_centre` wrong: edit `floor`. `sat_mean_pct` wrong: edit wall colours, not the tint. `edge_density_pct` too high: remove background detail.
