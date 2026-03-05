/**
 * ============================================================
 * etnoDB — Importação do dataset Flora e Funga do Brasil
 * ============================================================
 *
 * Importa o dataset Flora e Funga do Brasil (DwC-A / TXT
 * tab-delimited) para uma collection auxiliar "flora_brasil"
 * no MongoDB, usada como lookup para enriquecer plantas do
 * etnoDB com dois campos: origem e biomas.
 *
 * Fonte dos dados:
 *   https://www.gbif.org/dataset/aacd816d-662c-49d2-ad1a-97e66e2a2908
 *
 * Pré-requisitos:
 *   npm install mongodb csv-parse
 *
 * Uso:
 *   node scripts/import-flora-brasil.js <caminho-para-species.txt>
 *
 * ============================================================
 */

const { MongoClient } = require('mongodb');
const { parse } = require('csv-parse');
const fs = require('fs');
const path = require('path');

// --------------- Configuração ---------------

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'etnodb';
const COLLECTION_NAME = 'flora_brasil';
const BATCH_SIZE = 100;

const BIOME_MAP = {
  'Amazônia': 'Amazônia',
  'Amazon': 'Amazônia',
  'Cerrado': 'Cerrado',
  'Mata Atlântica': 'Mata Atlântica',
  'Atlantic Rainforest': 'Mata Atlântica',
  'Atlantic Forest': 'Mata Atlântica',
  'Caatinga': 'Caatinga',
  'Pampa': 'Pampa',
  'Pantanal': 'Pantanal',
};

const ORIGIN_MAP = {
  'Nativa': 'Nativa',
  'Native': 'Nativa',
  'Exótica': 'Exótica',
  'Exotic': 'Exótica',
  'Naturalizada': 'Naturalizada',
  'Naturalized': 'Naturalizada',
  'Cultivada': 'Cultivada',
  'Cultivated': 'Cultivada',
};

function parseBiomas(raw) {
  if (!raw) return [];
  return raw
    .split(/[;,]/)
    .map(b => b.trim())
    .map(b => BIOME_MAP[b] || b)
    .filter(Boolean);
}

function parseOrigem(raw) {
  if (!raw) return null;
  return ORIGIN_MAP[raw.trim()] || raw.trim();
}

function extractBinomial(scientificName) {
  if (!scientificName) return null;
  const parts = scientificName.trim().split(/\s+/);
  return parts.length >= 2 ? `${parts[0]} ${parts[1]}` : null;
}

// --------------- Main ---------------

async function main() {
  const inputFile = process.argv[2];

  if (!inputFile) {
    console.error('');
    console.error('  Uso: node scripts/import-flora-brasil.js <species.txt>');
    console.error('');
    process.exit(1);
  }

  if (!fs.existsSync(inputFile)) {
    console.error(`Arquivo não encontrado: ${inputFile}`);
    process.exit(1);
  }

  console.log('🌿 Importação Flora e Funga do Brasil → MongoDB');
  console.log(`   Arquivo: ${path.resolve(inputFile)}`);
  console.log(`   Destino: ${DB_NAME}.${COLLECTION_NAME}`);
  console.log('');

  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION_NAME);

    const existing = await collection.countDocuments();
    if (existing > 0) {
      console.log(`   ⚠ Limpando ${existing} docs existentes...`);
      await collection.deleteMany({});
    }

    await collection.createIndex({ species: 1 }, { unique: true });

    const parser = fs.createReadStream(inputFile, 'utf-8').pipe(
      parse({
        delimiter: '\t',
        columns: true,
        skip_empty_lines: true,
        relax_column_count: true,
        trim: true,
      })
    );

    let batch = [];
    let imported = 0;
    let skipped = 0;

    for await (const row of parser) {
      const binomial = extractBinomial(
        row.species || row.scientificName || row.canonicalName
      );
      if (!binomial) { skipped++; continue; }

      const kingdom = (row.kingdom || '').trim();
      if (kingdom && kingdom !== 'Plantae') { skipped++; continue; }

      batch.push({
        species: binomial,
        origem: parseOrigem(row.Origin || row.origin || row.Origem),
        biomas: parseBiomas(row.Biome || row.biome || row.Bioma),
      });

      if (batch.length >= BATCH_SIZE) {
        await bulkUpsert(collection, batch);
        imported += batch.length;
        process.stdout.write(`\r   🌱 Importados: ${imported.toLocaleString()}`);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await bulkUpsert(collection, batch);
      imported += batch.length;
    }

    console.log(`\r   🌱 Importados: ${imported.toLocaleString()}`);
    console.log(`   ⏩ Ignorados:  ${skipped.toLocaleString()}`);
    console.log('');
    console.log('   ✅ Importação concluída!');

  } finally {
    await client.close();
  }
}

async function bulkUpsert(collection, docs) {
  const ops = docs.map(doc => ({
    updateOne: {
      filter: { species: doc.species },
      update: { $set: doc },
      upsert: true,
    },
  }));

  try {
    await collection.bulkWrite(ops, { ordered: false });
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
}

main().catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
