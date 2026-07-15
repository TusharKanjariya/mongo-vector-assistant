# Product

## Register

product

## Platform

web

## Users

The primary operator is the developer building it (Redlio) — someone with prior
vector-database experience in Pinecone, now learning how MongoDB Atlas Vector
Search works by building something real. The surface, however, also speaks to a
second audience: **portfolio visitors** (peers, collaborators, potential
clients) who will see the finished demo and judge both the engineering and the
craft. Their context is a quick look — they should grasp what it does and trust
it within seconds, without a tutorial.

The job to be done: upload a handful of your own documents and ask questions
that get answered *from those documents*, with the retrieval made visible.

## Product Purpose

A small, honest Retrieval-Augmented Generation demo built on MongoDB Atlas
Vector Search (free M0 tier). Users upload `.txt`, `.md`, `.pdf`, or `.docx`
files; the text is chunked, embedded locally, and stored as vectors in Atlas;
questions are answered by an LLM grounded strictly in the retrieved chunks, with
citations. It exists to make the mechanics of vector search legible — and to
stand as a portfolio piece that proves the skill and the taste behind it.
Success is two-fold: the builder genuinely understands MongoDB vector search,
and a visitor comes away impressed by a demo that feels finished, not thrown
together.

## Brand Personality

Sharp and product-grade. The demo should carry the confidence of a polished
commercial tool — think the restraint and precision of Linear or Raycast — where
speed and clarity signal competence. Transparent by disposition: it shows its
work (which document each answer came from, how strong the match was) rather than
asking to be trusted blindly. Voice is direct and unfussy; no marketing gloss, no
cute chatbot persona.

## Anti-references

This should explicitly **not** look or feel like:

- **A generic AI chatbot** — no centered message bubbles and a lone text box with
  no sense of the documents behind the answer.
- **A heavy enterprise dashboard** — no dense charts, cramped toolbars, or
  corporate-admin-panel clutter.
- **A toy or unfinished demo** — no placeholder text, missing empty states, or
  broken-looking error handling.
- **Anything flashy or gimmicky** — no gradient soup, mascots, bouncy motion, or
  decoration for its own sake.

## Design Principles

Show, don't tell — retrieval is a visible feature (citations and match scores),
not a hidden step, because seeing it work is the whole point.

Earned familiarity — use standard, expected affordances so the tool disappears
into the task; surprise is spent on moments, never on basic controls.

Honest craft — every state is designed (empty, loading, error, success); no
corner reads as unfinished, because "finished" is what separates a portfolio
piece from a hackathon build.

Restraint over decoration — product-grade means confident and quiet; a single
accent and a tight grid do more than effects.

Legibility of the mechanism — the interface teaches how vector search behaves
without a manual, turning a learning project into something a visitor learns
from too.

## Accessibility & Inclusion

Target WCAG AA: all text meets AA contrast in both light and dark themes,
interactive controls are keyboard-navigable with visible focus, and all motion
honors `prefers-reduced-motion` with a crossfade or instant fallback.
