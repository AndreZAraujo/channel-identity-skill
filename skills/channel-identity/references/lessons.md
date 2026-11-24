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

## Motion and sound

- **Iris-out reads as a children's cartoon** to many adult-audience creators.
- **Noise whooshes can sound like paper being dragged.** Alternatives that fit a
  lo-fi bed: a tape stop, a digital chirp, a key click.
- **You can't hear the audio you make.** Check timing with waveform plots and RMS
  levels per segment, and tell the user to listen with sound on.
- **Synthesized music is for direction only.** For publishing, use a library
  licensed for YouTube or commission a composer, and tell the user so.
