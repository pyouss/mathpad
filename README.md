# Mathpad

A quick math scratchpad: type Markdown with LaTeX on the left, see it rendered instantly on the right.

**Live:** https://pyouss.github.io/mathpad/

## Features

- **Instant preview** with KaTeX: `$…$`, `$$…$$`, `\(…\)`, `\[…\]`, `equation`, `align`, `gather`, `alignat`.
  Dollar amounts like `$5 and $6` stay text.
- **Drafts** in a searchable sidebar, saved automatically in the browser, and **synced across devices**
  through a secret GitHub Gist (optional). Export / Import also moves them as a JSON file.
- **Labels and references**, numbered like LaTeX:
  - `equation` / `align` number every row (`\nonumber` skips one); `$$`, `\[…\]` and starred environments
    are numbered only when they carry a `\label`; `\tag{…}` is respected.
  - Theorem-like blocks: `\begin{theorem}[Name]\label{thm:x} … \end{theorem}`, also lemma, proposition,
    corollary, conjecture, definition, remark, example, claim (one shared counter) and `proof` (ends with ∎).
  - Sections: `## Title \label{sec:x}` (numbered 1, 1.1, … once a heading is labelled).
  - `\ref`, `\eqref`, `\autoref` / `\cref`, in text and inside math. Undefined labels show **??**,
    duplicates are flagged. Click a reference to jump, hover to preview, and `\ref{` autocompletes labels.
- **Tab snippets**: `fr` → `\frac{}{}`, `sum`, `int`, `lim`, `mat`, `cases`, `ali`, `eq`, `thm`, `prf`,
  `@a` → `\alpha`, `RR`, `=>`, `!=`, … Tab again jumps to the next empty `{}`. Full list under **Snippets**.
- **Keys**: Ctrl+M inline math, Ctrl+Shift+M display math, Alt+N new draft, Alt+B drafts list.
- **Macros**: `\R \N \Z \Q \C \E \P \eps \dd \abs{} \norm{} \set{} \ip{}{}`; your own `\newcommand`
  works for the rest of the draft.
- Light and dark themes follow the system; phone layout switches between Edit and Preview.

## Layout

```
public/            the site, deployed as is
  index.html
  css/app.css
  js/app.js        editor, renderer, numbering, storage
  vendor/          KaTeX 0.16.11 (woff2 fonts) and marked 12.0.2, with their licences
scripts/
  check.mjs        render checks (numbering, references, math extraction), run in CI
  serve.py         local server
.github/workflows/deploy.yml   checks, then deploys public/ to GitHub Pages
```

No build step and no runtime dependencies from a CDN except Google Fonts.

## Develop

```
python scripts/serve.py      # http://127.0.0.1:8840
node scripts/check.mjs       # render checks
```

Publishing is `git push` to `main`: the workflow runs the checks, stamps asset URLs with the commit
(`?v=<sha>`) and deploys to Pages.

## Storage and sync

Drafts live in the browser's `localStorage` (key `mathpad.v1`).

**Sync** (button in the header): create a [GitHub token with only the `gist` scope](https://github.com/settings/tokens/new?scopes=gist&description=Mathpad%20sync)
and paste it on each device. Mathpad finds (or creates) a secret gist holding `mathpad-drafts.json` and
merges with it when the page opens, a few seconds after you stop typing, when the tab regains focus and
every two minutes while visible. The token stays in that browser (`mathpad.sync`).

Merge rules (tested in `scripts/check.mjs`):
- the newest edit of a draft wins;
- deleting a draft leaves a dated tombstone, so it disappears everywhere; editing it later on another device
  brings it back; tombstones are dropped after 90 days;
- a draft edited on two devices since the last sync keeps both: the gist's version stays in place and the
  local one is saved as a separate draft marked *conflict copy*.

When the page runs as a claude.ai artifact, it syncs to the artifact's per-user database instead.
