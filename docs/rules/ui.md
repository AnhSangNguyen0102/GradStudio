# Interface rules: design and accessibility

Mandatory, like `CLAUDE.md`, which links here. Moved out of it in PA#5 to keep that file short. Tokens and components: `docs/DESIGN.md`.

## Design and accessibility (carried over from PA#2)

- Scrapbook / film-journal style from PA#2; handwriting font only for decoration, never for labels, buttons or important facts.
- Works at 360, 768 and 1280 px with no sideways scroll; mobile first, breakpoints 768 px and 1024 px.
- Spacing only from the scale 4/8/12/16/24/32/48 (+64/80) via `--space-*` in `tokens.css`. No `!important`. No fixed widths on layout boxes.
- Never truncate with `…` or `text-overflow: ellipsis`; long Vietnamese names wrap.
- No `position: fixed/sticky` chat and no column with its own scrollbar.
- A status or clash is never shown by colour alone: always icon + text.
- Body text ≥ 16 px, contrast ≥ 4.5:1, visible focus, keyboard works, standalone buttons/links ≥ 44 px tall at 360 px.
- One `<h1>` per page, no skipped heading levels, every input has a visible `<label>`, every image has `alt`.
- Navigation is a `<Link>`/`<a href>`, an action is a `<button>`. Every page has loading, empty and error states.
