# Architecture

## Overview

A single Express server does everything: serves the static frontend, handles
uploads, runs embeddings locally, talks to MongoDB Atlas, and calls the answer
LLM. No separate services, no build step, no auth (single-user demo).

```
Browser (upload + chat)
      │  fetch()
      ▼
Express server ──► lib/extract  (file → text)
      │            lib/chunk    (text → chunks)
      │            lib/embed    (chunk → 384-dim vector, local)
      │            lib/db       (MongoDB Atlas)
      │            lib/rag      (vector search + prompt + llm)
      ▼
MongoDB Atlas (vector_demo)
   ├─ chunks     (text + embedding, vector index)
   └─ documents  (one record per uploaded file)
```

## RAG flow

### Ingest (upload)
1. `POST /api/upload` receives a file (multipart).
2. Enforce caps: size ≤ 2 MB, allowed extension, doc count < 10.
3. `extractText(buffer, filename)` → plain text (dispatch by extension).
4. `chunkText(text)` → array of ~1000-char chunks, 150-char overlap.
5. `embed(chunk)` for each chunk → 384-dim vector (local, Transformers.js).
6. Insert one `chunks` doc per chunk + one `documents` record.

### Query (chat)
1. `POST /api/chat` receives `{ question }`.
2. `embed(question)` → query vector.
3. `$vectorSearch` on `chunks.embedding` → top-K (≈5) most similar chunks.
4. `buildPrompt(chunks, question)` → grounded prompt.
5. `llm(prompt)` → answer.
6. Return `{ answer, sources[] }` where each source = `{ fileName, snippet }`.

## File layout

```
server.js               Express app + routes
lib/db.js               Mongo client, getCollection()
lib/embed.js            embed(text) -> number[384]
lib/chunk.js            chunkText(text) -> string[]
lib/extract.js          extractText(buffer, filename) -> string
lib/rag.js              search(vector, k), buildPrompt(chunks, q), llm(prompt)
scripts/create-index.js one-off: create the 384-dim vectorSearch index
public/index.html       upload panel + chat panel
public/app.js           fetch() calls, render answer + citations
public/style.css        styling (design system TBD)
```

## Data model — database `vector_demo`

### Collection `chunks`
```js
{
  _id,
  docId,        // links back to documents._id
  fileName,     // for citations
  chunkIndex,   // order within the file
  text,         // the chunk text (returned as citation snippet)
  embedding,    // number[384]
  createdAt
}
```

### Collection `documents`
```js
{
  _id,
  fileName,
  size,         // bytes
  chunkCount,
  createdAt
}
```

`documents` exists so the UI can list uploads, show chunk counts, and delete a
file (which also deletes its `chunks`). It's also how we enforce the 10-doc cap.

## Vector index

On `chunks.embedding`:

```json
{
  "fields": [{
    "type": "vector",
    "path": "embedding",
    "numDimensions": 384,
    "similarity": "cosine"
  }]
}
```

- `numDimensions: 384` **must match** the embedding model. Changing the
  embedding provider means changing this number and re-indexing.
- `cosine` similarity suits normalized sentence embeddings.
- Available on the free M0 tier. Created via `scripts/create-index.js`
  (`collection.createSearchIndex(...)`), or the Atlas UI as a fallback.

## Design decisions (deliberate simplifications)

- **No auth / single-user.** It's a local demo; adding auth is future work.
- **Local embeddings.** Zero keys/cost so nothing distracts from learning Mongo.
  Swappable: `embed()` is the only function to change (+ index dims).
- **Provider-agnostic LLM.** The answer model lives behind one `llm()` function;
  Claude vs OpenAI is a one-function decision made later.
- **No frontend framework.** Static HTML/JS/CSS, polished with impeccable.
