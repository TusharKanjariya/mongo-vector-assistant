# Design System

The design contract for the UI. Written before any `public/*` code so the
frontend has one source of truth, and so it can seed `/impeccable init` later.

## Direction

- **Aesthetic:** Clean product / Swiss — neutral base, tight grid, strong
  hierarchy, **one** confident accent. Restraint over decoration.
- **Theme:** Light **and** dark, via CSS custom properties + a toggle.
- **Audience:** Portfolio / showcase — polished and self-explanatory. Raw
  internals (embeddings, chunk ids) stay hidden; the **retrieval score** is
  shown *tastefully* because "you can see which chunk answered you" is the
  demo's whole point.
- **Brand:** Fresh. Palette + type chosen below.

## The two moments to design around

1. **Empty upload state** — the first thing a visitor sees. One clear dropzone,
   supported types, a `0 / 10 docs` cap meter, one primary action. No clutter.
2. **Answer + citations** — the payoff. Answer in clean prose, then source
   chips: `fileName` + a subtle score bar + expandable snippet. This is where
   the "vector search works" moment lands.

## Anti-patterns to avoid (impeccable's rules, baked in)

- No **Inter** (overused) → using Geist.
- No pure black / pure gray → **all neutrals are tinted** (cool).
- No **gray text on colored backgrounds** → semantic text tokens only.
- No **nested cards** → sidebar uses dividers, not cards-in-cards.
- No **bounce / elastic** easing → ease-out only.
- No purple gradients. Accent is a single flat azure.
- Contrast meets WCAG AA for text.

## Type

| Role | Family | Notes |
|---|---|---|
| UI / body | **Geist Sans** (fallback `system-ui`) | Neo-grotesque, Swiss-appropriate, not Inter |
| Mono | **Geist Mono** (fallback `ui-monospace, SF Mono`) | Scores, filenames, chunk metadata |

Self-hosted (no external font CDN). One grotesque used across all sizes — very
Swiss. Headings: weight 600, tight tracking (`-0.02em`) at large sizes.

**Scale** (px): `12 · 13 · 14 (base) · 16 · 20 · 28 · 40`.
**Weights:** 400 body · 500 emphasis · 600 headings.
**Line-height:** 1.5 body · 1.2 headings.

## Color tokens

Tinted neutrals (cool), one azure accent, standard semantics. Reference these as
CSS variables; never hardcode hex in components.

### Light
```
--bg:           #FBFBFD
--surface:      #FFFFFF
--surface-2:    #F4F5F8
--border:       #E4E7EE
--border-strong:#D2D7E2
--text:         #1A1D26   /* tinted ink, not #000 */
--muted:        #545B6B
--subtle:       #656C7C   /* AA on white (~5:1) — placeholder + source rank */
--accent:       #2F6BFF
--accent-hover: #1F55E0
--accent-soft:  #EAF0FF
--accent-fg:    #FFFFFF
--success:      #1F8A5B
--warning:      #B26A00
--danger:       #CE3E3E
--danger-soft:  #FCECEC
```

### Dark
```
--bg:           #0E1016
--surface:      #161923
--surface-2:    #1E222E
--border:       #2A2F3C
--border-strong:#39404F
--text:         #EDEFF4
--muted:        #AEB5C4
--subtle:       #7A8194
--accent:       #5C8CFF   /* lifted for dark contrast */
--accent-hover: #7BA1FF
--accent-soft:  #1A2740
--accent-fg:    #0B1020
--success:      #3FB981
--warning:      #E0A33E
--danger:       #E56A62
--danger-soft:  #2A1A1C
```

### Retrieval score (data viz)
Score bars use a single-hue sequential fill of the accent, width = score, with a
mono numeric label (e.g. `0.89`). Low scores fade via opacity, not a second hue
— keeps it honest and on-system. `--danger` is reserved for errors only, never
for "low score", so red never means two things.

## Spacing, radius, elevation

- **Spacing** (4px base): `4 · 8 · 12 · 16 · 24 · 32 · 48 · 64`.
- **Radius:** `6px` controls/inputs · `10px` panels · `999px` chips/meters.
- **Elevation:** one soft shadow, **tinted** (not pure black),
  e.g. `0 1px 2px rgba(20,24,40,.06), 0 4px 12px rgba(20,24,40,.06)`. Used
  sparingly — Swiss prefers borders over shadows.
- **Borders:** 1px `--border` is the default separator.

## Motion

- Duration `120–180ms`, easing `cubic-bezier(0.2, 0, 0, 1)` (ease-out).
- Animate opacity/transform only. No layout-thrash, no bounce.
- Uses: dropzone hover/active, answer fade-in, citation snippet expand,
  theme-toggle crossfade. Respect `prefers-reduced-motion`.

## Layout

App shell, two columns, 12-col-ish grid:

```
┌─────────────┬──────────────────────────────┐
│ Documents   │  Ask anything                 │
│  · notes    │  ▢ question…            [Ask] │
│  · spec     │                               │
│  · guide    │  Answer                       │
│ 3 / 10      │   grounded prose…             │
│ [+ Add doc] │   Sources                     │
│             │   ▸ notes.pdf   0.89 ██████   │
│             │   ▸ spec.md     0.71 ████     │
└─────────────┴──────────────────────────────┘
```

- **Left:** document list (name + chunk count, delete on hover), cap meter,
  add/dropzone.
- **Right:** question input + answer + source citations.
- **Responsive:** collapses to a single column under ~720px; sidebar becomes a
  collapsible sheet.

## Component notes

- **Buttons:** primary = filled accent; secondary = 1px border, transparent.
  No more than one primary per view.
- **Dropzone:** dashed 1px border, tinted; active state fills `--surface-2` and
  solidifies the border in `--accent`. Shows accepted types + size cap inline.
- **Doc list item:** row with name + mono chunk count; delete (✕) appears on
  hover, `--danger` on hover only.
- **Cap meter:** `N / 10` with a thin accent fill; turns `--warning` at 9–10.
- **Source chip:** `fileName` (mono) + score bar + numeric; click expands the
  snippet inline (no modal).
- **States:** every panel has a designed empty state and a friendly error
  (unsupported type, too large, cap reached) using `--danger` text on
  `--surface`, never on a colored fill.

## Handoff to impeccable

When UI work starts:
1. `npx impeccable install` → reload Claude Code.
2. `/impeccable init` — seed it with this file's product/brand/audience/tokens.
3. Build `public/*` against these tokens.
4. `/impeccable critique` then `/impeccable polish` on the upload + answer views.

## Open (tune during build)

- Exact Geist weights to self-host (keep the subset small).
- Whether the score bar shows on every citation or only on hover (portfolio
  polish vs. always-visible "it works" proof).
