// One-off: create the Atlas Vector Search index on chunks.embedding (384-dim).
// Run once: `npm run create-index`. Wait until it shows READY in Atlas.
require('dotenv').config();
const { getDb } = require('../lib/db');

async function main() {
  const db = await getDb();

  // createSearchIndex requires the collection to exist
  const exists = await db.listCollections({ name: 'chunks' }).toArray();
  if (!exists.length) await db.createCollection('chunks');
  const chunks = db.collection('chunks');

  const current = await chunks.listSearchIndexes().toArray();
  if (current.some(i => i.name === 'vector_index')) {
    console.log('vector_index already exists — nothing to do.');
    return;
  }

  await chunks.createSearchIndex({
    name: 'vector_index',
    type: 'vectorSearch',
    definition: {
      fields: [
        { type: 'vector', path: 'embedding', numDimensions: 384, similarity: 'cosine' }
      ]
    }
  });

  console.log('Created vector_index. It is building — check Atlas until status is READY.');
}

main()
  .then(() => process.exit(0))
  .catch(e => { console.error(e); process.exit(1); });
