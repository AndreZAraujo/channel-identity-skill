# The steps in detail

For each step: what it decides, what stays fixed, typical options, and what the
receipt should record. Options are examples. Tailor them to the channel's topic and
to what the user has already rejected.

---

## 1. Tone and audience

**Decides:** language and market, topic scope, how much the audience already knows,
and the narrator's attitude.
**Options:** offer 3–4 voices with one sample line each, written about the channel's
real topic. Examples: patient teacher, skeptical friend, deadpan documentary,
hype-free analyst. Combinations are common ("skeptical friend, occasional sarcasm").
**Receipt:** language, topic, audience level, voice and what the voice never does.

## 2. Stroke style

**Decides:** how lines and fills are drawn.
**Fixed:** the scene and its content.
**Options:** marker (wobbly outlines), chalk (grain, hatching), paper cutout (torn
edges, shadows), clean vector (uniform outlines, flat colour). Others: crosshatch ink,
riso print, pixel art, rubber-hose 1930s.
**Note:** add a line on how each style animates and what it costs to produce.
**Receipt:** the style, outline weight, and whether fills are flat or textured.

## 3. Background

**Decides:** the surface behind everything.
**Options:** white, light grid, soft tint, dark (terminal-like), paper texture.
**Watch:** a dark background makes dark outlines disappear. Note it now and solve it
in the host step with a light rim (`withRim`) or light free-standing lines.
**Receipt:** the background, and how charts and characters sit on it (panels? rims?).

## 4. Palette

**Decides:** colour tokens: bg, panel, grid, line, accent, up/positive,
down/negative, highlight.
**Options:** 4 palettes on the chosen background, each with a swatch row. Include one
safe option and one bold one.
**Watch:** near-black backgrounds can merge with the YouTube player bars. Plan a
vignette or centre glow for step 9. Check that the up and down colours still differ
for colour-blind viewers (add ▲▼ symbols anyway).
**Receipt:** the hex values for every token.

## 5. Typography

**Decides:** three roles: title, label (speech and annotations) and data (numbers).
**Options:** sets such as round (one friendly family), terminal (grotesk + mono),
editorial (condensed + sans + mono), scribble (heavy display + handwritten + mono).
**Rule worth proposing:** one role per kind of content, e.g. "data in mono, opinions
handwritten". It gives the viewer a visual cue for fact vs. take.
**Receipt:** the families, weights, case, and a fallback for thumbnail sizes.
**Type scale for video (fix it here, in real pixels):** most views are on phones, and a 16:9
video on an upright phone is about 390 px wide, so a 1280×720 frame shows at ~30 %. On a
720-px-tall frame: nothing under **28 px** (≈ 8.5 px on that phone), headlines and stamps
**36 px or more**, the key number the biggest thing on screen (56–110 px), the source line
**18–19 px** and short enough to fit. Size in real pixels: if a font set scales a role (a
handwritten face drawn 1.2× larger), convert, or the scale drifts. Check it with
`scripts/layout_check.mjs`, not by eye.

## 6. Host

**Decides:** the recurring presenter: who or what it is, its style and expressions.
**Expect several rounds.** This is the step users reject most.
- Round 1: 4 archetypes drawn on the current scene.
- If rejected, go wide: 10–12 very different kinds (professions, objects, historical
  types, symbols, animals).
- Then narrow: the favourites × 3 art styles each, including some outside the locked
  look, to test whether the look should change.
- Then: the chosen character × 10 drawing styles that fit the locked world.
**Make it do something:** a mechanic tied to the topic (e.g. a creature whose colour
follows the data) makes the host memorable and useful in every video.
**Show:** a full scene card plus a sheet of 3 expressions (neutral or smug,
doubtful, shocked).
**Watch:** caricatures of real people; heads floating off bodies (add necks);
outlines lost on dark backgrounds.
**Receipt:** the character, drawing style, colours, expressions and the mechanic.

## 7. Recurring cast

**Decides:** the side characters that personify recurring ideas (for a finance
channel: bull, bear, central bank, inflation...), plus props and locations.
**Options:** 3 versions of each main role, all in the host's style, and a list of
supporting cast for the user to approve or cut.
**Watch:** slang that doesn't translate between markets. Check the term the target
audience actually uses. Keep generic stand-ins for real companies and people, with
no logos and no likenesses.
**Show:** individual cards, then a lineup and 2–4 storyboard frames with the cast
acting together.
**Receipt:** each role's design, and scene rules ("in bubble topics the balloon pops,
then the bear walks in").

## 8. Charts and annotations

**Decides:** how information appears: panels, labels, sources, emphasis.
**Options:** e.g. a terminal panel, an old newspaper clipping, a chart drawn straight
on the background, an LED or split-flap board. They often end up assigned to
different uses (default / history / climax / opening).
**Shared rules:** colour plus a symbol for direction, a source line on every chart,
and a disclaimer where the topic needs one.
**Charts on video:** two or three ticks, labels in the gutters, one highlighted series and
the rest grey, the title says the finding, and each annotation sits on its mark with a leader
line, in a band the data never reaches (leave headroom above or below the line for it).
Never a label on top of the line, never a legend when a direct label fits. Top 3–5 items,
not a top ten.
**Receipt:** which system is used when.

## 9. Motion and rhythm

**Decides:** easing, cut cadence, emphasis effects, transitions.
**Render:** the same 6-second beat in 3–4 motion packages (e.g. bouncy overshoot;
live draw-on; hard cuts with punch-zoom and shake; low frame-rate boil with grain).
**Then:** a small round only for chapter transitions (wipe in the accent colour,
whip pan, zoom into a data point). Users often assign each one a job.
**Watch:** iris-out and other classic cartoon transitions read as "kids' show" to
many users. Shake and flash work best saved for the dramatic moments.
**Receipt:** the base package, cut cadence (seconds per shot), what's reserved for
special moments, and the transition rules.

## 10. Sound

**Decides:** music bed, effects and sonic logo.
**Render:** the final motion test with the same SFX and 3–4 beds (e.g. lo-fi,
1930s ragtime, documentary tension, effects only). Tell the user to turn the sound on.
**Signature ideas:** the bed muffles at the crash moment; the music tape-stops on
chapter change; a short "ding" as the sonic logo.
**Watch:** some users hear a noise whoosh as "paper being dragged". Have
alternatives ready (tape stop, digital chirp, key click). Synthesized beds only show
a direction; final music comes from a library licensed for YouTube.
**Receipt:** the bed, the SFX list with their moments, the sonic logo, and the source
of the final music.

## 11. Name, logo, avatar, banner

**Decides:** the channel name (often also the host's name), the wordmark, the avatar
and the banner.
**Render at real sizes:** avatar at 800×800 and at 48 px; banner at 2560×1440 with
the 1546×423 safe area marked.
**Validate before showing.** Brainstorm widely (30–50 names in several directions:
puns on the host, market or topic jargon, the voice's catchphrases, the host's name
as the brand, short invented words), then run `scripts/check_names.py`. It checks the
YouTube @handle, the YouTube channel search and the .com domain. Web-search the
finalists for newsletters, podcasts and brands, and only present names that pass,
each with its check marks and the date of the check. A round of unchecked names
wastes the user's attention: a favourite that turns out to be taken is worse than no
favourite.
**Show:** the name as a wordmark in the title font, a tagline in the label font, the
provisional avatar, and a feed-size mock (36 px avatar, channel name, handle).
**Then:** logo, avatar and banner as a second round, once the name is locked. Show
each system as one brand board: the large avatar, the wordmark, the avatar at 98, 48
and 24 px, and the banner's desktop strip with the 1546×423 safe area marked.
**Size rule:** detailed marks (seals, badges with text) stop reading below ~98 px.
Define a small-size fallback, such as the face only or a simpler wordmark. YouTube
takes one profile picture and shows it at 24–48 px almost everywhere, so the rule
usually means the profile picture is the fallback, and the detailed mark lives on the
banner, intros, end screens and merch. Export the final files: avatar 800×800, logo
on a transparent background, banner 2560×1440, watermark 150×150. Tell
the user to reserve the handle on YouTube and the main social networks on the same
day, and to run a trademark search if the brand will grow.
**Receipt:** the name, handle, files and the clear-space rules.

## 12. Thumbnail template

**Decides:** a repeatable layout: where the host sits, text size and count, how the
data appears.
**Render:** 3–4 templates with a real video idea, at 1280×720 and at ~168×94 in a
mock feed next to other thumbnails.
**Rule of thumb:** 3–4 words maximum, one face or emotion, one number.
**Users often keep several templates.** YouTube's "Test & Compare" tests up to three
thumbnails per video and keeps the one with the most watch time. A good outcome is a
set: three templates tested on every video, plus a special template that replaces one
of them for a specific format (e.g. history comparisons). Record which template wins
each test.
**Receipt:** the template and its rules.

## Pilot

A 1–3 minute video that uses every decision. Treat it as a test: watch what breaks
(pacing, readability, sound balance) and reopen the step it belongs to.
