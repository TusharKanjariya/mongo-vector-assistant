---
target: public/index.html
total_score: 31
p0_count: 0
p1_count: 2
timestamp: 2026-07-15T06-01-19Z
slug: public-index-html
---
Method: dual-agent (A: design-review · B: detector) · target: public/index.html

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | "indexing" is a hardcoded 7s timer, not real Atlas status |
| 2 | Match System / Real World | 4 | Plain language throughout; no jargon leak |
| 3 | User Control and Freedom | 2 | No undo on delete, no cancel on upload/question, no toast dismiss |
| 4 | Consistency and Standards | 4 | Native details/file input, standard focus ring — earned familiarity |
| 5 | Error Prevention | 3 | Ask disabled until a doc exists; but dropzone active at 10/10 |
| 6 | Recognition Rather Than Recall | 3 | Docs/sources persist; cap number is inside an aria-hidden meter |
| 7 | Flexibility and Efficiency | 3 | Enter submit / Shift+Enter / keyboard delete; no multi-file |
| 8 | Aesthetic and Minimalist Design | 4 | Genuinely restrained; real token discipline |
| 9 | Error Recovery | 2 | Upload/delete errors only surface as a toast that self-destructs in 4.2s |
| 10 | Help and Documentation | 3 | Empty states teach; subtitle explains the citation model |
| **Total** | | **31/40** | **Good — ship-worthy with targeted fixes** |

## Anti-Patterns Verdict

**LLM assessment:** Not AI slop. Passes every impeccable absolute ban — no side-stripes, no gradient text, no decorative glass, no hero-metric tiles, no identical card grids, no uppercase eyebrows, no fake numbered scaffolding (the `01/02` on sources is real retrieval rank), text overflow guarded with ellipsis. The two-column shell + honest score-bar viz actively defeats the "generic chatbot" anti-reference. Faintest template smell: the centered dashed idle box + search glyph.

**Deterministic scan (detect.mjs):** index.html clean (exit 0). style.css: 3 warnings.
- `overused-font` ×2 (style.css:7, :13) — **Geist and Geist Mono are on impeccable's overused list.** One font-system decision, flagged twice. Tension: we chose Geist specifically to avoid Inter, but the detector considers Geist itself now saturated (2026). Design call, not a bug.
- `layout-transition` ×1 (style.css:196) — `transition: width` on `.meter__fill`. Genuine but low-impact (4px bar); likely benign. Cheap to make correct with `transform: scaleX`.

**Visual overlays:** skipped — no browser automation tool in this session.

## Overall Impression
A genuinely well-made product surface that honors its own design contract in code — token discipline, both themes, every state designed, XSS-safe rendering. The single biggest opportunity is not visual: the payoff that proves the whole demo (the score-bar retrieval viz) is gated behind a first-time visitor uploading their own file, so the portfolio audience it's built for rarely sees it.

## What's Working
1. **Retrieval made visible, on-system and honest** — mono rank + filename + width-encoded single-hue score bar + numeric + `<details>` snippet; `--danger` reserved for errors so red never means "low score." Discharges the product's entire "show, don't tell" thesis. Most portfolio-valuable element.
2. **Real token discipline** — every color via `var(--…)`, zero hardcoded component hex, light/dark via both `[data-theme]` and `prefers-color-scheme`, global `prefers-reduced-motion` kill switch. The DESIGN.md contract was actually honored.
3. **Every state designed** — idle / thinking / result / no-match / error / empty-list / at-cap / disabled-ask; CSS-only empty-state swap. Convincingly refutes the "toy/unfinished" anti-reference.
4. **Security corner not cut** — all untrusted values via `textContent`; `innerHTML` only on static icon markup.

## Priority Issues

**[P1] The payoff is invisible on first load.** Cold visit = empty rail, disabled textarea, generic idle box. The score-bar money-shot is gated behind the visitor uploading a file — which a ~15s portfolio visitor (Priya) won't do. The best element has ~0% impression rate for the target audience.
Fix: ship 2–3 seed documents (pre-loaded or one-click "load sample & ask"), or render a labeled example answer + source rows at t=0.
Command: `/impeccable onboard`

**[P1] `--subtle` fails WCAG AA in light theme.** `#7A8194` on white ≈ 3.9:1. Used on the input `::placeholder` (16px, load-bearing guidance) and `.source__rank`/`.source__caret`/`.doc__icon`. PRODUCT.md targets AA in both themes; this misses it in light. (DESIGN.md's spec value `#868D9E` is even lighter — the token spec itself needs correcting.)
Fix: darken light `--subtle` to ≥4.5:1 (~`#656C7C`) or promote those usages to `--muted`.
Command: `/impeccable audit`

**[P2] Errors self-destruct with no manual dismiss.** `toast()` auto-hides in 4.2s and is the only channel for upload/delete failures — no close, no persistence. The one message the user must read (e.g. "File too large") is the one that vanishes; `role="alert"` SR users get it once then it's gone.
Fix: make error toasts sticky + a dismiss ✕; keep auto-hide for success only.
Command: `/impeccable harden`

**[P2] Broken skip link.** `<a class="skip-link" href="#ask">` but no element has `id="ask"` (form is `id="ask-form"`, textarea `id="question"`). The one affordance built for keyboard/SR users does nothing.
Fix: add `id="ask"` to the form/textarea, or point `href="#question"`.
Command: `/impeccable harden`

**[P2] Multi-file drop silently discards extras.** Both drop and file-input take only `files[0]`. Dropping 3 files uploads 1 with no mention; the `N/10` cap implies batch use, so a stress-tester reads it as broken.
Fix: iterate `files` sequentially (respect the cap), or toast "one file at a time — uploaded X, skipped 2."
Command: `/impeccable clarify`

**[P3] Indexing is a blind timer; doc identity is by filename.** `setTimeout(…7000)` fakes readiness; `findDocId()` matches on `fileName`, so duplicate names collide.
Fix: return the real doc id (and an index-ready signal to poll) from `/api/upload`; key indexing off id.
Command: `/impeccable harden`

## Persona Red Flags

**Priya (portfolio visitor, ~15s craft judge)** — decisive persona. Sees a competent but empty shell; the score-bar proof is behind the upload gate and never renders. The craft she's meant to judge is unreachable in her time budget.

**Sam (accessibility / keyboard / SR)** — dead skip link (`#ask`); `::placeholder` + `.source__rank` fail AA in light; `#meter` is `aria-hidden` so the cap warning is never announced; error toasts vanish in 4.2s. Positives: native `<details>`, `:focus-visible`, icon `aria-label`s, reduced-motion switch all correct.

**Riley (stress-tester)** — multi-file drop discards extras; dropzone clickable at 10/10; `findDocId` collides on duplicate names; client appends "…" at ≥200 chars which can double a server ellipsis.

## Minor Observations
- `.notice--error`/`.toast--error` put `--danger` text on `--danger-soft` fill — DESIGN.md says error text on `--surface`, "never on a colored fill." Self-contradiction (contrast ~ok, but a consistency nit).
- Implemented tokens drifted from DESIGN.md (`--danger #CE3E3E` vs `#D64545`, `--muted #545B6B` vs `#5B6170`, `--subtle #7A8194` vs `#868D9E`). Drift mostly improved contrast; reconcile the doc so it isn't stale.
- `role="status"` wraps list + empty state → every add re-announces the whole list (chatty for SR).
- Dropzone hover only shifts border color — flattest interactive moment.

## Questions to Consider
1. If the score bar is the whole point, why is it reachable only after a stranger uploads a file? What would it cost to arrive already answering a seeded question?
2. The "indexing" chip is theater (a 7s timer). For a demo whose thesis is transparency, is honest latency copy more on-brand than a fake progress signal that can lie?
3. What if success is transient and failure is sticky, instead of the reverse?
4. Sources show rank + score but never *why* this chunk won. Would "matched on: …" turn a cite into a teach (a stated PRODUCT.md goal)?
