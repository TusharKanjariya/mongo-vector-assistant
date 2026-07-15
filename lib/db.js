require('dotenv').config();
const { MongoClient } = require('mongodb');

let client;

async function getDb() {
  if (!client) {
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
  }
  return client.db(process.env.DB_NAME || 'vector_demo');
}

async function getCollection(name) {
  return (await getDb()).collection(name);
}

module.exports = { getDb, getCollection };
