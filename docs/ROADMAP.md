# Roadmap

## Phases

### Phase 0 — Planning docs (current)
Write the markdown planning files. No code. ✅ = this document set.

### Phase 1 — Design system (next, before any UI code)
Discuss the [impeccable](https://github.com/pbakaus/impeccable) skill and decide
the design system: product framing, brand, audience, tone, color, type, motion,
anti-patterns to avoid. Output → `docs/DESIGN.md`. See that discussion before
writing `public/*`.

### Phase 2 — Implementation
Build in this order (each step verifiable on its own):

1. **Config & secrets** — `.env`, `.env.example`, `.gitignore`; migrate
   `db.txt`; install deps.
2. **Core libs** — `lib/db.js`, `lib/embed.js`, `lib/chunk.js`, `lib/extract.js`.
3. **Vector index** — `scripts/create-index.js`; run once, confirm `READY`.
4. **Upload path** — `POST /api/upload` end-to-end; verify chunks land in Atlas
   with 384-length embeddings.
5. **Retrieval** — `lib/rag.js` search + `POST /api/chat` with a **stub `llm()`**
   that just returns the retrieved chunks. This proves Mongo vector search
   **before** any LLM key exists.
6. **Answer LLM** — wire the real `llm()` once the provider is chosen.
7. **Frontend** — `public/` upload + chat + source citations (per `docs/DESIGN.md`).
8. **Polish** — run impeccable (`critique`, `polish`) on the finished UI.

## Verification (end-to-end)

- **Unit self-check:** `node lib/chunk.js` runs an `assert` demo — overlap
  present, no chunk exceeds max size, empty input → `[]`.
- **Index:** `node scripts/create-index.js` → index shows `READY` in Atlas.
- **Ingest:** start server, upload a sample `.txt` → `GET /api/documents` shows
  1 doc + N chunks; inspect Atlas `chunks` → embeddings have length 384.
- **Retrieval:** `POST /api/chat` with a question only answerable from the doc →
  returns the relevant chunks (stub `llm()` first), then a grounded answer with
  citations once the real `llm()` is wired.
- **Caps:** upload an unsupported type and an 11th document → both rejected with
  clear messages surfaced in the UI.

## Open items

- **Answer LLM provider** — Claude vs OpenAI. Only `llm()` in `lib/rag.js`
  changes. Recommendation: `claude-haiku-4-5` (cheap, fast) when ready.
- **Design system** — decided in Phase 1 via the impeccable discussion.

## Future / out of scope for the demo

- Auth + multi-user (per-user document isolation).
- Streaming answers (token-by-token) instead of a single response.
- Re-ranking retrieved chunks; hybrid (keyword + vector) search.
- Larger embedding model / Voyage AI upgrade for better recall at scale.
- Background processing for large files (currently synchronous, within caps).
