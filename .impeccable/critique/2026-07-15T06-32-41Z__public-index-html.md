---
target: public/index.html
total_score: 37
p0_count: 0
p1_count: 1
timestamp: 2026-07-15T06-32-41Z
slug: public-index-html
---
Method: dual-agent (A: design-review · B: detector) · target: public/index.html · second pass

## Design Health Score

| # | Heuristic | Score | Δ | Key Issue |
|---|-----------|-------|---|-----------|
| 1 | Visibility of System Status | 4 | | Strong; example persists after a real upload |
| 2 | Match System / Real World | 4 | | Plain, honest language |
| 3 | User Control and Freedom | 3 | +1 | Dismissable error toast added; still no in-flight cancel / delete undo |
| 4 | Consistency and Standards | 4 | | Native details/dropzone; success toast uses role=alert |
| 5 | Error Prevention | 3 | | No client cap check; skip link points at a disabled control |
| 6 | Recognition Rather Than Recall | 4 | | Types, meter, placeholder inline |
| 7 | Flexibility and Efficiency | 4 | | Enter-send, drag-drop, multi-file, focus rings |
| 8 | Aesthetic and Minimalist | 4 | | Swiss restraint, tokenized |
| 9 | Error Recovery | 4 | +2 | Specific messages + settling hint + sticky dismiss; multi-error toasts clobber |
| 10 | Help and Documentation | 3 | | Self-explanatory; no explicit help |
| **Total** | | **37/40** | **+6** | **Excellent — ship-quality, minor polish** |

Prior 31 → 37. The two claimed movers genuinely moved (+3); the remainder reflects the second assessor's independent read of untouched heuristics.

## Anti-Patterns Verdict
**LLM:** Not slop overall — Geist not Inter, tinted neutrals, single azure, ease-out only, doc-rail not a lone chatbot. **But the new example block regressed twice:** (1) **nested cards** — `.answer__example` is a bordered/dashed box containing bordered `.source` rows (impeccable ban); the real result avoids this. (2) **opacity de-emphasis** — `opacity:.82` on the example silently drops `--subtle` text below AA.

**Detector:** unchanged, 3 warnings, all in style.css — `overused-font` ×2 (Geist / Geist Mono, :7 & :13), `layout-transition` ×1 (`transition: width`, :196). Same as prior pass.

## Confirmed RESOLVED from pass 1
Skip-link target now exists · `--subtle` meets AA on white · error toasts sticky + dismissable, success auto-hides · multi-file upload · indexing keyed to real doc id (name collisions fixed) · retrieval payoff visible at t=0.

## Remaining Priority Issues

**[P1] Example block fails AA contrast (self-inflicted regression).** `.answer__example { opacity:.82 }` drops the example `source__rank` (`--subtle`) to ~3.6:1 on white — undoes the contrast fix in the exact spot showcased at t=0. Fix: remove container `opacity`; de-emphasize via muted token/border choices instead. → `audit`

**[P2] Delete is hover-only → unreachable on touch.** `.doc__del { opacity:0 }` revealed only on `.doc:hover`/`:focus-visible`. Touch devices have no hover, so a phone visitor cannot delete a doc. Fix: `@media (hover:none)` always-visible (low opacity), or persistent. → `adapt`

**[P2] Example not cleared on upload.** Uploading a real doc leaves the fake example in the answer area until first ask (only `clearAnswer` on ask removes it). Contradicts status visibility + the honesty ethos. Fix: clear/replace the idle block on first successful upload. → `harden`

**[P2] Nested card in the example.** Bordered example box contains bordered source rows (ban). Fix: drop the outer border/dashed frame; lead with tag + prose, no container box. → `layout`

**[P3] Toasts don't stack; no client cap check.** Single `#toast`; sequential uploads/errors replace each other, so batch failures show only the last. Fix: aggregate batch results into one summary toast ("3 added, 2 rejected"). → `clarify`

**[P3] Skip-link lands on disabled control at t=0; theme FOUC.** Skip target `#question` is disabled at load (focus won't move); theme is applied by a script at end of body → flash for a saved non-system theme. Fix: skip to `.main`/form; inline a 3-line head script to stamp `data-theme` before paint. → `audit`

## Persona Red Flags
**Priya (portfolio visitor, ~15s):** grasps the model fast — the example earns the glance; risk that fabricated sources beside an empty rail read as "canned," and the persisting example after her first upload muddies "did it work?" **Riley (touch/mobile):** cannot reach delete (hover-only) — a dead-end on the device a portfolio link is most opened on. **Sam (a11y):** example rank fails AA; success toast is role=alert (over-announced); skip link lands on a disabled control.

## Minor Observations / new
- `el.idle` captured but never used (dead reference).
- Example rows omit the expand caret the real rows have → sets a "not expandable" expectation.
- Indexing chip is a fixed 7s timer (ponytail ceiling — worth a comment).
- `snippet.length >= 200` truncation heuristic is brittle if the server cap changes.
- No focus move into the textarea when it unlocks after first upload.

## Questions to Consider
1. Does a **fabricated** example (sources the visitor can't verify) undercut the "honest craft / show don't tell" thesis? Would a real pre-seeded sample doc be more honest?
2. Why is `opacity` allowed to re-break the contrast a fix cycle just repaired?
3. Is hover-reveal delete defensible for a piece whose audience opens it on a phone?
