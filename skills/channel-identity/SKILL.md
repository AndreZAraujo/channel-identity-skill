---
name: channel-identity
description: Build the visual and sound identity of a new YouTube channel (especially animated or faceless explainer channels) one decision at a time, from tone and stroke style through palette, typography, host, cast, charts, motion, sound, logo and thumbnails, by rendering the same test scene with a single variable changed and letting the user pick. Use when someone wants to create or rethink a channel's look, mascot/host, style guide, branding, or says things like "help me define my channel's identity", "I want a channel like X but with my own style", "what should my channel look like".
---

# Channel identity

Help the user decide a channel's identity in a fixed order, one variable per step.
At every step you render the same test scene several times. Each render changes only
the variable being decided. The user picks, and the pick becomes the base for every
later step. Option rounds stay concrete because the user is always comparing images,
videos or audio, never abstract adjectives.

## Ground rules

- **One variable per step.** Hold everything else at the current decisions. If two
  things change between options, the user can't tell which one they are reacting to.
- **Show, don't describe.** Every option is a render: a still for visual steps, a
  6-second MP4 for motion, and an MP4 with audio for sound.
- **3–4 options per round**, lettered A–D. Each option gets a name, one sentence and
  1–2 pros and cons. After the options, give **one recommendation with the reason**,
  then say how to answer ("send a letter or a combination").
- **Reference channels give rhythm, not looks.** If the user names a channel they
  admire, borrow its pacing and structure. Never copy its look, characters or name.
- **Lock decisions as receipts.** Record what was chosen, the rules that follow from
  it (e.g. "numbers in mono, opinions handwritten") and what was rejected and why.
  The rejections matter: they stop you proposing the same thing again.
- **Persist the decisions.** Keep a decisions file or memory entry updated after
  every step, plus the identity notebook (see below), so the process survives
  context resets and new sessions.
- **Reopen, don't override.** If a later pick conflicts with an earlier step (e.g. a
  neon host on a paper background), say so, mark the earlier step as "in revision"
  and decide it again explicitly.

## Before step 1: intake

Ask briefly, then start. Don't make the intake a questionnaire.
- Reference channels (what they like about them: pacing, humour, density?)
- Language and market (it changes slang, number formats and cultural references)
- Topic and how much the audience already knows
- Production reality: who animates, with what, how many videos a month
- Music budget (free library, paid library, or commissioned)

## The steps

| # | Step | What varies | Render |
|---|------|-------------|--------|
| 1 | Tone and audience | voice, depth, language | text options, no render |
| 2 | Stroke style | how lines and fills are drawn | 4 stills |
| 3 | Background | surface behind everything | 4 stills |
| 4 | Palette | colour tokens | 4 stills + swatches |
| 5 | Typography | title / label / data fonts | 4 stills |
| 6 | Host | the recurring presenter | rounds of 4–12 character cards |
| 7 | Recurring cast | side characters, villains, props | character cards + a lineup |
| 8 | Charts and annotations | how information is shown | 4 stills |
| 9 | Motion and rhythm | easing, cut cadence, transitions | 6 s MP4s |
| 10 | Sound | music bed, SFX, sonic logo | MP4s with audio |
| 11 | Name, logo, avatar, banner | brand marks | stills at real sizes |
| 12 | Thumbnail template | layout and text rules | stills at 1280×720 and at small size |
| → | Pilot | everything together | a 1–3 minute video |

The order runs from the foundation to the visual world, then characters, then
information, then time, then packaging. Each step needs the ones before it: a
palette can't be judged without the background, and a host can't be judged without
the palette. See `references/steps.md` for what each step fixes, typical option sets
and the pitfalls seen in practice.

## How a round works

1. Update the test scene so it reflects every decision so far.
2. Build 3–4 options for this step's variable (more on request; see "widening" below).
3. Render them:
   - stills: `node scripts/render_frames.mjs "<file:///…/scene.html?params>" <outDir> --still`
   - motion: `node scripts/render_frames.mjs "<url>" <outDir> --secs 6 --fps 30`, then
     `ffmpeg -framerate 30 -i <outDir>/f_%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 22 -movflags +faststart out.mp4`
   - sound: write a cue sheet for the motion test, then `python scripts/sfx.py cues.json out.wav`
     and mux it onto the motion MP4 with ffmpeg (see the docstring in `sfx.py`).
4. Look at every render yourself before showing it. Check for overlapping labels,
   gaps between body parts, text that is unreadable at 25 % size, and outlines that
   vanish into the background. For frames with text or charts, also run
   `node scripts/layout_check.mjs "<url with {id}>" <outDir> <ids…>` (the page loads
   `scripts/layout_probe.js`): it measures every text in real pixels against the type
   scale, flags labels on top of data or of each other, and the largest empty area.
5. Add the round to the notebook and publish or open it. Reply with a short summary
   of the options and your recommendation.
6. When the user answers, turn the section into a receipt and save the decision.

### Reading the user's answer

- **A letter:** lock it.
- **A combination** ("A, but with C's transitions"): lock the combination and write
  the rule down exactly as stated.
- **Partial dislike** ("B, but that whoosh sounds like paper"): lock the rest and run
  a small round on only the disliked detail, with 3 alternatives.
- **"I don't like any":** widen. Change archetypes, not variations. Show 10–12
  different kinds of thing (people, objects, animals, abstract symbols). Then narrow:
  "3 very different styles of each favourite".
- **They name a real person** as a host idea: draw an original character inspired by
  the type, not a caricature, and say why (likeness and estate issues; sensitive
  biographies).

## Tools in this skill

- `scripts/scene-kit.js`: canvas toolkit. It covers stroke styles (vector, marker,
  chalk, paper), backgrounds, palette and font presets, shape helpers, `withRim` (a
  light halo that keeps dark outlines visible on dark backgrounds) and easing.
- `assets/test-scene.html`: a reference scene with a host, a chart, an annotation, a
  reacting character, a speech bubble and props. Every option is a URL parameter, and
  it exposes `renderFrame(t)` for motion tests. Replace the subject with the
  channel's own, but keep one scene for the whole process.
- `scripts/render_frames.mjs`: headless Chrome over CDP with no npm dependencies. It
  writes stills or frame sequences.
- `scripts/sfx.py`: synthesizes effects (pop, boing, ticks, thud, scribble, chirp,
  tape stop…) and music beds (lo-fi, ragtime, tension) from a cue sheet. These are
  sketches for picking a direction. The final music should come from a library
  licensed for YouTube, and you should tell the user so.
- `scripts/check_names.py`: checks channel-name candidates. For each name it looks
  up the YouTube @handle, runs a YouTube channel search and checks whether the .com is
  registered. Run it before showing any name.
- `assets/notebook-template.html`: the identity notebook page (rail, receipts, option
  grid, recommendation, how to answer).

Requirements: Chrome or Chromium, Node 22+, ffmpeg, Python 3 with numpy.

## The identity notebook

A single HTML page that grows one section per step. Its rail shows every step as
decided, now or in revision. Decided steps collapse into receipts, and earlier
option rounds stay available in `<details>`. If your environment can publish pages
(e.g. Claude artifacts), publish it and update the same URL each round. Otherwise
keep it as a local file and open it. Conventions are in `references/notebook.md`.

## What the user has at the end

- the notebook, with every decision and the reasons behind it
- a style guide: palette tokens, fonts and their roles, stroke rules
- character sheets for the host (expressions and states) and the cast
- a motion and sound spec: cut cadence, which transition is used when, the SFX list,
  the music direction
- logo, avatar, banner and the thumbnail template
- a pilot that uses all of it

See `references/lessons.md` for mistakes worth avoiding. Each one came up in a real run.
