# Lessons from real runs

Each of these happened in a real run. They are worth checking before you show a round.

## Process

- **Users reject the first host round more often than not.** Don't defend it. Widen
  to 10+ very different archetypes, then narrow on the favourites.
- **Styles outside the locked look are useful as probes, but can backfire.** A user
  picked a neon host, then disliked the neon world once it was applied to everything.
  When an option would force earlier steps to change, say so before they pick, and
  render the consequence (the whole scene in that style), not just the character.
- **Write rules exactly as the user states them.** "Whip pan as default, accent-colour wipe
  for relevant topic changes, zoom for important charts" is a spec. Don't paraphrase
  it into "transitions: mixed".
- **Don't state facts about the reference channel you haven't measured.** A cut
  cadence quoted from memory turned out wrong. Measure it (count cuts in a sample)
  or leave it out.

- **Validate names before showing them.** A first round of six unchecked names was
  rejected. The second round showed only names that had passed the handle, channel
  search and domain check (`check_names.py`), with the result next to each name.
  About half of 50 brainstormed names were already in use.

## Visual

- **Dark outlines vanish on dark backgrounds.** Use a light rim around characters
  (`withRim`) and light free-standing lines (limbs, axes).
- **Floating heads.** Procedural characters often leave a gap between head and body,
  so add a neck. Look at every card at full size.
- **Overlapping labels** appear as soon as content changes. Re-check every render,
  not just the first.
- **Dot-matrix and LED text** need a coarse grid and big letters, or they turn into
  noise at thumbnail size.
- **Test at small size.** Scale every option down to ~25 % and check it still reads.
- **Storyboard frames came out with 12–20 px text and half-empty layouts**, and the user
  stopped the review. Every frame passed a look at full size on a monitor; on a phone held
  upright the same text was 4–6 px. Measuring fixed it: a probe that records every text's
  real pixel size and box, the data points of each chart, and the largest empty rectangle
  in the safe area (`scripts/layout_probe.js` + `layout_check.mjs`). After a type scale
  (floor 28 px at 720p, headlines 36+, key numbers 56–110) and fewer words per frame, all
  35 frames passed and read on a phone.
- **"Fills the frame" needs a better measure than a bounding box.** A thin row of blocks
  spanning the width covered 100 % of it while most of the frame was empty. The largest
  empty rectangle (over 20 % of the safe area fails) catches it.
- **Draw after the page has loaded every script.** Drawing on `document.fonts` alone ran
  before later scripts when the fonts were cached, and frames came out black now and then.
  Wait for `window.load` as well.

## Characters

- **Real people:** draw an original type inspired by them rather than a caricature.
  It avoids likeness issues and keeps the character reusable. Some biographies are
  also sensitive (for example, a famous trader whose life ended tragically).
- **Slang doesn't travel.** A Brazilian finance term for small retail investors
  ("sardinha", sardine) isn't used in the US, where people say "retail" and use
  "whale" for big players. Check the target market's vocabulary before naming the
  cast.
- **No real brands or logos** in recurring characters. Use generic stand-ins such as
  a chip labelled with a made-up model name.
- **Measure the cast, don't eyeball it.** Draw each character alone at the same scale,
  record its height, and keep a size table plus a shared foot line. Scaled by eye, two
  characters came out visibly smaller and the user noticed straight away.
- **Rig the host early.** Idle glances, blinks, a mouth driven by the voice's word
  timings and a few arm poses. A static host drawing read as "a paper cut-out" once it
  had to carry a whole video.
- **Fixed base, themed costume.** Keep the host's body, colours and silhouette, and change
  only the outfit per episode (a judge's robe, a detective's coat). Recognition survives
  and the topic shows.
- **Group the cast by role.** Who tells the story, who acts in the market, and the forces
  of mood can each get their own drawing family, so the viewer reads roles at a glance.
- **Turn the hand along the arm.** A cartoon glove drawn by one fixed function is always
  upright (cuff down, fingers up). On an arm that hangs down, the arm then enters through
  the fingers and the hand reads as upside down; the user caught it on a new character
  after it had slipped through two videos on the host's resting hand. Draw every hand
  with one helper that takes the elbow and the hand point and rotates the glove so the
  cuff faces the elbow and the fingers point away from it. Use it in the base drawings
  and the option sheets, not only in the animated rig, so new characters inherit it.
- **Keep the signal colours for the signal.** If the host's body already changes colour
  with the market (green up, red down), an accessory in those same colours competes with
  it, and a red-and-green scarf reads as Christmas. Give accessories neutral or brand
  colours and save seasonal colours for seasonal episodes.

## Motion and sound

- **Iris-out reads as a children's cartoon** to many adult-audience creators.
- **Noise whooshes can sound like paper being dragged.** Alternatives that fit a
  lo-fi bed: a tape stop, a digital chirp, a key click.
- **You can't hear the audio you make.** Check timing with waveform plots and RMS
  levels per segment, and tell the user to listen with sound on.
- **Generated music has catches.** An AI music service's section-by-section mode didn't
  guarantee an instrumental, and a voice crept into the background. Original music
  synthesized in code, or public-domain melodies, avoids both that and licensing
  questions; library music licensed for YouTube is the other safe route.
- **Listeners reject synthesized sound effects** ("they hurt the ears"). Use short real
  recordings (CC0 or public domain, with a sources list), quiet, placed in the breaths
  between lines.
- **Keep the music bed steady and low.** About 17 dB under the voice, never dropping to
  silence, no ducking, swings of 3 dB at most. Rises and silences mid-sentence were the
  first thing the user complained about.
- **Show loudness as "how loud" bars, not "dB below the voice".** A column of "dB below"
  numbers was read backwards: asking for "20 dB" meant "quieter".

## Packaging

- **Thumbnail checkers are noisy.** Small changes moved a score by about 25 points, and
  the advice contradicted the image (asking for a split screen on a split screen, an arrow
  on an image with a huge arrow). Good for catching big problems; stop after two rounds or
  when the score stops rising. The platform's A/B test is the real judge.
- **What scored in two runs:** a sign/LED-board template scored best on the first try and
  a chart-only template worst both times. Scores rose with a big character whose face is
  lit by a spotlight, a dark clean background, numbers on solid labels with white text,
  a split screen for comparisons and a thick arrow or circle on the key element.
- **Keep the right-hand corners clear:** hover icons sit top right and the duration badge
  bottom right.
- **Upload a 1440p master.** A 1080p upload gets the platform's weaker encode; upscaling or
  re-rendering to 2560×1440 at the end gives the better one, also for 1080p viewers. Keep
  every review round on the fast render and do this once, when nothing else changes.

