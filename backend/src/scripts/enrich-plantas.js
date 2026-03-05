/**
 * ============================================================
 * etnoDB — Enriquecimento de plantas com Flora e Funga do Brasil
 * ============================================================
 *
 * Percorre todas as referências no etnoDB e, para cada planta,
 * faz lookup na collection "flora_brasil" pelo nome científico.
 * Preenche os campos "origem" e "biomas" no subdocumento da planta.
 *
 * Pré-requisito: ter rodado antes o import-flora-brasil.js
 *
 * Uso:
 *   node scripts/enrich-plantas.js
 *   node scripts/enrich-plantas.js --dry-run    (só mostra, não salva)
 *
 * ============================================================
 */

const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'etnodb';
const DRY_RUN = process.argv.includes('--dry-run');

async function main() {
  console.log('🔬 Enriquecimento de plantas do etnoDB');
  console.log(`   Modo: ${DRY_RUN ? 'DRY RUN (sem salvar)' : 'PRODUÇÃO'}`);
  console.log('');

  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    const db = client.db(DB_NAME);
    const references = db.collection('references');
    const flora = db.collection('flora_brasil');

    // Verificar se flora_brasil tem dados
    const floraCount = await flora.countDocuments();
    if (floraCount === 0) {
      console.error('   ❌ Collection "flora_brasil" está vazia.');
      console.error('      Rode primeiro: node scripts/import-flora-brasil.js <species.txt>');
      process.exit(1);
    }
    console.log(`   📚 Flora e Funga do Brasil: ${floraCount.toLocaleString()} espécies`);

    // Buscar todas as referências
    const cursor = references.find({});
    let totalRefs = 0;
    let totalPlantas = 0;
    let matched = 0;
    let notFound = 0;

    const notFoundList = [];

    for await (const ref of cursor) {
      totalRefs++;
      let refModified = false;

      if (!ref.comunidades || !Array.isArray(ref.comunidades)) continue;

      for (let i = 0; i < ref.comunidades.length; i++) {
        const comunidade = ref.comunidades[i];
        if (!comunidade.plantas || !Array.isArray(comunidade.plantas)) continue;

        for (let j = 0; j < comunidade.plantas.length; j++) {
          const planta = comunidade.plantas[j];
          totalPlantas++;

          // Tentar lookup por cada nome científico da planta
          let floraMatch = null;

          const nomes = Array.isArray(planta.nomeCientifico)
            ? planta.nomeCientifico
            : [planta.nomeCientifico].filter(Boolean);

          for (const nome of nomes) {
            // Extrair binômio (remover autor se presente)
            const parts = nome.trim().split(/\s+/);
            const binomial = parts.length >= 2
              ? `${parts[0]} ${parts[1]}`
              : parts[0];

            floraMatch = await flora.findOne({ species: binomial });
            if (floraMatch) break;
          }

          if (floraMatch) {
            matched++;

            // Definir os campos enriquecidos
            const updatePath = `comunidades.${i}.plantas.${j}`;

            if (!DRY_RUN) {
              const setFields = {};

              if (floraMatch.origem) {
                setFields[`${updatePath}.origem`] = floraMatch.origem;
              }
              if (floraMatch.biomas && floraMatch.biomas.length > 0) {
                setFields[`${updatePath}.biomas`] = floraMatch.biomas;
              }

              if (Object.keys(setFields).length > 0) {
                await references.updateOne(
                  { _id: ref._id },
                  { $set: setFields }
                );
                refModified = true;
              }
            }
          } else {
            notFound++;
            const nomeDisplay = nomes[0] || '(sem nome)';
            if (!notFoundList.includes(nomeDisplay)) {
              notFoundList.push(nomeDisplay);
            }
          }
        }
      }

      if (totalRefs % 50 === 0) {
        process.stdout.write(
          `\r   📊 Refs: ${totalRefs} | Plantas: ${totalPlantas} | Match: ${matched} | Sem match: ${notFound}`
        );
      }
    }

    console.log(
      `\r   📊 Refs: ${totalRefs} | Plantas: ${totalPlantas} | Match: ${matched} | Sem match: ${notFound}`
    );
    console.log('');

    // Relatório
    const matchRate = totalPlantas > 0
      ? ((matched / totalPlantas) * 100).toFixed(1)
      : 0;

    console.log(`   ✅ Taxa de match: ${matchRate}%`);

    if (notFoundList.length > 0) {
      console.log('');
      console.log(`   ⚠ Espécies não encontradas (${notFoundList.length}):`);
      notFoundList.slice(0, 20).forEach(n => console.log(`     - ${n}`));
      if (notFoundList.length > 20) {
        console.log(`     ... e mais ${notFoundList.length - 20}`);
      }
    }

    if (DRY_RUN) {
      console.log('');
      console.log('   ℹ Modo dry-run: nenhuma alteração foi salva.');
      console.log('     Rode sem --dry-run para aplicar as alterações.');
    }

  } finally {
    await client.close();
  }
}

main().catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
