# Setup

## 1. Secure the database credentials (do this first)

The repo currently has `db.txt` with a live Atlas connection string **in
plaintext**:

```
mongodb+srv://admin_temp:admin123_@cluster0.idvfcd8.mongodb.net/?appName=Cluster0
```

Actions:
1. Move it into `.env` (never committed).
2. Add `.env` and `db.txt` to `.gitignore`.
3. **Rotate the `admin_temp` password** in Atlas — it has been sitting in a file.

`.env`
```
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.idvfcd8.mongodb.net/?appName=Cluster0
DB_NAME=vector_demo
PORT=3000
# LLM provider key added later, e.g. ANTHROPIC_API_KEY=... or OPENAI_API_KEY=...
```

`.env.example` (committed, no secrets)
```
MONGODB_URI=
DB_NAME=vector_demo
PORT=3000
```

## 2. Install dependencies

```bash
npm install express multer mongodb @xenova/transformers pdf-parse mammoth dotenv
```

(The LLM SDK — `@anthropic-ai/sdk` or `openai` — is added once the provider is
chosen.)

First run downloads the embedding model (`all-MiniLM-L6-v2`, ~90 MB) into a
local cache; after that embeddings run fully offline.

## 3. Atlas configuration

1. **Network access:** allow your IP (or `0.0.0.0/0` for the demo) in Atlas.
2. **Free M0 tier** supports Atlas Vector Search — no upgrade needed.
3. **Create the vector index** on `vector_demo.chunks.embedding`:

```bash
node scripts/create-index.js
```

The script calls `collection.createSearchIndex()` with:
```json
{
  "name": "vector_index",
  "type": "vectorSearch",
  "definition": {
    "fields": [{
      "type": "vector",
      "path": "embedding",
      "numDimensions": 384,
      "similarity": "cosine"
    }]
  }
}
```

Wait until the index status is `READY` in the Atlas UI (a few seconds to a
minute). **Fallback:** create the same index by hand in Atlas →
Collections → Search Indexes → Create → JSON editor.

## 4. Run

```bash
npm start
# open http://localhost:3000
```

## Free-tier caps (enforced in `server.js`)

| Cap | Value | Where |
|---|---|---|
| File size | 2 MB | multer `limits.fileSize` |
| File types | `.txt .md .pdf .docx` | extension check → 400 |
| Documents | 10 total | count `documents` before insert → 400 |
| Chunk size | ~1000 chars, 150 overlap | `lib/chunk.js` |

These keep storage well under M0's 512 MB and keep local embedding fast.
