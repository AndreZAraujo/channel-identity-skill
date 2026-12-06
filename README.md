# Channel Identity: a Claude skill

*[Leia em português](README.pt-BR.md)*

A [Claude Code](https://claude.com/claude-code) skill for building the identity of a
new YouTube channel (look, host, cast, motion and sound) **one decision at a time**.

At each step Claude renders the same test scene several times, changing only the
thing being decided: the stroke style, then the background, then the palette, and so
on. You pick a letter, the choice is locked, and the next step is drawn on top of it.
By the end you have a style guide, a host and cast, motion and sound rules, brand
marks, a thumbnail template, and a notebook that records why each choice was made.

It was built while designing an animated explainer channel, so it leans towards
animated and faceless channels drawn in code. The process works for any channel.

![The same test scene in four stroke styles](examples/stroke-styles.jpg)

## The process

| # | Step | You compare |
|---|------|-------------|
| 1 | Tone and audience | voices, with sample lines |
| 2 | Stroke style | 4 stills of the same scene |
| 3 | Background | 4 stills |
| 4 | Palette | 4 stills with swatches |
| 5 | Typography | title, label and data font sets |
| 6 | Host | character cards and expression sheets, over several rounds |
| 7 | Recurring cast | side characters, a lineup, storyboard frames |
| 8 | Charts and annotations | ways to show information |
| 9 | Motion and rhythm | 6-second videos |
| 10 | Sound | the same video with different music beds and effects |
| 11 | Name, logo, avatar, banner | brand marks at real sizes |
| 12 | Thumbnail template | layouts at full size and at feed size |
| → | Pilot | a 1–3 minute video using everything |

Each round has 3–4 options with pros and cons, followed by one recommendation.
You can answer with a letter, a combination ("B, with C's transitions") or what you
dislike ("I don't like any of these hosts"), and the next round adapts.

## Install

**As a plugin (Claude Code):**

```
/plugin marketplace add AndreZAraujo/channel-identity-skill
/plugin install channel-identity@channel-identity
```

**Manually:** copy `skills/channel-identity/` into `~/.claude/skills/` (or into
`.claude/skills/` inside a project).

Then ask something like *"help me build the identity for my new channel"*.

### Requirements

- Chrome or Chromium, used headless to render the scenes
- Node.js 22 or newer (`render_frames.mjs` uses no npm packages)
- ffmpeg
- Python 3 with numpy (for the sound sketches)

## What's inside

```
skills/channel-identity/
  SKILL.md                    the process Claude follows
  references/steps.md         each step: what it decides, typical options, pitfalls
  references/notebook.md      how the decision notebook page is organised
  references/lessons.md       mistakes seen in real runs
  scripts/scene-kit.js        canvas toolkit: stroke styles, palettes, fonts, rim light, easing
  scripts/render_frames.mjs   headless Chrome renderer (stills or frame sequences)
  scripts/layout_probe.js     records every text drawn on a canvas (real px size, box) and the data marks
  scripts/layout_check.mjs    checks frames: type size floor, text on data or overlapping, empty space
  scripts/sfx.py              synthesized SFX and music beds from a cue sheet
  scripts/check_names.py      name check: YouTube handle, channel search, .com
  assets/test-scene.html      reference scene; every option is a URL parameter
  assets/notebook-template.html
  assets/cues-example.json
examples/                     renders made with the tools above
```

### Try the tools directly

```bash
cd skills/channel-identity
# one still per option
node scripts/render_frames.mjs "file:///$PWD/assets/test-scene.html?s=chalk&b=dark&p=forest&f=scribble" out/chalk --still
# a 6-second motion test, with sound
node scripts/render_frames.mjs "file:///$PWD/assets/test-scene.html?b=terminal&p=graphite&f=scribble&rim=1" out/frames --secs 6
python scripts/sfx.py assets/cues-example.json out/sound.wav
ffmpeg -framerate 30 -i out/frames/f_%04d.jpg -i out/sound.wav -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest out/motion.mp4
```

Result: [examples/motion-test.mp4](examples/motion-test.mp4)

![Test scene on a dark background with rim light](examples/test-scene.jpg)

## Notes

- **Text is measured, not eyeballed.** Most viewers watch on a phone, where a 1280×720 frame
  shows at about 30 %. `scripts/layout_check.mjs` measures every text in real pixels (28 px
  minimum on a 720-px-tall frame) and flags labels on top of the data or of each other, and
  frames that leave too much empty.
- **Inspired by, not copied from.** If you name a channel you admire, the skill takes
  its pacing and structure, never its look or characters.
- **Music:** original music synthesized in code (or public-domain melodies) can ship
  as is; otherwise use music licensed for YouTube (YouTube Audio Library, Epidemic Sound,
  Artlist...) or a composer. Sound effects work best as real recordings, not synthesized.
- **Next: the videos.** Once the identity is set, the companion skill
  [video-production](https://github.com/AndreZAraujo/video-production-skill) takes each
  video from idea to upload in 15 approval steps.
- **No real people or brands** in recurring characters. The skill draws original types instead.

## License

MIT. See [LICENSE](LICENSE).
