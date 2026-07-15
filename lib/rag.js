const { getCollection } = require('./db');
const { embed } = require('./embed');

const INDEX = 'vector_index';

// Vector search over stored chunks. Returns top-k with their similarity score.
async function search(queryVector, k = 5) {
  const chunks = await getCollection('chunks');
  return chunks.aggregate([
    {
      $vectorSearch: {
        index: INDEX,
        path: 'embedding',
        queryVector,
        numCandidates: 100,   // shortlist size; ~20x limit for good recall
        limit: k
      }
    },
    { $project: { _id: 0, fileName: 1, text: 1, score: { $meta: 'vectorSearchScore' } } }
  ]).toArray();
}

function buildPrompt(hits, question) {
  const context = hits.map((h, i) => `[${i + 1}] (${h.fileName})\n${h.text}`).join('\n\n');
  return [
    'Answer the question using the context below.',
    'The context is pulled from the user\'s documents and may describe things in',
    'different words than the question (e.g. "access model" or "who can log in"',
    'for "auth/login"). Connect related wording when it clearly refers to the',
    "same thing. Only say you don't know if nothing in the context is relevant.",
    '',
    'Context:',
    context,
    '',
    `Question: ${question}`,
    'Answer:'
  ].join('\n');
}

// Groq (OpenAI-compatible). Native fetch, no SDK. Falls back to a clear notice
// if GROQ_API_KEY is unset so the retrieval pipeline still runs.
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

async function llm(prompt) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return 'GROQ_API_KEY is not set — add it to .env and restart to get real answers. (Retrieval below still works.)';

  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.2,
      messages: [
        { role: 'system', content: 'You answer from the provided document context. The context may use different terminology than the question for the same concept — reason across synonyms (e.g. "access model / who can log in" is authentication). Do not invent facts that are absent from the context; only say you don\'t know when nothing relevant is present. Be concise.' },
        { role: 'user', content: prompt }
      ]
    })
  });

  if (!r.ok) {
    const detail = await r.text().catch(() => '');
    throw new Error(`Groq ${r.status}: ${detail.slice(0, 200)}`);
  }
  const data = await r.json();
  return data.choices?.[0]?.message?.content?.trim() || '(empty response)';
}

async function answer(question, k = 6) {
  const qvec = await embed(question);
  const hits = await search(qvec, k);
  const text = await llm(buildPrompt(hits, question));
  return {
    answer: text,
    sources: hits.map(h => ({
      fileName: h.fileName,
      snippet: h.text.slice(0, 200),
      score: h.score
    }))
  };
}

module.exports = { search, buildPrompt, llm, answer };
