/**
 * ============================================================
 * etnoDB — Rota de busca avançada de plantas
 * ============================================================
 *
 * Exemplo de rota Express para a interface de Apresentação
 * (porta 3003) com filtros por: origem, bioma, estado e
 * tipo de comunidade.
 *
 * Para integrar ao projeto, copie a função buildPlantQuery
 * e o handler para o router da Apresentação.
 *
 * ============================================================
 */

/**
 * Monta o aggregation pipeline com base nos filtros recebidos.
 *
 * @param {Object} filters
 * @param {string} [filters.origem]    - "Nativa" | "Exótica" | "Naturalizada" | "Cultivada"
 * @param {string} [filters.bioma]     - Um dos 6 biomas brasileiros
 * @param {string} [filters.estado]    - Sigla do estado (UF)
 * @param {string} [filters.tipo]      - Tipo de comunidade (29 categorias)
 * @param {string} [filters.busca]     - Texto livre (nome científico ou vernacular)
 * @param {number} [filters.page]      - Página (default 1)
 * @param {number} [filters.limit]     - Itens por página (default 20)
 */
function buildPlantQuery(filters = {}) {
  const pipeline = [];

  // 1. Só referências aprovadas
  pipeline.push({ $match: { status: 'approved' } });

  // 2. Desaninhar comunidades
  pipeline.push({ $unwind: '$comunidades' });

  // 3. Filtros no nível da comunidade (estado e tipo)
  const communityMatch = {};
  if (filters.estado) {
    communityMatch['comunidades.estado'] = filters.estado;
  }
  if (filters.tipo) {
    communityMatch['comunidades.tipo'] = filters.tipo;
  }
  if (Object.keys(communityMatch).length > 0) {
    pipeline.push({ $match: communityMatch });
  }

  // 4. Desaninhar plantas
  pipeline.push({ $unwind: '$comunidades.plantas' });

  // 5. Filtros no nível da planta (origem, bioma, busca textual)
  const plantMatch = {};
  if (filters.origem) {
    plantMatch['comunidades.plantas.origem'] = filters.origem;
  }
  if (filters.bioma) {
    plantMatch['comunidades.plantas.biomas'] = filters.bioma;
  }
  if (filters.busca) {
    plantMatch['$or'] = [
      { 'comunidades.plantas.nomeCientifico': { $regex: filters.busca, $options: 'i' } },
      { 'comunidades.plantas.nomeVernacular': { $regex: filters.busca, $options: 'i' } },
    ];
  }
  if (Object.keys(plantMatch).length > 0) {
    pipeline.push({ $match: plantMatch });
  }

  // 6. Projeção — campos que vão para o frontend
  pipeline.push({
    $project: {
      _id: 0,
      nomeCientifico: '$comunidades.plantas.nomeCientifico',
      nomeVernacular: '$comunidades.plantas.nomeVernacular',
      tipoUso: '$comunidades.plantas.tipoUso',
      origem: '$comunidades.plantas.origem',
      biomas: '$comunidades.plantas.biomas',
      comunidade: '$comunidades.nome',
      tipoComunidade: '$comunidades.tipo',
      municipio: '$comunidades.municipio',
      estado: '$comunidades.estado',
      referencia: '$titulo',
      ano: '$ano',
      doi: '$DOI',
    },
  });

  // 7. Ordenação e paginação
  const page = Math.max(1, filters.page || 1);
  const limit = Math.min(100, Math.max(1, filters.limit || 20));

  pipeline.push({ $sort: { nomeCientifico: 1, ano: -1 } });
  pipeline.push({ $skip: (page - 1) * limit });
  pipeline.push({ $limit: limit });

  return pipeline;
}

/**
 * Pipeline separado para contar o total de resultados
 * (necessário para paginação no frontend).
 */
function buildCountPipeline(filters = {}) {
  // Reaproveita a mesma lógica, mas sem sort/skip/limit
  const pipeline = buildPlantQuery({
    ...filters,
    page: undefined,
    limit: undefined,
  });

  // Remove as 3 últimas etapas (sort, skip, limit)
  pipeline.splice(-3, 3);

  // Adiciona o count
  pipeline.push({ $count: 'total' });

  return pipeline;
}

// --------------- Exemplo de rota Express ---------------

/**
 * GET /api/plantas/busca
 *
 * Query params:
 *   origem  - Nativa | Exótica | Naturalizada | Cultivada
 *   bioma   - Amazônia | Cerrado | Mata Atlântica | Caatinga | Pampa | Pantanal
 *   estado  - UF (ex: SP, RJ, AM)
 *   tipo    - Tipo de comunidade (ex: Quilombolas, Ribeirinhos)
 *   busca   - Texto livre (nome científico ou vernacular)
 *   page    - Página (default 1)
 *   limit   - Itens por página (default 20, max 100)
 */
function registerRoutes(router, db) {
  router.get('/api/plantas/busca', async (req, res) => {
    try {
      const filters = {
        origem: req.query.origem || null,
        bioma: req.query.bioma || null,
        estado: req.query.estado || null,
        tipo: req.query.tipo || null,
        busca: req.query.busca || null,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20,
      };

      const collection = db.collection('references');

      // Executar query e count em paralelo
      const [results, countResult] = await Promise.all([
        collection.aggregate(buildPlantQuery(filters)).toArray(),
        collection.aggregate(buildCountPipeline(filters)).toArray(),
      ]);

      const total = countResult[0]?.total || 0;

      res.json({
        data: results,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total,
          pages: Math.ceil(total / filters.limit),
        },
        filters: {
          origem: filters.origem,
          bioma: filters.bioma,
          estado: filters.estado,
          tipo: filters.tipo,
          busca: filters.busca,
        },
      });
    } catch (err) {
      console.error('Erro na busca de plantas:', err);
      res.status(500).json({ error: 'Erro interno na busca' });
    }
  });

  /**
   * GET /api/plantas/filtros
   *
   * Retorna as opções disponíveis para cada filtro,
   * com base nos dados que realmente existem no banco.
   */
  router.get('/api/plantas/filtros', async (req, res) => {
    try {
      const collection = db.collection('references');

      const [origens, biomas, estados, tipos] = await Promise.all([
        collection.distinct('comunidades.plantas.origem', { status: 'approved' }),
        collection.distinct('comunidades.plantas.biomas', { status: 'approved' }),
        collection.distinct('comunidades.estado', { status: 'approved' }),
        collection.distinct('comunidades.tipo', { status: 'approved' }),
      ]);

      res.json({
        origens: origens.filter(Boolean).sort(),
        biomas: biomas.filter(Boolean).sort(),
        estados: estados.filter(Boolean).sort(),
        tipos: tipos.filter(Boolean).sort(),
      });
    } catch (err) {
      console.error('Erro ao buscar filtros:', err);
      res.status(500).json({ error: 'Erro interno' });
    }
  });
}

module.exports = { buildPlantQuery, buildCountPipeline, registerRoutes };
