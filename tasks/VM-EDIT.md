# VM-EDIT: Animate ten scenes in portrait and landscape

| | |
|---|---|
| Kind | build |
| Worth | 288,000 UBAI |
| Time limit | 24 hours |
| Depends on | none |
| Allowed paths | `film/**` |
| Packages | none |
| Tests to pass | `tests/public/edit.test.mjs` |

Content Corner idea 7 · hm-7-scenes · 310171ced9a96f55265327f14786738c584e8436

Deliver portrait 1080 × 1920 and landscape 1920 × 1080 at 30 frames per second.

## Member choices

Advertisement · Both

Let the viewer see the benefit in the opening shot. Prove it before the last frame. Keep the daylight warm and the narrator lightly amused.

Compose portrait and landscape separately around one read. Plan the text and action for each frame.

Treat the 116-second storyboard as a guide. Follow the full natural read in both layouts.

Keep all 195 signed words. Let questions lift. Move the pictures, captions and music around one steady read. Never retime the voice. Return word changes for author approval.

## Film direction · HANS Society

**Open** · Liv puts back a second bag of ice. Follow the striped cup back to Mateo’s sketch. Reveal the white H with HANS Society when his agent joins.

**Close** · Let Mateo pour. Liv shares the app. Hold the white H and “Build it. Launch it. All with HANS Society.” above “www.joinhans.io” on navy. The invitation itself carries the last spoken words. Keep the address and credit silent.

**Use this credit** · “A HANS Society film”

Set HANS Society in Unbounded Bold. Keep a quarter of the emblem’s width clear on each side.
Flag conflicts with signed material for review. Use these references without embedding external files.

- Official UBAI coin · https://app.joinhans.io/assets/brand/hans/ubai-token.svg
- HANS emblem · https://app.joinhans.io/assets/brand/hans/hans-mark.svg
- Pearl · https://app.joinhans.io/assets/brand/v2/pearl/pearl-poster.webp
- HANS mark for dark backgrounds · https://app.joinhans.io/assets/brand/hans/hans-mark-white.svg

Read `design/README.md` for the striped cup, two taps, missing pour and closing frame. Use `design/opening.json` when the agent joins Mateo in Scene 2. The wide versions are in `design/landscape/`. Adapt placement and key times to the shot. Keep the signed story and the final credit.

Animate the full film in the numbered files under `film/`. Keep one visual language and make every transition land.
For both formats, draw a second composition in `landscapeLayers` for each scene. Check it against the portrait
composition at the same frame. Keep the cut, timing, captions and sound identical. Keep the signed words in the caption list. Time the cues to the natural read and add effects, music and silence to the sound list. The player handles each layout’s caption breaks and holds.
Read the signed overview, storyline and scenes in `source/` as creative reference only. Follow the format in `SPEC.md`.
Use only the fictional people in the story.

Keep the hook moving. At the first natural product introduction, show `design/hans-mark.json` alongside the
approved product name in the shot. Use one official `design/ubai-token.json` on the tester’s sheet in Scene 7, after approval. Show no amount or transfer.

Hold the invitation, address, mark and credit through the last frame. Use the supplied `design/closing.json` group last. It already includes the official H and “A HANS Society film”.
Shift all key times, including nested keys, together when a drawing changes scenes. Preserve the hidden first pose of a later entrance.
For a mid-scene entrance, add the earlier zero-opacity key described in `SPEC.md`. Flag missing art or an unclear destination for HANS. Never guess.

Use the page-viewing step to watch each requested layout in `/site/` from beginning to end at phone size. Check every caption, the first and
last frames, and the movement through the cuts. Fix what you see. The preview is silent. Read the captions aloud
as whole sentences and flag any awkward timing. Time the cues for the studio. Include no recordings, binaries,
scripts or external assets.
