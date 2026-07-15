require('dotenv').config();
const path = require('path');
const express = require('express');
const multer = require('multer');
const { ObjectId } = require('mongodb');

const { getCollection } = require('./lib/db');
const { extractText, ALLOWED } = require('./lib/extract');
const { chunkText } = require('./lib/chunk');
const { embed } = require('./lib/embed');
const { answer } = require('./lib/rag');

const MAX_DOCS = 10;
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

const app = express();
app.use(express.json());
app.use(express.static('public'));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_SIZE } });

// Upload -> extract -> chunk -> embed -> store
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });

    const ext = path.extname(req.file.originalname).toLowerCase();
    if (!ALLOWED.includes(ext)) {
      return res.status(400).json({ error: `Unsupported file type. Allowed: ${ALLOWED.join(', ')}` });
    }

    const docs = await getCollection('documents');
    if (await docs.countDocuments() >= MAX_DOCS) {
      return res.status(400).json({ error: `Document limit reached (${MAX_DOCS}). Delete a document first.` });
    }

    const text = await extractText(req.file.buffer, req.file.originalname);
    const parts = chunkText(text);
    if (!parts.length) return res.status(400).json({ error: 'No readable text found in file.' });

    const docId = new ObjectId();
    const now = new Date();
    const chunkDocs = [];
    for (let i = 0; i < parts.length; i++) {
      chunkDocs.push({
        docId,
        fileName: req.file.originalname,
        chunkIndex: i,
        text: parts[i],
        embedding: await embed(parts[i]),
        createdAt: now
      });
    }

    await (await getCollection('chunks')).insertMany(chunkDocs);
    await docs.insertOne({
      _id: docId,
      fileName: req.file.originalname,
      size: req.file.size,
      chunkCount: parts.length,
      createdAt: now
    });

    res.json({ id: docId.toString(), fileName: req.file.originalname, chunkCount: parts.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Ask a question grounded in the uploaded documents
app.post('/api/chat', async (req, res) => {
  try {
    const question = (req.body.question || '').trim();
    if (!question) return res.status(400).json({ error: 'Question is required.' });
    res.json(await answer(question));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// List uploaded documents (and cap usage)
app.get('/api/documents', async (req, res) => {
  const docs = await getCollection('documents');
  const list = await docs.find().sort({ createdAt: -1 }).toArray();
  res.json({
    count: list.length,
    limit: MAX_DOCS,
    documents: list.map(d => ({
      id: d._id,
      fileName: d.fileName,
      chunkCount: d.chunkCount,
      createdAt: d.createdAt
    }))
  });
});

// Delete a document and its chunks
app.delete('/api/documents/:id', async (req, res) => {
  let id;
  try {
    id = new ObjectId(req.params.id);
  } catch {
    return res.status(400).json({ error: 'Invalid id.' });
  }
  const docs = await getCollection('documents');
  const del = await docs.deleteOne({ _id: id });
  if (!del.deletedCount) return res.status(404).json({ error: 'Document not found.' });
  const r = await (await getCollection('chunks')).deleteMany({ docId: id });
  res.json({ deleted: true, chunksRemoved: r.deletedCount });
});

// Turn multer's file-size error into a clean 400
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 2 MB).' : err.message;
    return res.status(400).json({ error: msg });
  }
  console.error(err);
  res.status(500).json({ error: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));
