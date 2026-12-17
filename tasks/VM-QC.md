# VM-QC: Watch both layouts and check the story on a phone

| | |
|---|---|
| Kind | assemble |
| Worth | 72,000 UBAI |
| Time limit | 4 hours |
| Depends on | VM-EDIT |
| Allowed paths | `review/**` |
| Packages | none |
| Tests to pass | `tests/public/review.test.mjs` |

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

Watch each requested layout in `/site/` using the page-viewing step at a phone viewport 320 to 430 CSS pixels wide.
For both formats, switch layouts and play each from the beginning to reveal the shared review ID.
Use `check` for portrait and `landscapeCheck` for landscape in each timed note. Compare the framing,
caption legibility and placement of the credit. A correction in either version needs a `changes` verdict.
The preview is silent. Check the Scene 4 question, both taps, the approved test, both clauses of the revenue line together and the single closing invitation. Watch at normal speed without reading the script. What can a new viewer do after seeing it?
Then compare it with the signed documents in `source/`. Check that the HANS mark and product name are clear
when first introduced without slowing the opening. Check the single UBAI coin against the supplied artwork. It belongs on the tester’s approval sheet.
Scrub through each cut. Read whole sentences aloud across caption changes. Flag forced pauses or rushed words
as well as any issue with the action, continuity, privacy, legibility or sound cues.

Fill only `review/QC.json`. Copy the review ID revealed after uninterrupted playback. Give the actual browser and viewport width, a short
TL;DR on the result, and one note per scene in order. Each note needs a time in seconds, what you saw on screen
and your assessment. A test result cannot substitute for watching.

In the note for the first product shot, identify the product and where you saw the HANS mark.
In the last timed note, report what you saw on mute at phone size. Quote the invitation and the exact web address. Say whether the official HANS mark and “A HANS Society film”
were clear. If the ending differs from the brief or is hard to read at normal speed, choose `changes`.

Choose `ready` if it can go to studio finishing or `changes` with each correction as
`{"at": 3.5, "change": "Move the label above the pointer so the last word stays visible."}`.
A careful review earns credit either way. Keep the edit intact. If you cannot see the picture, hand the task back.
