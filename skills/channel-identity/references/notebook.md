# The identity notebook

`assets/notebook-template.html` is the page that holds the process. It is written in
the user's language and grows by one section per step.

## Structure, top to bottom

1. **Header:** the channel name (or "TBD") and one line on how the process works.
2. **Rail:** an `<ol class="rail">` with every step.
   - `class="done"`: decided
   - `class="now"`: the open step
   - `class="redo"`: reopened because a later decision conflicts with it
3. **Decided steps:** a `<section>` with a `.receipt` (`<dl>` of what was chosen, the
   derived rules, and a `Cut` / `Rejected` line). Put the options that were compared
   inside a `<details>` so the history stays without the clutter.
4. **Open step:**
   - `.lab` label "Step NN · choose now"
   - an `h2` and one paragraph on what changes and what stays fixed
   - `.fixed` chips listing what's held constant
   - `.grid` (2 columns) or `.grid.g3` (3 columns) of `.opt` cards: image or
     `<video controls>`, letter, name, one sentence, `.pro` and `.con` lists
   - `.pick`: your recommendation, with one `<mark>` on the key reason
   - `.answer`: how to reply and what the next step is
5. **Footer:** a note that scenes are rendered in code and characters are provisional.

Other classes in the stylesheet: `.fav` (a "favourite" or "chosen" tag next to a
letter), `.lkgrid` with `.two` / `.four` / `.five` (contact sheets of `<figure class="lk">`
for many small variations), `.favrow` (the favourites so far), `.sw` (palette swatches)
and `.chosen` (image + text side by side).

## Media

- Put renders in `img/` next to the page: `stepNN_<letter>.jpg`, `motion_<x>.mp4`,
  `sound_<x>.mp4`.
- JPEG at quality ~0.9 for stills; H.264 `yuv420p` with `+faststart` for video.
- Character cards are portrait (480×560) and scenes are 16:9.

## Updating it safely

Edit the page with small scripts that replace one section between known markers.
After each edit, check that the counts of `<section>`/`</section>`, `<details>`/`</details>`
and `<article>`/`</article>` still match. Keep a backup before each round.
