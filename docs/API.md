# API

All routes are served by `server.js`. JSON in/out except upload (multipart).
No auth (single-user demo).

## `POST /api/upload`

Upload and ingest one file.

- **Body:** `multipart/form-data` with a `file` field.
- **Caps enforced before work:** size ≤ 2 MB, extension in
  `{.txt, .md, .pdf, .docx}`, current document count < 10.
- **Steps:** extract text → chunk → embed each chunk → insert `chunks` +
  one `documents` record.

**200**
```json
{ "fileName": "notes.pdf", "chunkCount": 12 }
```

**400** (bad type / too large / cap reached)
```json
{ "error": "Unsupported file type. Allowed: .txt, .md, .pdf, .docx" }
{ "error": "File too large (max 2 MB)." }
{ "error": "Document limit reached (10). Delete a document first." }
```

## `POST /api/chat`

Ask a question grounded in the uploaded documents.

- **Body:** `{ "question": "..." }`
- **Steps:** embed question → `$vectorSearch` (top 5) → build prompt → `llm()`.

**200**
```json
{
  "answer": "…grounded answer…",
  "sources": [
    { "fileName": "notes.pdf", "snippet": "…matched chunk text…" }
  ]
}
```

**400** — empty question. **200 with empty sources** — nothing uploaded yet
(UI should prompt the user to upload first).

## `GET /api/documents`

List uploaded documents for the UI (and cap display).

**200**
```json
{
  "count": 3,
  "limit": 10,
  "documents": [
    { "id": "…", "fileName": "notes.pdf", "chunkCount": 12, "createdAt": "…" }
  ]
}
```

## `DELETE /api/documents/:id`

Delete a document and all of its chunks (demo reset / free up a cap slot).

**200**
```json
{ "deleted": true, "chunksRemoved": 12 }
```

**404** — unknown id.

## `$vectorSearch` aggregation

Used inside `POST /api/chat` (in `lib/rag.js`):

```js
db.collection("chunks").aggregate([
  {
    $vectorSearch: {
      index: "vector_index",   // name from scripts/create-index.js
      path: "embedding",
      queryVector: qvec,        // 384-dim embedding of the question
      numCandidates: 100,       // shortlist size (recall vs speed)
      limit: 5                  // top-K returned
    }
  },
  {
    $project: {
      _id: 0,
      fileName: 1,
      text: 1,
      score: { $meta: "vectorSearchScore" }
    }
  }
]);
```

Notes:
- `numCandidates` should be ≫ `limit` (10–20×) for good recall.
- `score` (`vectorSearchScore`) lets the UI show match confidence — useful for
  the learning goal of *seeing* retrieval work.
